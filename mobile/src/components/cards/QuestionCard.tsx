// Interactive Practice Question Card with Visual Assets, Verified Solutions & Layer-C AI Helper

import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Theme } from '../../theme';
import {
  EvaluationResult,
  Question,
} from '../../services/api/practiceApi';
import { aiApi } from '../../services/api/aiApi';
import { usePracticeStore } from '../../store/usePracticeStore';
import { useOfflinePracticeStore } from '../../store/useOfflinePracticeStore';
import { useAiTutorStore } from '../../store/useAiTutorStore';
import { DiagramAssetStrip } from '../content/DiagramAssetStrip';
import { formatMathText } from '../../utils/mathFormat';
import { sanitizeExplanation, hasDistinctStepByStep } from '../../utils/sanitizeExplanation';

interface QuestionCardProps {
  question: Question;
  selectedOptionId?: string;
  evaluation?: EvaluationResult;
  onSelectOption: (optionId: string) => void;
  theme: Theme;
  questionNumber?: number;
}

const SOURCE_LABELS: Record<string, string> = {
  TEXTBOOK_EXERCISE: 'MoE Textbook',
  PAST_ENTRANCE_EXAM: 'Past EUEE',
  AI_GENERATED: 'AI Practice',
};

const LEVEL_LABELS: Record<string, string> = {
  FOUNDATION: 'Foundation',
  APPLICATION: 'Application',
  ENTRANCE_STYLE: 'Entrance Style',
};

export const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  selectedOptionId,
  evaluation,
  onSelectOption,
  theme,
  questionNumber,
}) => {
  const { toggleSaveQuestion } = usePracticeStore();
  const isSavedOffline = useOfflinePracticeStore((s) =>
    s.savedQuestionIds.includes(question.id)
  );
  const isSavedLegacy = usePracticeStore((s) => !!s.savedQuestionIds[question.id]);
  const isSaved = isSavedOffline || isSavedLegacy;

  const [passageExpanded, setPassageExpanded] = useState(false);
  const [simplifiedText, setSimplifiedText] = useState<string | null>(
    evaluation?.simplifiedExplanation || null
  );
  const [simplifying, setSimplifying] = useState(false);
  const [simplifyError, setSimplifyError] = useState<string | null>(null);

  const isEvaluated = Boolean(evaluation);
  const styles = createStyles(theme);

  const gradeLvl = question.topic?.chapter?.subject?.grade?.level ?? evaluation?.gradeLevel;
  const subjectName = question.topic?.chapter?.subject?.name ?? evaluation?.subjectName;
  const subjectColor = question.topic?.chapter?.subject?.colorHex || theme.colors.primary;
  const topicTitle = question.topic?.title ?? evaluation?.topicTitle;
  const chapterTitle = question.topic?.chapter?.title ?? evaluation?.chapterTitle;

  const diffBadgeStyle =
    question.difficulty === 'EASY'
      ? { bg: '#DCFCE7', fg: '#15803D', label: 'Easy' }
      : question.difficulty === 'HARD'
      ? { bg: '#FEE2E2', fg: '#B91C1C', label: 'Hard' }
      : { bg: '#FEF3C7', fg: '#B45309', label: 'Medium' };

  const sourceLabel =
    question.sourceType === 'PAST_ENTRANCE_EXAM' && question.examYear
      ? `EUEE ${question.examYear}`
      : SOURCE_LABELS[question.sourceType || ''] || 'Practice';

  const stepText = sanitizeExplanation(evaluation?.stepByStepExplanation);
  const cleanExplanation = sanitizeExplanation(evaluation?.explanation);
  const showSeparateStepByStep = hasDistinctStepByStep(stepText, cleanExplanation);

  const handleSimplify = async () => {
    if (simplifying || simplifiedText) return;
    setSimplifying(true);
    setSimplifyError(null);
    try {
      const res = await aiApi.simplifyExplanation(question.id);
      setSimplifiedText(res.simplifiedExplanation);
    } catch {
      setSimplifyError('Connect to the internet to simplify this explanation with AI.');
    } finally {
      setSimplifying(false);
    }
  };

  return (
    <View style={styles.card}>
      {/* Top Subject + Metadata Header */}
      <View style={styles.headerRow}>
        <View style={styles.badgesWrap}>
          {subjectName && (
            <View style={[styles.subjectChip, { backgroundColor: `${subjectColor}1A` }]}>
              <Text style={[styles.subjectChipText, { color: subjectColor }]} numberOfLines={1}>
                {gradeLvl ? `G${gradeLvl} • ` : ''}
                {subjectName}
              </Text>
            </View>
          )}

          <View style={[styles.metaChip, { backgroundColor: diffBadgeStyle.bg }]}>
            <Text style={[styles.metaChipText, { color: diffBadgeStyle.fg }]}>
              {diffBadgeStyle.label}
            </Text>
          </View>

          {question.practiceLevel && (
            <View style={[styles.metaChip, { backgroundColor: theme.colors.surfaceSubtle }]}>
              <Text style={[styles.metaChipText, { color: theme.colors.textSecondary }]}>
                {LEVEL_LABELS[question.practiceLevel] || question.practiceLevel}
              </Text>
            </View>
          )}

          <View style={[styles.metaChip, { backgroundColor: `${theme.colors.primary}12` }]}>
            <Text style={[styles.metaChipText, { color: theme.colors.primary }]}>
              {sourceLabel}
            </Text>
          </View>
        </View>

        <Pressable
          style={styles.bookmarkBtn}
          onPress={() => toggleSaveQuestion(question.id)}
          accessibilityRole="button"
          accessibilityLabel={isSaved ? 'Remove bookmark' : 'Save question for revision'}
        >
          <Ionicons
            name={isSaved ? 'bookmark' : 'bookmark-outline'}
            size={21}
            color={isSaved ? theme.colors.warning : theme.colors.textSecondary}
          />
        </Pressable>
      </View>

      {/* Topic Breadcrumb */}
      {(chapterTitle || topicTitle) && (
        <Text style={styles.topicPath} numberOfLines={2}>
          {chapterTitle ? `${chapterTitle} › ` : ''}
          {topicTitle || ''}
        </Text>
      )}

      {/* Optional Reading Passage / Exam Section Header */}
      {(question.sectionTitle || question.passageText) && (
        <View style={styles.passageBox}>
          <Pressable
            style={styles.passageHeader}
            onPress={() => setPassageExpanded((prev) => !prev)}
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.passageEyebrow}>
                {question.sectionTitle || 'Reading Passage / Context'}
              </Text>
              {!passageExpanded && question.passageText && (
                <Text style={styles.passagePreview} numberOfLines={2}>
                  {formatMathText(question.passageText)}
                </Text>
              )}
            </View>
            {question.passageText && (
              <Ionicons
                name={passageExpanded ? 'chevron-up' : 'chevron-down'}
                size={18}
                color={theme.colors.primary}
              />
            )}
          </Pressable>
          {passageExpanded && question.passageText && (
            <Text style={styles.passageFull}>{formatMathText(question.passageText)}</Text>
          )}
        </View>
      )}

      {/* Question Prompt */}
      <Text style={styles.prompt}>
        {questionNumber ? `${questionNumber}. ` : ''}
        {formatMathText(question.prompt)}
      </Text>

      {/* Question Diagrams / Equations / Tables */}
      <DiagramAssetStrip
        assets={question.diagramAssetsJson}
        fallbackImageUrl={question.imageUrl}
        roleFilter="question"
        theme={theme}
      />

      {/* Multiple Choice Options */}
      <View style={styles.optionsList}>
        {question.options.map((option) => {
          const isSelected = selectedOptionId === option.id;
          const isCorrectChoice = isEvaluated && evaluation?.correctOptionId === option.id;
          const isWrongChoice = isEvaluated && isSelected && !evaluation?.isCorrect;

          let cardStyle = styles.optionBtn;
          let badgeBg = theme.colors.surfaceSubtle;
          let badgeFg = theme.colors.textPrimary;

          if (isCorrectChoice) {
            cardStyle = [styles.optionBtn, styles.optionCorrect] as any;
            badgeBg = theme.colors.success;
            badgeFg = '#FFFFFF';
          } else if (isWrongChoice) {
            cardStyle = [styles.optionBtn, styles.optionWrong] as any;
            badgeBg = theme.colors.error;
            badgeFg = '#FFFFFF';
          } else if (isSelected) {
            cardStyle = [styles.optionBtn, styles.optionSelected] as any;
            badgeBg = theme.colors.primary;
            badgeFg = '#FFFFFF';
          }

          return (
            <Pressable
              key={option.id}
              style={cardStyle}
              onPress={() => !isEvaluated && onSelectOption(option.id)}
              disabled={isEvaluated}
              accessibilityRole="radio"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={`Option ${option.label}: ${option.text}`}
            >
              <View style={[styles.optionBadge, { backgroundColor: badgeBg }]}>
                <Text style={[styles.optionBadgeText, { color: badgeFg }]}>
                  {isCorrectChoice ? '✓' : isWrongChoice ? '✕' : option.label}
                </Text>
              </View>
              <Text
                style={[
                  styles.optionText,
                  (isSelected || isCorrectChoice) && styles.optionTextBold,
                ]}
              >
                {formatMathText(option.text)}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Immediate Verified Solution Drawer */}
      {isEvaluated && evaluation && (
        <View
          style={[
            styles.explanationCard,
            {
              borderLeftColor: evaluation.isCorrect
                ? theme.colors.success
                : theme.colors.primary,
            },
          ]}
        >
          <View style={styles.evalStatusRow}>
            <Ionicons
              name={evaluation.isCorrect ? 'checkmark-circle' : 'information-circle'}
              size={20}
              color={evaluation.isCorrect ? theme.colors.success : theme.colors.error}
            />
            <Text
              style={[
                styles.evalStatusText,
                { color: evaluation.isCorrect ? theme.colors.success : theme.colors.error },
              ]}
            >
              {evaluation.isCorrect
                ? `Correct! (${evaluation.correctOptionLabel})`
                : `Incorrect — Verified Answer: Option ${evaluation.correctOptionLabel || '?'}`}
            </Text>
          </View>

          {cleanExplanation ? (
            <View style={{ marginTop: 8 }}>
              <Text style={styles.sectionSubTitle}>Verified Explanation</Text>
              <Text style={styles.explanationText}>
                {formatMathText(cleanExplanation)}
              </Text>
            </View>
          ) : null}

          {showSeparateStepByStep && (
            <View style={styles.stepBox}>
              <Text style={styles.stepTitle}>Step-by-Step Reasoning</Text>
              <Text style={styles.explanationText}>{formatMathText(stepText)}</Text>
            </View>
          )}

          {/* Solution Diagrams / Formula Crops */}
          <DiagramAssetStrip
            assets={evaluation.diagramAssetsJson || question.diagramAssetsJson}
            roleFilter="explanation"
            theme={theme}
          />

          {/* AI Layer C Simplified Helper */}
          {simplifiedText && (
            <View style={styles.aiSimpleBox}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                <Ionicons name="sparkles" size={14} color="#6D28D9" />
                <Text style={styles.aiSimpleTitle}>Simplified Breakdown (AI Study Aid)</Text>
              </View>
              <Text style={styles.explanationText}>{formatMathText(simplifiedText)}</Text>
            </View>
          )}
          {simplifyError && (
            <Text style={styles.simplifyErrText}>{simplifyError}</Text>
          )}

          {/* Textbook Reference */}
          {(question.textbookReference || evaluation.textbookReference) && (
            <View style={styles.refContainer}>
              <Text style={styles.refText}>
                📖 Textbook Reference: {question.textbookReference || evaluation.textbookReference}
              </Text>
            </View>
          )}

          {/* Action Helpers Row */}
          <View style={styles.helperActionsRow}>
            {!simplifiedText && (
              <Pressable
                style={styles.helperBtnSecondary}
                onPress={handleSimplify}
                disabled={simplifying}
              >
                {simplifying ? (
                  <ActivityIndicator size="small" color="#6D28D9" />
                ) : (
                  <>
                    <Ionicons name="sparkles-outline" size={15} color="#6D28D9" />
                    <Text style={[styles.helperBtnText, { color: '#6D28D9' }]}>
                      Simplify Explanation
                    </Text>
                  </>
                )}
              </Pressable>
            )}

            <Pressable
              style={styles.helperBtnPrimary}
              onPress={() => {
                useAiTutorStore.getState().setActiveContext({
                  grade: gradeLvl || undefined,
                  subject: subjectName || undefined,
                  chapterTitle: chapterTitle || undefined,
                  topicTitle: topicTitle || undefined,
                  sourceRef:
                    question.textbookReference ||
                    evaluation.textbookReference ||
                    question.sourceDocument ||
                    undefined,
                  questionPrompt: question.prompt,
                  userAnswer: evaluation.selectedOptionLabel
                    ? `Option ${evaluation.selectedOptionLabel}`
                    : undefined,
                  correctAnswer: evaluation.correctOptionLabel
                    ? `Option ${evaluation.correctOptionLabel}`
                    : undefined,
                  explanation: evaluation.explanation,
                });
                router.push('/(tabs)/tutor');
              }}
              accessibilityRole="button"
              accessibilityLabel="Ask AI Tutor to explain this question"
            >
              <Ionicons name="chatbubble-ellipses-outline" size={15} color={theme.colors.primary} />
              <Text style={[styles.helperBtnText, { color: theme.colors.primary }]}>
                Ask AI Tutor
              </Text>
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
};

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    card: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.xl,
      padding: 16,
      borderWidth: 1,
      borderColor: theme.colors.border,
      ...theme.shadows.sm,
    },
    headerRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      gap: 8,
    },
    badgesWrap: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
      flex: 1,
    },
    subjectChip: {
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 6,
    },
    subjectChipText: {
      fontSize: 11,
      fontWeight: '700',
    },
    metaChip: {
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 6,
    },
    metaChipText: {
      fontSize: 11,
      fontWeight: '700',
    },
    bookmarkBtn: {
      padding: 4,
    },
    topicPath: {
      fontSize: 12,
      color: theme.colors.textSecondary,
      marginTop: 8,
      fontWeight: '500',
    },
    passageBox: {
      marginTop: 10,
      padding: 10,
      backgroundColor: `${theme.colors.primary}0B`,
      borderRadius: theme.radius.md,
      borderWidth: 1,
      borderColor: `${theme.colors.primary}25`,
    },
    passageHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    passageEyebrow: {
      fontSize: 11,
      fontWeight: '700',
      color: theme.colors.primary,
      textTransform: 'uppercase',
    },
    passagePreview: {
      fontSize: 12,
      color: theme.colors.textSecondary,
      marginTop: 2,
    },
    passageFull: {
      fontSize: 13,
      lineHeight: 20,
      color: theme.colors.textPrimary,
      marginTop: 8,
    },
    prompt: {
      fontSize: 16,
      fontWeight: '600',
      lineHeight: 24,
      color: theme.colors.textPrimary,
      marginTop: 12,
      marginBottom: 10,
    },
    optionsList: {
      gap: 9,
      marginTop: 4,
    },
    optionBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 12,
      borderRadius: theme.radius.md,
      borderWidth: 1.5,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.background,
      gap: 10,
    },
    optionSelected: {
      borderColor: theme.colors.primary,
      backgroundColor: `${theme.colors.primary}10`,
    },
    optionCorrect: {
      borderColor: theme.colors.success,
      backgroundColor: '#DCFCE745',
    },
    optionWrong: {
      borderColor: theme.colors.error,
      backgroundColor: '#FEE2E245',
    },
    optionBadge: {
      width: 28,
      height: 28,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
    },
    optionBadgeText: {
      fontSize: 13,
      fontWeight: '700',
    },
    optionText: {
      flex: 1,
      fontSize: 14,
      lineHeight: 20,
      color: theme.colors.textPrimary,
    },
    optionTextBold: {
      fontWeight: '700',
    },
    explanationCard: {
      marginTop: 14,
      padding: 14,
      backgroundColor: theme.colors.surfaceSubtle,
      borderRadius: theme.radius.md,
      borderLeftWidth: 4,
    },
    evalStatusRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    evalStatusText: {
      fontSize: 14,
      fontWeight: '700',
      flex: 1,
    },
    sectionSubTitle: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.colors.textSecondary,
      textTransform: 'uppercase',
      marginBottom: 4,
    },
    explanationText: {
      fontSize: 13.5,
      lineHeight: 21,
      color: theme.colors.textPrimary,
    },
    stepBox: {
      marginTop: 10,
      padding: 10,
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.sm,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    stepTitle: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.colors.primary,
      marginBottom: 4,
    },
    aiSimpleBox: {
      marginTop: 10,
      padding: 10,
      backgroundColor: '#F5F3FF',
      borderRadius: theme.radius.sm,
      borderWidth: 1,
      borderColor: '#DDD6FE',
    },
    aiSimpleTitle: {
      fontSize: 12,
      fontWeight: '700',
      color: '#6D28D9',
    },
    simplifyErrText: {
      marginTop: 6,
      fontSize: 12,
      color: theme.colors.error,
    },
    refContainer: {
      marginTop: 10,
      paddingTop: 8,
      borderTopWidth: 1,
      borderTopColor: theme.colors.border,
      gap: 3,
    },
    refText: {
      fontSize: 11.5,
      color: theme.colors.textSecondary,
      fontWeight: '500',
    },
    helperActionsRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      marginTop: 12,
    },
    helperBtnSecondary: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 10,
      paddingVertical: 7,
      borderRadius: 8,
      backgroundColor: '#EDE9FE',
    },
    helperBtnPrimary: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 10,
      paddingVertical: 7,
      borderRadius: 8,
      backgroundColor: `${theme.colors.primary}15`,
    },
    helperBtnText: {
      fontSize: 12,
      fontWeight: '700',
    },
  });
