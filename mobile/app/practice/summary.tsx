// Practice Session Summary & Mistakes Review Screen

import React from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { router } from 'expo-router';
import { ScreenContainer } from '../../src/components/common/ScreenContainer';
import { useThemeStore } from '../../src/store/useThemeStore';
import { usePracticeStore } from '../../src/store/usePracticeStore';
import { useAiTutorStore } from '../../src/store/useAiTutorStore';
import { createSummaryStyles } from './summary.styles';

export default function PracticeSummaryScreen() {
  const { theme } = useThemeStore();
  const styles = React.useMemo(() => createSummaryStyles(theme), [theme]);
  const { lastSummary, resetSession } = usePracticeStore();

  if (!lastSummary) {
    return (
      <ScreenContainer>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
          <Text style={{ fontSize: 36 }}>📋</Text>
          <Text style={{ ...theme.typography.h3, color: theme.colors.textPrimary, marginTop: 12 }}>
            No Summary Available
          </Text>
          <Pressable
            style={[styles.primaryBtn, { marginTop: 20, paddingHorizontal: 24 }]}
            onPress={() => router.replace('/(tabs)/practice')}
          >
            <Text style={styles.primaryBtnText}>Go to Practice Hub</Text>
          </Pressable>
        </View>
      </ScreenContainer>
    );
  }

  const { score, totalQuestions, percentage, timeSpentSec, reviewItems } = lastSummary;
  const incorrectCount = totalQuestions - score;

  const circleStyle =
    percentage >= 75
      ? styles.percentageCircleHigh
      : percentage >= 50
      ? styles.percentageCircle
      : styles.percentageCircleLow;

  const headline =
    percentage >= 80
      ? 'Outstanding Work! 🌟'
      : percentage >= 60
      ? 'Good Effort! Keep Going 👍'
      : 'Practice Makes Perfect! 💪';

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}m ${s}s`;
  };

  const handlePracticeAgain = () => {
    resetSession();
    router.replace('/practice/session' as any);
  };

  const handleAskAiAboutMistakes = () => {
    const firstIncorrect = reviewItems.find((item) => !item.isCorrect);
    if (firstIncorrect) {
      const chosenOpt = firstIncorrect.options.find((o) => o.id === firstIncorrect.selectedOptionId);
      const correctOpt = firstIncorrect.options.find((o) => o.id === firstIncorrect.correctOptionId);
      useAiTutorStore.getState().setActiveContext({
        subject: firstIncorrect.subjectName,
        topicTitle: firstIncorrect.topicTitle,
        questionPrompt: firstIncorrect.prompt,
        userAnswer: chosenOpt ? `${chosenOpt.label}. ${chosenOpt.text}` : undefined,
        correctAnswer: correctOpt ? `${correctOpt.label}. ${correctOpt.text}` : undefined,
        explanation: firstIncorrect.explanation,
      });
    }
    router.push('/(tabs)/tutor');
  };

  return (
    <ScreenContainer>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Score Card */}
        <View style={styles.scoreHeroCard}>
          <View style={[styles.percentageCircle, circleStyle]}>
            <Text style={styles.percentageText}>{percentage}%</Text>
          </View>

          <Text style={styles.headlineText}>{headline}</Text>
          <Text style={styles.subheadText}>
            You answered {score} out of {totalQuestions} questions correctly.
          </Text>

          {/* Stats Breakdown */}
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={[styles.statNumber, styles.statNumberCorrect]}>
                {score}
              </Text>
              <Text style={styles.statLabel}>Correct</Text>
            </View>

            <View style={styles.statItem}>
              <Text style={[styles.statNumber, styles.statNumberIncorrect]}>
                {incorrectCount}
              </Text>
              <Text style={styles.statLabel}>Incorrect</Text>
            </View>

            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{formatTime(timeSpentSec)}</Text>
              <Text style={styles.statLabel}>Time Spent</Text>
            </View>
          </View>
        </View>

        {/* AI Tutor Callout if any mistakes */}
        {incorrectCount > 0 && (
          <Pressable
            style={styles.aiAssistBtn}
            onPress={handleAskAiAboutMistakes}
            accessibilityRole="button"
            accessibilityLabel="Ask AI Tutor to explain missed questions"
          >
            <Text style={{ fontSize: 20 }}>🤖</Text>
            <Text style={styles.aiAssistBtnText}>
              Ask AI Tutor to Explain Your Mistakes
            </Text>
          </Pressable>
        )}

        {/* Detailed Question Review */}
        <Text style={styles.sectionTitle}>Question Review ({reviewItems.length})</Text>

        <View style={styles.reviewList}>
          {reviewItems.map((item, index) => {
            const isCorrect = item.isCorrect;
            const chosenOption = item.options.find((o) => o.id === item.selectedOptionId);
            const correctOption = item.options.find((o) => o.id === item.correctOptionId);

            return (
              <View
                key={item.questionId || index}
                style={[
                  styles.reviewCard,
                  isCorrect ? styles.reviewCardCorrect : styles.reviewCardIncorrect,
                ]}
              >
                <View style={styles.reviewCardHeader}>
                  <View style={styles.reviewStatusBadge}>
                    <Text>{isCorrect ? '✅' : '❌'}</Text>
                    <Text
                      style={[
                        styles.reviewStatusText,
                        { color: isCorrect ? theme.colors.success : theme.colors.error },
                      ]}
                    >
                      {isCorrect ? 'Correct' : 'Incorrect'}
                    </Text>
                  </View>

                  {item.topicTitle && (
                    <Text style={{ ...theme.typography.caption, color: theme.colors.textMuted }}>
                      {item.topicTitle}
                    </Text>
                  )}
                </View>

                <Text style={styles.reviewQuestionPrompt}>{item.prompt}</Text>

                <View style={{ gap: 4, marginTop: 4 }}>
                  <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textSecondary }}>
                    Your Answer:{' '}
                    <Text
                      style={{
                        fontWeight: '700',
                        color: isCorrect ? theme.colors.success : theme.colors.error,
                      }}
                    >
                      {chosenOption ? `${chosenOption.label}. ${chosenOption.text}` : 'Not answered'}
                    </Text>
                  </Text>

                  {!isCorrect && correctOption && (
                    <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textSecondary }}>
                      Correct Answer:{' '}
                      <Text style={{ fontWeight: '700', color: theme.colors.success }}>
                        {correctOption.label}. {correctOption.text}
                      </Text>
                    </Text>
                  )}
                </View>

                {/* Explanation */}
                {item.explanation ? (
                  <View style={styles.reviewExplanationBox}>
                    <Text style={styles.reviewExplanationTitle}>Explanation</Text>
                    <Text style={styles.reviewExplanationText}>{item.explanation}</Text>
                  </View>
                ) : null}
              </View>
            );
          })}
        </View>

        {/* Bottom Actions */}
        <View style={styles.actionButtons}>
          <Pressable
            style={styles.primaryBtn}
            onPress={handlePracticeAgain}
            accessibilityRole="button"
            accessibilityLabel="Practice again"
          >
            <Text style={styles.primaryBtnText}>Practice Another Set</Text>
          </Pressable>

          <Pressable
            style={styles.secondaryBtn}
            onPress={() => router.replace('/(tabs)/practice')}
            accessibilityRole="button"
            accessibilityLabel="Back to practice hub"
          >
            <Text style={styles.secondaryBtnText}>Back to Practice Hub</Text>
          </Pressable>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
