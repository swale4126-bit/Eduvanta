// Styles for Interactive Virtual Laboratory Studio
// Module: Step 6 Virtual Laboratories

import { StyleSheet } from 'react-native';
import { Theme } from '../../src/theme/lightTheme';

export function createLabStudioStyles(theme: Theme) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.md,
      backgroundColor: theme.colors.surface,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
    },
    backButton: {
      padding: theme.spacing.xs,
    },
    backButtonText: {
      fontSize: 18,
      fontWeight: '600',
      color: theme.colors.primary,
    },
    headerTitleContainer: {
      flex: 1,
      alignItems: 'center',
      paddingHorizontal: theme.spacing.sm,
    },
    headerTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: theme.colors.textPrimary,
      textAlign: 'center',
    },
    headerSubtitle: {
      fontSize: 12,
      color: theme.colors.textSecondary,
      marginTop: 2,
    },
    scrollContent: {
      padding: theme.spacing.md,
      paddingBottom: theme.spacing.xxl * 2,
    },
    // Mode Switcher (Live vs Compare)
    modeTabsRow: {
      flexDirection: 'row',
      backgroundColor: theme.colors.surfaceSubtle,
      borderRadius: theme.radius.full,
      padding: 4,
      marginBottom: theme.spacing.md,
    },
    modeTab: {
      flex: 1,
      paddingVertical: theme.spacing.sm,
      alignItems: 'center',
      borderRadius: theme.radius.full,
    },
    modeTabActive: {
      backgroundColor: theme.colors.surface,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
      elevation: 2,
    },
    modeTabText: {
      fontSize: 13,
      fontWeight: '600',
      color: theme.colors.textSecondary,
    },
    modeTabTextActive: {
      color: theme.colors.primary,
      fontWeight: '700',
    },
    // Simulation Card Section
    simCardWrapper: {
      marginBottom: theme.spacing.md,
    },
    // Variables Controls Section
    sectionCard: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.lg,
      padding: theme.spacing.md,
      borderWidth: 1,
      borderColor: theme.colors.border,
      marginBottom: theme.spacing.md,
    },
    sectionTitle: {
      fontSize: 15,
      fontWeight: '700',
      color: theme.colors.textPrimary,
      marginBottom: 4,
    },
    sectionDesc: {
      fontSize: 12,
      color: theme.colors.textSecondary,
      marginBottom: theme.spacing.md,
    },
    variableRow: {
      marginBottom: theme.spacing.md,
    },
    variableLabelRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 6,
    },
    variableLabel: {
      fontSize: 13,
      fontWeight: '600',
      color: theme.colors.textPrimary,
    },
    variableValueBadge: {
      backgroundColor: theme.colors.surfaceSubtle,
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: theme.radius.sm,
    },
    variableValueText: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.colors.primary,
    },
    stepperControls: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.sm,
    },
    stepperButton: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: theme.colors.surfaceSubtle,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    stepperButtonText: {
      fontSize: 18,
      fontWeight: '700',
      color: theme.colors.textPrimary,
    },
    sliderTrackSubstitute: {
      flex: 1,
      height: 8,
      backgroundColor: theme.colors.surfaceSubtle,
      borderRadius: 4,
      overflow: 'hidden',
    },
    sliderFill: {
      height: '100%',
      backgroundColor: theme.colors.primary,
      borderRadius: 4,
    },
    // Radio chips row (e.g. Gravity selector, Indicator selector)
    radioChipsRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.spacing.xs,
    },
    radioChip: {
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: 6,
      borderRadius: theme.radius.full,
      backgroundColor: theme.colors.surfaceSubtle,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    radioChipActive: {
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.primary,
    },
    radioChipText: {
      fontSize: 12,
      fontWeight: '600',
      color: theme.colors.textPrimary,
    },
    radioChipTextActive: {
      color: '#FFFFFF',
    },
    // Compare Mode Panel
    compareCard: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.lg,
      padding: theme.spacing.md,
      borderWidth: 1,
      borderColor: theme.colors.border,
      marginBottom: theme.spacing.md,
    },
    benchmarkButton: {
      backgroundColor: theme.colors.secondary,
      paddingVertical: 10,
      paddingHorizontal: theme.spacing.md,
      borderRadius: theme.radius.md,
      alignItems: 'center',
      marginBottom: theme.spacing.md,
    },
    benchmarkButtonText: {
      color: '#FFFFFF',
      fontSize: 13,
      fontWeight: '700',
    },
    comparisonGrid: {
      flexDirection: 'row',
      gap: theme.spacing.sm,
      marginBottom: theme.spacing.md,
    },
    comparisonColumn: {
      flex: 1,
      backgroundColor: theme.colors.surfaceSubtle,
      padding: theme.spacing.sm,
      borderRadius: theme.radius.md,
    },
    comparisonColumnTitle: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.colors.textSecondary,
      marginBottom: 6,
      textAlign: 'center',
    },
    comparisonDataText: {
      fontSize: 13,
      fontWeight: '600',
      color: theme.colors.textPrimary,
      marginBottom: 4,
    },
    deltaBadge: {
      backgroundColor: '#FEF3C7',
      padding: theme.spacing.sm,
      borderRadius: theme.radius.sm,
    },
    deltaBadgeText: {
      fontSize: 12,
      fontWeight: '600',
      color: '#92400E',
    },
    // Scientific Explanation Card
    insightCard: {
      backgroundColor: '#F0FDF4',
      borderRadius: theme.radius.lg,
      padding: theme.spacing.md,
      borderWidth: 1,
      borderColor: '#BBF7D0',
      marginBottom: theme.spacing.md,
    },
    insightHeaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 6,
      gap: 6,
    },
    insightTitle: {
      fontSize: 14,
      fontWeight: '700',
      color: '#166534',
    },
    insightText: {
      fontSize: 13,
      color: '#15803D',
      lineHeight: 18,
      marginBottom: 8,
    },
    formulaText: {
      fontSize: 12,
      fontWeight: '700',
      color: '#14532D',
      fontFamily: 'monospace',
    },
    // Post-Lab Comprehension Check
    quizCard: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.lg,
      padding: theme.spacing.md,
      borderWidth: 1,
      borderColor: theme.colors.border,
      marginBottom: theme.spacing.md,
    },
    quizTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 8,
    },
    quizTitle: {
      fontSize: 14,
      fontWeight: '700',
      color: theme.colors.textPrimary,
    },
    quizQuestionStem: {
      fontSize: 13,
      fontWeight: '600',
      color: theme.colors.textPrimary,
      marginBottom: theme.spacing.sm,
    },
    quizOption: {
      paddingVertical: 10,
      paddingHorizontal: 12,
      borderRadius: theme.radius.md,
      backgroundColor: theme.colors.surfaceSubtle,
      borderWidth: 1,
      borderColor: theme.colors.border,
      marginBottom: 6,
    },
    quizOptionCorrect: {
      backgroundColor: '#DCFCE7',
      borderColor: '#22C55E',
    },
    quizOptionIncorrect: {
      backgroundColor: '#FEE2E2',
      borderColor: '#EF4444',
    },
    quizOptionText: {
      fontSize: 12,
      color: theme.colors.textPrimary,
      fontWeight: '500',
    },
    quizFeedbackBox: {
      marginTop: 8,
      padding: 8,
      borderRadius: theme.radius.sm,
      backgroundColor: theme.colors.surfaceSubtle,
    },
    quizFeedbackText: {
      fontSize: 12,
      color: theme.colors.textSecondary,
      lineHeight: 16,
    },
    // Deep Link to AI Tutor
    askTutorButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.colors.surfaceSubtle,
      paddingVertical: 12,
      borderRadius: theme.radius.md,
      borderWidth: 1,
      borderColor: theme.colors.primary,
      gap: 8,
      marginTop: theme.spacing.sm,
    },
    askTutorText: {
      fontSize: 13,
      fontWeight: '700',
      color: theme.colors.primary,
    },
  });
}
