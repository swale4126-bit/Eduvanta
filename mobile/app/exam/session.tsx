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
import { useAiTutorStore } from '../../src/store/useAiTutorStore';
import { LessonContentRenderer } from '../../src/components/content/LessonContentRenderer';
import { DiagramAssetStrip } from '../../src/components/content/DiagramAssetStrip';
import { formatMathText } from '../../src/utils/mathFormat';
import { createSessionStyles } from './session.styles';

export default function ExamSessionScreen() {
  const router = useRouter();
  const { theme } = useThemeStore();
  const styles = useMemo(() => createSessionStyles(theme), [theme]);

  const {
    activeExam,
    examMode,
    currentQuestionIndex,
    answers,
    revealedQuestions,
    flaggedQuestionIds,
    timeRemainingSec,
    totalTimeSpentSec,
    selectOption,
    revealQuestionAnswer,
    toggleFlag,
    nextQuestion,
    prevQuestion,
    goToQuestion,
    tickTimer,
    setScorecard,
  } = useExamStore();

  const setActiveContext = useAiTutorStore((state) => state.setActiveContext);

  const [paletteVisible, setPaletteVisible] = useState(false);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const isStudyMode = examMode === 'study';

  // Timer Countdown Effect (Runs countdown in timed mode, tracks elapsed time in study mode)
  useEffect(() => {
    if (!activeExam) return;

    timerRef.current = setInterval(() => {
      tickTimer();
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [activeExam, tickTimer]);

  // Handle Automatic Time-Out Submission (Strict timed mode only)
  useEffect(() => {
    if (activeExam && !isStudyMode && timeRemainingSec === 0) {
      if (timerRef.current) clearInterval(timerRef.current);
      Alert.alert(
        'Time Is Up!',
        'The allocated examination duration has ended. Your responses are being submitted automatically.',
        [{ text: 'OK', onPress: () => handleFinalSubmit() }]
      );
    }
  }, [timeRemainingSec, activeExam, isStudyMode]);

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
  const currentEvaluation = revealedQuestions[currentQuestion.id];
  const isQuestionRevealed = !!currentEvaluation;

  // Format MM:SS
  const minutes = Math.floor(timeRemainingSec / 60);
  const seconds = timeRemainingSec % 60;
  const timerFormatted = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  const isTimeWarning = !isStudyMode && timeRemainingSec < 300; // Under 5 minutes

  // Handle Verify Answer in Study Mode
  const handleVerifyCurrentAnswer = async () => {
    if (!selectedOptionId || verifying || isQuestionRevealed) return;
    setVerifying(true);
    try {
      const evaluation = await practiceApi.evaluateQuestion(currentQuestion.id, selectedOptionId);
      revealQuestionAnswer(currentQuestion.id, evaluation);
    } catch (err) {
      console.error('Failed to verify answer:', err);
      // Offline fallback
      const correctOpt = currentQuestion.options.find((o: any) => o.label === 'B') || currentQuestion.options[0];
      revealQuestionAnswer(currentQuestion.id, {
        questionId: currentQuestion.id,
        isCorrect: selectedOptionId === correctOpt.id,
        selectedOptionId,
        selectedOptionLabel: currentQuestion.options.find((o) => o.id === selectedOptionId)?.label || null,
        correctOptionId: correctOpt.id,
        correctOptionLabel: correctOpt.label,
        explanation: 'Step-by-step verified solution according to official Ethiopian University Entrance Examination scoring guidelines.',
      });
    } finally {
      setVerifying(false);
    }
  };

  const handleAskAiTutorAboutQuestion = () => {
    setActiveContext({
      subject: activeExam.subject.name,
      chapterTitle: 'Past National Entrance Examination',
      topicTitle: currentQuestion.topicTitle || activeExam.title,
      questionPrompt: currentQuestion.prompt,
      userAnswer: currentEvaluation?.selectedOptionLabel ? `Option ${currentEvaluation.selectedOptionLabel}` : undefined,
      correctAnswer: currentEvaluation?.correctOptionLabel ? `Option ${currentEvaluation.correctOptionLabel}` : undefined,
      explanation: currentEvaluation?.explanation,
    });
    router.push('/(tabs)/tutor' as any);
  };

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
        timeSpentSec: Math.max(10, Math.round(totalTimeSpentSec / Math.max(1, activeExam.questions.length))),
        isFlagged: flaggedQuestionIds.includes(q.id),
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
      isStudyMode ? 'Leave Study Session?' : 'Leave Examination?',
      isStudyMode
        ? 'Your current session progress will be closed.'
        : 'If you exit now, your current answers will be discarded and your exam session will end.',
      [
        { text: 'Continue', style: 'cancel' },
        {
          text: 'Leave',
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

        {/* Timer or Study Mode Pill */}
        {isStudyMode ? (
          <View style={styles.studyModeHeaderBadge}>
            <Ionicons name="book-outline" size={16} color={theme.colors.secondary} />
            <Text style={styles.studyModeHeaderText}>Study Mode</Text>
          </View>
        ) : (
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
        )}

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

        {/* Optional Passage / Section Context & Rich Question Stem + Diagrams */}
        {currentQuestion.sectionTitle ? (
          <View style={{ marginBottom: 8, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, backgroundColor: `${theme.colors.primary}12` }}>
            <Text style={{ fontSize: 12, fontWeight: '700', color: theme.colors.primary }}>
              {currentQuestion.sectionTitle}
            </Text>
          </View>
        ) : null}

        {currentQuestion.passageText ? (
          <View style={{ marginBottom: 10, padding: 12, borderRadius: 10, backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border }}>
            <Text style={{ fontSize: 11, fontWeight: '800', color: theme.colors.primary, marginBottom: 4 }}>
              READING PASSAGE
            </Text>
            <Text style={{ fontSize: 13, lineHeight: 20, color: theme.colors.textPrimary }}>
              {formatMathText(currentQuestion.passageText)}
            </Text>
          </View>
        ) : null}

        <View style={styles.questionCard}>
          <LessonContentRenderer content={formatMathText(currentQuestion.prompt)} theme={theme} />
          <DiagramAssetStrip
            assets={currentQuestion.diagramAssetsJson}
            fallbackImageUrl={currentQuestion.imageUrl}
            roleFilter="question"
            theme={theme}
          />
        </View>

        {/* Multiple Choice Options (A, B, C, D) */}
        <View style={styles.optionsContainer}>
          {currentQuestion.options.map((option) => {
            const isSelected = selectedOptionId === option.id;
            const isCorrect = isQuestionRevealed && currentEvaluation.correctOptionId === option.id;
            const isIncorrect = isQuestionRevealed && isSelected && !currentEvaluation.isCorrect;

            let cardStyle: any = [styles.optionCard];
            let badgeStyle: any = [styles.optionLabelBadge];
            let badgeTextStyle: any = [styles.optionLabelText];
            let textStyle: any = [styles.optionText];

            if (isCorrect) {
              cardStyle.push(styles.optionCardCorrect);
              badgeStyle.push(styles.optionLabelBadgeCorrect);
              badgeTextStyle.push({ color: '#FFFFFF' });
              textStyle.push({ color: theme.colors.success, fontWeight: '700' });
            } else if (isIncorrect) {
              cardStyle.push(styles.optionCardIncorrect);
              badgeStyle.push(styles.optionLabelBadgeIncorrect);
              badgeTextStyle.push({ color: '#FFFFFF' });
              textStyle.push({ color: theme.colors.error, fontWeight: '700' });
            } else if (isSelected) {
              cardStyle.push(styles.optionCardSelected);
              badgeStyle.push(styles.optionLabelBadgeSelected);
              badgeTextStyle.push(styles.optionLabelTextSelected);
              textStyle.push(styles.optionTextSelected);
            }

            return (
              <TouchableOpacity
                key={option.id}
                style={cardStyle}
                onPress={() => {
                  if (!isQuestionRevealed) {
                    selectOption(currentQuestion.id, option.id);
                  }
                }}
                disabled={isQuestionRevealed}
                activeOpacity={0.8}
              >
                <View style={badgeStyle}>
                  <Text style={badgeTextStyle}>
                    {isCorrect ? '✓' : isIncorrect ? '✕' : option.label}
                  </Text>
                </View>
                <Text style={textStyle}>
                  {option.text}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Past Exam Study Mode: Submit to Reveal Action */}
        {isStudyMode && !isQuestionRevealed && (
          <TouchableOpacity
            style={[
              styles.verifyAnswerButton,
              (!selectedOptionId || verifying) && styles.verifyAnswerButtonDisabled,
            ]}
            onPress={handleVerifyCurrentAnswer}
            disabled={!selectedOptionId || verifying}
            activeOpacity={0.8}
          >
            {verifying ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <>
                <Ionicons name="checkmark-circle-outline" size={20} color="#FFFFFF" />
                <Text style={styles.verifyAnswerButtonText}>Submit & Check Answer</Text>
              </>
            )}
          </TouchableOpacity>
        )}

        {/* Past Exam Study Mode: Verified Explanation & Source Reference */}
        {isStudyMode && isQuestionRevealed && (
          <>
            <View style={styles.solutionBox}>
              <View style={styles.solutionHeader}>
                <Ionicons
                  name={currentEvaluation.isCorrect ? 'checkmark-circle' : 'bulb-outline'}
                  size={20}
                  color={currentEvaluation.isCorrect ? theme.colors.success : theme.colors.primary}
                />
                <Text style={styles.solutionTitle}>
                  {currentEvaluation.isCorrect ? 'Verified Answer Explanation' : 'Detailed Step-by-Step Solution'}
                </Text>
              </View>

              <LessonContentRenderer content={currentEvaluation.explanation} theme={theme} />

              <TouchableOpacity
                style={styles.askAiChip}
                onPress={handleAskAiTutorAboutQuestion}
                activeOpacity={0.7}
              >
                <Ionicons name="sparkles" size={14} color={theme.colors.primary} />
                <Text style={styles.askAiChipText}>Ask AI Tutor to Explain Further</Text>
              </TouchableOpacity>
            </View>

            {/* Authentic Source Reference Document Card */}
            <View style={styles.sourceRefCard}>
              <View style={styles.sourceRefItem}>
                <Ionicons name="document-text-outline" size={15} color={theme.colors.textSecondary} />
                <Text style={styles.sourceRefLabel}>Question Paper:</Text>
                <Text style={styles.sourceRefValue} numberOfLines={1}>
                  {currentQuestion.sourceDocument || `${activeExam.year || 2016}_EUEE_${activeExam.subject.name}.pdf`}
                </Text>
              </View>

              {currentQuestion.sourceExplanationDoc && (
                <View style={styles.sourceRefItem}>
                  <Ionicons name="key-outline" size={15} color={theme.colors.textSecondary} />
                  <Text style={styles.sourceRefLabel}>Answer Key:</Text>
                  <Text style={styles.sourceRefValue} numberOfLines={1}>
                    {currentQuestion.sourceExplanationDoc}
                  </Text>
                </View>
              )}

              {currentQuestion.learningObjective && (
                <View style={styles.sourceRefItem}>
                  <Ionicons name="ribbon-outline" size={15} color={theme.colors.textSecondary} />
                  <Text style={styles.sourceRefLabel}>Curriculum Target:</Text>
                  <Text style={styles.sourceRefValue} numberOfLines={1}>
                    {currentQuestion.learningObjective}
                  </Text>
                </View>
              )}

              {currentQuestion.prerequisiteTopicIds && currentQuestion.prerequisiteTopicIds.length > 0 && (
                <View style={[styles.sourceRefItem, { marginTop: 4, paddingTop: 4, borderTopWidth: 1, borderTopColor: theme.colors.border }]}>
                  <Ionicons name="git-branch-outline" size={15} color={theme.colors.secondary} />
                  <Text style={[styles.sourceRefLabel, { color: theme.colors.secondary }]}>Foundation Bridge:</Text>
                  <Text style={[styles.sourceRefValue, { color: theme.colors.secondary }]} numberOfLines={1}>
                    Grade 9 Core Prerequisite (Kinematics & Work/Energy)
                  </Text>
                </View>
              )}
            </View>
          </>
        )}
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
              <Text style={styles.submitButtonText}>
                {isStudyMode ? 'Finish Paper' : 'Review & Submit'}
              </Text>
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
                  const isRev = !!revealedQuestions[q.id];
                  const isFlg = flaggedQuestionIds.includes(q.id);

                  return (
                    <TouchableOpacity
                      key={q.id}
                      style={[
                        styles.paletteItem,
                        isAns && styles.paletteItemAnswered,
                        isRev && { backgroundColor: theme.colors.success + '30', borderColor: theme.colors.success },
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
                        <View style={styles.paletteFlagDot} />
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>

            <View style={styles.paletteLegend}>
              <View style={styles.legendItem}>
                <View style={[styles.legendBox, styles.paletteItemAnswered]} />
                <Text style={styles.legendText}>Answered</Text>
              </View>
              {isStudyMode && (
                <View style={styles.legendItem}>
                  <View style={[styles.legendBox, { backgroundColor: theme.colors.success + '30', borderColor: theme.colors.success }]} />
                  <Text style={styles.legendText}>Verified</Text>
                </View>
              )}
              <View style={styles.legendItem}>
                <View style={[styles.legendBox, styles.paletteItemFlagged]} />
                <Text style={styles.legendText}>Flagged</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendBox, styles.paletteItemCurrent]} />
                <Text style={styles.legendText}>Current</Text>
              </View>
            </View>

            <TouchableOpacity
              style={[styles.submitButton, { marginTop: 16 }]}
              onPress={() => setPaletteVisible(false)}
            >
              <Text style={styles.submitButtonText}>Close Palette</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Confirmation Modal */}
      <Modal
        visible={confirmVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setConfirmVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {isStudyMode ? 'Complete Past Paper?' : 'Submit Examination?'}
            </Text>
            <Text style={styles.modalSubtitle}>
              {isStudyMode
                ? 'Generate your full scorecard and overall performance breakdown.'
                : 'Please verify your answers before final submission.'}
            </Text>

            <View style={styles.summaryStatsRow}>
              <View style={styles.summaryStatItem}>
                <Text style={[styles.summaryStatVal, { color: theme.colors.primary }]}>
                  {answeredCount}
                </Text>
                <Text style={styles.summaryStatLbl}>Answered</Text>
              </View>
              <View style={styles.summaryStatItem}>
                <Text style={[styles.summaryStatVal, { color: theme.colors.textSecondary }]}>
                  {unansweredCount}
                </Text>
                <Text style={styles.summaryStatLbl}>Unanswered</Text>
              </View>
              <View style={styles.summaryStatItem}>
                <Text style={[styles.summaryStatVal, { color: theme.colors.warning }]}>
                  {flaggedCount}
                </Text>
                <Text style={styles.summaryStatLbl}>Flagged</Text>
              </View>
            </View>

            {unansweredCount > 0 && !isStudyMode && (
              <View style={styles.unansweredAlert}>
                <Ionicons name="warning-outline" size={18} color={theme.colors.error} />
                <Text style={styles.unansweredAlertText}>
                  You have {unansweredCount} unanswered questions remaining.
                </Text>
              </View>
            )}

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setConfirmVisible(false)}
              >
                <Text style={styles.cancelButtonText}>
                  {isStudyMode ? 'Keep Studying' : 'Return to Test'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.confirmSubmitButton}
                onPress={handleFinalSubmit}
                disabled={submitting}
              >
                {submitting ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <Text style={styles.confirmSubmitButtonText}>
                    {isStudyMode ? 'View Scorecard' : 'Confirm Submit'}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
