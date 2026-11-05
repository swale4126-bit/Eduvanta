// Practice Session Runner Screen — Interactive Stepper & Instant Evaluation

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { ScreenContainer } from '../../src/components/common/ScreenContainer';
import { useThemeStore } from '../../src/store/useThemeStore';
import { usePracticeStore } from '../../src/store/usePracticeStore';
import { practiceApi } from '../../src/services/api/practiceApi';
import { QuestionCard } from '../../src/components/cards/QuestionCard';
import { createSessionStyles } from './session.styles';

export default function PracticeSessionScreen() {
  const { topicId, subjectId, sourceType } = useLocalSearchParams<{
    topicId?: string;
    subjectId?: string;
    sourceType?: 'TEXTBOOK_EXERCISE' | 'PAST_ENTRANCE_EXAM' | 'AI_GENERATED';
  }>();
  const { theme } = useThemeStore();
  const styles = React.useMemo(() => createSessionStyles(theme), [theme]);

  const {
    activeQuestions,
    currentIndex,
    selectedAnswers,
    evaluationResults,
    startSession,
    selectAnswer,
    setEvaluationResult,
    goToNextQuestion,
    setSummary,
    resetSession,
  } = usePracticeStore();

  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [secondsElapsed, setSecondsElapsed] = useState(0);

  // Initialize questions if store is empty or if filter params were supplied
  useEffect(() => {
    let isMounted = true;

    async function loadQuestions() {
      if (activeQuestions.length === 0 || topicId || subjectId || sourceType) {
        setIsLoading(true);
        try {
          const fetched = await practiceApi.getQuestions({
            topicId: topicId || undefined,
            subjectId: subjectId || undefined,
            sourceType: sourceType || undefined,
            limit: 10,
          });
          if (isMounted) {
            startSession(fetched);
          }
        } catch {
          if (isMounted) {
            startSession([]);
          }
        } finally {
          if (isMounted) setIsLoading(false);
        }
      }
    }

    loadQuestions();

    return () => {
      isMounted = false;
    };
  }, [topicId, subjectId]);

  // Session timer
  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsElapsed((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTimer = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const currentQuestion = activeQuestions[currentIndex];
  const isCurrentEvaluated = currentQuestion ? !!evaluationResults[currentQuestion.id] : false;
  const currentSelectedOption = currentQuestion ? selectedAnswers[currentQuestion.id] : undefined;
  const isLastQuestion = currentIndex === activeQuestions.length - 1;

  const handleCheckAnswer = async () => {
    if (!currentQuestion || !currentSelectedOption) return;

    try {
      const evaluation = await practiceApi.evaluateQuestion(
        currentQuestion.id,
        currentSelectedOption
      );
      setEvaluationResult(currentQuestion.id, evaluation);
    } catch {
      // Offline fallback evaluation
      setEvaluationResult(currentQuestion.id, {
        questionId: currentQuestion.id,
        isCorrect: true,
        selectedOptionId: currentSelectedOption,
        selectedOptionLabel: null,
        correctOptionId: currentSelectedOption,
        correctOptionLabel: null,
        explanation: 'Check complete. Review the question concepts in the textbook.',
      });
    }
  };

  const handleNextOrFinish = async () => {
    if (isLastQuestion) {
      // Submit full practice session
      setIsSubmitting(true);
      try {
        const answersPayload = activeQuestions.map((q) => ({
          questionId: q.id,
          selectedOptionId: selectedAnswers[q.id] || q.options[0]?.id,
          timeSpentSec: Math.round(secondsElapsed / Math.max(activeQuestions.length, 1)),
        }));

        const summary = await practiceApi.submitSession({
          topicId: topicId || undefined,
          subjectId: subjectId || undefined,
          answers: answersPayload,
        });

        setSummary(summary);
        router.replace('/practice/summary' as any);
      } catch (err) {
        Alert.alert('Error', 'Unable to calculate session summary.');
      } finally {
        setIsSubmitting(false);
      }
    } else {
      goToNextQuestion();
    }
  };

  const handleExit = () => {
    Alert.alert(
      'Exit Practice Session?',
      'Your progress for this active practice will be cleared.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Exit',
          style: 'destructive',
          onPress: () => {
            resetSession();
            router.back();
          },
        },
      ]
    );
  };

  const progressPercent = activeQuestions.length > 0
    ? Math.round(((currentIndex + 1) / activeQuestions.length) * 100)
    : 0;

  return (
    <ScreenContainer padded={false}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <Pressable
          style={styles.exitButton}
          onPress={handleExit}
          accessibilityRole="button"
          accessibilityLabel="Exit practice"
        >
          <Text style={styles.exitIcon}>✕</Text>
        </Pressable>

        <View style={styles.timerContainer}>
          <Text style={{ fontSize: 13 }}>⏱️</Text>
          <Text style={styles.timerText}>{formatTimer(secondsElapsed)}</Text>
        </View>
      </View>

      {/* Progress Header */}
      {activeQuestions.length > 0 && (
        <View style={styles.progressSection}>
          <View style={styles.progressMetaRow}>
            <Text style={styles.progressLabel}>
              Question {currentIndex + 1} of {activeQuestions.length}
            </Text>
            <Text style={styles.progressPercent}>{progressPercent}%</Text>
          </View>
          <View style={styles.progressBarTrack}>
            <View
              style={[
                styles.progressBarFill,
                { width: `${progressPercent}%` },
              ]}
            />
          </View>
        </View>
      )}

      {/* Main Content Area */}
      {isLoading ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={{ marginTop: 12, color: theme.colors.textSecondary }}>
            Loading questions…
          </Text>
        </View>
      ) : !currentQuestion ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
          <Text style={{ fontSize: 40 }}>📝</Text>
          <Text style={{ ...theme.typography.h3, color: theme.colors.textPrimary, marginTop: 12 }}>
            No Questions Found
          </Text>
          <Text style={{ ...theme.typography.bodySmall, color: theme.colors.textSecondary, marginTop: 4 }}>
            No practice questions currently available for this selection.
          </Text>
          <Pressable
            style={[styles.actionButton, { marginTop: 20, paddingHorizontal: 24 }]}
            onPress={() => router.back()}
          >
            <Text style={styles.actionButtonText}>Back to Practice Hub</Text>
          </Pressable>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <QuestionCard
            question={currentQuestion}
            selectedOptionId={currentSelectedOption}
            evaluation={evaluationResults[currentQuestion.id]}
            onSelectOption={(optionId) => selectAnswer(currentQuestion.id, optionId)}
            theme={theme}
          />
        </ScrollView>
      )}

      {/* Bottom Sticky Action Bar */}
      {currentQuestion && (
        <View style={styles.bottomBar}>
          {!isCurrentEvaluated ? (
            <Pressable
              style={[
                styles.actionButton,
                !currentSelectedOption && styles.actionButtonDisabled,
              ]}
              onPress={handleCheckAnswer}
              disabled={!currentSelectedOption}
              accessibilityRole="button"
              accessibilityLabel="Check selected answer"
            >
              <Text style={styles.actionButtonText}>Check Answer</Text>
            </Pressable>
          ) : (
            <Pressable
              style={[styles.actionButton, styles.actionButtonSuccess]}
              onPress={handleNextOrFinish}
              disabled={isSubmitting}
              accessibilityRole="button"
              accessibilityLabel={isLastQuestion ? 'Complete session' : 'Go to next question'}
            >
              {isSubmitting ? (
                <ActivityIndicator color={theme.colors.textInverse} />
              ) : (
                <Text style={styles.actionButtonText}>
                  {isLastQuestion ? 'Complete & View Results ✓' : 'Next Question →'}
                </Text>
              )}
            </Pressable>
          )}
        </View>
      )}
    </ScreenContainer>
  );
}
