// Practice & Past Entrance Examinations Hub — Strict Subject/Grade/Source Filtering & Primary Interactive Study

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '../../src/components/common/ScreenContainer';
import { useThemeStore } from '../../src/store/useThemeStore';
import { useAuthStore } from '../../src/store/useAuthStore';
import { usePracticeStore } from '../../src/store/usePracticeStore';
import {
  buildPracticeFilterKey,
  useOfflinePracticeStore,
} from '../../src/store/useOfflinePracticeStore';
import {
  useSubjectsQuery,
  useSubjectDetailsQuery,
} from '../../src/features/curriculum/hooks/useCurriculum';
import {
  ExamSummary,
  PracticeStyleLevel,
  QuestionSourceType,
  practiceApi,
} from '../../src/services/api/practiceApi';
import { formatMathText } from '../../src/utils/mathFormat';
import { Theme } from '../../src/theme';

type HubTab = 'topic' | 'past_exam' | 'saved_mistakes' | 'mock_exam';

const GRADES = [9, 10, 11, 12];

const STREAM_OPTIONS = [
  { key: 'ALL', label: 'All Streams' },
  { key: 'NATURAL_SCIENCE', label: 'Natural Science' },
  { key: 'SOCIAL_SCIENCE', label: 'Social Science' },
] as const;

const SOURCE_OPTIONS: Array<{ key: QuestionSourceType | 'ALL'; label: string }> = [
  { key: 'ALL', label: 'All Sources' },
  { key: 'TEXTBOOK_EXERCISE', label: 'MoE Textbook' },
  { key: 'PAST_ENTRANCE_EXAM', label: 'Past EUEE' },
  { key: 'AI_GENERATED', label: 'AI Practice' },
];

const LEVEL_OPTIONS: Array<{ key: PracticeStyleLevel | 'ALL'; label: string }> = [
  { key: 'ALL', label: 'All Levels' },
  { key: 'FOUNDATION', label: 'Foundation' },
  { key: 'APPLICATION', label: 'Application' },
  { key: 'ENTRANCE_STYLE', label: 'Entrance Style' },
];

export default function PracticeHubScreen() {
  const { theme } = useThemeStore();
  const user = useAuthStore((s) => s.user);
  const { toggleSaveQuestion } = usePracticeStore();
  const routeParams = useLocalSearchParams<{ tab?: string }>();

  const initialTab: HubTab =
    routeParams.tab === 'past_exam' ||
    routeParams.tab === 'saved_mistakes' ||
    routeParams.tab === 'mock_exam' ||
    routeParams.tab === 'topic'
      ? routeParams.tab
      : 'topic';

  const [activeTab, setActiveTab] = useState<HubTab>(initialTab);

  // Sync deep-link param changes (e.g. Home -> Entrance Exams CTA)
  useEffect(() => {
    if (
      routeParams.tab === 'past_exam' ||
      routeParams.tab === 'saved_mistakes' ||
      routeParams.tab === 'mock_exam' ||
      routeParams.tab === 'topic'
    ) {
      setActiveTab(routeParams.tab);
    }
  }, [routeParams.tab]);

  // Curriculum Selection State (Topic Quiz Builder)
  const [selectedGrade, setSelectedGrade] = useState<number>(user?.gradeLevel || 12);
  const [selectedStream, setSelectedStream] = useState<'ALL' | 'NATURAL_SCIENCE' | 'SOCIAL_SCIENCE'>(
    user?.stream === 'NATURAL_SCIENCE' || user?.stream === 'SOCIAL_SCIENCE'
      ? user.stream
      : 'NATURAL_SCIENCE'
  );
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);
  const [selectedChapterId, setSelectedChapterId] = useState<string | null>(null);
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);
  const [selectedSource, setSelectedSource] = useState<QuestionSourceType | 'ALL'>('ALL');
  const [selectedLevel, setSelectedLevel] = useState<PracticeStyleLevel | 'ALL'>('ALL');

  // Past Exams Filters
  const [examStreamFilter, setExamStreamFilter] = useState<'ALL' | 'NATURAL_SCIENCE' | 'SOCIAL_SCIENCE'>('ALL');
  const [examYearFilter, setExamYearFilter] = useState<number | null>(null);
  const [examSubjectFilter, setExamSubjectFilter] = useState<string>('ALL');

  // Offline Store Subscriptions
  const cachedExamPacks = useOfflinePracticeStore((s) => s.examPacks);
  const cachedPracticePacks = useOfflinePracticeStore((s) => s.practicePacks);
  const savedQuestionIds = useOfflinePracticeStore((s) => s.savedQuestionIds);
  const getPendingCount = useOfflinePracticeStore((s) => s.getPendingCount);
  const removeExamPack = useOfflinePracticeStore((s) => s.removeExamPack);
  const removePracticePack = useOfflinePracticeStore((s) => s.removePracticePack);

  const [downloadingExamId, setDownloadingExamId] = useState<string | null>(null);
  const [downloadingPracticePack, setDownloadingPracticePack] = useState(false);
  const [syncingOffline, setSyncingOffline] = useState(false);

  const streamParamForCurriculum =
    selectedGrade >= 11 && selectedStream !== 'ALL' ? selectedStream : null;

  // Dynamic Curriculum Queries
  const { data: subjects = [], isLoading: loadingSubjects } = useSubjectsQuery(
    selectedGrade,
    streamParamForCurriculum
  );

  // Auto-select valid subject when grade/stream shifts; reset stale chapter/topic immediately
  useEffect(() => {
    if (subjects.length === 0) {
      setSelectedSubjectId(null);
      setSelectedChapterId(null);
      setSelectedTopicId(null);
      return;
    }
    const stillValid = subjects.some((s) => (s.id || s.code) === selectedSubjectId);
    if (!stillValid) {
      setSelectedSubjectId(subjects[0].id || subjects[0].code || null);
      setSelectedChapterId(null);
      setSelectedTopicId(null);
    }
  }, [subjects, selectedSubjectId]);

  const { data: subjectDetails, isLoading: loadingChapters } =
    useSubjectDetailsQuery(selectedSubjectId);

  const selectedSubjectObj = useMemo(
    () => subjects.find((s) => (s.id || s.code) === selectedSubjectId) || null,
    [subjects, selectedSubjectId]
  );

  const chapters = useMemo(
    () => subjectDetails?.chapters || [],
    [subjectDetails]
  );

  const topicsForSelectedChapter = useMemo(() => {
    if (!selectedChapterId) return [];
    const ch = chapters.find((c) => c.id === selectedChapterId);
    return ch?.topics || [];
  }, [chapters, selectedChapterId]);

  const selectedTopicObj = useMemo(
    () => topicsForSelectedChapter.find((t) => t.id === selectedTopicId) || null,
    [topicsForSelectedChapter, selectedTopicId]
  );

  // Live Verified Question Count Query
  const availabilityFilters = useMemo(
    () => ({
      gradeLevel: selectedGrade,
      stream: selectedGrade >= 11 && selectedStream !== 'ALL' ? selectedStream : undefined,
      subjectId: selectedSubjectId || undefined,
      chapterId: selectedChapterId || undefined,
      topicId: selectedTopicId || undefined,
      sourceType: selectedSource === 'ALL' ? undefined : selectedSource,
      practiceLevel: selectedLevel === 'ALL' ? undefined : selectedLevel,
    }),
    [
      selectedGrade,
      selectedStream,
      selectedSubjectId,
      selectedChapterId,
      selectedTopicId,
      selectedSource,
      selectedLevel,
    ]
  );

  const { data: availability, isLoading: loadingAvailability } = useQuery({
    queryKey: ['practice-availability', availabilityFilters],
    queryFn: () => practiceApi.getFilterAvailability(availabilityFilters),
    enabled: Boolean(selectedSubjectId),
  });

  // Exams Query
  const {
    data: examsList = [],
    isLoading: loadingExams,
    refetch: refetchExams,
  } = useQuery({
    queryKey: ['practice-exams', examStreamFilter, examYearFilter],
    queryFn: () =>
      practiceApi.getExams({
        stream: examStreamFilter === 'ALL' ? undefined : examStreamFilter,
        year: examYearFilter || undefined,
      }),
  });

  // History & Saved Queries
  const { data: practiceHistory = [], refetch: refetchHistory } = useQuery({
    queryKey: ['practice-history'],
    queryFn: () => practiceApi.getUserHistory(),
    enabled: Boolean(user),
  });

  const { data: examHistory = [], refetch: refetchExamHistory } = useQuery({
    queryKey: ['exam-history'],
    queryFn: () => practiceApi.getUserExamHistory(),
    enabled: Boolean(user),
  });

  const { data: savedQuestions = [], refetch: refetchSaved } = useQuery({
    queryKey: ['saved-questions'],
    queryFn: () => practiceApi.getSavedQuestions(),
    enabled: activeTab === 'saved_mistakes',
  });

  const pastExams = useMemo(() => {
    const raw = examsList.filter((e) => e.examType !== 'FULL_MOCK_SIMULATOR');
    if (examSubjectFilter === 'ALL') return raw;
    return raw.filter((e) => e.subject.name === examSubjectFilter);
  }, [examsList, examSubjectFilter]);

  const examSubjectOptions = useMemo(() => {
    const names = new Set<string>();
    examsList
      .filter((e) => e.examType !== 'FULL_MOCK_SIMULATOR')
      .forEach((e) => names.add(e.subject.name));
    return ['ALL', ...Array.from(names).sort()];
  }, [examsList]);

  const examYears = useMemo(() => {
    const yrs = new Set<number>();
    examsList.forEach((e) => {
      if (e.year) yrs.add(e.year);
    });
    return Array.from(yrs).sort((a, b) => b - a);
  }, [examsList]);

  const mockExams = useMemo(
    () => examsList.filter((e) => e.examType === 'FULL_MOCK_SIMULATOR'),
    [examsList]
  );

  const handleSelectGrade = (grade: number) => {
    setSelectedGrade(grade);
    setSelectedSubjectId(null);
    setSelectedChapterId(null);
    setSelectedTopicId(null);
  };

  const handleSelectStream = (st: 'ALL' | 'NATURAL_SCIENCE' | 'SOCIAL_SCIENCE') => {
    setSelectedStream(st);
    setSelectedSubjectId(null);
    setSelectedChapterId(null);
    setSelectedTopicId(null);
  };

  const handleSelectSubject = (subjId: string) => {
    setSelectedSubjectId(subjId);
    setSelectedChapterId(null);
    setSelectedTopicId(null);
  };

  const handleSelectChapter = (chapId: string | null) => {
    setSelectedChapterId(chapId);
    setSelectedTopicId(null);
  };

  const handleStartFilteredPractice = () => {
    if (!selectedSubjectObj) {
      Alert.alert('Select a Subject', 'Please choose a grade and subject first.');
      return;
    }

    router.push({
      pathname: '/practice/session',
      params: {
        gradeLevel: String(selectedGrade),
        stream: selectedGrade >= 11 && selectedStream !== 'ALL' ? selectedStream : undefined,
        subjectId: selectedSubjectObj.id,
        subjectName: selectedSubjectObj.name,
        ...(selectedChapterId ? { chapterId: selectedChapterId } : {}),
        ...(selectedTopicId ? { topicId: selectedTopicId } : {}),
        ...(selectedTopicObj ? { topicTitle: selectedTopicObj.title } : {}),
        ...(selectedSource !== 'ALL' ? { sourceType: selectedSource } : {}),
        ...(selectedLevel !== 'ALL' ? { practiceLevel: selectedLevel } : {}),
        limit: '15',
        fresh: String(Date.now()),
      },
    });
  };

  const handleDownloadPracticePack = async () => {
    if (!selectedSubjectObj || downloadingPracticePack) return;
    setDownloadingPracticePack(true);
    try {
      const label = `Grade ${selectedGrade} • ${selectedSubjectObj.name}${
        selectedTopicObj ? ` • ${selectedTopicObj.title}` : ''
      }`;
      const pack = await practiceApi.downloadPracticePack({
        ...availabilityFilters,
        limit: 80,
        label,
      });
      Alert.alert(
        'Offline Pack Ready',
        `Saved ${pack.questionCount} verified ${selectedSubjectObj.name} questions for offline study.`
      );
    } catch (err: any) {
      Alert.alert('Download Failed', err?.message || 'Check your connection and retry.');
    } finally {
      setDownloadingPracticePack(false);
    }
  };

  const handleDownloadExamOffline = async (exam: ExamSummary) => {
    if (downloadingExamId) return;
    setDownloadingExamId(exam.id);
    try {
      const pack = await practiceApi.downloadExamPack(exam.id);
      Alert.alert(
        'Exam Saved Offline',
        `"${exam.title}" (${pack.questions.length} Qs + verified solutions + diagrams) is now available offline.`
      );
    } catch (err: any) {
      Alert.alert('Download Failed', err?.message || 'Unable to download this exam right now.');
    } finally {
      setDownloadingExamId(null);
    }
  };

  const handleSyncOfflineNow = async () => {
    if (syncingOffline) return;
    setSyncingOffline(true);
    try {
      const res = await practiceApi.flushPendingSync();
      if (res.synced) {
        Alert.alert(
          'Sync Complete',
          res.count > 0
            ? `Synchronized ${res.count} offline practice & exam updates.`
            : 'Everything is already up to date.'
        );
        void refetchHistory();
        void refetchExamHistory();
        void refetchSaved();
      } else {
        Alert.alert('Sync Deferred', res.error || 'Connect to sync offline progress.');
      }
    } finally {
      setSyncingOffline(false);
    }
  };

  const onRefreshAll = useCallback(async () => {
    await Promise.all([refetchExams(), refetchHistory(), refetchExamHistory(), refetchSaved()]);
  }, [refetchExams, refetchHistory, refetchExamHistory, refetchSaved]);

  const currentPracticePackCached = selectedSubjectObj
    ? Boolean(
        cachedPracticePacks[
          buildPracticeFilterKey({
            gradeLevel: selectedGrade,
            stream: selectedGrade >= 11 && selectedStream !== 'ALL' ? selectedStream : undefined,
            subjectId: selectedSubjectObj.id,
            chapterId: selectedChapterId || undefined,
            topicId: selectedTopicId || undefined,
            sourceType: selectedSource === 'ALL' ? undefined : selectedSource,
            practiceLevel: selectedLevel === 'ALL' ? undefined : selectedLevel,
          })
        ]
      )
    : false;

  const pendingSyncCount = getPendingCount();
  const styles = createStyles(theme);

  return (
    <ScreenContainer>
      {/* Top Title + Analytics Shortcut */}
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>Practice & Exam Hub</Text>
          <Text style={styles.headerSub}>
            Curriculum-aligned drills & authentic Ethiopian EUEE booklets
          </Text>
        </View>
        <Pressable
          style={styles.analyticsChip}
          onPress={() => router.push('/analytics')}
        >
          <Ionicons name="analytics-outline" size={16} color={theme.colors.primary} />
          <Text style={styles.analyticsChipText}>Progress</Text>
        </Pressable>
      </View>

      {/* Hub Navigation Tabs */}
      <View style={styles.tabsWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsRow}
        >
          {(
            [
              { key: 'topic', label: 'Practice Quiz', icon: 'layers-outline' },
              { key: 'past_exam', label: `Past Exams (${examsList.filter((e) => e.examType !== 'FULL_MOCK_SIMULATOR').length})`, icon: 'school-outline' },
              { key: 'saved_mistakes', label: `Saved (${savedQuestionIds.length})`, icon: 'bookmark-outline' },
              { key: 'mock_exam', label: 'Timed Mock', icon: 'timer-outline' },
            ] as Array<{ key: HubTab; label: string; icon: any }>
          ).map((t) => {
            const active = activeTab === t.key;
            return (
              <Pressable
                key={t.key}
                style={[styles.tabPill, active && styles.tabPillActive]}
                onPress={() => setActiveTab(t.key)}
              >
                <Ionicons
                  name={t.icon}
                  size={15}
                  color={active ? '#FFFFFF' : theme.colors.textSecondary}
                />
                <Text style={[styles.tabPillText, active && styles.tabPillTextActive]}>
                  {t.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={false} onRefresh={onRefreshAll} />
        }
      >
        {/* ============================================================
            TAB 1: STRICT SUBJECT/GRADE/TOPIC/SOURCE PRACTICE BUILDER
           ============================================================ */}
        {activeTab === 'topic' && (
          <View style={styles.sectionStack}>
            {/* Step 1: Grade Selector */}
            <View style={styles.filterBlock}>
              <Text style={styles.filterLabel}>1. Select Grade</Text>
              <View style={styles.pillRowWrap}>
                {GRADES.map((g) => {
                  const active = selectedGrade === g;
                  return (
                    <Pressable
                      key={g}
                      style={[styles.choicePill, active && styles.choicePillActive]}
                      onPress={() => handleSelectGrade(g)}
                    >
                      <Text style={[styles.choiceText, active && styles.choiceTextActive]}>
                        Grade {g}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Step 1b: Stream Selector (Grades 11 & 12) */}
            {selectedGrade >= 11 && (
              <View style={styles.filterBlock}>
                <Text style={styles.filterLabel}>Stream (Grade {selectedGrade})</Text>
                <View style={styles.pillRowWrap}>
                  {STREAM_OPTIONS.map((st) => {
                    const active = selectedStream === st.key;
                    return (
                      <Pressable
                        key={st.key}
                        style={[styles.choicePill, active && styles.choicePillActive]}
                        onPress={() => handleSelectStream(st.key)}
                      >
                        <Text style={[styles.choiceText, active && styles.choiceTextActive]}>
                          {st.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            )}

            {/* Step 2: Subject Selector */}
            <View style={styles.filterBlock}>
              <Text style={styles.filterLabel}>2. Select Subject</Text>
              {loadingSubjects ? (
                <ActivityIndicator size="small" color={theme.colors.primary} />
              ) : (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.horizontalPills}
                >
                  {subjects.map((sub) => {
                    const subId = sub.id || sub.code;
                    const active = selectedSubjectId === subId;
                    const accent =
                      (theme.colors.subjects as Record<string, string>)[sub.themeKey] ||
                      theme.colors.primary;
                    return (
                      <Pressable
                        key={subId}
                        style={[
                          styles.subjectCardPill,
                          active && {
                            backgroundColor: accent,
                            borderColor: accent,
                          },
                        ]}
                        onPress={() => handleSelectSubject(subId)}
                      >
                        <Text
                          style={[
                            styles.subjectCardText,
                            active && { color: '#FFFFFF' },
                          ]}
                        >
                          {sub.name}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              )}
            </View>

            {/* Step 3: Chapter & Topic Refinement */}
            {selectedSubjectObj && (
              <View style={styles.filterBlock}>
                <Text style={styles.filterLabel}>
                  3. Chapter & Topic ({selectedSubjectObj.name})
                </Text>
                {loadingChapters ? (
                  <ActivityIndicator size="small" color={theme.colors.primary} />
                ) : (
                  <>
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={styles.horizontalPills}
                    >
                      <Pressable
                        style={[
                          styles.choicePill,
                          !selectedChapterId && styles.choicePillActive,
                        ]}
                        onPress={() => handleSelectChapter(null)}
                      >
                        <Text
                          style={[
                            styles.choiceText,
                            !selectedChapterId && styles.choiceTextActive,
                          ]}
                        >
                          All Chapters
                        </Text>
                      </Pressable>
                      {chapters.map((ch) => {
                        const active = selectedChapterId === ch.id;
                        return (
                          <Pressable
                            key={ch.id}
                            style={[styles.choicePill, active && styles.choicePillActive]}
                            onPress={() => handleSelectChapter(ch.id)}
                          >
                            <Text
                              style={[
                                styles.choiceText,
                                active && styles.choiceTextActive,
                              ]}
                            >
                              Ch {ch.number}: {ch.title}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </ScrollView>

                    {topicsForSelectedChapter.length > 0 && (
                      <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={[styles.horizontalPills, { marginTop: 8 }]}
                      >
                        <Pressable
                          style={[
                            styles.choicePill,
                            !selectedTopicId && styles.choicePillActive,
                          ]}
                          onPress={() => setSelectedTopicId(null)}
                        >
                          <Text
                            style={[
                              styles.choiceText,
                              !selectedTopicId && styles.choiceTextActive,
                            ]}
                          >
                            All Topics
                          </Text>
                        </Pressable>
                        {topicsForSelectedChapter.map((top) => {
                          const active = selectedTopicId === top.id;
                          return (
                            <Pressable
                              key={top.id}
                              style={[styles.choicePill, active && styles.choicePillActive]}
                              onPress={() => setSelectedTopicId(top.id)}
                            >
                              <Text
                                style={[
                                  styles.choiceText,
                                  active && styles.choiceTextActive,
                                ]}
                              >
                                {top.title}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </ScrollView>
                    )}
                  </>
                )}
              </View>
            )}

            {/* Step 4: Question Source & Depth Level */}
            <View style={styles.filterBlock}>
              <Text style={styles.filterLabel}>4. Question Source</Text>
              <View style={styles.pillRowWrap}>
                {SOURCE_OPTIONS.map((opt) => {
                  const active = selectedSource === opt.key;
                  const countVal =
                    opt.key === 'ALL'
                      ? Object.values(availability?.bySource || {}).reduce((a, b) => a + b, 0)
                      : availability?.bySource?.[opt.key] || 0;
                  return (
                    <Pressable
                      key={opt.key}
                      style={[styles.choicePill, active && styles.choicePillActive]}
                      onPress={() => setSelectedSource(opt.key)}
                    >
                      <Text style={[styles.choiceText, active && styles.choiceTextActive]}>
                        {opt.label}
                        {availability ? ` (${countVal})` : ''}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={[styles.filterLabel, { marginTop: 12 }]}>5. Difficulty Level</Text>
              <View style={styles.pillRowWrap}>
                {LEVEL_OPTIONS.map((lvl) => {
                  const active = selectedLevel === lvl.key;
                  return (
                    <Pressable
                      key={lvl.key}
                      style={[styles.choicePill, active && styles.choicePillActive]}
                      onPress={() => setSelectedLevel(lvl.key)}
                    >
                      <Text style={[styles.choiceText, active && styles.choiceTextActive]}>
                        {lvl.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Launch Card */}
            <View style={styles.launchCard}>
              <View style={styles.launchInfoRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.launchTitle}>
                    {selectedSubjectObj
                      ? `Grade ${selectedGrade} • ${selectedSubjectObj.name}`
                      : 'Choose Subject'}
                  </Text>
                  <Text style={styles.launchSub}>
                    {loadingAvailability
                      ? 'Checking matching verified questions…'
                      : `${availability?.totalMatching ?? 0} verified matching questions`}
                  </Text>
                </View>

                <Pressable
                  style={styles.downloadPackBtn}
                  onPress={handleDownloadPracticePack}
                  disabled={!selectedSubjectObj || downloadingPracticePack}
                >
                  {downloadingPracticePack ? (
                    <ActivityIndicator size="small" color={theme.colors.primary} />
                  ) : (
                    <>
                      <Ionicons
                        name={currentPracticePackCached ? 'cloud-done' : 'cloud-download-outline'}
                        size={17}
                        color={
                          currentPracticePackCached
                            ? theme.colors.success
                            : theme.colors.primary
                        }
                      />
                      <Text style={styles.downloadPackText}>
                        {currentPracticePackCached ? 'Offline' : 'Save Set'}
                      </Text>
                    </>
                  )}
                </Pressable>
              </View>

              <Pressable
                style={[
                  styles.startPracticeBtn,
                  !selectedSubjectObj && { opacity: 0.5 },
                ]}
                onPress={handleStartFilteredPractice}
                disabled={!selectedSubjectObj}
              >
                <Ionicons name="play" size={18} color="#FFFFFF" />
                <Text style={styles.startPracticeBtnText}>
                  Start Practice Quiz →
                </Text>
              </Pressable>
            </View>

            {/* Real Recent Activity */}
            {(practiceHistory.length > 0 || examHistory.length > 0) && (
              <View style={styles.historyBlock}>
                <Text style={styles.sectionHeading}>Your Recent Practice & Study</Text>
                {practiceHistory.slice(0, 3).map((h) => (
                  <View key={h.id} style={styles.historyRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.historyTitle}>
                        {h.gradeLevel ? `Grade ${h.gradeLevel} • ` : ''}
                        {h.subjectName}
                      </Text>
                      <Text style={styles.historySub} numberOfLines={1}>
                        {h.topicTitle || 'Subject Practice'} • {h.score}/{h.maxScore}
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.scoreBadge,
                        {
                          backgroundColor:
                            h.percentage >= 60 ? '#DCFCE7' : '#FEF3C7',
                        },
                      ]}
                    >
                      <Text
                        style={{
                          fontSize: 12,
                          fontWeight: '800',
                          color: h.percentage >= 60 ? '#15803D' : '#B45309',
                        }}
                      >
                        {h.percentage}%
                      </Text>
                    </View>
                  </View>
                ))}
                {examHistory.slice(0, 3).map((eh) => (
                  <Pressable
                    key={eh.id}
                    style={styles.historyRow}
                    onPress={() =>
                      eh.mode === 'INTERACTIVE_STUDY'
                        ? router.push(`/exam/study/${eh.examId}` as any)
                        : router.push(`/exam/${eh.examId}` as any)
                    }
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={styles.historyTitle} numberOfLines={1}>
                        {eh.examTitle}
                      </Text>
                      <Text style={styles.historySub}>
                        {eh.mode === 'INTERACTIVE_STUDY' ? 'Interactive Study' : 'Timed Exam'} •{' '}
                        {eh.answeredCount} answered
                      </Text>
                    </View>
                    <Text style={[styles.scoreBadge, styles.modeTag]}>
                      {eh.percentage}%
                    </Text>
                  </Pressable>
                ))}
              </View>
            )}
          </View>
        )}

        {/* ============================================================
            TAB 2: PAST NATIONAL ENTRANCE EXAMS (INTERACTIVE STUDY PRIMARY)
           ============================================================ */}
        {activeTab === 'past_exam' && (
          <View style={styles.sectionStack}>
            <View style={styles.pastExamsHero}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <Ionicons name="school" size={18} color={theme.colors.primary} />
                <Text style={styles.pastExamsHeroTitle}>National Entrance Examinations</Text>
              </View>
              <Text style={styles.pastExamsHeroText}>
                Practice authentic EUEE papers with instant verified explanations in Interactive Study mode or test yourself in Simulate Exam mode.
              </Text>
            </View>

            {/* Stream Filter */}
            <View style={styles.pillRowWrap}>
              {STREAM_OPTIONS.map((st) => {
                const active = examStreamFilter === st.key;
                return (
                  <Pressable
                    key={st.key}
                    style={[styles.choicePill, active && styles.choicePillActive]}
                    onPress={() => setExamStreamFilter(st.key)}
                  >
                    <Text style={[styles.choiceText, active && styles.choiceTextActive]}>
                      {st.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Year Filter */}
            {examYears.length > 0 && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.horizontalPills}
              >
                <Pressable
                  style={[
                    styles.choicePill,
                    !examYearFilter && styles.choicePillActive,
                  ]}
                  onPress={() => setExamYearFilter(null)}
                >
                  <Text
                    style={[
                      styles.choiceText,
                      !examYearFilter && styles.choiceTextActive,
                    ]}
                  >
                    All Years
                  </Text>
                </Pressable>
                {examYears.map((yr) => {
                  const active = examYearFilter === yr;
                  return (
                    <Pressable
                      key={yr}
                      style={[styles.choicePill, active && styles.choicePillActive]}
                      onPress={() => setExamYearFilter(yr)}
                    >
                      <Text style={[styles.choiceText, active && styles.choiceTextActive]}>
                        {yr} E.C.
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            )}

            {/* Subject Filter */}
            {examSubjectOptions.length > 1 && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.horizontalPills}
              >
                {examSubjectOptions.map((subName) => {
                  const active = examSubjectFilter === subName;
                  return (
                    <Pressable
                      key={subName}
                      style={[styles.choicePill, active && styles.choicePillActive]}
                      onPress={() => setExamSubjectFilter(subName)}
                    >
                      <Text style={[styles.choiceText, active && styles.choiceTextActive]}>
                        {subName === 'ALL' ? 'All Subjects' : subName}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            )}

            {loadingExams ? (
              <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginTop: 24 }} />
            ) : pastExams.length === 0 ? (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyCardText}>
                  No past exams match these filters (or download exams while online).
                </Text>
              </View>
            ) : (
              pastExams.map((exam) => {
                const isOfflineReady = Boolean(cachedExamPacks[exam.id]);
                const isDownloading = downloadingExamId === exam.id;

                return (
                  <View key={exam.id} style={styles.examCard}>
                    <View style={styles.examTopRow}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap', flex: 1 }}>
                        <View
                          style={[
                            styles.examSubjBadge,
                            {
                              backgroundColor: `${exam.subject.colorHex || theme.colors.primary}1A`,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.examSubjBadgeText,
                              { color: exam.subject.colorHex || theme.colors.primary },
                            ]}
                          >
                            {exam.subject.name}
                          </Text>
                        </View>

                        {exam.year ? (
                          <View style={styles.examYearBadge}>
                            <Text style={styles.examYearBadgeText}>{exam.year} E.C.</Text>
                          </View>
                        ) : null}

                        {exam.roundLabel ? (
                          <View style={styles.examRoundBadge}>
                            <Text style={styles.examRoundBadgeText}>{exam.roundLabel}</Text>
                          </View>
                        ) : null}
                      </View>

                      <Pressable
                        style={styles.offlineIconBtn}
                        onPress={() => handleDownloadExamOffline(exam)}
                        disabled={isDownloading}
                        accessibilityLabel="Download for offline study"
                      >
                        {isDownloading ? (
                          <ActivityIndicator size="small" color={theme.colors.primary} />
                        ) : (
                          <Ionicons
                            name={isOfflineReady ? 'cloud-done' : 'cloud-download-outline'}
                            size={20}
                            color={isOfflineReady ? theme.colors.success : theme.colors.textSecondary}
                          />
                        )}
                      </Pressable>
                    </View>

                    <Text style={styles.examTitle}>{exam.title}</Text>

                    <Text style={styles.examMeta}>
                      {exam.questionCount} Questions • {exam.durationMinutes} min •{' '}
                      {exam.stream === 'NATURAL_SCIENCE'
                        ? 'Natural Science'
                        : exam.stream === 'SOCIAL_SCIENCE'
                        ? 'Social Science'
                        : 'General'}
                      {isOfflineReady ? ' • Saved Offline' : ''}
                    </Text>

                    {/* Actions: Interactive Study Primary CTA + Simulate Exam Secondary (QP/Sol PDF buttons removed) */}
                    <View style={styles.examActionsRow}>
                      <Pressable
                        style={styles.primaryStudyCta}
                        onPress={() => router.push(`/exam/study/${exam.id}` as any)}
                      >
                        <Ionicons name="book" size={17} color="#FFFFFF" />
                        <Text style={styles.primaryStudyCtaText}>Interactive Study →</Text>
                      </Pressable>

                      <Pressable
                        style={styles.secondaryTimedBtn}
                        onPress={() => router.push(`/exam/${exam.id}` as any)}
                      >
                        <Ionicons name="timer-outline" size={16} color={theme.colors.textPrimary} />
                        <Text style={styles.secondaryTimedText}>Simulate</Text>
                      </Pressable>
                    </View>
                  </View>
                );
              })
            )}
          </View>
        )}

        {/* ============================================================
            TAB 3: SAVED QUESTIONS, MISTAKES & OFFLINE PACKS (§6 & §7)
           ============================================================ */}
        {activeTab === 'saved_mistakes' && (
          <View style={styles.sectionStack}>
            {/* Quick Revision Decks */}
            <View style={styles.revisionDecksRow}>
              <Pressable
                style={[styles.deckCard, { borderColor: `${theme.colors.warning}50` }]}
                onPress={() =>
                  router.push({
                    pathname: '/practice/session',
                    params: {
                      onlySaved: 'true',
                      subjectName: 'Saved Questions',
                      fresh: String(Date.now()),
                    },
                  })
                }
              >
                <Ionicons name="bookmark" size={24} color={theme.colors.warning} />
                <Text style={styles.deckTitle}>Practice Saved</Text>
                <Text style={styles.deckSub}>{savedQuestionIds.length} bookmarked</Text>
              </Pressable>

              <Pressable
                style={[styles.deckCard, { borderColor: `${theme.colors.error}50` }]}
                onPress={() =>
                  router.push({
                    pathname: '/practice/session',
                    params: {
                      onlyMistakes: 'true',
                      subjectName: 'Repeated Mistakes',
                      fresh: String(Date.now()),
                    },
                  })
                }
              >
                <Ionicons name="refresh-circle" size={24} color={theme.colors.error} />
                <Text style={styles.deckTitle}>Retry Mistakes</Text>
                <Text style={styles.deckSub}>Fix weak questions</Text>
              </Pressable>
            </View>

            {/* Offline Sync Card */}
            <View style={styles.syncCard}>
              <View style={{ flex: 1 }}>
                <Text style={styles.syncTitle}>Offline Activity Sync</Text>
                <Text style={styles.syncSub}>
                  {pendingSyncCount > 0
                    ? `${pendingSyncCount} local actions waiting to synchronize`
                    : 'All answers, bookmarks & scores synchronized'}
                </Text>
              </View>
              <Pressable
                style={styles.syncNowBtn}
                onPress={handleSyncOfflineNow}
                disabled={syncingOffline}
              >
                {syncingOffline ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.syncNowText}>Sync Now</Text>
                )}
              </Pressable>
            </View>

            {/* Downloaded Offline Packs Manager */}
            <Text style={styles.sectionHeading}>
              Downloaded Offline Packs ({Object.keys(cachedExamPacks).length + Object.keys(cachedPracticePacks).length})
            </Text>

            {Object.values(cachedExamPacks).map((entry) => (
              <View key={entry.pack.exam.id} style={styles.downloadedRow}>
                <Pressable
                  style={{ flex: 1 }}
                  onPress={() => router.push(`/exam/study/${entry.pack.exam.id}` as any)}
                >
                  <Text style={styles.downloadedTitle}>{entry.pack.exam.title}</Text>
                  <Text style={styles.downloadedSub}>
                    Exam Paper • {entry.pack.questions.length} Qs • Ready Offline
                  </Text>
                </Pressable>
                <Pressable onPress={() => removeExamPack(entry.pack.exam.id)} hitSlop={8}>
                  <Ionicons name="trash-outline" size={18} color={theme.colors.error} />
                </Pressable>
              </View>
            ))}

            {Object.values(cachedPracticePacks).map((entry) => (
              <View key={entry.filterKey} style={styles.downloadedRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.downloadedTitle}>{entry.label}</Text>
                  <Text style={styles.downloadedSub}>
                    Practice Set • {entry.pack.questionCount} Qs • Ready Offline
                  </Text>
                </View>
                <Pressable onPress={() => removePracticePack(entry.filterKey)} hitSlop={8}>
                  <Ionicons name="trash-outline" size={18} color={theme.colors.error} />
                </Pressable>
              </View>
            ))}

            {/* Bookmarked Questions List */}
            <Text style={styles.sectionHeading}>Saved Questions ({savedQuestions.length})</Text>
            {savedQuestions.length === 0 ? (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyCardText}>
                  Tap the bookmark icon on any Practice or Past Exam question to save it here for focused revision.
                </Text>
              </View>
            ) : (
              savedQuestions.map((s) => (
                <View key={s.savedId} style={styles.savedItemCard}>
                  <View style={styles.savedItemHeader}>
                    <Text style={styles.savedItemSubj}>
                      {s.question.topic?.chapter?.subject?.name || 'Exam Question'}
                      {s.question.examYear ? ` • ${s.question.examYear}` : ''}
                    </Text>
                    <Pressable onPress={() => toggleSaveQuestion(s.question.id)}>
                      <Ionicons name="bookmark" size={18} color={theme.colors.warning} />
                    </Pressable>
                  </View>
                  <Text style={styles.savedItemPrompt} numberOfLines={3}>
                    {formatMathText(s.question.prompt)}
                  </Text>
                </View>
              ))
            )}
          </View>
        )}

        {/* ============================================================
            TAB 4: FULL TIMED MOCK SIMULATORS (STRICTLY SEPARATED §3)
           ============================================================ */}
        {activeTab === 'mock_exam' && (
          <View style={styles.sectionStack}>
            <View style={[styles.infoBanner, { borderColor: `${theme.colors.warning}50` }]}>
              <Ionicons name="shield-checkmark-outline" size={20} color={theme.colors.warning} />
              <Text style={styles.infoBannerText}>
                <Text style={{ fontWeight: '800' }}>Simulated Exam Mode: </Text>
                Timed CBT environment. Official answers and detailed explanations remain locked until you submit the exam.
              </Text>
            </View>

            {loadingExams ? (
              <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginTop: 24 }} />
            ) : mockExams.length === 0 ? (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyCardText}>
                  No Full Mock Simulators available yet. Pull down to refresh.
                </Text>
              </View>
            ) : (
              mockExams.map((mock) => (
                <View key={mock.id} style={styles.examCard}>
                  <Text style={styles.examTitle}>{mock.title}</Text>
                  <Text style={styles.examMeta}>
                    {mock.questionCount} Questions • {mock.durationMinutes} Minutes •{' '}
                    {mock.stream === 'NATURAL_SCIENCE' ? 'Natural Science' : 'Social Science'}
                  </Text>
                  <Pressable
                    style={[styles.primaryStudyCta, { backgroundColor: '#1E293B', width: '100%', flex: 0 }]}
                    onPress={() => router.push(`/exam/${mock.id}` as any)}
                  >
                    <Ionicons name="play-circle" size={18} color="#FFFFFF" />
                    <Text style={styles.primaryStudyCtaText}>Enter Timed Simulation →</Text>
                  </Pressable>
                </View>
              ))
            )}
          </View>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingTop: 14,
      paddingBottom: 10,
      gap: 10,
    },
    headerTitle: {
      fontSize: 21,
      fontWeight: '800',
      color: theme.colors.textPrimary,
    },
    headerSub: {
      fontSize: 12,
      color: theme.colors.textSecondary,
      marginTop: 2,
    },
    analyticsChip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      paddingHorizontal: 12,
      paddingVertical: 7,
      borderRadius: 20,
      backgroundColor: `${theme.colors.primary}15`,
    },
    analyticsChipText: {
      fontSize: 12.5,
      fontWeight: '700',
      color: theme.colors.primary,
    },
    tabsWrapper: {
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
      paddingBottom: 10,
    },
    tabsRow: {
      paddingHorizontal: 16,
      gap: 8,
    },
    tabPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 13,
      paddingVertical: 8,
      borderRadius: 20,
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    tabPillActive: {
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.primary,
    },
    tabPillText: {
      fontSize: 12.5,
      fontWeight: '700',
      color: theme.colors.textSecondary,
    },
    tabPillTextActive: {
      color: '#FFFFFF',
    },
    scrollContent: {
      padding: 16,
      paddingBottom: 44,
    },
    sectionStack: {
      gap: 14,
    },
    filterBlock: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.lg,
      padding: 14,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    filterLabel: {
      fontSize: 13,
      fontWeight: '800',
      color: theme.colors.textPrimary,
      marginBottom: 8,
    },
    pillRowWrap: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    horizontalPills: {
      gap: 8,
    },
    choicePill: {
      paddingHorizontal: 12,
      paddingVertical: 7,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.background,
    },
    choicePillActive: {
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.primary,
    },
    choiceText: {
      fontSize: 12.5,
      fontWeight: '600',
      color: theme.colors.textPrimary,
    },
    choiceTextActive: {
      color: '#FFFFFF',
      fontWeight: '700',
    },
    subjectCardPill: {
      paddingHorizontal: 14,
      paddingVertical: 9,
      borderRadius: 12,
      borderWidth: 1.5,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.background,
    },
    subjectCardText: {
      fontSize: 13,
      fontWeight: '700',
      color: theme.colors.textPrimary,
    },
    launchCard: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.xl,
      padding: 16,
      borderWidth: 1.5,
      borderColor: `${theme.colors.primary}45`,
      gap: 12,
      ...theme.shadows.sm,
    },
    launchInfoRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    launchTitle: {
      fontSize: 15.5,
      fontWeight: '800',
      color: theme.colors.textPrimary,
    },
    launchSub: {
      fontSize: 12.5,
      color: theme.colors.primary,
      fontWeight: '600',
      marginTop: 2,
    },
    downloadPackBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      paddingHorizontal: 11,
      paddingVertical: 8,
      borderRadius: 10,
      backgroundColor: theme.colors.surfaceSubtle,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    downloadPackText: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.colors.textPrimary,
    },
    startPracticeBtn: {
      height: 48,
      borderRadius: 12,
      backgroundColor: theme.colors.primary,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
    },
    startPracticeBtnText: {
      fontSize: 15,
      fontWeight: '800',
      color: '#FFFFFF',
    },
    historyBlock: {
      gap: 8,
      marginTop: 4,
    },
    sectionHeading: {
      fontSize: 15,
      fontWeight: '800',
      color: theme.colors.textPrimary,
      marginBottom: 4,
    },
    historyRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      backgroundColor: theme.colors.surface,
      padding: 12,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    historyTitle: {
      fontSize: 13.5,
      fontWeight: '700',
      color: theme.colors.textPrimary,
    },
    historySub: {
      fontSize: 12,
      color: theme.colors.textSecondary,
      marginTop: 2,
    },
    scoreBadge: {
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 8,
    },
    modeTag: {
      backgroundColor: `${theme.colors.primary}15`,
      color: theme.colors.primary,
      fontSize: 12,
      fontWeight: '800',
      overflow: 'hidden',
    },
    infoBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      padding: 12,
      borderRadius: 12,
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: `${theme.colors.primary}40`,
    },
    infoBannerText: {
      flex: 1,
      fontSize: 12.5,
      lineHeight: 18,
      color: theme.colors.textSecondary,
    },
    examCard: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.xl,
      padding: 15,
      borderWidth: 1,
      borderColor: theme.colors.border,
      gap: 10,
      ...theme.shadows.sm,
    },
    examTopRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: 8,
    },
    examSubjBadge: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 8,
      flexShrink: 1,
    },
    examSubjBadgeText: {
      fontSize: 11.5,
      fontWeight: '800',
    },
    offlineIconBtn: {
      padding: 4,
    },
    examTitle: {
      fontSize: 15.5,
      fontWeight: '800',
      color: theme.colors.textPrimary,
      lineHeight: 21,
    },
    examMeta: {
      fontSize: 12,
      color: theme.colors.textSecondary,
      fontWeight: '500',
    },
    primaryStudyCta: {
      flex: 1.35,
      height: 42,
      borderRadius: 10,
      backgroundColor: theme.colors.primary,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
    },
    primaryStudyCtaText: {
      fontSize: 13.5,
      fontWeight: '800',
      color: '#FFFFFF',
    },
    examActionsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      marginTop: 4,
    },
    secondaryTimedBtn: {
      flex: 1,
      height: 42,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.surface,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
    },
    secondaryTimedText: {
      fontSize: 13,
      fontWeight: '700',
      color: theme.colors.textPrimary,
    },
    pastExamsHero: {
      padding: 14,
      borderRadius: theme.radius.lg,
      backgroundColor: `${theme.colors.primary}0D`,
      borderWidth: 1,
      borderColor: `${theme.colors.primary}25`,
    },
    pastExamsHeroTitle: {
      fontSize: 15,
      fontWeight: '800',
      color: theme.colors.textPrimary,
    },
    pastExamsHeroText: {
      fontSize: 12.5,
      lineHeight: 18,
      color: theme.colors.textSecondary,
    },
    examYearBadge: {
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 6,
      backgroundColor: theme.colors.surfaceSubtle,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    examYearBadgeText: {
      fontSize: 11,
      fontWeight: '700',
      color: theme.colors.textSecondary,
    },
    examRoundBadge: {
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 6,
      backgroundColor: `${theme.colors.secondary || '#6366F1'}1A`,
    },
    examRoundBadgeText: {
      fontSize: 11,
      fontWeight: '700',
      color: theme.colors.secondary || '#6366F1',
    },
    examSecondaryRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    pdfChipBtn: {
      height: 36,
      paddingHorizontal: 10,
      borderRadius: 9,
      backgroundColor: theme.colors.surfaceSubtle,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    pdfChipText: {
      fontSize: 11.5,
      fontWeight: '700',
      color: theme.colors.textSecondary,
    },
    revisionDecksRow: {
      flexDirection: 'row',
      gap: 10,
    },
    deckCard: {
      flex: 1,
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.lg,
      padding: 14,
      borderWidth: 1.5,
      gap: 4,
    },
    deckTitle: {
      fontSize: 14.5,
      fontWeight: '800',
      color: theme.colors.textPrimary,
      marginTop: 4,
    },
    deckSub: {
      fontSize: 12,
      color: theme.colors.textSecondary,
    },
    syncCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      backgroundColor: theme.colors.surface,
      padding: 14,
      borderRadius: theme.radius.lg,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    syncTitle: {
      fontSize: 14,
      fontWeight: '800',
      color: theme.colors.textPrimary,
    },
    syncSub: {
      fontSize: 12,
      color: theme.colors.textSecondary,
      marginTop: 2,
    },
    syncNowBtn: {
      paddingHorizontal: 14,
      paddingVertical: 9,
      borderRadius: 10,
      backgroundColor: theme.colors.primary,
    },
    syncNowText: {
      color: '#FFFFFF',
      fontSize: 12.5,
      fontWeight: '700',
    },
    downloadedRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      backgroundColor: theme.colors.surface,
      padding: 12,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    downloadedTitle: {
      fontSize: 13.5,
      fontWeight: '700',
      color: theme.colors.textPrimary,
    },
    downloadedSub: {
      fontSize: 12,
      color: theme.colors.success,
      fontWeight: '600',
      marginTop: 2,
    },
    savedItemCard: {
      backgroundColor: theme.colors.surface,
      padding: 13,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.colors.border,
      gap: 6,
    },
    savedItemHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    savedItemSubj: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.colors.primary,
    },
    savedItemPrompt: {
      fontSize: 13.5,
      lineHeight: 19,
      color: theme.colors.textPrimary,
    },
    emptyCard: {
      backgroundColor: theme.colors.surface,
      padding: 20,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: theme.colors.border,
      alignItems: 'center',
    },
    emptyCardText: {
      fontSize: 13,
      color: theme.colors.textSecondary,
      textAlign: 'center',
      lineHeight: 19,
    },
  });
