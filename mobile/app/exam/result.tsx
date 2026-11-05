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
import { useAiTutorStore } from '../../src/store/useAiTutorStore';
import { LessonContentRenderer } from '../../src/components/content/LessonContentRenderer';
import { createResultStyles } from './result.styles';

export default function ExamResultScreen() {
  const router = useRouter();
  const { theme } = useThemeStore();
  const styles = useMemo(() => createResultStyles(theme), [theme]);

  const scorecard = useExamStore((state) => state.scorecard);
  const resetExam = useExamStore((state) => state.resetExam);
  const setActiveContext = useAiTutorStore((state) => state.setActiveContext);
  const addMessage = useAiTutorStore((state) => state.addMessage);

  const [expandedQuestionId, setExpandedQuestionId] = useState<string | null>(null);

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
        <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Detailed Item Analysis</Text>
        {scorecard.reviewItems.map((item) => {
          const isExpanded = expandedQuestionId === item.questionId;
          const selectedOption = item.options.find((o) => o.id === item.selectedOptionId);
          const correctOption = item.options.find((o) => o.id === item.correctOptionId);

          return (
            <View key={item.questionId} style={styles.reviewCard}>
              <TouchableOpacity
                style={styles.reviewHeader}
                onPress={() =>
                  setExpandedQuestionId(isExpanded ? null : item.questionId)
                }
                activeOpacity={0.7}
              >
                <Text style={styles.reviewQuestionNumber}>
                  Question {item.number} ({item.marks} Pts)
                </Text>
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
              </TouchableOpacity>

              {/* Question Prompt */}
              <LessonContentRenderer content={item.prompt} theme={theme} />

              {/* Source Document Citation & MoE Objective */}
              {item.sourceDocument && (
                <View style={{ marginTop: 8, padding: 6, backgroundColor: theme.colors.surfaceSubtle, borderRadius: 6 }}>
                  <Text style={{ fontSize: 11, color: theme.colors.textSecondary }}>
                    📜 <Text style={{ fontWeight: '600' }}>Original Source:</Text> {item.sourceDocument}
                  </Text>
                  {item.learningObjective && (
                    <Text style={{ fontSize: 11, color: theme.colors.primary, marginTop: 2 }}>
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
                      ? `(${selectedOption.label}) ${selectedOption.text}`
                      : 'None (Skipped)'}
                  </Text>
                </Text>

                {!item.isCorrect && correctOption && (
                  <Text style={{ ...styles.statLabel, color: theme.colors.success }}>
                    Correct Answer:{' '}
                    <Text style={{ fontWeight: '700' }}>
                      ({correctOption.label}) {correctOption.text}
                    </Text>
                  </Text>
                )}
              </View>

              {/* Step-by-Step Explanation Drawer */}
              {isExpanded && item.explanation && (
                <View style={styles.explanationDrawer}>
                  <Text style={styles.explanationLabel}>Step-by-Step Mathematical Derivation:</Text>
                  <LessonContentRenderer content={item.explanation} theme={theme} />
                </View>
              )}

              {/* Toggle Explanation Button */}
              <TouchableOpacity
                style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 8 }}
                onPress={() => setExpandedQuestionId(isExpanded ? null : item.questionId)}
              >
                <Text style={{ color: theme.colors.primary, fontWeight: '600', fontSize: 13 }}>
                  {isExpanded ? 'Hide Derivation' : 'Show Full Derivation'}
                </Text>
                <Ionicons
                  name={isExpanded ? 'chevron-up' : 'chevron-down'}
                  size={14}
                  color={theme.colors.primary}
                />
              </TouchableOpacity>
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
