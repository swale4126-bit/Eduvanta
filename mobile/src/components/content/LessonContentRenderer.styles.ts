// Lesson Content Renderer Stylesheet

import { StyleSheet } from 'react-native';
import { Theme } from '../../theme/lightTheme';
import { ReaderFontSize } from '../../store/useLessonProgressStore';

export const getFontMultiplier = (size: ReaderFontSize): number => {
  switch (size) {
    case 'small':
      return 0.9;
    case 'large':
      return 1.2;
    case 'medium':
    default:
      return 1.0;
  }
};

export const createContentRendererStyles = (theme: Theme, fontSize: ReaderFontSize = 'medium') => {
  const mult = getFontMultiplier(fontSize);

  return StyleSheet.create({
    container: {
      gap: theme.spacing[4],
    },
    h1: {
      ...theme.typography.h1,
      fontSize: 26 * mult,
      lineHeight: 32 * mult,
      color: theme.colors.textPrimary,
      marginTop: theme.spacing[4],
      marginBottom: theme.spacing[2],
    },
    h2: {
      ...theme.typography.h2,
      fontSize: 20 * mult,
      lineHeight: 26 * mult,
      color: theme.colors.textPrimary,
      marginTop: theme.spacing[5],
      marginBottom: theme.spacing[2],
      paddingBottom: theme.spacing[2],
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.borderSubtle,
    },
    h3: {
      ...theme.typography.h3,
      fontSize: 17 * mult,
      lineHeight: 22 * mult,
      color: theme.colors.textPrimary,
      marginTop: theme.spacing[3],
      marginBottom: theme.spacing[1],
    },
    paragraph: {
      ...theme.typography.body,
      fontSize: 15 * mult,
      lineHeight: 24 * mult,
      color: theme.colors.textPrimary,
      marginBottom: theme.spacing[2],
    },
    bold: {
      fontWeight: '700',
      color: theme.colors.textPrimary,
    },
    italic: {
      fontStyle: 'italic',
      color: theme.colors.textSecondary,
    },
    inlineCode: {
      ...theme.typography.code,
      fontSize: 13 * mult,
      backgroundColor: theme.colors.surfaceSubtle,
      color: theme.colors.primary,
      paddingHorizontal: theme.spacing[1],
      paddingVertical: 2,
      borderRadius: theme.radius.sm,
      borderWidth: 1,
      borderColor: theme.colors.borderSubtle,
    },
    codeBlock: {
      backgroundColor: theme.colors.surfaceSubtle,
      borderRadius: theme.radius.md,
      padding: theme.spacing[3],
      marginVertical: theme.spacing[2],
      borderWidth: 1,
      borderColor: theme.colors.borderSubtle,
    },
    codeText: {
      ...theme.typography.code,
      fontSize: 13 * mult,
      color: theme.colors.textPrimary,
      lineHeight: 18 * mult,
    },
    // Math Formula Display Card
    mathBlock: {
      backgroundColor: theme.colors.primaryMuted,
      borderRadius: theme.radius.md,
      padding: theme.spacing[4],
      marginVertical: theme.spacing[3],
      borderLeftWidth: 4,
      borderLeftColor: theme.colors.primary,
      alignItems: 'center',
    },
    mathBadge: {
      alignSelf: 'flex-start',
      backgroundColor: theme.colors.primary,
      paddingHorizontal: theme.spacing[2],
      paddingVertical: 2,
      borderRadius: theme.radius.full,
      marginBottom: theme.spacing[2],
    },
    mathBadgeText: {
      ...theme.typography.caption,
      fontSize: 11,
      fontWeight: '700',
      color: theme.colors.textInverse,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    mathFormulaText: {
      fontSize: 18 * mult,
      fontWeight: '600',
      color: theme.colors.textPrimary,
      textAlign: 'center',
      letterSpacing: 0.8,
      lineHeight: 28 * mult,
    },
    // Callout / Definition Block
    calloutBlock: {
      backgroundColor: theme.colors.surfaceElevated,
      borderRadius: theme.radius.md,
      padding: theme.spacing[3],
      marginVertical: theme.spacing[2],
      borderLeftWidth: 4,
      borderLeftColor: theme.colors.accent,
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: theme.spacing[3],
      ...theme.shadows.sm,
    },
    calloutIcon: {
      fontSize: 18,
      marginTop: 2,
    },
    calloutContent: {
      flex: 1,
    },
    calloutText: {
      ...theme.typography.bodySmall,
      fontSize: 14 * mult,
      lineHeight: 21 * mult,
      color: theme.colors.textPrimary,
    },
    // List elements
    bulletItem: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      marginBottom: theme.spacing[2],
      paddingLeft: theme.spacing[1],
    },
    bulletDot: {
      fontSize: 16,
      lineHeight: 22 * mult,
      color: theme.colors.primary,
      marginRight: theme.spacing[2],
    },
    numberedItem: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      marginBottom: theme.spacing[3],
    },
    numberBadge: {
      width: 24,
      height: 24,
      borderRadius: 12,
      backgroundColor: theme.colors.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: theme.spacing[2],
      marginTop: 2,
    },
    numberBadgeText: {
      ...theme.typography.caption,
      fontWeight: '700',
      color: theme.colors.primaryDark,
    },
    listContent: {
      flex: 1,
      ...theme.typography.body,
      fontSize: 15 * mult,
      lineHeight: 23 * mult,
      color: theme.colors.textPrimary,
    },
  });
};
