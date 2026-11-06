// Analytics Screen Styles — Light & Dark theme compliant

import { StyleSheet } from 'react-native';
import { Theme } from '../../src/theme/lightTheme';

export const createAnalyticsStyles = (theme: Theme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    scrollContent: {
      paddingBottom: 48,
    },
    header: {
      paddingHorizontal: theme.spacing.lg,
      paddingTop: theme.spacing.md,
      paddingBottom: theme.spacing.sm,
    },
    backButton: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: theme.spacing.sm,
    },
    backButtonText: {
      fontSize: 15,
      fontWeight: '600',
      color: theme.colors.primary,
      marginLeft: 4,
    },
    headerTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    screenTitle: {
      fontSize: 24,
      fontWeight: '700',
      color: theme.colors.textPrimary,
      letterSpacing: -0.3,
    },
    screenSubtitle: {
      fontSize: 14,
      color: theme.colors.textSecondary,
      marginTop: 2,
    },

    // Readiness Gauge Card
    readinessCard: {
      marginHorizontal: theme.spacing.lg,
      marginTop: theme.spacing.md,
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.lg,
      padding: theme.spacing.lg,
      borderWidth: 1,
      borderColor: theme.colors.borderSubtle,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 8,
      elevation: 2,
    },
    gaugeHeaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: theme.spacing.md,
    },
    gaugeTitle: {
      fontSize: 15,
      fontWeight: '700',
      color: theme.colors.textPrimary,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    placementBadge: {
      backgroundColor: '#EDE9FE',
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: theme.radius.full,
    },
    placementBadgeText: {
      fontSize: 11,
      fontWeight: '700',
      color: '#7C3AED',
    },
    gaugeBodyRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: theme.spacing.md,
    },
    scoreCircle: {
      width: 84,
      height: 84,
      borderRadius: 42,
      backgroundColor: theme.colors.primaryMuted,
      borderWidth: 4,
      borderColor: theme.colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: theme.spacing.md,
    },
    scoreValue: {
      fontSize: 26,
      fontWeight: '800',
      color: theme.colors.primaryDark,
    },
    scoreLabel: {
      fontSize: 10,
      fontWeight: '600',
      color: theme.colors.textSecondary,
      textTransform: 'uppercase',
    },
    gaugeDetails: {
      flex: 1,
    },
    readinessLevelText: {
      fontSize: 16,
      fontWeight: '700',
      color: theme.colors.textPrimary,
      marginBottom: 4,
    },
    readinessDescText: {
      fontSize: 12,
      color: theme.colors.textSecondary,
      lineHeight: 17,
    },

    // Metrics Grid
    metricsRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: theme.spacing.sm,
      paddingTop: theme.spacing.sm,
      borderTopWidth: 1,
      borderTopColor: theme.colors.borderSubtle,
    },
    metricCol: {
      alignItems: 'center',
      flex: 1,
    },
    metricValue: {
      fontSize: 16,
      fontWeight: '700',
      color: theme.colors.textPrimary,
    },
    metricLabel: {
      fontSize: 11,
      color: theme.colors.textMuted,
      marginTop: 2,
    },

    // Coverage Bar
    coverageRow: {
      marginTop: theme.spacing.md,
    },
    coverageHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 6,
    },
    coverageLabel: {
      fontSize: 12,
      fontWeight: '600',
      color: theme.colors.textSecondary,
    },
    coveragePct: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.colors.textPrimary,
    },
    progressBarTrack: {
      height: 6,
      backgroundColor: theme.colors.surfaceSubtle,
      borderRadius: 3,
      overflow: 'hidden',
    },
    progressBarFill: {
      height: '100%',
      backgroundColor: theme.colors.primary,
      borderRadius: 3,
    },

    // Diagnostic Intelligence Section
    sectionContainer: {
      marginTop: theme.spacing.xl,
      paddingHorizontal: theme.spacing.lg,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: theme.colors.textPrimary,
      marginBottom: 4,
    },
    sectionSubtitle: {
      fontSize: 13,
      color: theme.colors.textSecondary,
      marginBottom: theme.spacing.md,
    },

    // Difference explainer banner
    explainerBanner: {
      backgroundColor: theme.colors.surfaceSubtle,
      borderRadius: theme.radius.md,
      padding: theme.spacing.md,
      marginBottom: theme.spacing.md,
      borderLeftWidth: 4,
      borderLeftColor: '#F59E0B',
    },
    explainerTitle: {
      fontSize: 13,
      fontWeight: '700',
      color: theme.colors.textPrimary,
      marginBottom: 4,
    },
    explainerText: {
      fontSize: 12,
      color: theme.colors.textSecondary,
      lineHeight: 16,
    },

    // Segment Filter Tabs
    tabsScroll: {
      paddingBottom: theme.spacing.sm,
      gap: 8,
    },
    tabPill: {
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: theme.radius.full,
      backgroundColor: theme.colors.surfaceSubtle,
      borderWidth: 1,
      borderColor: theme.colors.borderSubtle,
    },
    tabPillActive: {
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.primary,
    },
    tabPillText: {
      fontSize: 13,
      fontWeight: '600',
      color: theme.colors.textSecondary,
    },
    tabPillTextActive: {
      color: '#FFFFFF',
    },

    // Diagnostic Gap Cards
    diagnosticCard: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.md,
      padding: theme.spacing.md,
      marginBottom: theme.spacing.md,
      borderWidth: 1,
      borderColor: theme.colors.borderSubtle,
    },
    gapHeaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 8,
    },
    subjectGradeBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    subjectPill: {
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 4,
    },
    subjectPillText: {
      fontSize: 11,
      fontWeight: '700',
      color: '#FFFFFF',
    },
    gradePill: {
      backgroundColor: theme.colors.surfaceSubtle,
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 4,
    },
    gradePillText: {
      fontSize: 11,
      fontWeight: '600',
      color: theme.colors.textSecondary,
    },
    classBadge: {
      paddingHorizontal: 10,
      paddingVertical: 3,
      borderRadius: theme.radius.full,
    },
    classBadgePrereq: {
      backgroundColor: '#FEF3C7',
    },
    classBadgeWeak: {
      backgroundColor: '#FEE2E2',
    },
    classBadgeMastered: {
      backgroundColor: '#DCFCE7',
    },
    classBadgeTextPrereq: {
      fontSize: 11,
      fontWeight: '700',
      color: '#B45309',
    },
    classBadgeTextWeak: {
      fontSize: 11,
      fontWeight: '700',
      color: '#B91C1C',
    },
    classBadgeTextMastered: {
      fontSize: 11,
      fontWeight: '700',
      color: '#15803D',
    },
    topicTitleText: {
      fontSize: 16,
      fontWeight: '700',
      color: theme.colors.textPrimary,
      marginBottom: 4,
    },
    chapterTitleText: {
      fontSize: 12,
      color: theme.colors.textMuted,
      marginBottom: theme.spacing.sm,
    },

    // Prerequisite Connection Graph Trace Box
    prereqTraceBox: {
      backgroundColor: '#FFFBEB',
      borderRadius: theme.radius.sm,
      padding: theme.spacing.sm,
      marginBottom: theme.spacing.sm,
      borderWidth: 1,
      borderColor: '#FDE68A',
    },
    prereqTraceHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 4,
      gap: 4,
    },
    prereqTraceTitle: {
      fontSize: 11,
      fontWeight: '700',
      color: '#92400E',
      textTransform: 'uppercase',
    },
    prereqItemRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: 4,
    },
    prereqItemName: {
      fontSize: 13,
      fontWeight: '600',
      color: '#78350F',
      flex: 1,
    },
    prereqStatusPill: {
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: 4,
    },
    prereqStatusUntested: {
      backgroundColor: '#FEE2E2',
    },
    prereqStatusWeak: {
      backgroundColor: '#FEF3C7',
    },
    prereqStatusSolid: {
      backgroundColor: '#DCFCE7',
    },
    prereqStatusText: {
      fontSize: 10,
      fontWeight: '700',
    },

    // Root Cause Analysis Text
    rootCauseBox: {
      backgroundColor: theme.colors.surfaceSubtle,
      borderRadius: theme.radius.sm,
      padding: theme.spacing.sm,
      marginBottom: theme.spacing.sm,
    },
    rootCauseTitle: {
      fontSize: 11,
      fontWeight: '700',
      color: theme.colors.textSecondary,
      textTransform: 'uppercase',
      marginBottom: 2,
    },
    rootCauseText: {
      fontSize: 12,
      color: theme.colors.textPrimary,
      lineHeight: 17,
    },

    // Action Buttons inside Card
    actionRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-end',
      gap: 8,
      marginTop: theme.spacing.xs,
    },
    labButton: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#EDE9FE',
      paddingHorizontal: 12,
      paddingVertical: 7,
      borderRadius: theme.radius.sm,
      gap: 4,
    },
    labButtonText: {
      fontSize: 12,
      fontWeight: '700',
      color: '#6D28D9',
    },
    remedyButton: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.primary,
      paddingHorizontal: 12,
      paddingVertical: 7,
      borderRadius: theme.radius.sm,
      gap: 4,
    },
    remedyButtonText: {
      fontSize: 12,
      fontWeight: '700',
      color: '#FFFFFF',
    },

    // Remediation Recommendation Cards
    recCard: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.md,
      padding: theme.spacing.md,
      marginBottom: theme.spacing.sm,
      borderLeftWidth: 4,
      borderColor: theme.colors.borderSubtle,
    },
    recCardCritical: {
      borderLeftColor: '#EF4444',
    },
    recCardHigh: {
      borderLeftColor: '#F59E0B',
    },
    recCardMedium: {
      borderLeftColor: '#3B82F6',
    },
    recHeaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 4,
    },
    priorityBadge: {
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: 4,
    },
    priorityCritical: {
      backgroundColor: '#FEE2E2',
    },
    priorityHigh: {
      backgroundColor: '#FEF3C7',
    },
    priorityMedium: {
      backgroundColor: '#DBEAFE',
    },
    priorityText: {
      fontSize: 10,
      fontWeight: '700',
    },
    recTimeText: {
      fontSize: 11,
      color: theme.colors.textMuted,
      fontWeight: '600',
    },
    recTitle: {
      fontSize: 14,
      fontWeight: '700',
      color: theme.colors.textPrimary,
      marginBottom: 2,
    },
    recSubtitle: {
      fontSize: 12,
      fontWeight: '600',
      color: theme.colors.primary,
      marginBottom: 6,
    },
    recCitation: {
      fontSize: 11,
      fontStyle: 'italic',
      color: theme.colors.textMuted,
      marginTop: 4,
    },

    // Loading / Empty States
    loadingContainer: {
      padding: 40,
      alignItems: 'center',
      justifyContent: 'center',
    },
    loadingText: {
      fontSize: 14,
      color: theme.colors.textSecondary,
      marginTop: 12,
    },
    emptyCard: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.md,
      padding: theme.spacing.lg,
      alignItems: 'center',
      justifyContent: 'center',
    },
    emptyTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: theme.colors.textPrimary,
      marginTop: 8,
    },
    emptyText: {
      fontSize: 13,
      color: theme.colors.textSecondary,
      textAlign: 'center',
      marginTop: 4,
    },
  });
