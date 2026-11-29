// Practice API Client — Strict Subject Filtering, Interactive Study, Timed CBT & Offline Pack Sync

import { apiClient } from './apiClient';
import {
  buildPracticeFilterKey,
  useOfflinePracticeStore,
} from '../../store/useOfflinePracticeStore';
import type {
  EvaluationResult,
  ExamAttemptHistoryItem,
  ExamBooklet,
  ExamReviewItem,
  ExamScorecard,
  ExamSummary,
  ExamTopicBreakdown,
  FilterAvailability,
  InteractiveStudyPaper,
  OfflineExamDownloadPack,
  OfflinePracticePack,
  OfflineSyncPayload,
  PracticeHistoryItem,
  PracticeSessionSummary,
  Question,
  QuestionFilters,
  ReviewItem,
  SavedQuestionItem,
  StudyCheckResult,
} from './practiceTypes';

export * from './practiceTypes';

function createClientSyncId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function buildOfflineStudyPaper(examId: string): InteractiveStudyPaper {
  const store = useOfflinePracticeStore.getState();
  const cached = store.examPacks[examId];
  if (!cached) {
    throw new Error('This examination is not downloaded for offline study yet.');
  }
  const { pack } = cached;
  const localProg = store.localStudyProgress[examId];
  const savedSet = new Set(store.savedQuestionIds);

  return {
    mode: 'INTERACTIVE_STUDY',
    attemptId: null,
    lastQuestionIndex: localProg?.lastQuestionIndex ?? 0,
    timeSpentSec: localProg?.timeSpentSec ?? 0,
    examId: pack.exam.id,
    title: pack.exam.title,
    code: pack.exam.code,
    year: pack.exam.year,
    roundLabel: pack.exam.roundLabel,
    stream: pack.exam.stream,
    durationMinutes: pack.exam.durationMinutes,
    totalMarks: pack.exam.totalMarks,
    instructions: pack.exam.instructions,
    extractionStatus: pack.exam.extractionStatus,
    totalOriginalQuestions: pack.exam.totalOriginalQuestions,
    verifiedCount: pack.exam.verifiedCount,
    flaggedCount: pack.exam.flaggedCount,
    packVersion: pack.packVersion,
    originalPdfUrl: pack.exam.originalPdfUrl,
    answerPdfUrl: pack.exam.answerPdfUrl,
    subject: pack.exam.subject,
    questions: pack.questions.map((q) => {
      const prevCheck = localProg?.checkedEvaluations?.[q.id];
      const prevSel = localProg?.selectedAnswers?.[q.id] ?? prevCheck?.selectedOptionId ?? null;
      return {
        index: q.index,
        questionNumber: q.questionNumber,
        id: q.id,
        sectionTitle: q.sectionTitle,
        passageText: q.passageText,
        prompt: q.prompt,
        imageUrl: q.imageUrl,
        diagramAssetsJson: q.diagramAssetsJson,
        difficulty: q.difficulty,
        practiceLevel: q.practiceLevel,
        marks: q.marks,
        topicTitle: q.topicTitle ?? undefined,
        chapterTitle: q.chapterTitle,
        sourceType: q.sourceType,
        sourceDocument: q.sourceDocument,
        sourceExplanationDoc: q.sourceExplanationDoc,
        sourcePageNumber: q.sourcePageNumber,
        explanationPageNumber: q.explanationPageNumber,
        textbookReference: q.textbookReference,
        learningObjective: q.learningObjective,
        prerequisiteTopicIds: q.prerequisiteTopicIds,
        reviewFlagReason: q.reviewFlagReason,
        // Never leak answer booleans or explanations pre-check
        options: q.options.map((o) => ({ id: o.id, label: o.label, text: o.text })),
        previousSelectedOptionId: prevSel,
        previousIsCorrect: prevCheck ? prevCheck.isCorrect : null,
        isFlagged: localProg?.flaggedIds?.includes(q.id) ?? false,
        isSaved: savedSet.has(q.id),
      };
    }),
  };
}

export const practiceApi = {
  /**
   * Fetch practice questions strictly matching the active filters.
   * When online returns an empty list, returns [] (never falls back to unrelated questions).
   * When offline, serves only downloaded packs whose grade/subject/topic/source match 100%.
   */
  getQuestions: async (filters?: QuestionFilters): Promise<Question[]> => {
    const queryParams = {
      ...filters,
      excludeIds: filters?.excludeIds?.length ? filters.excludeIds.join(',') : undefined,
      onlySaved: filters?.onlySaved ? 'true' : undefined,
      onlyMistakes: filters?.onlyMistakes ? 'true' : undefined,
    };

    try {
      const res = await apiClient.get<{ success: boolean; data: Question[] }>(
        '/practice/questions',
        { params: queryParams }
      );
      return Array.isArray(res.data.data) ? res.data.data : [];
    } catch {
      return useOfflinePracticeStore.getState().findMatchingOfflineQuestions(filters || {});
    }
  },

  /**
   * Fetch live verified question availability counts per source and practice style level.
   */
  getFilterAvailability: async (
    filters?: Pick<
      QuestionFilters,
      'gradeLevel' | 'stream' | 'subjectId' | 'chapterId' | 'topicId' | 'sourceType' | 'practiceLevel'
    >
  ): Promise<FilterAvailability> => {
    try {
      const res = await apiClient.get<{ success: boolean; data: FilterAvailability }>(
        '/practice/filters',
        { params: filters }
      );
      return res.data.data;
    } catch {
      const matchingWithoutSource = useOfflinePracticeStore
        .getState()
        .findMatchingOfflineQuestions({ ...filters, sourceType: undefined, limit: 500 });
      const bySource: Record<string, number> = {};
      const byPracticeLevel: Record<string, number> = {};
      let totalMatching = 0;

      matchingWithoutSource.forEach((q) => {
        if (q.sourceType) bySource[q.sourceType] = (bySource[q.sourceType] || 0) + 1;
        if (q.practiceLevel) byPracticeLevel[q.practiceLevel] = (byPracticeLevel[q.practiceLevel] || 0) + 1;
        if (!filters?.sourceType || q.sourceType === filters.sourceType) {
          totalMatching += 1;
        }
      });

      return { totalMatching, bySource, byPracticeLevel };
    }
  },

  /**
   * Download & cache a curriculum-isolated practice question pack + diagram assets for offline use.
   */
  downloadPracticePack: async (
    filters: QuestionFilters & { label?: string }
  ): Promise<OfflinePracticePack> => {
    const { label, ...apiFilters } = filters;
    const res = await apiClient.get<{ success: boolean; data: OfflinePracticePack }>(
      '/practice/offline-pack',
      { params: apiFilters }
    );
    const pack = res.data.data;
    const key = buildPracticeFilterKey(apiFilters);
    await useOfflinePracticeStore
      .getState()
      .cachePracticePack(key, label || 'Practice Set', pack);
    return pack;
  },

  /**
   * Check a single practice question answer immediately.
   */
  evaluateQuestion: async (
    questionId: string,
    selectedOptionId: string
  ): Promise<EvaluationResult> => {
    try {
      const res = await apiClient.post<{ success: boolean; data: EvaluationResult }>(
        '/practice/evaluate',
        { questionId, selectedOptionId }
      );
      return res.data.data;
    } catch {
      const offlineEval = useOfflinePracticeStore
        .getState()
        .evaluateOfflineQuestion(questionId, selectedOptionId);
      if (offlineEval) {
        return offlineEval;
      }
      throw new Error('Cannot check answer offline for a question not saved in a local pack.');
    }
  },

  /**
   * Submit & persist a completed practice session (with idempotent offline sync queueing).
   */
  submitSession: async (payload: {
    gradeLevel?: number;
    topicId?: string;
    subjectId?: string;
    sourceFilter?: QuestionFilters['sourceType'];
    clientSyncId?: string;
    answers: Array<{ questionId: string; selectedOptionId: string; timeSpentSec?: number }>;
  }): Promise<PracticeSessionSummary> => {
    const syncId = payload.clientSyncId || createClientSyncId('prac');
    const body = { ...payload, clientSyncId: syncId };

    try {
      const res = await apiClient.post<{ success: boolean; data: PracticeSessionSummary }>(
        '/practice/submit',
        body
      );
      return res.data.data;
    } catch {
      const store = useOfflinePracticeStore.getState();
      let correct = 0;
      let totalTime = 0;

      const reviewItems: ReviewItem[] = payload.answers.map((ans) => {
        totalTime += ans.timeSpentSec || 0;
        const evalRes = store.evaluateOfflineQuestion(ans.questionId, ans.selectedOptionId);
        const matchingQuestions = store.findMatchingOfflineQuestions({ limit: 500 });
        const q = matchingQuestions.find((item) => item.id === ans.questionId);
        const isCorrect = evalRes?.isCorrect ?? false;
        if (isCorrect) correct += 1;

        return {
          questionId: ans.questionId,
          prompt: q?.prompt || 'Offline Question',
          difficulty: q?.difficulty || 'MEDIUM',
          practiceLevel: q?.practiceLevel,
          topicTitle: evalRes?.topicTitle || q?.topic?.title,
          subjectName: evalRes?.subjectName || q?.topic?.chapter?.subject?.name,
          selectedOptionId: ans.selectedOptionId,
          correctOptionId: evalRes?.correctOptionId || null,
          isCorrect,
          explanation: evalRes?.explanation || 'Explanation will sync once online.',
          stepByStepExplanation: evalRes?.stepByStepExplanation || null,
          textbookReference: evalRes?.textbookReference || null,
          sourceDocument: evalRes?.sourceDocument || null,
          sourceExplanationDoc: evalRes?.sourceExplanationDoc || null,
          options: q?.options || [],
        };
      });

      store.enqueuePracticeSession({
        clientSyncId: syncId,
        gradeLevel: payload.gradeLevel,
        subjectId: payload.subjectId,
        topicId: payload.topicId,
        sourceFilter: payload.sourceFilter,
        answers: payload.answers,
      });

      const total = payload.answers.length;
      return {
        attemptId: null,
        score: correct,
        totalQuestions: total,
        percentage: total > 0 ? Math.round((correct / total) * 100) : 0,
        timeSpentSec: totalTime,
        reviewItems,
      };
    }
  },

  getUserHistory: async (): Promise<PracticeHistoryItem[]> => {
    try {
      const res = await apiClient.get<{ success: boolean; data: PracticeHistoryItem[] }>(
        '/practice/history'
      );
      return Array.isArray(res.data.data) ? res.data.data : [];
    } catch {
      return [];
    }
  },

  // ==========================================
  // Saved / Bookmarked Questions (DB + Offline Queue)
  // ==========================================

  getSavedQuestions: async (): Promise<SavedQuestionItem[]> => {
    try {
      const res = await apiClient.get<{ success: boolean; data: SavedQuestionItem[] }>(
        '/practice/saved'
      );
      const list = Array.isArray(res.data.data) ? res.data.data : [];
      useOfflinePracticeStore
        .getState()
        .setServerSavedIds(list.map((item) => item.question.id));
      return list;
    } catch {
      return [];
    }
  },

  toggleSavedQuestion: async (
    questionId: string,
    examId?: string,
    notes?: string
  ): Promise<{ saved: boolean }> => {
    const store = useOfflinePracticeStore.getState();
    const currentlySaved = store.savedQuestionIds.includes(questionId);
    const nextSaved = !currentlySaved;

    // Optimistic local state + offline queue persistence
    store.toggleSavedLocal(questionId, examId);

    try {
      if (nextSaved) {
        await apiClient.post('/practice/saved', { questionId, examId, notes });
      } else {
        await apiClient.delete(`/practice/saved/${questionId}`);
      }
      // Clean pending add/remove for this item if server accepted immediately
      const freshState = useOfflinePracticeStore.getState();
      freshState.setServerSavedIds(freshState.savedQuestionIds);
    } catch {
      // Remains safely inside pendingQueue for later sync
    }

    return { saved: nextSaved };
  },

  // ==========================================
  // Offline Batch Sync
  // ==========================================

  syncOffline: async (payload: OfflineSyncPayload) => {
    const res = await apiClient.post('/practice/sync', payload);
    return res.data.data;
  },

  flushPendingSync: async () => {
    return useOfflinePracticeStore
      .getState()
      .syncPendingActivity((payload) => practiceApi.syncOffline(payload));
  },

  // ==========================================
  // Past Entrance Exams & Timed Simulators
  // ==========================================

  getExams: async (params?: {
    gradeLevel?: number;
    stream?: string;
    subjectId?: string;
    year?: number;
    examType?: 'PAST_NATIONAL_EXAM' | 'FULL_MOCK_SIMULATOR';
  }): Promise<ExamSummary[]> => {
    try {
      const queryParams = {
        ...params,
        stream: params?.stream && params.stream !== 'ALL' ? params.stream : undefined,
      };
      const res = await apiClient.get<{ success: boolean; data: ExamSummary[] }>(
        '/practice/exams',
        { params: queryParams }
      );
      return Array.isArray(res.data.data) ? res.data.data : [];
    } catch {
      // Offline fallback: return ONLY downloaded exam packs that match active filters
      const downloaded = Object.values(useOfflinePracticeStore.getState().examPacks).map(
        (entry) => entry.pack.exam
      );
      return downloaded.filter((e) => {
        if (params?.examType && e.examType !== params.examType) return false;
        if (params?.gradeLevel && e.subject.grade?.level !== params.gradeLevel) return false;
        if (params?.subjectId && e.subject.id !== params.subjectId) return false;
        if (params?.year && e.year !== params.year) return false;
        if (
          params?.stream &&
          params.stream !== 'ALL' &&
          e.stream &&
          e.stream !== 'GENERAL' &&
          e.stream !== params.stream
        ) {
          return false;
        }
        return true;
      });
    }
  },

  getExamDetails: async (examId: string): Promise<ExamSummary> => {
    try {
      const res = await apiClient.get<{ success: boolean; data: ExamSummary }>(
        `/practice/exams/${examId}`
      );
      return res.data.data;
    } catch {
      const cached = useOfflinePracticeStore.getState().examPacks[examId];
      if (cached) return cached.pack.exam;
      throw new Error('Examination details unavailable while offline.');
    }
  },

  /**
   * INTERACTIVE STUDY MODE (§2 & §3):
   * Fetches the complete exam in one scrollable paper with resume state and strict no-spoilers until checked.
   */
  getExamInteractiveStudy: async (examId: string): Promise<InteractiveStudyPaper> => {
    try {
      const res = await apiClient.get<{ success: boolean; data: InteractiveStudyPaper }>(
        `/practice/exams/${examId}/study`
      );
      return res.data.data;
    } catch {
      return buildOfflineStudyPaper(examId);
    }
  },

  checkStudyQuestion: async (
    examId: string,
    payload: { questionId: string; selectedOptionId: string; timeSpentSec?: number }
  ): Promise<StudyCheckResult> => {
    const store = useOfflinePracticeStore.getState();

    try {
      const res = await apiClient.post<{ success: boolean; data: StudyCheckResult }>(
        `/practice/exams/${examId}/study/check`,
        payload
      );
      const data = res.data.data;
      const existing = store.localStudyProgress[examId];
      store.saveLocalStudyProgress(examId, {
        selectedAnswers: { ...(existing?.selectedAnswers || {}), [payload.questionId]: payload.selectedOptionId },
        checkedEvaluations: { ...(existing?.checkedEvaluations || {}), [payload.questionId]: data },
      });
      return data;
    } catch {
      const evalRes = store.evaluateOfflineQuestion(payload.questionId, payload.selectedOptionId);
      if (!evalRes) {
        throw new Error('Verified answer unavailable offline. Download the exam paper first.');
      }
      const studyCheck: StudyCheckResult = {
        ...evalRes,
        attemptId: null,
        checked: true,
      };
      const existing = store.localStudyProgress[examId];
      store.saveLocalStudyProgress(examId, {
        selectedAnswers: { ...(existing?.selectedAnswers || {}), [payload.questionId]: payload.selectedOptionId },
        checkedEvaluations: { ...(existing?.checkedEvaluations || {}), [payload.questionId]: studyCheck },
      });
      store.enqueueStudyCheck({
        examId,
        questionId: payload.questionId,
        selectedOptionId: payload.selectedOptionId,
        timeSpentSec: payload.timeSpentSec,
      });
      return studyCheck;
    }
  },

  updateStudyProgress: async (
    examId: string,
    payload: {
      lastQuestionIndex?: number;
      flagQuestionId?: string;
      isFlagged?: boolean;
      resetStudy?: boolean;
    }
  ) => {
    const store = useOfflinePracticeStore.getState();
    if (payload.resetStudy) {
      store.clearLocalStudyProgress(examId);
    } else {
      const existing = store.localStudyProgress[examId];
      let nextFlags = existing?.flaggedIds || [];
      if (payload.flagQuestionId && typeof payload.isFlagged === 'boolean') {
        nextFlags = payload.isFlagged
          ? Array.from(new Set([...nextFlags, payload.flagQuestionId]))
          : nextFlags.filter((id) => id !== payload.flagQuestionId);
      }
      store.saveLocalStudyProgress(examId, {
        lastQuestionIndex: payload.lastQuestionIndex ?? existing?.lastQuestionIndex ?? 0,
        flaggedIds: nextFlags,
      });
    }

    try {
      const res = await apiClient.patch(`/practice/exams/${examId}/study/progress`, payload);
      return res.data.data;
    } catch {
      return { updated: true, offline: true };
    }
  },

  /**
   * Download complete exam paper + verified explanations + PNG diagrams/formulas for offline study or CBT.
   */
  downloadExamPack: async (examId: string): Promise<OfflineExamDownloadPack> => {
    const res = await apiClient.get<{ success: boolean; data: OfflineExamDownloadPack }>(
      `/practice/exams/${examId}/download`
    );
    const pack = res.data.data;
    await useOfflinePracticeStore.getState().cacheExamPack(pack);
    return pack;
  },

  /**
   * SIMULATED EXAM MODE (§3):
   * Clean test booklet — NEVER exposes answers or explanations before submission.
   */
  startExam: async (examId: string): Promise<ExamBooklet> => {
    try {
      const res = await apiClient.post<{ success: boolean; data: ExamBooklet }>(
        `/practice/exams/${examId}/start`
      );
      return res.data.data;
    } catch {
      const cached = useOfflinePracticeStore.getState().examPacks[examId];
      if (!cached) {
        throw new Error('This examination is not downloaded for offline simulation yet.');
      }
      const { pack } = cached;
      return {
        examId: pack.exam.id,
        title: pack.exam.title,
        code: pack.exam.code,
        year: pack.exam.year,
        roundLabel: pack.exam.roundLabel,
        examType: pack.exam.examType,
        stream: pack.exam.stream,
        durationMinutes: pack.exam.durationMinutes,
        totalMarks: pack.exam.totalMarks,
        passMarks: pack.exam.passMarks,
        instructions: pack.exam.instructions,
        originalPdfUrl: pack.exam.originalPdfUrl,
        answerPdfUrl: pack.exam.answerPdfUrl,
        subject: {
          id: pack.exam.subject.id,
          name: pack.exam.subject.name,
          code: pack.exam.subject.code,
          colorHex: pack.exam.subject.colorHex,
        },
        // Strictly omit answers & explanations in SIMULATED_EXAM booklet
        questions: pack.questions.map((q) => ({
          index: q.index,
          questionNumber: q.questionNumber,
          id: q.id,
          sectionTitle: q.sectionTitle,
          passageText: q.passageText,
          prompt: q.prompt,
          imageUrl: q.imageUrl,
          diagramAssetsJson: q.diagramAssetsJson,
          difficulty: q.difficulty,
          practiceLevel: q.practiceLevel,
          marks: q.marks,
          topicTitle: q.topicTitle ?? undefined,
          sourceType: q.sourceType,
          sourceDocument: q.sourceDocument,
          options: q.options.map((o) => ({ id: o.id, label: o.label, text: o.text })),
        })),
      };
    }
  },

  submitExam: async (
    examId: string,
    payload: {
      totalTimeSpentSec: number;
      clientSyncId?: string;
      answers: Array<{
        questionId: string;
        selectedOptionId?: string;
        timeSpentSec?: number;
        isFlagged?: boolean;
      }>;
    }
  ): Promise<ExamScorecard> => {
    const syncId = payload.clientSyncId || createClientSyncId('exam');
    const body = { ...payload, clientSyncId: syncId };

    try {
      const res = await apiClient.post<{ success: boolean; data: ExamScorecard }>(
        `/practice/exams/${examId}/submit`,
        body
      );
      return res.data.data;
    } catch {
      const cached = useOfflinePracticeStore.getState().examPacks[examId];
      if (!cached) {
        throw new Error('Cannot grade offline examination without downloaded pack.');
      }
      const { pack } = cached;
      const ansMap = new Map(payload.answers.map((a) => [a.questionId, a]));
      const topicStats = new Map<string, { total: number; correct: number }>();

      let earnedScore = 0;
      let maxScore = 0;
      let correctCount = 0;

      const reviewItems: ExamReviewItem[] = pack.questions.map((q, idx) => {
        const sub = ansMap.get(q.id);
        const correctOpt = q.options.find((o) => o.isCorrect);
        const isCorrect = Boolean(correctOpt && sub?.selectedOptionId === correctOpt.id);
        const marks = q.marks || 1;
        maxScore += marks;
        if (isCorrect) {
          earnedScore += marks;
          correctCount += 1;
        }

        const tName = q.topicTitle || pack.exam.subject.name;
        const currT = topicStats.get(tName) || { total: 0, correct: 0 };
        currT.total += 1;
        if (isCorrect) currT.correct += 1;
        topicStats.set(tName, currT);

        return {
          number: idx + 1,
          questionId: q.id,
          prompt: q.prompt,
          imageUrl: q.imageUrl,
          diagramAssetsJson: q.diagramAssetsJson,
          difficulty: q.difficulty,
          topicTitle: tName,
          sourceType: q.sourceType,
          sourceDocument: q.sourceDocument,
          sourceExplanationDoc: q.sourceExplanationDoc,
          sourcePageNumber: q.sourcePageNumber,
          explanationPageNumber: q.explanationPageNumber,
          textbookReference: q.textbookReference,
          learningObjective: q.learningObjective,
          prerequisiteTopicIds: q.prerequisiteTopicIds,
          marks,
          awardedMarks: isCorrect ? marks : 0,
          selectedOptionId: sub?.selectedOptionId || null,
          correctOptionId: correctOpt?.id || null,
          correctOptionLabel: correctOpt?.label || null,
          isCorrect,
          timeSpentSec: sub?.timeSpentSec || 0,
          explanation: q.explanation,
          stepByStepExplanation: q.stepByStepExplanation,
          simplifiedExplanation: q.simplifiedExplanation,
          options: q.options.map((o) => ({
            id: o.id,
            label: o.label,
            text: o.text,
            isCorrect: o.isCorrect,
          })),
        };
      });

      const pct = maxScore > 0 ? Math.round((earnedScore / maxScore) * 100) : 0;
      const passed = pct >= 50;
      const topicBreakdown: ExamTopicBreakdown[] = Array.from(topicStats.entries()).map(
        ([topic, st]) => ({
          topic,
          total: st.total,
          correct: st.correct,
          percentage: st.total > 0 ? Math.round((st.correct / st.total) * 100) : 0,
        })
      );

      useOfflinePracticeStore.getState().enqueueExamSubmission({
        examId,
        clientSyncId: syncId,
        totalTimeSpentSec: payload.totalTimeSpentSec,
        answers: payload.answers,
      });

      return {
        attemptId: null,
        examId,
        examTitle: pack.exam.title,
        subjectName: pack.exam.subject.name,
        score: earnedScore,
        maxScore,
        percentage: pct,
        passed,
        qualificationLevel:
          pct >= 80
            ? 'Highly Competitive (Top University Programs)'
            : passed
            ? 'University Entrance Qualified'
            : 'Below Benchmark — Target Review Recommended',
        qualificationBadge: pct >= 80 ? 'Exceptional' : passed ? 'Qualified' : 'Needs Review',
        correctCount,
        totalQuestions: pack.questions.length,
        timeSpentSec: payload.totalTimeSpentSec,
        topicBreakdown,
        reviewItems,
      };
    }
  },

  getExamAttemptReview: async (attemptId: string): Promise<ExamScorecard> => {
    const res = await apiClient.get<{ success: boolean; data: ExamScorecard }>(
      `/practice/exams/attempts/${attemptId}/review`
    );
    return res.data.data;
  },

  getUserExamHistory: async (): Promise<ExamAttemptHistoryItem[]> => {
    try {
      const res = await apiClient.get<{ success: boolean; data: ExamAttemptHistoryItem[] }>(
        '/practice/exams/user/history'
      );
      return Array.isArray(res.data.data) ? res.data.data : [];
    } catch {
      return [];
    }
  },
};
