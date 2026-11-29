// Offline Practice & Exam Pack Store + Idempotent Sync Queue (AsyncStorage backed)

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { resolveMediaUrl } from '../services/api/apiClient';
import type {
  DiagramAsset,
  EvaluationResult,
  OfflineExamDownloadPack,
  OfflinePracticePack,
  OfflineSyncPayload,
  Question,
  QuestionFilters,
  QuestionSourceType,
  StudyCheckResult,
} from '../services/api/practiceTypes';

export interface CachedExamPackEntry {
  pack: OfflineExamDownloadPack;
  cachedAt: string;
  cachedAssets: Record<string, string>; // original path -> base64 data URI
}

export interface CachedPracticePackEntry {
  filterKey: string;
  label: string;
  pack: OfflinePracticePack;
  cachedAt: string;
  cachedAssets: Record<string, string>;
}

export interface LocalStudySessionState {
  lastQuestionIndex: number;
  selectedAnswers: Record<string, string>;
  checkedEvaluations: Record<string, StudyCheckResult>;
  flaggedIds: string[];
  timeSpentSec: number;
  updatedAt: string;
}

export interface PendingSyncQueue {
  savedAdds: Array<{ questionId: string; examId?: string; notes?: string }>;
  savedRemoves: string[];
  practiceSessions: NonNullable<OfflineSyncPayload['practiceSessions']>;
  studyChecks: NonNullable<OfflineSyncPayload['studyChecks']>;
  examSubmissions: NonNullable<OfflineSyncPayload['examSubmissions']>;
}

const MAX_PACK_ASSET_BYTES = 2_500_000; // Keep base64 image cache compact inside AsyncStorage

async function fetchImageAsDataUri(urlOrPath: string): Promise<{ uri: string; approxBytes: number } | null> {
  const fullUrl = resolveMediaUrl(urlOrPath);
  if (!fullUrl || fullUrl.startsWith('data:') || fullUrl.startsWith('file://')) return null;

  try {
    const response = await fetch(fullUrl);
    if (!response.ok) return null;
    const blob = await response.blob();
    if (blob.size > 350_000) return null; // Skip oversized individual assets

    const dataUri = await new Promise<string | null>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(typeof reader.result === 'string' ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
    if (!dataUri) return null;
    return { uri: dataUri, approxBytes: dataUri.length };
  } catch {
    return null;
  }
}

async function prefetchAssetUrls(urls: string[]): Promise<Record<string, string>> {
  const uniqueUrls = Array.from(new Set(urls.filter(Boolean))).slice(0, 60);
  const cached: Record<string, string> = {};
  let totalBytes = 0;

  // Fetch 4 assets at a time to keep device radio & memory steady
  for (let i = 0; i < uniqueUrls.length; i += 4) {
    if (totalBytes >= MAX_PACK_ASSET_BYTES) break;
    const batch = uniqueUrls.slice(i, i + 4);
    const results = await Promise.all(
      batch.map(async (rawUrl) => ({ rawUrl, res: await fetchImageAsDataUri(rawUrl) }))
    );
    for (const item of results) {
      if (item.res && totalBytes + item.res.approxBytes <= MAX_PACK_ASSET_BYTES) {
        cached[item.rawUrl] = item.res.uri;
        totalBytes += item.res.approxBytes;
      }
    }
  }
  return cached;
}

export function buildPracticeFilterKey(filters: QuestionFilters): string {
  return [
    `g:${filters.gradeLevel ?? 'all'}`,
    `st:${filters.stream ?? 'all'}`,
    `sub:${filters.subjectId ?? 'all'}`,
    `ch:${filters.chapterId ?? 'all'}`,
    `top:${filters.topicId ?? 'all'}`,
    `src:${filters.sourceType ?? 'all'}`,
    `lvl:${filters.practiceLevel ?? 'all'}`,
  ].join('|');
}

function questionMatchesFilters(q: Question, filters: QuestionFilters): boolean {
  if (filters.sourceType && q.sourceType !== filters.sourceType) return false;
  if (filters.practiceLevel && q.practiceLevel !== filters.practiceLevel) return false;
  if (filters.difficulty && q.difficulty !== filters.difficulty) return false;
  if (filters.examYear && q.examYear !== filters.examYear) return false;
  if (filters.excludeIds?.includes(q.id)) return false;

  const subj = q.topic?.chapter?.subject;
  if (filters.subjectId && subj?.id !== filters.subjectId) return false;
  if (filters.chapterId && q.topic?.chapter?.id !== filters.chapterId) return false;
  if (filters.topicId && q.topic?.id !== filters.topicId) return false;
  if (filters.gradeLevel && subj?.grade?.level !== filters.gradeLevel) return false;

  if (filters.stream && filters.stream !== 'ALL') {
    const qStream = subj?.stream;
    if (qStream && qStream !== 'GENERAL' && qStream !== filters.stream) {
      return false;
    }
  }
  return true;
}

interface OfflinePracticeStoreState {
  examPacks: Record<string, CachedExamPackEntry>;
  practicePacks: Record<string, CachedPracticePackEntry>;
  savedQuestionIds: string[];
  localStudyProgress: Record<string, LocalStudySessionState>;
  pendingQueue: PendingSyncQueue;
  lastSyncedAt: string | null;
  isSyncing: boolean;

  cacheExamPack: (pack: OfflineExamDownloadPack) => Promise<void>;
  removeExamPack: (examId: string) => void;
  cachePracticePack: (filterKey: string, label: string, pack: OfflinePracticePack) => Promise<void>;
  removePracticePack: (filterKey: string) => void;

  findMatchingOfflineQuestions: (filters: QuestionFilters) => Question[];
  evaluateOfflineQuestion: (questionId: string, selectedOptionId: string) => EvaluationResult | null;

  setServerSavedIds: (ids: string[]) => void;
  toggleSavedLocal: (questionId: string, examId?: string) => boolean;

  saveLocalStudyProgress: (examId: string, partial: Partial<LocalStudySessionState>) => void;
  clearLocalStudyProgress: (examId: string) => void;

  enqueuePracticeSession: (session: {
    clientSyncId: string;
    gradeLevel?: number;
    subjectId?: string;
    topicId?: string;
    sourceFilter?: QuestionSourceType;
    answers: Array<{ questionId: string; selectedOptionId: string; timeSpentSec?: number }>;
  }) => void;
  enqueueStudyCheck: (check: {
    examId: string;
    questionId: string;
    selectedOptionId: string;
    timeSpentSec?: number;
    isFlagged?: boolean;
  }) => void;
  enqueueExamSubmission: (submission: {
    examId: string;
    clientSyncId: string;
    totalTimeSpentSec: number;
    answers: Array<{ questionId: string; selectedOptionId?: string; timeSpentSec?: number; isFlagged?: boolean }>;
  }) => void;

  resolveCachedAssetUri: (pathOrUrl?: string | null) => string | null;
  getPendingCount: () => number;
  syncPendingActivity: (
    syncApiCall: (payload: OfflineSyncPayload) => Promise<any>
  ) => Promise<{ synced: boolean; count: number; error?: string }>;
}

const EMPTY_QUEUE: PendingSyncQueue = {
  savedAdds: [],
  savedRemoves: [],
  practiceSessions: [],
  studyChecks: [],
  examSubmissions: [],
};

export const useOfflinePracticeStore = create<OfflinePracticeStoreState>()(
  persist(
    (set, get) => ({
      examPacks: {},
      practicePacks: {},
      savedQuestionIds: [],
      localStudyProgress: {},
      pendingQueue: EMPTY_QUEUE,
      lastSyncedAt: null,
      isSyncing: false,

      cacheExamPack: async (pack) => {
        const assetCandidates = new Set<string>(pack.assetUrls || []);
        pack.questions.forEach((q) => {
          if (q.imageUrl) assetCandidates.add(q.imageUrl);
          if (Array.isArray(q.diagramAssetsJson)) {
            q.diagramAssetsJson.forEach((d: DiagramAsset) => {
              if (d?.url) assetCandidates.add(d.url);
            });
          }
        });

        const cachedAssets = await prefetchAssetUrls(Array.from(assetCandidates));
        set((state) => ({
          examPacks: {
            ...state.examPacks,
            [pack.exam.id]: {
              pack,
              cachedAt: new Date().toISOString(),
              cachedAssets,
            },
          },
        }));
      },

      removeExamPack: (examId) =>
        set((state) => {
          const next = { ...state.examPacks };
          delete next[examId];
          return { examPacks: next };
        }),

      cachePracticePack: async (filterKey, label, pack) => {
        const assetCandidates = new Set<string>();
        pack.questions.forEach((q) => {
          if (q.imageUrl) assetCandidates.add(q.imageUrl);
          if (Array.isArray(q.diagramAssetsJson)) {
            q.diagramAssetsJson.forEach((d: DiagramAsset) => {
              if (d?.url) assetCandidates.add(d.url);
            });
          }
        });

        const cachedAssets = await prefetchAssetUrls(Array.from(assetCandidates));
        set((state) => ({
          practicePacks: {
            ...state.practicePacks,
            [filterKey]: {
              filterKey,
              label,
              pack,
              cachedAt: new Date().toISOString(),
              cachedAssets,
            },
          },
        }));
      },

      removePracticePack: (filterKey) =>
        set((state) => {
          const next = { ...state.practicePacks };
          delete next[filterKey];
          return { practicePacks: next };
        }),

      /**
       * Strictly filters locally downloaded question sets and exam packs.
       * NEVER returns questions from another grade, subject, chapter, topic, or source.
       */
      findMatchingOfflineQuestions: (filters) => {
        const state = get();
        const seen = new Set<string>();
        const collected: Question[] = [];

        const pushIfMatch = (q: Question) => {
          if (seen.has(q.id)) return;
          if (filters.onlySaved && !state.savedQuestionIds.includes(q.id)) return;
          if (questionMatchesFilters(q, filters)) {
            seen.add(q.id);
            collected.push(q);
          }
        };

        // 1. Check downloaded practice packs (preferring exact filter key first)
        const exactKey = buildPracticeFilterKey(filters);
        const exactEntry = state.practicePacks[exactKey];
        if (exactEntry) {
          exactEntry.pack.questions.forEach(pushIfMatch);
        }
        Object.values(state.practicePacks).forEach((entry) => {
          entry.pack.questions.forEach(pushIfMatch);
        });

        // 2. Check downloaded exam packs if sourceType is undefined or PAST_ENTRANCE_EXAM
        if (!filters.sourceType || filters.sourceType === 'PAST_ENTRANCE_EXAM') {
          Object.values(state.examPacks).forEach((entry) => {
            const subj = entry.pack.exam.subject;
            entry.pack.questions.forEach((eq) => {
              const adapted: Question = {
                id: eq.id,
                questionNumber: eq.questionNumber,
                sectionTitle: eq.sectionTitle,
                passageText: eq.passageText,
                prompt: eq.prompt,
                imageUrl: eq.imageUrl,
                diagramAssetsJson: eq.diagramAssetsJson,
                difficulty: eq.difficulty,
                practiceLevel: eq.practiceLevel,
                sourceType: eq.sourceType || 'PAST_ENTRANCE_EXAM',
                sourceDocument: eq.sourceDocument,
                sourceExplanationDoc: eq.sourceExplanationDoc,
                examYear: entry.pack.exam.year,
                examRound: entry.pack.exam.roundLabel,
                sourcePageNumber: eq.sourcePageNumber,
                explanationPageNumber: eq.explanationPageNumber,
                textbookReference: eq.textbookReference,
                learningObjective: eq.learningObjective,
                prerequisiteTopicIds: eq.prerequisiteTopicIds,
                options: eq.options.map((o) => ({ id: o.id, label: o.label, text: o.text })),
                topic: {
                  id: eq.topicId || 'exam-topic',
                  title: eq.topicTitle || subj.name,
                  chapter: {
                    id: 'exam-chapter',
                    title: eq.chapterTitle || entry.pack.exam.title,
                    subject: subj,
                  },
                },
              };
              pushIfMatch(adapted);
            });
          });
        }

        const limit = filters.limit ?? 15;
        return collected.slice(0, limit);
      },

      evaluateOfflineQuestion: (questionId, selectedOptionId) => {
        const state = get();

        // Check practice packs
        for (const entry of Object.values(state.practicePacks)) {
          const found = entry.pack.questions.find((q) => q.id === questionId);
          if (found) {
            const correctOpt = found.options.find((o) => o.isCorrect);
            const selectedOpt = found.options.find((o) => o.id === selectedOptionId);
            return {
              questionId,
              isCorrect: Boolean(correctOpt && correctOpt.id === selectedOptionId),
              selectedOptionId,
              selectedOptionLabel: selectedOpt?.label || null,
              correctOptionId: correctOpt?.id || null,
              correctOptionLabel: correctOpt?.label || null,
              explanation: found.explanation || 'Explanation unavailable offline.',
              stepByStepExplanation: found.stepByStepExplanation || null,
              simplifiedExplanation: found.simplifiedExplanation || null,
              sourceType: found.sourceType,
              sourceDocument: found.sourceDocument,
              sourceExplanationDoc: found.sourceExplanationDoc,
              examYear: found.examYear,
              examRound: found.examRound,
              sourcePageNumber: found.sourcePageNumber,
              explanationPageNumber: found.explanationPageNumber,
              textbookReference: found.textbookReference,
              diagramAssetsJson: found.diagramAssetsJson,
              learningObjective: found.learningObjective,
              prerequisiteTopicIds: found.prerequisiteTopicIds,
              topicTitle: found.topic?.title || null,
              chapterTitle: found.topic?.chapter?.title || null,
              subjectName: found.topic?.chapter?.subject?.name || null,
              gradeLevel: found.topic?.chapter?.subject?.grade?.level || null,
            };
          }
        }

        // Check downloaded exam packs
        for (const entry of Object.values(state.examPacks)) {
          const found = entry.pack.questions.find((q) => q.id === questionId);
          if (found) {
            const correctOpt = found.options.find((o) => o.isCorrect);
            const selectedOpt = found.options.find((o) => o.id === selectedOptionId);
            return {
              questionId,
              isCorrect: Boolean(correctOpt && correctOpt.id === selectedOptionId),
              selectedOptionId,
              selectedOptionLabel: selectedOpt?.label || null,
              correctOptionId: correctOpt?.id || null,
              correctOptionLabel: correctOpt?.label || null,
              explanation: found.explanation || 'Explanation unavailable offline.',
              stepByStepExplanation: found.stepByStepExplanation || null,
              simplifiedExplanation: found.simplifiedExplanation || null,
              sourceType: found.sourceType || 'PAST_ENTRANCE_EXAM',
              sourceDocument: found.sourceDocument,
              sourceExplanationDoc: found.sourceExplanationDoc,
              examYear: entry.pack.exam.year,
              examRound: entry.pack.exam.roundLabel,
              sourcePageNumber: found.sourcePageNumber,
              explanationPageNumber: found.explanationPageNumber,
              textbookReference: found.textbookReference,
              diagramAssetsJson: found.diagramAssetsJson,
              learningObjective: found.learningObjective,
              prerequisiteTopicIds: found.prerequisiteTopicIds,
              topicTitle: found.topicTitle || null,
              chapterTitle: found.chapterTitle || null,
              subjectName: entry.pack.exam.subject.name,
              gradeLevel: entry.pack.exam.subject.grade?.level || null,
            };
          }
        }

        return null;
      },

      setServerSavedIds: (ids) =>
        set((state) => {
          const queuedAdds = new Set(state.pendingQueue.savedAdds.map((s) => s.questionId));
          const queuedRem = new Set(state.pendingQueue.savedRemoves);
          const merged = new Set(ids);
          queuedAdds.forEach((id) => merged.add(id));
          queuedRem.forEach((id) => merged.delete(id));
          return { savedQuestionIds: Array.from(merged) };
        }),

      toggleSavedLocal: (questionId, examId) => {
        const currentlySaved = get().savedQuestionIds.includes(questionId);
        const nextSaved = !currentlySaved;

        set((state) => {
          const nextIds = nextSaved
            ? Array.from(new Set([...state.savedQuestionIds, questionId]))
            : state.savedQuestionIds.filter((id) => id !== questionId);

          const savedAdds = nextSaved
            ? [...state.pendingQueue.savedAdds.filter((a) => a.questionId !== questionId), { questionId, examId }]
            : state.pendingQueue.savedAdds.filter((a) => a.questionId !== questionId);

          const savedRemoves = nextSaved
            ? state.pendingQueue.savedRemoves.filter((id) => id !== questionId)
            : Array.from(new Set([...state.pendingQueue.savedRemoves, questionId]));

          return {
            savedQuestionIds: nextIds,
            pendingQueue: {
              ...state.pendingQueue,
              savedAdds,
              savedRemoves,
            },
          };
        });

        return nextSaved;
      },

      saveLocalStudyProgress: (examId, partial) =>
        set((state) => {
          const existing: LocalStudySessionState = state.localStudyProgress[examId] || {
            lastQuestionIndex: 0,
            selectedAnswers: {},
            checkedEvaluations: {},
            flaggedIds: [],
            timeSpentSec: 0,
            updatedAt: new Date().toISOString(),
          };
          return {
            localStudyProgress: {
              ...state.localStudyProgress,
              [examId]: {
                ...existing,
                ...partial,
                updatedAt: new Date().toISOString(),
              },
            },
          };
        }),

      clearLocalStudyProgress: (examId) =>
        set((state) => {
          const next = { ...state.localStudyProgress };
          delete next[examId];
          return { localStudyProgress: next };
        }),

      enqueuePracticeSession: (session) =>
        set((state) => ({
          pendingQueue: {
            ...state.pendingQueue,
            practiceSessions: [...state.pendingQueue.practiceSessions, session],
          },
        })),

      enqueueStudyCheck: (check) =>
        set((state) => ({
          pendingQueue: {
            ...state.pendingQueue,
            studyChecks: [
              ...state.pendingQueue.studyChecks.filter(
                (c) => !(c.examId === check.examId && c.questionId === check.questionId)
              ),
              check,
            ],
          },
        })),

      enqueueExamSubmission: (submission) =>
        set((state) => ({
          pendingQueue: {
            ...state.pendingQueue,
            examSubmissions: [...state.pendingQueue.examSubmissions, submission],
          },
        })),

      resolveCachedAssetUri: (pathOrUrl) => {
        if (!pathOrUrl) return null;
        const state = get();
        for (const entry of Object.values(state.examPacks)) {
          if (entry.cachedAssets[pathOrUrl]) {
            return entry.cachedAssets[pathOrUrl];
          }
        }
        for (const entry of Object.values(state.practicePacks)) {
          if (entry.cachedAssets[pathOrUrl]) {
            return entry.cachedAssets[pathOrUrl];
          }
        }
        return resolveMediaUrl(pathOrUrl);
      },

      getPendingCount: () => {
        const q = get().pendingQueue;
        return (
          q.savedAdds.length +
          q.savedRemoves.length +
          q.practiceSessions.length +
          q.studyChecks.length +
          q.examSubmissions.length
        );
      },

      syncPendingActivity: async (syncApiCall) => {
        const count = get().getPendingCount();
        if (count === 0) return { synced: true, count: 0 };
        if (get().isSyncing) return { synced: false, count };

        set({ isSyncing: true });
        try {
          const q = get().pendingQueue;
          await syncApiCall({
            savedQuestions: q.savedAdds,
            unsavedQuestionIds: q.savedRemoves,
            practiceSessions: q.practiceSessions,
            studyChecks: q.studyChecks,
            examSubmissions: q.examSubmissions,
          });
          set({
            pendingQueue: EMPTY_QUEUE,
            lastSyncedAt: new Date().toISOString(),
            isSyncing: false,
          });
          return { synced: true, count };
        } catch (err: any) {
          set({ isSyncing: false });
          return { synced: false, count, error: err?.message || 'Sync deferred until online' };
        }
      },
    }),
    {
      name: 'eduvanta-offline-practice-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        examPacks: state.examPacks,
        practicePacks: state.practicePacks,
        savedQuestionIds: state.savedQuestionIds,
        localStudyProgress: state.localStudyProgress,
        pendingQueue: state.pendingQueue,
        lastSyncedAt: state.lastSyncedAt,
      }),
    }
  )
);
