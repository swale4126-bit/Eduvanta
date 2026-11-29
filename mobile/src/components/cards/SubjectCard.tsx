// SubjectCard — Reusable curriculum subject card with authentic textbook cover

import React from 'react';
import { View, Text, Pressable, ViewStyle, Image } from 'react-native';
import { useThemeStore } from '../../store/useThemeStore';
import { createSubjectCardStyles, SubjectCardSize } from './SubjectCard.styles';
import type { SubjectMeta } from '../../constants/curriculum';
import { getBookCover } from '../../constants/bookCovers';

interface SubjectCardProps {
  subject: SubjectMeta & { gradeLevel?: number; grade?: { level?: number } };
  size?: SubjectCardSize;
  progress?: number;
  onPress: () => void;
  style?: ViewStyle;
}

export const SubjectCard: React.FC<SubjectCardProps> = ({
  subject,
  size = 'compact',
  onPress,
  style,
}) => {
  const { theme } = useThemeStore();
  const styles = React.useMemo(
    () => createSubjectCardStyles(theme, size),
    [theme, size]
  );

  const accentColor =
    theme.colors.subjects[subject.themeKey as keyof typeof theme.colors.subjects] ??
    theme.colors.primary;

  const grade = subject.gradeLevel || subject.grade?.level;
  const coverSource = getBookCover(subject.code, grade);

  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        pressed && styles.cardPressed,
        style,
      ]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${subject.name} textbook`}
    >
      {/* Book Cover (Official MoE Textbook) or Centered Subject Icon */}
      {coverSource ? (
        <View style={styles.coverWrapper}>
          <Image
            source={coverSource}
            style={styles.coverImage}
            resizeMode="cover"
          />
        </View>
      ) : (
        <View style={[styles.iconContainer, { backgroundColor: `${accentColor}1A` }]}>
          <Text style={styles.iconEmoji}>{subject.icon}</Text>
        </View>
      )}

      {/* Subject Name Only (Clean, Digital Library Style) */}
      <View style={styles.infoContainer}>
        <Text style={styles.subjectName} numberOfLines={2}>
          {subject.name}
        </Text>
      </View>
    </Pressable>
  );
};
