// Examination Simulator Runner Screen — Ethiopian National Mock Exam Mode

import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Modal,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useThemeStore } from '../../src/store/useThemeStore';
import { practiceApi } from '../../src/services/api/practiceApi';
import { useExamStore } from '../../src/store/useExamStore';
import { LessonContentRenderer } from '../../src/components/content/LessonContentRenderer';
import { createSessionStyles } from './session.styles';

export default function ExamSessionScreen() {
  const router = useRouter();
  const { theme } = useThemeStore();
  const styles = useMemo(() => createSessionStyles(theme), [theme]);

  const {
    activeExam,
    currentQuestionIndex,
    answers,
    flaggedQuestionIds,
    timeRemainingSec,
    totalTimeSpentSec,
    selectOption,
    toggleFlag,
    nextQuestion,
    prevQuestion,
    goToQuestion,
    tickTimer,
    setScorecard,
  } = useExamStore();

  const [paletteVisible, setPaletteVisible] = useState(false);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Timer Countdown Effect
  useEffect(() => {
    if (!activeExam) return;

    timerRef.current = setInterval(() => {
      tickTimer();
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [activeExam, tickTimer]);

  // Handle Automatic Time-Out Submission
  useEffect(() => {
    if (activeExam && timeRemainingSec === 0) {
      if (timerRef.current) clearInterval(timerRef.current);
      Alert.alert(
        'Time Is Up!',
        'The allocated examination duration has ended. Your responses are being submitted automatically.',
        [{ text: 'OK', onPress: () => handleFinalSubmit() }]
      );
    }
  }, [timeRemainingSec, activeExam]);

  if (!activeExam || !activeExam.questions || activeExam.questions.length === 0) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center', padding: 24 }]}>
        <Ionicons name="document-text-outline" size={48} color={theme.colors.textSecondary} />
        <Text style={[styles.modalTitle, { marginTop: 12 }]}>No Active Examination</Text>
        <TouchableOpacity
          style={[styles.submitButton, { marginTop: 16 }]}
          onPress={() => router.replace('/(tabs)/practice' as any)}
        >
          <Text style={styles.submitButtonText}>Return to Practice Hub</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const currentQuestion = activeExam.questions[currentQuestionIndex];
  const isFlagged = flaggedQuestionIds.includes(currentQuestion.id);
  const selectedOptionId = answers[currentQuestion.id];
  const isLastQuestion = currentQuestionIndex === activeExam.questions.length - 1;

  // Format MM:SS
  const minutes = Math.floor(timeRemainingSec / 60);
  const seconds = timeRemainingSec % 60;
  const timerFormatted = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  const isTimeWarning = timeRemainingSec < 300; // Under 5 minutes

  // Question stats for confirmation
  const answeredCount = Object.keys(answers).length;
  const unansweredCount = activeExam.questions.length - answeredCount;
  const flaggedCount = flaggedQuestionIds.length;

  const handleFinalSubmit = async () => {
    setConfirmVisible(false);
    setSubmitting(true);
    if (timerRef.current) clearInterval(timerRef.current);

    try {
      const payloadAnswers = activeExam.questions.map((q) => ({
        questionId: q.id,
        selectedOptionId: answers[q.id],
        timeSpentSec: 30, // average estimated
      }));

      const scorecard = await practiceApi.submitExam(activeExam.examId, {
        totalTimeSpentSec,
        answers: payloadAnswers,
      });

      setScorecard(scorecard);
      router.replace('/exam/result' as any);
    } catch (err) {
      console.error('Failed to submit exam:', err);
      Alert.alert('Submission Error', 'Failed to submit examination. Please retry.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleExitPrompt = () => {
    Alert.alert(
      'Leave Examination?',
      'If you exit now, your current answers will be discarded and your exam session will end.',
      [
        { text: 'Continue Exam', style: 'cancel' },
        {
          text: 'Leave Exam',
          style: 'destructive',
          onPress: () => {
            if (timerRef.current) clearInterval(timerRef.current);
            router.back();
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      {/* Top Header Bar */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleExitPrompt} style={{ padding: 4 }}>
          <Ionicons name="close" size={24} color={theme.colors.textPrimary} />
        </TouchableOpacity>

        {/* Timer Pill */}
        <View style={[styles.timerPill, isTimeWarning && styles.timerPillWarning]}>
          <Ionicons
            name={isTimeWarning ? 'alert-circle' : 'time-outline'}
            size={18}
            color={isTimeWarning ? theme.colors.error : theme.colors.primary}
          />
          <Text style={[styles.timerText, isTimeWarning && styles.timerTextWarning]}>
            {timerFormatted}
          </Text>
        </View>

        {/* Palette Drawer Trigger */}
        <TouchableOpacity
          style={styles.paletteTrigger}
          onPress={() => setPaletteVisible(true)}
          activeOpacity={0.7}
        >
          <Ionicons name="grid-outline" size={16} color={theme.colors.textPrimary} />
          <Text style={styles.paletteTriggerText}>
            {currentQuestionIndex + 1}/{activeExam.questions.length}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Main Question Scroll Area */}
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.questionMetaRow}>
          <Text style={styles.questionNumberBadge}>
            Question {currentQuestionIndex + 1} of {activeExam.questions.length}
          </Text>
          <Text style={styles.marksBadge}>{currentQuestion.marks} Marks</Text>
        </View>

        {currentQuestion.topicTitle && (
          <Text style={styles.topicTag}>Topic: {currentQuestion.topicTitle}</Text>
        )}

        {/* Question Prompt with rich LaTeX Markdown rendering */}
        <View style={styles.questionCard}>
          <LessonContentRenderer content={currentQuestion.prompt} theme={theme} />
        </View>

        {/* Multiple Choice Options (A, B, C, D) */}
        <View style={styles.optionsContainer}>
          {currentQuestion.options.map((option) => {
            const isSelected = selectedOptionId === option.id;
            return (
              <TouchableOpacity
                key={option.id}
                style={[styles.optionCard, isSelected && styles.optionCardSelected]}
                onPress={() => selectOption(currentQuestion.id, option.id)}
                activeOpacity={0.8}
              >
                <View style={[styles.optionLabelBadge, isSelected && styles.optionLabelBadgeSelected]}>
                  <Text style={[styles.optionLabelText, isSelected && styles.optionLabelTextSelected]}>
                    {option.label}
                  </Text>
                </View>
                <Text style={[styles.optionText, isSelected && styles.optionTextSelected]}>
                  {option.text}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      {/* Bottom Navigation & Controls */}
      <View style={styles.bottomBar}>
        {/* Flag Toggle Button */}
        <TouchableOpacity
          style={[styles.flagButton, isFlagged && styles.flagButtonActive]}
          onPress={() => toggleFlag(currentQuestion.id)}
        >
          <Ionicons
            name={isFlagged ? 'flag' : 'flag-outline'}
            size={16}
            color={isFlagged ? theme.colors.warning : theme.colors.textSecondary}
          />
          <Text style={[styles.flagButtonText, isFlagged && styles.flagButtonTextActive]}>
            {isFlagged ? 'Flagged' : 'Flag'}
          </Text>
        </TouchableOpacity>

        {/* Navigation Controls */}
        <View style={styles.navControls}>
          <TouchableOpacity
            style={[styles.navButton, currentQuestionIndex === 0 && styles.navButtonDisabled]}
            disabled={currentQuestionIndex === 0}
            onPress={prevQuestion}
          >
            <Text style={styles.navButtonText}>Prev</Text>
          </TouchableOpacity>

          {!isLastQuestion ? (
            <TouchableOpacity style={styles.navButton} onPress={nextQuestion}>
              <Text style={styles.navButtonText}>Next</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={styles.submitButton}
              onPress={() => setConfirmVisible(true)}
            >
              <Text style={styles.submitButtonText}>Review & Submit</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Question Palette Modal */}
      <Modal
        visible={paletteVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setPaletteVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Question Palette</Text>
            <Text style={styles.modalSubtitle}>Jump to any question instantly</Text>

            <ScrollView style={{ maxHeight: 280 }}>
              <View style={styles.paletteGrid}>
                {activeExam.questions.map((q, idx) => {
                  const isCurrent = idx === currentQuestionIndex;
                  const isAns = !!answers[q.id];
                  const isFlg = flaggedQuestionIds.includes(q.id);

                  return (
                    <TouchableOpacity
                      key={q.id}
                      style={[
                        styles.paletteItem,
                        isAns && styles.paletteItemAnswered,
                        isFlg && styles.paletteItemFlagged,
                        isCurrent && styles.paletteItemCurrent,
                      ]}
                      onPress={() => {
                        goToQuestion(idx);
                        setPaletteVisible(false);
                      }}
                    >
                      <Text style={styles.paletteItemText}>{idx + 1}</Text>
                      {isFlg && (
                        <Ionicons
                          name="flag"
                          size={10}
                          color={theme.colors.warning}
                          style={{ position: 'absolute', top: 2, right: 2 }}
                        />
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>

            <View style={styles.paletteLegendRow}>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: theme.colors.success }]} />
                <Text style={styles.legendText}>Answered ({answeredCount})</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: theme.colors.warning }]} />
                <Text style={styles.legendText}>Flagged ({flaggedCount})</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: theme.colors.surfaceSubtle }]} />
                <Text style={styles.legendText}>Unanswered ({unansweredCount})</Text>
              </View>
            </View>

            <View style={styles.modalActionRow}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setPaletteVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Close Palette</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.confirmSubmitButton}
                onPress={() => {
                  setPaletteVisible(false);
                  setConfirmVisible(true);
                }}
              >
                <Text style={styles.confirmSubmitButtonText}>Finish Exam</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Pre-Submission Confirmation Dialog */}
      <Modal
        visible={confirmVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setConfirmVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Submit Examination?</Text>
            <Text style={styles.modalSubtitle}>
              Please verify your responses before final submission:
            </Text>

            <View style={styles.confirmStatRow}>
              <Text style={styles.confirmStatLabel}>Total Questions:</Text>
              <Text style={styles.confirmStatValue}>{activeExam.questions.length}</Text>
            </View>
            <View style={styles.confirmStatRow}>
              <Text style={styles.confirmStatLabel}>Answered Questions:</Text>
              <Text style={[styles.confirmStatValue, { color: theme.colors.success }]}>
                {answeredCount}
              </Text>
            </View>
            <View style={styles.confirmStatRow}>
              <Text style={styles.confirmStatLabel}>Unanswered Questions:</Text>
              <Text style={[styles.confirmStatValue, { color: unansweredCount > 0 ? theme.colors.error : theme.colors.textPrimary }]}>
                {unansweredCount}
              </Text>
            </View>
            <View style={styles.confirmStatRow}>
              <Text style={styles.confirmStatLabel}>Marked for Review:</Text>
              <Text style={[styles.confirmStatValue, { color: theme.colors.warning }]}>
                {flaggedCount}
              </Text>
            </View>

            {unansweredCount > 0 && (
              <Text style={[styles.modalSubtitle, { color: theme.colors.error, marginTop: 12, marginBottom: 0 }]}>
                ⚠️ You still have {unansweredCount} unanswered questions!
              </Text>
            )}

            <View style={styles.modalActionRow}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setConfirmVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Keep Reviewing</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.confirmSubmitButton}
                onPress={handleFinalSubmit}
                disabled={submitting}
              >
                {submitting ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <Text style={styles.confirmSubmitButtonText}>Submit Now</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
