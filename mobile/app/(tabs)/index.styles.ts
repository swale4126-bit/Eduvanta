// Home Screen Styles — Redesigned for All Grades & Educational Pillars
// Aligned with Eduvanta Master Charter §9.2–9.4

import { StyleSheet } from 'react-native';
import { Theme } from '../../src/theme/lightTheme';

export const createHomeScreenStyles = (theme: Theme) =>
  StyleSheet.create({
    scrollContent: {
      paddingBottom: theme.spacing.xxxl * 2,
    },
    topHeader: {
      paddingTop: theme.spacing.lg,
      paddingBottom: theme.spacing.md,
    },
    platformBadgeRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: theme.spacing.xs,
    },
    platformBadge: {
      backgroundColor: `${theme.colors.primary}15`,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: theme.radius.full,
      borderWidth: 1,
      borderColor: `${theme.colors.primary}30`,
    },
    platformBadgeText: {
      fontSize: 11,
      fontWeight: '700',
      color: theme.colors.primary,
      textTransform: 'uppercase',
      letterSpacing: 0.6,
    },
    onlineStatusDot: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    dot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: '#10B981',
    },
    statusText: {
      fontSize: 12,
      fontWeight: '600',
      color: theme.colors.textSecondary,
    },
    greetingTitle: {
      ...(theme.typography['h1'] as object),
      fontSize: 26,
      color: theme.colors.textPrimary,
      fontWeight: '800',
    },
    greetingSubtitle: {
      fontSize: 13,
      color: theme.colors.textSecondary,
      marginTop: 2,
    },

    // Grade and Stream Selector Bar
    gradeSelectorContainer: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.xl,
      padding: theme.spacing.md,
      marginVertical: theme.spacing.md,
      borderWidth: 1,
      borderColor: theme.colors.border,
      ...(theme.shadows['sm'] as object),
    },
    gradeSelectorLabel: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.colors.textMuted,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
      marginBottom: theme.spacing.sm,
    },
    gradePillsRow: {
      flexDirection: 'row',
      gap: 8,
    },
    gradePill: {
      flex: 1,
      paddingVertical: 10,
      borderRadius: theme.radius.md,
      backgroundColor: theme.colors.surfaceSubtle,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1.5,
      borderColor: 'transparent',
    },
    gradePillActive: {
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.primary,
    },
    gradePillText: {
      fontSize: 13,
      fontWeight: '700',
      color: theme.colors.textSecondary,
    },
    gradePillTextActive: {
      color: '#FFFFFF',
    },

    // Stream Selector Row (for Grades 11 & 12)
    streamSelectorRow: {
      flexDirection: 'row',
      gap: 8,
      marginTop: 10,
      paddingTop: 10,
      borderTopWidth: 1,
      borderTopColor: theme.colors.border,
    },
    streamPill: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      paddingVertical: 8,
      paddingHorizontal: 12,
      borderRadius: theme.radius.md,
      backgroundColor: theme.colors.surfaceSubtle,
      borderWidth: 1.5,
      borderColor: 'transparent',
    },
    streamPillActive: {
      backgroundColor: `${theme.colors.secondary}15`,
      borderColor: theme.colors.secondary,
    },
    streamPillText: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.colors.textSecondary,
    },
    streamPillTextActive: {
      color: theme.colors.secondary,
    },

    // Section Headers
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: theme.spacing.lg,
      marginBottom: theme.spacing.md,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: '800',
      color: theme.colors.textPrimary,
    },
    sectionLink: {
      fontSize: 13,
      fontWeight: '700',
      color: theme.colors.primary,
    },

    // 4 Core Educational Pillars (2x2 Grid)
    pillarsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 12,
    },
    pillarCard: {
      width: '48%',
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.xl,
      padding: theme.spacing.md,
      borderWidth: 1,
      borderColor: theme.colors.border,
      ...(theme.shadows['sm'] as object),
    },
    pillarIconContainer: {
      width: 44,
      height: 44,
      borderRadius: theme.radius.lg,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 10,
    },
    pillarTitle: {
      fontSize: 14,
      fontWeight: '800',
      color: theme.colors.textPrimary,
      marginBottom: 3,
    },
    pillarSubtitle: {
      fontSize: 11,
      color: theme.colors.textSecondary,
      lineHeight: 15,
    },

    // Subject Grid (2 Columns)
    subjectGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      rowGap: 14,
    },
    subjectCardCol: {
      width: '48%',
    },

    // Progression Bridge Banner
    progressionBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#1E293B',
      borderRadius: theme.radius.xl,
      padding: theme.spacing.base,
      marginTop: theme.spacing.xl,
      gap: 12,
      ...(theme.shadows['md'] as object),
    },
    progressionIconWrap: {
      width: 44,
      height: 44,
      borderRadius: theme.radius.md,
      backgroundColor: '#334155',
      alignItems: 'center',
      justifyContent: 'center',
    },
    progressionContent: {
      flex: 1,
    },
    progressionTitle: {
      fontSize: 15,
      fontWeight: '800',
      color: '#FFFFFF',
    },
    progressionSubtitle: {
      fontSize: 12,
      color: '#94A3B8',
      marginTop: 2,
    },
    progressionArrow: {
      fontSize: 18,
      fontWeight: '700',
      color: '#38BDF8',
    },
  });
