// SubjectCard Styles — Professional Digital Library Textbook Card

import { StyleSheet } from 'react-native';
import { Theme } from '../../theme/lightTheme';

export type SubjectCardSize = 'compact' | 'large';

export const createSubjectCardStyles = (theme: Theme, size: SubjectCardSize = 'compact') =>
  StyleSheet.create({
    card: {
      backgroundColor: theme.colors.surface,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: theme.colors.border,
      overflow: 'hidden',
      padding: size === 'compact' ? 8 : 10,
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 5,
      elevation: 2,
      ...(size === 'compact' ? { width: 130 } : {}),
    },
    cardPressed: {
      opacity: 0.92,
      transform: [{ scale: 0.98 }],
    },
    coverWrapper: {
      width: '100%',
      aspectRatio: 0.74, // Authentic Ethiopian A4 textbook proportions
      borderRadius: 8,
      overflow: 'hidden',
      backgroundColor: theme.colors.surfaceSubtle,
      borderWidth: 1,
      borderColor: 'rgba(15, 23, 42, 0.08)',
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.12,
      shadowRadius: 4,
      elevation: 3,
    },
    coverImage: {
      width: '100%',
      height: '100%',
    },
    iconContainer: {
      width: '100%',
      aspectRatio: 0.74,
      borderRadius: 8,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: 'rgba(15, 23, 42, 0.08)',
    },
    iconEmoji: {
      fontSize: size === 'compact' ? 32 : 44,
    },
    infoContainer: {
      marginTop: 8,
      paddingHorizontal: 2,
    },
    subjectName: {
      fontSize: size === 'compact' ? 12.5 : 14,
      lineHeight: size === 'compact' ? 17 : 19,
      fontWeight: '700',
      color: theme.colors.textPrimary,
      minHeight: size === 'compact' ? 34 : 38,
    },
  });
