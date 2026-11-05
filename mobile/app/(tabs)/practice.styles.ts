// Practice Tab Screen Styles

import { StyleSheet } from 'react-native';
import { Theme } from '../../src/theme/lightTheme';

export const createPracticeScreenStyles = (theme: Theme) =>
  StyleSheet.create({
    scrollContent: {
      paddingBottom: theme.spacing.xxxl,
    },
    header: {
      paddingTop: theme.spacing.xl,
      paddingBottom: theme.spacing.sm,
    },
    screenTitle: {
      ...(theme.typography['h1'] as object),
      color: theme.colors.textPrimary,
    },
    screenSubtitle: {
      ...(theme.typography['bodySmall'] as object),
      color: theme.colors.textSecondary,
      marginTop: theme.spacing.xxs,
    },
    // Segment Switch
    segmentContainer: {
      flexDirection: 'row',
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.lg,
      padding: 4,
      marginTop: theme.spacing.md,
      marginBottom: theme.spacing.lg,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    segmentButton: {
      flex: 1,
      paddingVertical: theme.spacing.sm,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: theme.radius.md,
    },
    segmentButtonActive: {
      backgroundColor: theme.colors.primary,
    },
    segmentText: {
      ...(theme.typography['caption'] as object),
      fontWeight: '600',
      color: theme.colors.textSecondary,
    },
    segmentTextActive: {
      color: '#FFFFFF',
      fontWeight: '700',
    },
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: theme.spacing.md,
      marginBottom: theme.spacing.md,
    },
    sectionTitle: {
      ...(theme.typography['h3'] as object),
      color: theme.colors.textPrimary,
    },
    // Mode cards
    modeCardsRow: {
      flexDirection: 'row',
      gap: theme.spacing.md,
    },
    modeCard: {
      flex: 1,
      borderRadius: theme.radius.xl,
      padding: theme.spacing.base,
      gap: theme.spacing.sm,
      ...(theme.shadows['sm'] as object),
    },
    modeEmoji: {
      fontSize: 28,
    },
    modeTitle: {
      ...(theme.typography['label'] as object),
      color: theme.colors.textInverse,
      fontWeight: '700',
    },
    modeDescription: {
      ...(theme.typography['caption'] as object),
      color: 'rgba(255,255,255,0.8)',
    },
    // Stat cards row
    statsRow: {
      flexDirection: 'row',
      gap: theme.spacing.md,
    },
    statCard: {
      flex: 1,
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.lg,
      padding: theme.spacing.md,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: theme.colors.border,
      gap: theme.spacing.xxs,
    },
    statValue: {
      ...(theme.typography['h2'] as object),
      color: theme.colors.textPrimary,
    },
    statLabel: {
      ...(theme.typography['caption'] as object),
      color: theme.colors.textSecondary,
      textAlign: 'center',
    },
    // Recent activity items
    recentItem: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.lg,
      padding: theme.spacing.md,
      borderWidth: 1,
      borderColor: theme.colors.border,
      marginBottom: theme.spacing.sm,
      gap: theme.spacing.md,
      ...(theme.shadows['sm'] as object),
    },
    recentIconContainer: {
      width: 44,
      height: 44,
      borderRadius: theme.radius.md,
      alignItems: 'center',
      justifyContent: 'center',
    },
    recentIcon: {
      fontSize: 20,
    },
    recentInfo: {
      flex: 1,
    },
    recentTitle: {
      ...(theme.typography['label'] as object),
      color: theme.colors.textPrimary,
      fontWeight: '600',
    },
    recentMeta: {
      ...(theme.typography['caption'] as object),
      color: theme.colors.textSecondary,
      marginTop: 2,
    },
    recentScore: {
      ...(theme.typography['label'] as object),
      fontWeight: '700',
    },
    // National Exam Cards
    examCard: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.lg,
      padding: theme.spacing.lg,
      borderWidth: 1,
      borderColor: theme.colors.border,
      marginBottom: theme.spacing.md,
      gap: theme.spacing.sm,
      ...(theme.shadows['sm'] as object),
    },
    examCardHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
    },
    examCardBadge: {
      backgroundColor: theme.colors.primary + '15',
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: 2,
      borderRadius: theme.radius.full,
    },
    examCardBadgeText: {
      ...(theme.typography['caption'] as object),
      color: theme.colors.primary,
      fontWeight: '700',
    },
    examCardTitle: {
      ...(theme.typography['h3'] as object),
      color: theme.colors.textPrimary,
      marginTop: 4,
    },
    examCardSubject: {
      ...(theme.typography['caption'] as object),
      color: theme.colors.textSecondary,
    },
    examMetaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.md,
      paddingVertical: theme.spacing.xs,
    },
    examMetaItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    examMetaText: {
      ...(theme.typography['caption'] as object),
      color: theme.colors.textSecondary,
    },
    examCtaButton: {
      backgroundColor: theme.colors.primary,
      borderRadius: theme.radius.md,
      paddingVertical: theme.spacing.sm,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 4,
    },
    examCtaButtonText: {
      ...(theme.typography['label'] as object),
      color: '#FFFFFF',
      fontWeight: '700',
    },
    // Filter Chips & Selectors
    filterSection: {
      marginBottom: theme.spacing.md,
    },
    filterLabel: {
      ...(theme.typography['caption'] as object),
      color: theme.colors.textSecondary,
      fontWeight: '700',
      textTransform: 'uppercase',
      marginBottom: theme.spacing.xs,
    },
    chipScroll: {
      flexDirection: 'row',
      gap: theme.spacing.xs,
      paddingVertical: 2,
    },
    filterChip: {
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.xs,
      borderRadius: theme.radius.full,
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    filterChipActive: {
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.primary,
    },
    filterChipText: {
      ...(theme.typography['caption'] as object),
      color: theme.colors.textSecondary,
      fontWeight: '600',
    },
    filterChipTextActive: {
      color: '#FFFFFF',
      fontWeight: '700',
    },
    // Past Paper Dual Actions
    cardActionRow: {
      flexDirection: 'row',
      gap: theme.spacing.sm,
      marginTop: theme.spacing.sm,
    },
    studyCardButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 4,
      backgroundColor: theme.colors.secondary + '12',
      borderWidth: 1.5,
      borderColor: theme.colors.secondary,
      borderRadius: theme.radius.md,
      paddingVertical: theme.spacing.sm,
    },
    studyCardButtonText: {
      ...(theme.typography['caption'] as object),
      color: theme.colors.secondary,
      fontWeight: '700',
    },
    examCardButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 4,
      backgroundColor: theme.colors.primary,
      borderRadius: theme.radius.md,
      paddingVertical: theme.spacing.sm,
    },
    examCardButtonText: {
      ...(theme.typography['caption'] as object),
      color: '#FFFFFF',
      fontWeight: '700',
    },
    cardDocRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.spacing.xs,
      paddingVertical: 4,
    },
    cardDocTag: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: theme.colors.surfaceSubtle,
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: 3,
      borderRadius: theme.radius.sm,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    cardDocText: {
      ...(theme.typography['caption'] as object),
      color: theme.colors.textSecondary,
      fontSize: 11,
    },
    startTopicCta: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.spacing.sm,
      backgroundColor: theme.colors.primary,
      borderRadius: theme.radius.lg,
      paddingVertical: theme.spacing.md,
      paddingHorizontal: theme.spacing.lg,
      marginTop: theme.spacing.sm,
      marginBottom: theme.spacing.md,
      ...(theme.shadows['sm'] as object),
    },
    startTopicCtaText: {
      ...(theme.typography['buttonLarge'] as object),
      color: '#FFFFFF',
      fontWeight: '700',
    },
  });
