// Styles for Virtual Labs & Practical Learning Catalog Hub
// Module: Step 6 Virtual Laboratories & Textbook Practical Learning System

import { StyleSheet } from 'react-native';
import { Theme } from '../../src/theme/lightTheme';

export function createLabsIndexStyles(theme: Theme) {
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
      fontSize: 16,
      fontWeight: '600',
      color: theme.colors.primary,
    },
    headerTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: theme.colors.textPrimary,
    },
    scrollContent: {
      padding: theme.spacing.md,
      paddingBottom: theme.spacing.xxl * 2,
    },

    // Hero Banner
    bannerCard: {
      backgroundColor: '#1E1B4B',
      borderRadius: theme.radius.lg,
      padding: theme.spacing.lg,
      marginBottom: theme.spacing.md,
      borderWidth: 1,
      borderColor: '#312E81',
    },
    bannerBadge: {
      backgroundColor: 'rgba(255, 255, 255, 0.15)',
      alignSelf: 'flex-start',
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: theme.radius.full,
      marginBottom: 8,
    },
    bannerBadgeText: {
      color: '#E0E7FF',
      fontSize: 11,
      fontWeight: '700',
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    bannerTitle: {
      fontSize: 19,
      fontWeight: '800',
      color: '#FFFFFF',
      marginBottom: 4,
    },
    bannerDescription: {
      fontSize: 13,
      color: '#C7D2FE',
      lineHeight: 18,
    },

    // Section Headers
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 8,
      marginTop: 6,
    },
    sectionTitle: {
      fontSize: 13,
      fontWeight: '700',
      color: theme.colors.textPrimary,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    sectionMeta: {
      fontSize: 12,
      color: theme.colors.textSecondary,
      fontWeight: '500',
    },

    // Grade Selector Tabs
    gradeTabsContainer: {
      flexDirection: 'row',
      backgroundColor: '#E2E8F0',
      borderRadius: 12,
      padding: 3,
      marginBottom: theme.spacing.md,
    },
    gradeTab: {
      flex: 1,
      paddingVertical: 10,
      alignItems: 'center',
      borderRadius: 10,
    },
    gradeTabActive: {
      backgroundColor: '#FFFFFF',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
      elevation: 2,
    },
    gradeTabText: {
      fontSize: 13,
      fontWeight: '600',
      color: '#64748B',
    },
    gradeTabTextActive: {
      color: '#1E1B4B',
      fontWeight: '700',
    },

    // Subject Cards Grid
    subjectCardsRow: {
      flexDirection: 'row',
      gap: 10,
      marginBottom: theme.spacing.md,
    },
    subjectCard: {
      flex: 1,
      backgroundColor: theme.colors.surface,
      borderRadius: 14,
      padding: 12,
      borderWidth: 1.5,
      borderColor: theme.colors.border,
      alignItems: 'center',
    },
    subjectCardActive: {
      borderColor: theme.colors.primary,
      backgroundColor: '#EFF6FF',
    },
    subjectIconContainer: {
      width: 44,
      height: 44,
      borderRadius: 22,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 8,
    },
    subjectIconText: {
      fontSize: 22,
    },
    subjectTitle: {
      fontSize: 14,
      fontWeight: '700',
      color: theme.colors.textPrimary,
      marginBottom: 2,
    },
    subjectTitleActive: {
      color: theme.colors.primary,
    },
    subjectMeta: {
      fontSize: 11,
      color: theme.colors.textSecondary,
      fontWeight: '500',
    },

    // View Mode Switcher Tabs
    viewModeSwitcher: {
      flexDirection: 'row',
      backgroundColor: '#F1F5F9',
      borderRadius: 12,
      padding: 4,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: '#E2E8F0',
    },
    viewModeTab: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      paddingVertical: 10,
      borderRadius: 9,
    },
    viewModeTabActive: {
      backgroundColor: '#FFFFFF',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 3,
      elevation: 2,
    },
    viewModeTabText: {
      fontSize: 12,
      fontWeight: '600',
      color: '#64748B',
    },
    viewModeTabTextActive: {
      color: '#0F172A',
      fontWeight: '700',
    },

    // Featured Interactive Virtual Lab Cards
    featuredSectionContainer: {
      gap: 14,
      marginBottom: 20,
    },
    featuredLabCard: {
      backgroundColor: '#FFFFFF',
      borderRadius: 16,
      padding: 16,
      borderWidth: 1.5,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.08,
      shadowRadius: 6,
      elevation: 3,
    },
    featuredLabCardTop: {
      flexDirection: 'row',
      gap: 12,
      alignItems: 'flex-start',
      marginBottom: 10,
    },
    featuredIconCircle: {
      width: 48,
      height: 48,
      borderRadius: 24,
      justifyContent: 'center',
      alignItems: 'center',
    },
    featuredIconEmoji: {
      fontSize: 24,
    },
    featuredMetaColumn: {
      flex: 1,
    },
    featuredBadgeRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginBottom: 3,
    },
    featuredBadgePill: {
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: 6,
    },
    featuredBadgePillText: {
      fontSize: 10,
      fontWeight: '800',
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    featuredCurriculumRef: {
      fontSize: 11,
      color: '#64748B',
      fontWeight: '600',
    },
    featuredLabTitle: {
      fontSize: 16,
      fontWeight: '800',
      color: '#0F172A',
      lineHeight: 22,
    },
    featuredLabDescription: {
      fontSize: 13,
      color: '#475569',
      lineHeight: 19,
      marginBottom: 12,
    },
    featuredApparatusContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
      marginBottom: 14,
    },
    featuredApparatusPill: {
      backgroundColor: '#F8FAFC',
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 6,
      borderWidth: 1,
      borderColor: '#E2E8F0',
    },
    featuredApparatusText: {
      fontSize: 11,
      color: '#334155',
      fontWeight: '500',
    },
    featuredLaunchButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      paddingVertical: 12,
      borderRadius: 12,
      shadowColor: '#4F46E5',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.2,
      shadowRadius: 4,
      elevation: 2,
    },
    featuredLaunchButtonText: {
      color: '#FFFFFF',
      fontSize: 14,
      fontWeight: '800',
      letterSpacing: 0.3,
    },

    // Chapter Accordion / Selector
    chapterScrollContainer: {
      marginBottom: theme.spacing.md,
    },
    chapterPill: {
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 20,
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.border,
      marginRight: 8,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    chapterPillActive: {
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.primary,
    },
    chapterPillText: {
      fontSize: 12,
      fontWeight: '600',
      color: theme.colors.textSecondary,
    },
    chapterPillTextActive: {
      color: '#FFFFFF',
      fontWeight: '700',
    },

    // Learning Format Chips
    formatScrollContainer: {
      marginBottom: theme.spacing.md,
    },
    formatChip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 12,
      paddingVertical: 7,
      borderRadius: 16,
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.border,
      marginRight: 8,
    },
    formatChipActive: {
      backgroundColor: '#1E293B',
      borderColor: '#1E293B',
    },
    formatChipText: {
      fontSize: 12,
      fontWeight: '600',
      color: '#475569',
    },
    formatChipTextActive: {
      color: '#FFFFFF',
      fontWeight: '700',
    },

    // Search Bar
    searchContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.surface,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.colors.border,
      paddingHorizontal: 12,
      paddingVertical: 8,
      marginBottom: theme.spacing.md,
      gap: 8,
    },
    searchInput: {
      flex: 1,
      fontSize: 14,
      color: theme.colors.textPrimary,
      padding: 0,
    },

    // Activity Cards
    activityCard: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.lg,
      padding: theme.spacing.md,
      borderWidth: 1,
      borderColor: theme.colors.border,
      marginBottom: theme.spacing.md,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 4,
      elevation: 2,
    },
    activityCardHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 8,
    },
    codeBadge: {
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 6,
      backgroundColor: '#F1F5F9',
    },
    codeBadgeText: {
      fontSize: 11,
      fontWeight: '700',
      color: '#334155',
    },
    formatTag: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 6,
    },
    formatTagText: {
      fontSize: 10,
      fontWeight: '700',
      textTransform: 'uppercase',
    },
    activityTitle: {
      fontSize: 15,
      fontWeight: '700',
      color: theme.colors.textPrimary,
      marginBottom: 4,
    },
    activityObjective: {
      fontSize: 13,
      color: theme.colors.textSecondary,
      lineHeight: 18,
      marginBottom: 10,
    },
    activityCardFooter: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      borderTopWidth: 1,
      borderTopColor: theme.colors.border,
      paddingTop: 8,
    },
    textbookRefText: {
      fontSize: 11,
      color: '#64748B',
      fontWeight: '600',
      flex: 1,
    },
    actionPill: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#F1F5F9',
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: theme.radius.full,
      gap: 4,
    },
    actionPillText: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.colors.primary,
    },
    launchWorkbenchPill: {
      backgroundColor: '#4F46E5',
    },
    launchWorkbenchPillText: {
      color: '#FFFFFF',
    },
  });
}
