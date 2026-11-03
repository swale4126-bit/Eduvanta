// SubjectCard — Reusable curriculum subject card

import React from 'react';
import { View, Text, Pressable, ViewStyle } from 'react-native';
import { useThemeStore } from '../../store/useThemeStore';
import { createSubjectCardStyles, SubjectCardSize } from './SubjectCard.styles';
import type { SubjectMeta } from '../../constants/curriculum';

interface SubjectCardProps {
  subject: SubjectMeta;
  size?: SubjectCardSize;
  progress?: number; // 0 - 100
  onPress: () => void;
  style?: ViewStyle;
}

export const SubjectCard: React.FC<SubjectCardProps> = ({
  subject,
  size = 'compact',
  progress = 0,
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

  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        pressed && styles.cardPressed,
        style,
      ]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${subject.name} subject`}
    >
      {/* Accent top stripe */}
      <View style={[styles.accentStripe, { backgroundColor: accentColor }]} />

      {/* Icon */}
      <View style={[styles.iconContainer, { backgroundColor: `${accentColor}20` }]}>
        <Text style={styles.iconEmoji}>{subject.icon}</Text>
      </View>

      {/* Name */}
      <Text style={styles.subjectName} numberOfLines={2}>
        {subject.name}
      </Text>
      <Text style={styles.chaptersLabel}>{subject.chapters} chapters</Text>

      {/* Progress bar */}
      {progress > 0 && (
        <>
          <View style={styles.progressBarTrack}>
            <View
              style={[
                styles.progressBarFill,
                { width: `${progress}%`, backgroundColor: accentColor },
              ]}
            />
          </View>
          <Text style={styles.progressLabel}>{progress}% complete</Text>
        </>
      )}
    </Pressable>
  );
};
