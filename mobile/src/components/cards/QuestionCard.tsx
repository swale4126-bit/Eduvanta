// Interactive Multiple-Choice Question Card Component

import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { router } from 'expo-router';
import { Theme } from '../../theme/lightTheme';
import { Question, EvaluationResult } from '../../services/api/practiceApi';
import { usePracticeStore } from '../../store/usePracticeStore';
import { useAiTutorStore } from '../../store/useAiTutorStore';
import { createQuestionCardStyles } from './QuestionCard.styles';

interface QuestionCardProps {
  question: Question;
  selectedOptionId?: string;
  evaluation?: EvaluationResult;
  onSelectOption: (optionId: string) => void;
  theme: Theme;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  selectedOptionId,
  evaluation,
  onSelectOption,
  theme,
}) => {
  const styles = React.useMemo(() => createQuestionCardStyles(theme), [theme]);
  const { savedQuestionIds, toggleSaveQuestion } = usePracticeStore();
  const isSaved = !!savedQuestionIds[question.id];

  const isEvaluated = !!evaluation;

  const difficultyStyle =
    question.difficulty === 'EASY'
      ? styles.difficultyEasy
      : question.difficulty === 'HARD'
      ? styles.difficultyHard
      : styles.difficultyMedium;

  const difficultyTextStyle =
    question.difficulty === 'EASY'
      ? styles.difficultyTextEasy
      : question.difficulty === 'HARD'
      ? styles.difficultyTextHard
      : styles.difficultyTextMedium;

  return (
    <View style={styles.card}>
      {/* Top Meta: Badges & Bookmark */}
      <View style={styles.topMetaRow}>
        <View style={styles.badgesRow}>
          <View style={[styles.difficultyBadge, difficultyStyle]}>
            <Text style={[styles.difficultyText, difficultyTextStyle]}>
              {question.difficulty}
            </Text>
          </View>

          {question.topic?.title ? (
            <View style={styles.topicBadge}>
              <Text style={styles.topicBadgeText}>{question.topic.title}</Text>
            </View>
          ) : null}
        </View>

        <Pressable
          style={styles.bookmarkButton}
          onPress={() => toggleSaveQuestion(question.id)}
          accessibilityRole="button"
          accessibilityLabel={isSaved ? 'Remove saved question' : 'Save question for review'}
        >
          <Text style={styles.bookmarkIcon}>{isSaved ? '★' : '☆'}</Text>
        </Pressable>
      </View>

      {/* Prompt */}
      <Text style={styles.promptText}>{question.prompt}</Text>

      {/* Options List */}
      <View style={styles.optionsList}>
        {question.options.map((option) => {
          const isSelected = selectedOptionId === option.id;
          const isCorrect = isEvaluated && evaluation.correctOptionId === option.id;
          const isIncorrect = isEvaluated && isSelected && !evaluation.isCorrect;

          let itemStyle = styles.optionItem;
          let badgeStyle = styles.optionBadge;
          let badgeTextStyle = styles.optionBadgeText;

          if (isCorrect) {
            itemStyle = { ...itemStyle, ...styles.optionItemCorrect };
            badgeStyle = { ...badgeStyle, ...styles.optionBadgeCorrect };
            badgeTextStyle = { ...badgeTextStyle, ...styles.optionBadgeTextInverse };
          } else if (isIncorrect) {
            itemStyle = { ...itemStyle, ...styles.optionItemIncorrect };
            badgeStyle = { ...badgeStyle, ...styles.optionBadgeIncorrect };
            badgeTextStyle = { ...badgeTextStyle, ...styles.optionBadgeTextInverse };
          } else if (isSelected) {
            itemStyle = { ...itemStyle, ...styles.optionItemSelected };
            badgeStyle = { ...badgeStyle, ...styles.optionBadgeSelected };
            badgeTextStyle = { ...badgeTextStyle, ...styles.optionBadgeTextInverse };
          }

          return (
            <Pressable
              key={option.id}
              style={itemStyle}
              onPress={() => !isEvaluated && onSelectOption(option.id)}
              disabled={isEvaluated}
              accessibilityRole="radio"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={`Option ${option.label}: ${option.text}`}
            >
              <View style={badgeStyle}>
                <Text style={badgeTextStyle}>
                  {isCorrect ? '✓' : isIncorrect ? '✕' : option.label}
                </Text>
              </View>

              <Text
                style={[
                  styles.optionText,
                  (isSelected || isCorrect) && styles.optionTextBold,
                ]}
              >
                {option.text}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Explanation Drawer */}
      {isEvaluated && evaluation.explanation ? (
        <View style={styles.explanationBox}>
          <View style={styles.explanationHeaderRow}>
            <Text style={styles.explanationTitle}>
              {evaluation.isCorrect ? '🎉 Correct Explanation' : '💡 Step-by-Step Solution'}
            </Text>
          </View>

          <Text style={styles.explanationText}>{evaluation.explanation}</Text>

          {(question.sourceDocument || evaluation.sourceDocument) && (
            <View style={styles.sourceTag}>
              <Text>🏛️</Text>
              <Text style={styles.sourceTagText} numberOfLines={1}>
                Source: {question.sourceDocument || evaluation.sourceDocument}
              </Text>
            </View>
          )}

          {((question.prerequisiteTopicIds && question.prerequisiteTopicIds.length > 0) ||
            (evaluation.prerequisiteTopicIds && evaluation.prerequisiteTopicIds.length > 0)) && (
            <View style={styles.prereqBox}>
              <Text style={styles.prereqTitle}>🌱 Grade 9/10 Foundation Prerequisite</Text>
              <Text style={styles.prereqText}>
                Builds directly on earlier Ethiopian curriculum concepts (kinematics & energy). Solidify your foundation before advancing!
              </Text>
            </View>
          )}

          <Pressable
            style={styles.askAiChip}
            onPress={() => {
              useAiTutorStore.getState().setActiveContext({
                subject: question.topic?.chapter?.subject?.name,
                topicTitle: question.topic?.title,
                questionPrompt: question.prompt,
                userAnswer: evaluation.selectedOptionLabel ? `Option ${evaluation.selectedOptionLabel}` : undefined,
                correctAnswer: evaluation.correctOptionLabel ? `Option ${evaluation.correctOptionLabel}` : undefined,
                explanation: evaluation.explanation,
              });
              router.push('/(tabs)/tutor');
            }}
            accessibilityRole="button"
            accessibilityLabel="Ask AI Tutor to explain this question"
          >
            <Text>🤖</Text>
            <Text style={styles.askAiChipText}>Ask AI Tutor to explain further</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
};
