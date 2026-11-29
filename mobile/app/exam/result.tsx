// Official Examination Scorecard & Qualification Certificate Screen

import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useThemeStore } from '../../src/store/useThemeStore';
import { useExamStore } from '../../src/store/useExamStore';
import { usePracticeStore } from '../../src/store/usePracticeStore';
import { useAiTutorStore } from '../../src/store/useAiTutorStore';
import { LessonContentRenderer } from '../../src/components/content/LessonContentRenderer';
import { DiagramAssetStrip } from '../../src/components/content/DiagramAssetStrip';
import { formatMathText } from '../../src/utils/mathFormat';
import { sanitizeExplanation, hasDistinctStepByStep } from '../../src/utils/sanitizeExplanation';
import { ExamReviewItem } from '../../src/services/api/practiceTypes';
import { createResultStyles } from './result.styles';

export default function ExamResultScreen() {
  const router = useRouter();
  const { theme } = useThemeStore();
  const styles = useMemo(() => createResultStyles(theme), [theme]);

  const scorecard = useExamStore((state) => state.scorecard);
  const resetExam = useExamStore((state) => state.resetExam);
  const savedQuestionIds = usePracticeStore((state) => state.savedQuestionIds);
  const toggleSaveQuestion = usePracticeStore((state) => state.toggleSaveQuestion);
  const setActiveContext = useAiTutorStore((state) => state.setActiveContext);
  const addMessage = useAiTutorStore((state) => state.addMessage);

  const [expandedQuestionId, setExpandedQuestionId] = useState<string | null>(null);
  const [reviewFilter, setReviewFilter] = useState<'all' | 'incorrect' | 'saved'>('all');

  if (!scorecard) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center', padding: 24 }]}>
        <Ionicons name="ribbon-outline" size={48} color={theme.colors.textSecondary} />
        <Text style={[styles.subjectTitle, { marginTop: 12 }]}>No Scorecard Available</Text>
        <TouchableOpacity
          style={[styles.primaryButton, { paddingHorizontal: 24, marginTop: 16 }]}
          onPress={() => router.replace('/(tabs)/practice' as any)}
        >
          <Text style={styles.primaryButtonText}>Go to Practice Hub</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const minutesUsed = Math.floor(scorecard.timeSpentSec / 60);
  const secondsUsed = scorecard.timeSpentSec % 60;
  const incorrectCount = scorecard.totalQuestions - scorecard.correctCount;

  const handleAskAiTutor = () => {
    const incorrectItems = scorecard.reviewItems.filter((r) => !r.isCorrect);
    const summaryMistakes = incorrectItems
      .slice(0, 3)
      .map((item) => `• ${item.prompt.slice(0, 80)}... (Topic: ${item.topicTitle})`)
      .join('\n');

    setActiveContext({
      subject: scorecard.subjectName,
      chapterTitle: 'National Entrance Examination',
      topicTitle: scorecard.examTitle,
    });

    addMessage({
      role: 'user',
      content: `I completed "${scorecard.examTitle}" with a score of ${scorecard.score}/${scorecard.maxScore} (${scorecard.percentage}%).\n\nHere are the topics I need help with:\n${summaryMistakes}\n\nPlease analyze my misconceptions and teach me the underlying principles step-by-step for university entrance readiness!`,
    });

    router.push('/(tabs)/tutor' as any);
  };

  const handleAskItemAiTutor = (item: ExamReviewItem) => {
    const selectedOption = item.options.find((o) => o.id === item.selectedOptionId);
    const correctOption = item.options.find((o) => o.id === item.correctOptionId);

    setActiveContext({
      subject: scorecard.subjectName,
      chapterTitle: item.topicTitle || scorecard.examTitle,
      topicTitle: `Q${item.number} Review — ${scorecard.examTitle}`,
    });

    addMessage({
      role: 'user',
      content: [
        `Please help me understand Question ${item.number} from "${scorecard.examTitle}":`,
        item.prompt,
        selectedOption ? `My answer: (${selectedOption.label}) ${selectedOption.text}` : 'I skipped this question.',
        correctOption ? `Correct answer: (${correctOption.label}) ${correctOption.text}` : '',
        item.explanation ? `Verified answer key: ${item.explanation}` : '',
      ]
        .filter(Boolean)
        .join('\n\n'),
    });

    router.push('/(tabs)/tutor' as any);
  };

  const filteredReviewItems = scorecard.reviewItems.filter((item) => {
    if (reviewFilter === 'incorrect') return !item.isCorrect;
    if (reviewFilter === 'saved') return Boolean(savedQuestionIds[item.questionId]);
    return true;
  });

  const handleDone = () => {
    resetExam();
    router.replace('/(tabs)/practice' as any);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleDone} style={{ padding: 4 }}>
          <Ionicons name="close" size={24} color={theme.colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Examination Scorecard</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Certificate Hero */}
        <View style={styles.certificateHero}>
          <Text style={styles.examTitle}>{scorecard.examTitle}</Text>
          <Text style={styles.subjectTitle}>{scorecard.subjectName} Examination</Text>

          {/* Score Ring */}
          <View style={styles.scoreRingContainer}>
            <Text style={styles.scoreRingScore}>{scorecard.percentage}%</Text>
            <Text style={styles.scoreRingMax}>
              {scorecard.score} / {scorecard.maxScore} Pts
            </Text>
          </View>

          {/* Pass Status Badge */}
          <View
            style={[
              styles.statusBadge,
              scorecard.passed ? styles.statusBadgePass : styles.statusBadgeFail,
            ]}
          >
            <Text
              style={[
                styles.statusBadgeText,
                { color: scorecard.passed ? theme.colors.success : theme.colors.error },
              ]}
            >
              {scorecard.passed ? '✓ PASSED EXAMINATION' : '✗ BELOW THRESHOLD'}
            </Text>
          </View>

          {/* University Entrance Qualification Level */}
          <View style={styles.qualificationCard}>
            <Text style={styles.qualificationLabel}>National University Entrance Rating</Text>
            <Text style={styles.qualificationText}>{scorecard.qualificationLevel}</Text>
          </View>
        </View>

        {/* Quick Stats Grid */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Ionicons name="checkmark-circle-outline" size={24} color={theme.colors.success} />
            <Text style={styles.statValue}>{scorecard.correctCount}</Text>
            <Text style={styles.statLabel}>Correct</Text>
          </View>

          <View style={styles.statCard}>
            <Ionicons name="close-circle-outline" size={24} color={theme.colors.error} />
            <Text style={styles.statValue}>{incorrectCount}</Text>
            <Text style={styles.statLabel}>Incorrect</Text>
          </View>

          <View style={styles.statCard}>
            <Ionicons name="time-outline" size={24} color={theme.colors.primary} />
            <Text style={styles.statValue}>
              {minutesUsed}m {secondsUsed}s
            </Text>
            <Text style={styles.statLabel}>Time Used</Text>
          </View>
        </View>

        {/* AI Tutor Diagnostic CTA */}
        {incorrectCount > 0 && (
          <View style={styles.aiCtaCard}>
            <Ionicons name="sparkles" size={28} color={theme.colors.primary} />
            <View style={styles.aiCtaTextContainer}>
              <Text style={styles.aiCtaTitle}>AI Diagnostic Review</Text>
              <Text style={styles.aiCtaDescription}>
                Let Gemini AI Tutor analyze your {incorrectCount} mistakes and teach the derivations.
              </Text>
            </View>
            <TouchableOpacity
              style={styles.aiCtaButton}
              onPress={handleAskAiTutor}
              activeOpacity={0.8}
            >
              <Text style={styles.aiCtaButtonText}>Analyze</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Topic Mastery Breakdown */}
        {scorecard.topicBreakdown && scorecard.topicBreakdown.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Curriculum Topic Breakdown</Text>
            {scorecard.topicBreakdown.map((t) => {
              const barColor =
                t.percentage >= 75
                  ? theme.colors.success
                  : t.percentage >= 50
                  ? theme.colors.primary
                  : theme.colors.error;

              return (
                <View key={t.topic} style={styles.topicCard}>
                  <View style={styles.topicHeader}>
                    <Text style={styles.topicName}>{t.topic}</Text>
                    <Text style={styles.topicScore}>
                      {t.correct}/{t.total} ({t.percentage}%)
                    </Text>
                  </View>
                  <View style={styles.progressBarBg}>
                    <View
                      style={[
                        styles.progressBarFill,
                        { width: `${t.percentage}%`, backgroundColor: barColor },
                      ]}
                    />
                  </View>
                </View>
              );
            })}
          </>
        )}

        {/* Detailed Question Review */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 24, marginBottom: 8 }}>
          <Text style={styles.sectionTitle}>Detailed Item Analysis</Text>
          <Text style={{ fontSize: 12, color: theme.colors.textSecondary }}>
            {filteredReviewItems.length} item{filteredReviewItems.length === 1 ? '' : 's'}
          </Text>
        </View>

        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 14 }}>
          {(
            [
              { key: 'all', label: `All (${scorecard.reviewItems.length})` },
              { key: 'incorrect', label: `Missed (${incorrectCount})` },
              { key: 'saved', label: 'Saved' },
            ] as const
          ).map((f) => {
            const active = reviewFilter === f.key;
            return (
              <TouchableOpacity
                key={f.key}
                onPress={() => setReviewFilter(f.key)}
                style={{
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                  borderRadius: 999,
                  backgroundColor: active ? theme.colors.primary : theme.colors.surfaceSubtle,
                  borderWidth: 1,
                  borderColor: active ? theme.colors.primary : theme.colors.border,
                }}
              >
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: '700',
                    color: active ? '#FFFFFF' : theme.colors.textSecondary,
                  }}
                >
                  {f.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {filteredReviewItems.length === 0 ? (
          <View style={[styles.reviewCard, { alignItems: 'center', paddingVertical: 24 }]}>
            <Text style={{ color: theme.colors.textSecondary, fontSize: 13 }}>
              No questions match the "{reviewFilter}" filter.
            </Text>
          </View>
        ) : null}

        {filteredReviewItems.map((item) => {
          const isExpanded = expandedQuestionId === item.questionId;
          const isSaved = Boolean(savedQuestionIds[item.questionId]);
          const selectedOption = item.options.find((o) => o.id === item.selectedOptionId);
          const correctOption = item.options.find((o) => o.id === item.correctOptionId);

          return (
            <View key={item.questionId} style={styles.reviewCard}>
              <View style={styles.reviewHeader}>
                <TouchableOpacity
                  style={{ flex: 1 }}
                  onPress={() =>
                    setExpandedQuestionId(isExpanded ? null : item.questionId)
                  }
                  activeOpacity={0.7}
                >
                  <Text style={styles.reviewQuestionNumber}>
                    Question {item.number} ({item.marks} Pts)
                  </Text>
                  <Text style={{ fontSize: 11, color: theme.colors.textSecondary, marginTop: 2 }}>
                    {item.topicTitle}
                  </Text>
                </TouchableOpacity>

                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <TouchableOpacity
                    onPress={() => toggleSaveQuestion(item.questionId, scorecard.examId)}
                    style={{
                      padding: 6,
                      borderRadius: 999,
                      backgroundColor: isSaved ? theme.colors.primary + '15' : theme.colors.surfaceSubtle,
                    }}
                    accessibilityLabel={isSaved ? 'Remove saved question' : 'Save question for revision'}
                  >
                    <Ionicons
                      name={isSaved ? 'bookmark' : 'bookmark-outline'}
                      size={16}
                      color={isSaved ? theme.colors.primary : theme.colors.textSecondary}
                    />
                  </TouchableOpacity>

                  <View style={item.isCorrect ? styles.badgeCorrect : styles.badgeIncorrect}>
                    <Ionicons
                      name={item.isCorrect ? 'checkmark' : 'close'}
                      size={14}
                      color={item.isCorrect ? theme.colors.success : theme.colors.error}
                    />
                    <Text style={item.isCorrect ? styles.badgeCorrectText : styles.badgeIncorrectText}>
                      {item.isCorrect ? 'Correct' : 'Incorrect'}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Question Prompt */}
              <LessonContentRenderer content={formatMathText(item.prompt)} theme={theme} />
              <DiagramAssetStrip
                assets={item.diagramAssetsJson}
                fallbackImageUrl={item.imageUrl}
                roleFilter="question"
                theme={theme}
              />

              {/* Textbook & Objective References */}
              {(item.textbookReference || item.learningObjective) && (
                <View style={{ marginTop: 8, padding: 8, backgroundColor: theme.colors.surfaceSubtle, borderRadius: 8, gap: 3 }}>
                  {item.textbookReference && (
                    <Text style={{ fontSize: 11, color: theme.colors.textSecondary }}>
                      📖 <Text style={{ fontWeight: '600' }}>Textbook Reference:</Text> {item.textbookReference}
                    </Text>
                  )}
                  {item.learningObjective && (
                    <Text style={{ fontSize: 11, color: theme.colors.primary }}>
                      🎯 <Text style={{ fontWeight: '600' }}>MoE Objective:</Text> {item.learningObjective}
                    </Text>
                  )}
                </View>
              )}

              {/* Summary of Student Choice vs Correct Choice */}
              <View style={{ marginTop: 12, gap: 4 }}>
                <Text style={{ ...styles.statLabel, color: theme.colors.textPrimary }}>
                  Your Choice:{' '}
                  <Text
                    style={{
                      fontWeight: '700',
                      color: item.isCorrect ? theme.colors.success : theme.colors.error,
                    }}
                  >
                    {selectedOption
                      ? `(${selectedOption.label}) ${formatMathText(selectedOption.text)}`
                      : 'None (Skipped)'}
                  </Text>
                </Text>

                {!item.isCorrect && correctOption && (
                  <Text style={{ ...styles.statLabel, color: theme.colors.success }}>
                    Correct Answer:{' '}
                    <Text style={{ fontWeight: '700' }}>
                      ({correctOption.label}) {formatMathText(correctOption.text)}
                    </Text>
                  </Text>
                )}
              </View>

              {/* Verified Explanation & Step-by-Step Drawer */}
              {isExpanded && (item.explanation || item.stepByStepExplanation || item.simplifiedExplanation) && (() => {
                const cleanExp = sanitizeExplanation(item.explanation);
                const cleanStep = sanitizeExplanation(item.stepByStepExplanation);
                const showStep = hasDistinctStepByStep(cleanStep, cleanExp);
                const cleanSimple = sanitizeExplanation(item.simplifiedExplanation);

                return (
                  <View style={styles.explanationDrawer}>
                    {cleanExp ? (
                      <>
                        <Text style={styles.explanationLabel}>
                          Verified Explanation:
                        </Text>
                        <LessonContentRenderer content={formatMathText(cleanExp)} theme={theme} />
                      </>
                    ) : null}

                    <DiagramAssetStrip
                      assets={item.diagramAssetsJson}
                      roleFilter="explanation"
                      theme={theme}
                    />

                    {showStep ? (
                      <View style={{ marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: theme.colors.border }}>
                        <Text style={[styles.explanationLabel, { marginBottom: 4 }]}>
                          Step-by-Step Working:
                        </Text>
                        <LessonContentRenderer content={formatMathText(cleanStep)} theme={theme} />
                      </View>
                    ) : null}

                    {cleanSimple ? (
                      <View style={{ marginTop: 10, padding: 10, backgroundColor: theme.colors.primary + '0F', borderRadius: 8 }}>
                        <Text style={[styles.explanationLabel, { color: theme.colors.primary, marginBottom: 4 }]}>
                          Simplified Breakdown:
                        </Text>
                        <LessonContentRenderer content={formatMathText(cleanSimple)} theme={theme} />
                      </View>
                    ) : null}
                  </View>
                );
              })()}

              {/* Actions Row */}
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
                <TouchableOpacity
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}
                  onPress={() => setExpandedQuestionId(isExpanded ? null : item.questionId)}
                >
                  <Text style={{ color: theme.colors.primary, fontWeight: '600', fontSize: 13 }}>
                    {isExpanded ? 'Hide Explanation' : 'Show Full Explanation'}
                  </Text>
                  <Ionicons
                    name={isExpanded ? 'chevron-up' : 'chevron-down'}
                    size={14}
                    color={theme.colors.primary}
                  />
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => handleAskItemAiTutor(item)}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 4, paddingHorizontal: 8, borderRadius: 6, backgroundColor: theme.colors.primary + '12' }}
                >
                  <Ionicons name="sparkles-outline" size={14} color={theme.colors.primary} />
                  <Text style={{ fontSize: 12, fontWeight: '700', color: theme.colors.primary }}>
                    Ask AI Tutor
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        })}

        {/* Footer Actions */}
        <View style={styles.footerActions}>
          <TouchableOpacity style={styles.primaryButton} onPress={handleDone}>
            <Text style={styles.primaryButtonText}>Complete & Return Home</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}
