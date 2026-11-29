// Topic & Filtered Practice Quiz Runner (Strict Grade/Stream/Subject/Chapter/Topic/Source Isolation)

import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '../../src/components/common/ScreenContainer';
import { QuestionCard } from '../../src/components/cards/QuestionCard';
import { useThemeStore } from '../../src/store/useThemeStore';
import { usePracticeStore } from '../../src/store/usePracticeStore';
import { Theme } from '../../src/theme';
import {
  DifficultyLevel,
  PracticeStyleLevel,
  QuestionFilters,
  QuestionSourceType,
  practiceApi,
} from '../../src/services/api/practiceApi';

interface PracticeSessionRouteParams {
  gradeLevel?: string;
  stream?: string;
  subjectId?: string;
  subjectName?: string;
  chapterId?: string;
  topicId?: string;
  topicTitle?: string;
  sourceType?: string;
  practiceLevel?: string;
  difficulty?: string;
  examYear?: string;
  onlySaved?: string;
  onlyMistakes?: string;
  excludeIds?: string;
  limit?: string;
  fresh?: string;
}

export default function PracticeSessionScreen() {
  const { theme } = useThemeStore();
  const params = useLocalSearchParams<any>() as PracticeSessionRouteParams;
  const {
    activeQuestions,
    activeSessionLabel,
    currentIndex,
    selectedAnswers,
    evaluationResults,
    questionTimesSec,
    startTime,
    startSession,
    selectAnswer,
    setEvaluationResult,
    goToNextQuestion,
    goToPrevQuestion,
    setSummary,
  } = usePracticeStore();

  const [checking, setChecking] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [checkError, setCheckError] = useState<string | null>(null);

  // Build strict normalized filter object from URL params
  const filters: QuestionFilters = useMemo(() => {
    const gradeNum = params.gradeLevel ? parseInt(params.gradeLevel, 10) : undefined;
    const yearNum = params.examYear ? parseInt(params.examYear, 10) : undefined;
    const limitNum = params.limit ? parseInt(params.limit, 10) : 15;

    return {
      gradeLevel: gradeNum && !Number.isNaN(gradeNum) ? gradeNum : undefined,
      stream: params.stream && params.stream !== 'ALL' ? params.stream : undefined,
      subjectId: params.subjectId || undefined,
      chapterId: params.chapterId || undefined,
      topicId: params.topicId || undefined,
      sourceType: params.sourceType
        ? (params.sourceType as QuestionSourceType)
        : undefined,
      practiceLevel: params.practiceLevel
        ? (params.practiceLevel as PracticeStyleLevel)
        : undefined,
      difficulty: params.difficulty ? (params.difficulty as DifficultyLevel) : undefined,
      examYear: yearNum && !Number.isNaN(yearNum) ? yearNum : undefined,
      onlySaved: params.onlySaved === 'true',
      onlyMistakes: params.onlyMistakes === 'true',
      excludeIds: params.excludeIds
        ? params.excludeIds.split(',').filter(Boolean)
        : undefined,
      limit: !Number.isNaN(limitNum) ? limitNum : 15,
    };
  }, [
    params.gradeLevel,
    params.stream,
    params.subjectId,
    params.chapterId,
    params.topicId,
    params.sourceType,
    params.practiceLevel,
    params.difficulty,
    params.examYear,
    params.onlySaved,
    params.onlyMistakes,
    params.excludeIds,
    params.limit,
  ]);

  const headerSubtitle = useMemo(() => {
    const parts: string[] = [];
    if (filters.onlySaved) parts.push('Saved Questions');
    else if (filters.onlyMistakes) parts.push('Repeated Mistakes');
    if (filters.gradeLevel) parts.push(`Grade ${filters.gradeLevel}`);
    if (params.subjectName) parts.push(params.subjectName);
    if (params.topicTitle) parts.push(params.topicTitle);
    if (filters.sourceType) {
      parts.push(
        filters.sourceType === 'PAST_ENTRANCE_EXAM'
          ? 'Past EUEE'
          : filters.sourceType === 'TEXTBOOK_EXERCISE'
          ? 'MoE Textbook'
          : 'AI Practice'
      );
    } else if (!filters.onlySaved && !filters.onlyMistakes) {
      parts.push('All Sources');
    }
    return parts.join(' • ') || activeSessionLabel || 'Filtered Practice';
  }, [filters, params.subjectName, params.topicTitle, activeSessionLabel]);

  // Complete TanStack Query key prevents stale cross-subject questions
  const {
    data: fetchedQuestions,
    isLoading,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: ['practice-questions', filters, params.fresh || 'initial'],
    queryFn: () => practiceApi.getQuestions(filters),
    staleTime: 0,
    gcTime: 1000 * 60 * 2,
  });

  useEffect(() => {
    if (fetchedQuestions !== undefined) {
      startSession(fetchedQuestions, filters, headerSubtitle);
    }
  }, [fetchedQuestions, filters, headerSubtitle, startSession]);

  const currentQuestion = activeQuestions[currentIndex];
  const currentSelectedOption = currentQuestion
    ? selectedAnswers[currentQuestion.id]
    : undefined;
  const isCurrentEvaluated = Boolean(
    currentQuestion && evaluationResults[currentQuestion.id]
  );
  const totalCount = activeQuestions.length;
  const progressPercent = totalCount > 0 ? ((currentIndex + 1) / totalCount) * 100 : 0;
  const isLastQuestion = totalCount > 0 && currentIndex === totalCount - 1;

  const handleCheckAnswer = async () => {
    if (!currentQuestion || !currentSelectedOption || checking) return;
    setChecking(true);
    setCheckError(null);
    try {
      const result = await practiceApi.evaluateQuestion(
        currentQuestion.id,
        currentSelectedOption
      );
      setEvaluationResult(currentQuestion.id, result);
    } catch (err: any) {
      setCheckError(err?.message || 'Unable to verify this answer right now.');
    } finally {
      setChecking(false);
    }
  };

  const handleNextOrFinish = async () => {
    if (!isLastQuestion) {
      goToNextQuestion();
      return;
    }

    setSubmitting(true);
    const totalTimeSec = startTime
      ? Math.max(10, Math.round((Date.now() - startTime) / 1000))
      : 60;

    try {
      const answers = activeQuestions
        .map((q) => {
          const opt = selectedAnswers[q.id];
          if (!opt) return null;
          return {
            questionId: q.id,
            selectedOptionId: opt,
            timeSpentSec:
              questionTimesSec[q.id] || Math.max(5, Math.round(totalTimeSec / Math.max(1, totalCount))),
          };
        })
        .filter(Boolean) as Array<{
        questionId: string;
        selectedOptionId: string;
        timeSpentSec: number;
      }>;

      const summary = await practiceApi.submitSession({
        gradeLevel: filters.gradeLevel,
        topicId: filters.topicId,
        subjectId: filters.subjectId,
        sourceFilter: filters.sourceType,
        answers: answers.length > 0 ? answers : [],
      });

      setSummary(summary);
      router.replace('/practice/summary');
    } catch (err: any) {
      setCheckError(err?.message || 'Failed to save practice summary.');
    } finally {
      setSubmitting(false);
    }
  };

  const styles = createStyles(theme);

  return (
    <ScreenContainer>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <Pressable
          style={styles.backBtn}
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Exit practice session"
        >
          <Ionicons name="close" size={22} color={theme.colors.textPrimary} />
        </Pressable>

        <View style={{ flex: 1 }}>
          <Text style={styles.topTitle} numberOfLines={1}>
            {params.subjectName || 'Practice Quiz'}
          </Text>
          <Text style={styles.topSubtitle} numberOfLines={1}>
            {headerSubtitle}
          </Text>
        </View>

        {totalCount > 0 && (
          <View style={styles.countPill}>
            <Text style={styles.countPillText}>
              {currentIndex + 1}/{totalCount}
            </Text>
          </View>
        )}
      </View>

      {/* Progress Bar */}
      {totalCount > 0 && (
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progressPercent}%` }]} />
        </View>
      )}

      {/* Content */}
      {isLoading || isFetching ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={styles.loadingText}>Loading verified {params.subjectName || ''} questions…</Text>
          <Text style={styles.loadingSub}>{headerSubtitle}</Text>
        </View>
      ) : !currentQuestion ? (
        <View style={styles.centerBox}>
          <Ionicons name="folder-open-outline" size={48} color={theme.colors.textSecondary} />
          <Text style={styles.emptyTitle}>No Matching Questions</Text>
          <Text style={styles.emptySub}>
            No verified questions matched ({headerSubtitle}). Try changing source to "All Sources" or selecting a broader topic.
          </Text>
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 18 }}>
            <Pressable style={styles.secondaryBtn} onPress={() => refetch()}>
              <Text style={styles.secondaryBtnText}>Retry</Text>
            </Pressable>
            <Pressable style={styles.primaryBtn} onPress={() => router.back()}>
              <Text style={styles.primaryBtnText}>Back to Practice Hub</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <QuestionCard
            question={currentQuestion}
            questionNumber={currentIndex + 1}
            selectedOptionId={currentSelectedOption}
            evaluation={evaluationResults[currentQuestion.id]}
            onSelectOption={(optId) => {
              setCheckError(null);
              selectAnswer(currentQuestion.id, optId);
            }}
            theme={theme}
          />
          {checkError && <Text style={styles.errorText}>{checkError}</Text>}
        </ScrollView>
      )}

      {/* Bottom Sticky Action Bar */}
      {currentQuestion && !isLoading && !isFetching && (
        <View style={styles.bottomBar}>
          <Pressable
            style={[styles.prevBtn, currentIndex === 0 && { opacity: 0.4 }]}
            onPress={goToPrevQuestion}
            disabled={currentIndex === 0}
          >
            <Ionicons name="chevron-back" size={20} color={theme.colors.textPrimary} />
          </Pressable>

          {!isCurrentEvaluated ? (
            <Pressable
              style={[
                styles.actionBtn,
                (!currentSelectedOption || checking) && styles.actionBtnDisabled,
              ]}
              onPress={handleCheckAnswer}
              disabled={!currentSelectedOption || checking}
            >
              {checking ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.actionBtnText}>Check Answer</Text>
              )}
            </Pressable>
          ) : (
            <Pressable
              style={[styles.actionBtn, { backgroundColor: theme.colors.success }]}
              onPress={handleNextOrFinish}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.actionBtnText}>
                  {isLastQuestion ? 'Complete & View Summary ✓' : 'Next Question →'}
                </Text>
              )}
            </Pressable>
          )}
        </View>
      )}
    </ScreenContainer>
  );
}

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingVertical: 10,
      gap: 10,
      backgroundColor: theme.colors.surface,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
    },
    backBtn: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: theme.colors.surfaceSubtle,
      alignItems: 'center',
      justifyContent: 'center',
    },
    topTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: theme.colors.textPrimary,
    },
    topSubtitle: {
      fontSize: 11.5,
      color: theme.colors.textSecondary,
      marginTop: 1,
    },
    countPill: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 12,
      backgroundColor: `${theme.colors.primary}15`,
    },
    countPillText: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.colors.primary,
    },
    progressTrack: {
      height: 4,
      backgroundColor: theme.colors.surfaceSubtle,
      width: '100%',
    },
    progressFill: {
      height: 4,
      backgroundColor: theme.colors.primary,
    },
    centerBox: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 28,
    },
    loadingText: {
      marginTop: 14,
      fontSize: 15,
      fontWeight: '600',
      color: theme.colors.textPrimary,
      textAlign: 'center',
    },
    loadingSub: {
      marginTop: 4,
      fontSize: 12,
      color: theme.colors.textSecondary,
      textAlign: 'center',
    },
    emptyTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: theme.colors.textPrimary,
      marginTop: 14,
    },
    emptySub: {
      fontSize: 13,
      lineHeight: 19,
      color: theme.colors.textSecondary,
      textAlign: 'center',
      marginTop: 6,
    },
    scrollContent: {
      padding: 16,
      paddingBottom: 100,
    },
    errorText: {
      marginTop: 10,
      fontSize: 12.5,
      color: theme.colors.error,
      textAlign: 'center',
    },
    bottomBar: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingHorizontal: 16,
      paddingVertical: 12,
      backgroundColor: theme.colors.surface,
      borderTopWidth: 1,
      borderTopColor: theme.colors.border,
    },
    prevBtn: {
      width: 46,
      height: 46,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.colors.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    actionBtn: {
      flex: 1,
      height: 46,
      borderRadius: 12,
      backgroundColor: theme.colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    actionBtnDisabled: {
      opacity: 0.45,
    },
    actionBtnText: {
      fontSize: 15,
      fontWeight: '700',
      color: '#FFFFFF',
    },
    secondaryBtn: {
      paddingHorizontal: 18,
      paddingVertical: 10,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    secondaryBtnText: {
      fontSize: 13.5,
      fontWeight: '600',
      color: theme.colors.textPrimary,
    },
    primaryBtn: {
      paddingHorizontal: 18,
      paddingVertical: 10,
      borderRadius: 10,
      backgroundColor: theme.colors.primary,
    },
    primaryBtnText: {
      fontSize: 13.5,
      fontWeight: '700',
      color: '#FFFFFF',
    },
  });
