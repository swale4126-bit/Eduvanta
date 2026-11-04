// Subject Details Screen Styles

import { StyleSheet } from 'react-native';
import { Theme } from '../../src/theme/lightTheme';

export const createSubjectDetailsStyles = (theme: Theme) =>
  StyleSheet.create({
    scrollContent: {
      paddingBottom: theme.spacing.xxxl,
    },
    topNav: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: theme.spacing.md,
      marginBottom: theme.spacing.md,
    },
    backButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.xs,
      paddingVertical: theme.spacing.xs,
    },
    backIcon: {
      fontSize: 20,
      color: theme.colors.textPrimary,
    },
    backText: {
      ...(theme.typography['label'] as object),
      color: theme.colors.textPrimary,
      fontWeight: '600',
    },
    heroCard: {
      borderRadius: theme.radius.xxl,
      padding: theme.spacing.xl,
      marginBottom: theme.spacing.xl,
      ...(theme.shadows['md'] as object),
    },
    heroTopRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: theme.spacing.md,
    },
    subjectBadge: {
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.xxs,
      borderRadius: theme.radius.full,
      backgroundColor: 'rgba(255,255,255,0.2)',
    },
    subjectBadgeText: {
      ...(theme.typography['caption'] as object),
      color: theme.colors.textInverse,
      fontWeight: '700',
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    heroIconContainer: {
      width: 56,
      height: 56,
      borderRadius: theme.radius.xl,
      backgroundColor: 'rgba(255,255,255,0.2)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    heroIcon: {
      fontSize: 28,
    },
    heroTitle: {
      ...(theme.typography['displayMedium'] as object),
      color: theme.colors.textInverse,
      marginBottom: theme.spacing.xs,
    },
    heroSubtitle: {
      ...(theme.typography['bodyRegular'] as object),
      color: 'rgba(255,255,255,0.85)',
      lineHeight: 22,
    },
    heroStatsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.lg,
      marginTop: theme.spacing.lg,
      paddingTop: theme.spacing.md,
      borderTopWidth: 1,
      borderTopColor: 'rgba(255,255,255,0.15)',
    },
    heroStatItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.xs,
    },
    heroStatText: {
      ...(theme.typography['caption'] as object),
      color: theme.colors.textInverse,
      fontWeight: '600',
    },
    sectionTitle: {
      ...(theme.typography['h3'] as object),
      color: theme.colors.textPrimary,
      marginBottom: theme.spacing.md,
    },
    chapterList: {
      gap: theme.spacing.md,
    },
    chapterCard: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.xl,
      padding: theme.spacing.base,
      borderWidth: 1.5,
      borderColor: theme.colors.border,
      gap: theme.spacing.md,
      ...(theme.shadows['sm'] as object),
    },
    chapterCardHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.md,
    },
    chapterNumberBadge: {
      width: 42,
      height: 42,
      borderRadius: theme.radius.lg,
      alignItems: 'center',
      justifyContent: 'center',
    },
    chapterNumberText: {
      fontSize: 16,
      fontWeight: '700',
      color: theme.colors.textInverse,
    },
    chapterInfo: {
      flex: 1,
    },
    chapterTitle: {
      ...(theme.typography['label'] as object),
      fontSize: 16,
      color: theme.colors.textPrimary,
      fontWeight: '700',
    },
    chapterDescription: {
      ...(theme.typography['caption'] as object),
      color: theme.colors.textSecondary,
      marginTop: 2,
    },
    chapterChevron: {
      fontSize: 20,
      color: theme.colors.textMuted,
    },
    topicsPreview: {
      borderTopWidth: 1,
      borderTopColor: theme.colors.border,
      paddingTop: theme.spacing.sm,
      gap: theme.spacing.xs,
    },
    topicPreviewItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.sm,
    },
    topicBullet: {
      width: 6,
      height: 6,
      borderRadius: theme.radius.full,
      backgroundColor: theme.colors.primary,
    },
    topicPreviewTitle: {
      ...(theme.typography['caption'] as object),
      color: theme.colors.textSecondary,
      flex: 1,
    },
  });
