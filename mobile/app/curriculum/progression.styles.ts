// 4-Year University Entrance Progression Stylesheet

import { StyleSheet } from 'react-native';
import { Theme } from '../../src/theme/lightTheme';

export const createProgressionStyles = (theme: Theme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: theme.spacing.lg,
      paddingTop: theme.spacing.xl,
      paddingBottom: theme.spacing.md,
      backgroundColor: theme.colors.surface,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
    },
    backButton: {
      padding: theme.spacing.xs,
    },
    headerTitle: {
      ...(theme.typography['h3'] as object),
      color: theme.colors.textPrimary,
    },
    placeholder: {
      width: 28,
    },
    scrollContent: {
      padding: theme.spacing.lg,
      paddingBottom: theme.spacing.xxxl * 2,
    },
    heroCard: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.lg,
      padding: theme.spacing.lg,
      marginBottom: theme.spacing.lg,
      borderWidth: 1,
      borderColor: theme.colors.border,
      ...(theme.shadows['sm'] as object),
    },
    heroBadge: {
      alignSelf: 'flex-start',
      backgroundColor: theme.colors.secondary + '18',
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.xs,
      borderRadius: theme.radius.full,
      marginBottom: theme.spacing.sm,
    },
    heroBadgeText: {
      ...(theme.typography['caption'] as object),
      color: theme.colors.secondary,
      fontWeight: '700',
      textTransform: 'uppercase',
    },
    heroTitle: {
      ...(theme.typography['h2'] as object),
      color: theme.colors.textPrimary,
      marginBottom: theme.spacing.xs,
    },
    heroSubtitle: {
      ...(theme.typography['bodyRegular'] as object),
      color: theme.colors.textSecondary,
      lineHeight: 20,
    },
    // Discipline Switcher
    disciplineRow: {
      flexDirection: 'row',
      gap: theme.spacing.xs,
      marginBottom: theme.spacing.lg,
    },
    disciplineChip: {
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.xs,
      borderRadius: theme.radius.full,
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    disciplineChipActive: {
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.primary,
    },
    disciplineChipText: {
      ...(theme.typography['caption'] as object),
      color: theme.colors.textSecondary,
      fontWeight: '600',
    },
    disciplineChipTextActive: {
      color: '#FFFFFF',
      fontWeight: '700',
    },
    // Timeline Card
    stageCard: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.lg,
      padding: theme.spacing.lg,
      marginBottom: theme.spacing.md,
      borderWidth: 1,
      borderColor: theme.colors.border,
      position: 'relative',
      ...(theme.shadows['sm'] as object),
    },
    stageHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: theme.spacing.xs,
    },
    stageGradeBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    gradeLevelDot: {
      width: 10,
      height: 10,
      borderRadius: theme.radius.full,
      backgroundColor: theme.colors.primary,
    },
    stageGradeText: {
      ...(theme.typography['label'] as object),
      color: theme.colors.textPrimary,
      fontWeight: '700',
    },
    stageWeightBadge: {
      backgroundColor: theme.colors.surfaceSubtle,
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: 2,
      borderRadius: theme.radius.sm,
    },
    stageWeightText: {
      ...(theme.typography['caption'] as object),
      color: theme.colors.textSecondary,
      fontSize: 11,
      fontWeight: '600',
    },
    stageDescription: {
      ...(theme.typography['bodySmall'] as object),
      color: theme.colors.textSecondary,
      marginBottom: theme.spacing.md,
      lineHeight: 18,
    },
    chapterItem: {
      backgroundColor: theme.colors.surfaceSubtle,
      borderRadius: theme.radius.md,
      padding: theme.spacing.md,
      marginBottom: theme.spacing.xs,
      borderLeftWidth: 3,
      borderLeftColor: theme.colors.primary,
    },
    chapterTitle: {
      ...(theme.typography['label'] as object),
      color: theme.colors.textPrimary,
      fontWeight: '600',
      marginBottom: 2,
    },
    chapterTopicRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 4,
      marginTop: 4,
    },
    topicPill: {
      backgroundColor: theme.colors.surface,
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: 2,
      borderRadius: theme.radius.sm,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    topicPillText: {
      ...(theme.typography['caption'] as object),
      color: theme.colors.textSecondary,
      fontSize: 11,
    },
    // Advice card
    adviceCard: {
      backgroundColor: theme.colors.secondary + '12',
      borderRadius: theme.radius.lg,
      padding: theme.spacing.lg,
      borderWidth: 1.5,
      borderColor: theme.colors.secondary + '40',
      marginTop: theme.spacing.md,
      marginBottom: theme.spacing.xl,
    },
    adviceHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.xs,
      marginBottom: theme.spacing.xs,
    },
    adviceTitle: {
      ...(theme.typography['label'] as object),
      color: theme.colors.secondary,
      fontWeight: '700',
    },
    adviceText: {
      ...(theme.typography['bodySmall'] as object),
      color: theme.colors.textPrimary,
      lineHeight: 19,
      marginBottom: theme.spacing.md,
    },
    adviceCta: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.spacing.xs,
      backgroundColor: theme.colors.secondary,
      borderRadius: theme.radius.md,
      paddingVertical: theme.spacing.sm,
      paddingHorizontal: theme.spacing.md,
    },
    adviceCtaText: {
      ...(theme.typography['label'] as object),
      color: '#FFFFFF',
      fontWeight: '700',
    },
  });
