// Practice Session Results & Review Screen (Preserves Filter Params for Next Set)

import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '../../src/components/common/ScreenContainer';
import { useThemeStore } from '../../src/store/useThemeStore';
import { usePracticeStore } from '../../src/store/usePracticeStore';
import { useAiTutorStore } from '../../src/store/useAiTutorStore';
import { formatMathText } from '../../src/utils/mathFormat';
import { Theme } from '../../src/theme';

export default function PracticeSummaryScreen() {
  const { theme } = useThemeStore();
  const {
    lastSummary,
    activeFilterParams,
    activeSessionLabel,
    toggleSaveQuestion,
    isQuestionSaved,
    resetSession,
  } = usePracticeStore();

  const styles = createStyles(theme);

  if (!lastSummary) {
    return (
      <ScreenContainer>
        <View style={styles.emptyBox}>
          <Text style={styles.emptyTitle}>No Session Summary Available</Text>
          <Pressable
            style={styles.primaryBtn}
            onPress={() => router.replace('/(tabs)/practice')}
          >
            <Text style={styles.primaryBtnText}>Return to Practice Hub</Text>
          </Pressable>
        </View>
      </ScreenContainer>
    );
  }

  const pct = lastSummary.percentage;
  const passed = pct >= 60;
  const completedIds = lastSummary.reviewItems.map((r) => r.questionId).filter(Boolean);

  const handlePracticeAnotherSet = () => {
    const f = activeFilterParams || {};
    resetSession();
    router.replace({
      pathname: '/practice/session',
      params: {
        ...(f.gradeLevel ? { gradeLevel: String(f.gradeLevel) } : {}),
        ...(f.stream ? { stream: f.stream } : {}),
        ...(f.subjectId ? { subjectId: f.subjectId } : {}),
        ...(f.chapterId ? { chapterId: f.chapterId } : {}),
        ...(f.topicId ? { topicId: f.topicId } : {}),
        ...(f.sourceType ? { sourceType: f.sourceType } : {}),
        ...(f.practiceLevel ? { practiceLevel: f.practiceLevel } : {}),
        ...(f.difficulty ? { difficulty: f.difficulty } : {}),
        ...(f.onlySaved ? { onlySaved: 'true' } : {}),
        ...(f.onlyMistakes ? { onlyMistakes: 'true' } : {}),
        ...(completedIds.length > 0 ? { excludeIds: completedIds.join(',') } : {}),
        fresh: String(Date.now()),
      },
    });
  };

  return (
    <ScreenContainer>
      <View style={styles.topBar}>
        <Pressable style={styles.backBtn} onPress={() => router.replace('/(tabs)/practice')}>
          <Ionicons name="arrow-back" size={20} color={theme.colors.textPrimary} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={styles.topTitle}>Practice Results</Text>
          {activeSessionLabel && (
            <Text style={styles.topSubtitle} numberOfLines={1}>
              {activeSessionLabel}
            </Text>
          )}
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Scorecard Hero */}
        <View style={styles.heroCard}>
          <View
            style={[
              styles.scoreRing,
              { borderColor: passed ? theme.colors.success : theme.colors.warning },
            ]}
          >
            <Text
              style={[
                styles.scorePct,
                { color: passed ? theme.colors.success : theme.colors.warning },
              ]}
            >
              {pct}%
            </Text>
            <Text style={styles.scoreFrac}>
              {lastSummary.score}/{lastSummary.totalQuestions}
            </Text>
          </View>

          <Text style={styles.heroHeadline}>
            {pct >= 80
              ? 'Strong Mastery!'
              : passed
              ? 'Solid Progress'
              : 'Needs Targeted Revision'}
          </Text>
          <Text style={styles.heroSub}>
            Time spent: {Math.floor(lastSummary.timeSpentSec / 60)}m{' '}
            {lastSummary.timeSpentSec % 60}s • Analytics & weak topics updated
          </Text>

          <View style={styles.ctaRow}>
            <Pressable style={styles.primaryBtn} onPress={handlePracticeAnotherSet}>
              <Text style={styles.primaryBtnText}>Practice Another Set</Text>
            </Pressable>
            <Pressable
              style={styles.secondaryBtn}
              onPress={() => {
                resetSession();
                router.replace('/(tabs)/practice');
              }}
            >
              <Text style={styles.secondaryBtnText}>Practice Hub</Text>
            </Pressable>
          </View>
        </View>

        {/* Detailed Question Review */}
        <Text style={styles.sectionTitle}>Verified Answer Review</Text>

        {lastSummary.reviewItems.map((item, idx) => {
          const saved = isQuestionSaved(item.questionId);
          return (
            <View
              key={`${item.questionId}-${idx}`}
              style={[
                styles.reviewCard,
                {
                  borderLeftColor: item.isCorrect
                    ? theme.colors.success
                    : theme.colors.error,
                },
              ]}
            >
              <View style={styles.reviewHeader}>
                <Text style={styles.reviewNumber}>Question {idx + 1}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <View
                    style={[
                      styles.statusChip,
                      {
                        backgroundColor: item.isCorrect ? '#DCFCE7' : '#FEE2E2',
                      },
                    ]}
                  >
                    <Text
                      style={{
                        fontSize: 11,
                        fontWeight: '700',
                        color: item.isCorrect ? '#15803D' : '#B91C1C',
                      }}
                    >
                      {item.isCorrect ? '✓ Correct' : '✕ Incorrect'}
                    </Text>
                  </View>
                  <Pressable onPress={() => toggleSaveQuestion(item.questionId)}>
                    <Ionicons
                      name={saved ? 'bookmark' : 'bookmark-outline'}
                      size={18}
                      color={saved ? theme.colors.warning : theme.colors.textSecondary}
                    />
                  </Pressable>
                </View>
              </View>

              <Text style={styles.reviewPrompt}>{formatMathText(item.prompt)}</Text>

              {item.options.length > 0 && (
                <View style={{ gap: 4, marginVertical: 8 }}>
                  {item.options.map((opt) => {
                    const isCorr = opt.id === item.correctOptionId || opt.isCorrect;
                    const isSel = opt.id === item.selectedOptionId;
                    if (!isCorr && !isSel) return null;
                    return (
                      <Text
                        key={opt.id}
                        style={{
                          fontSize: 12.5,
                          fontWeight: '600',
                          color: isCorr ? theme.colors.success : theme.colors.error,
                        }}
                      >
                        {isCorr ? '✓ Correct: ' : '✕ Your pick: '}
                        {opt.label}. {formatMathText(opt.text)}
                      </Text>
                    );
                  })}
                </View>
              )}

              {item.explanation ? (
                <Text style={styles.reviewExplanation}>
                  {formatMathText(item.explanation)}
                </Text>
              ) : null}

              {item.stepByStepExplanation &&
                item.stepByStepExplanation.trim() !== item.explanation?.trim() && (
                  <Text style={styles.reviewStep}>
                    Steps: {formatMathText(item.stepByStepExplanation)}
                  </Text>
                )}

              {(item.textbookReference || item.sourceDocument) && (
                <Text style={styles.reviewRef}>
                  📚 {item.textbookReference || item.sourceDocument}
                </Text>
              )}

              <Pressable
                style={styles.askAiRow}
                onPress={() => {
                  const correctOpt = item.options.find(
                    (o) => o.id === item.correctOptionId || o.isCorrect
                  );
                  const userOpt = item.options.find((o) => o.id === item.selectedOptionId);
                  useAiTutorStore.getState().setActiveContext({
                    subject: item.subjectName,
                    topicTitle: item.topicTitle,
                    questionPrompt: item.prompt,
                    userAnswer: userOpt ? `Option ${userOpt.label}` : undefined,
                    correctAnswer: correctOpt ? `Option ${correctOpt.label}` : undefined,
                    explanation: item.explanation,
                  });
                  router.push('/(tabs)/tutor');
                }}
              >
                <Ionicons name="sparkles-outline" size={14} color={theme.colors.primary} />
                <Text style={styles.askAiText}>Ask AI Tutor about this question</Text>
              </Pressable>
            </View>
          );
        })}
      </ScrollView>
    </ScreenContainer>
  );
}

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingHorizontal: 16,
      paddingVertical: 12,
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
      fontSize: 17,
      fontWeight: '700',
      color: theme.colors.textPrimary,
    },
    topSubtitle: {
      fontSize: 12,
      color: theme.colors.textSecondary,
    },
    scrollContent: {
      padding: 16,
      paddingBottom: 40,
      gap: 14,
    },
    heroCard: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.xl,
      padding: 20,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    scoreRing: {
      width: 104,
      height: 104,
      borderRadius: 52,
      borderWidth: 6,
      alignItems: 'center',
      justifyContent: 'center',
    },
    scorePct: {
      fontSize: 26,
      fontWeight: '800',
    },
    scoreFrac: {
      fontSize: 12,
      fontWeight: '600',
      color: theme.colors.textSecondary,
    },
    heroHeadline: {
      fontSize: 19,
      fontWeight: '800',
      color: theme.colors.textPrimary,
      marginTop: 12,
    },
    heroSub: {
      fontSize: 12.5,
      color: theme.colors.textSecondary,
      marginTop: 4,
      textAlign: 'center',
    },
    ctaRow: {
      flexDirection: 'row',
      gap: 10,
      marginTop: 16,
      width: '100%',
    },
    primaryBtn: {
      flex: 1,
      backgroundColor: theme.colors.primary,
      paddingVertical: 12,
      borderRadius: 12,
      alignItems: 'center',
    },
    primaryBtnText: {
      color: '#FFFFFF',
      fontSize: 13.5,
      fontWeight: '700',
    },
    secondaryBtn: {
      flex: 1,
      borderWidth: 1,
      borderColor: theme.colors.border,
      paddingVertical: 12,
      borderRadius: 12,
      alignItems: 'center',
    },
    secondaryBtnText: {
      color: theme.colors.textPrimary,
      fontSize: 13.5,
      fontWeight: '700',
    },
    sectionTitle: {
      fontSize: 16,
      fontWeight: '800',
      color: theme.colors.textPrimary,
      marginTop: 4,
    },
    reviewCard: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.lg,
      padding: 14,
      borderLeftWidth: 4,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    reviewHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 8,
    },
    reviewNumber: {
      fontSize: 13,
      fontWeight: '800',
      color: theme.colors.textPrimary,
    },
    statusChip: {
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 6,
    },
    reviewPrompt: {
      fontSize: 14,
      fontWeight: '600',
      lineHeight: 20,
      color: theme.colors.textPrimary,
    },
    reviewExplanation: {
      fontSize: 13,
      lineHeight: 19,
      color: theme.colors.textSecondary,
      marginTop: 4,
    },
    reviewStep: {
      fontSize: 12.5,
      lineHeight: 18,
      color: theme.colors.textPrimary,
      marginTop: 6,
      padding: 8,
      borderRadius: 8,
      backgroundColor: theme.colors.surfaceSubtle,
    },
    reviewRef: {
      fontSize: 11.5,
      color: theme.colors.textSecondary,
      marginTop: 6,
    },
    askAiRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginTop: 10,
    },
    askAiText: {
      fontSize: 12.5,
      fontWeight: '700',
      color: theme.colors.primary,
    },
    emptyBox: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
      gap: 16,
    },
    emptyTitle: {
      fontSize: 17,
      fontWeight: '700',
      color: theme.colors.textPrimary,
    },
  });
