// Textbook Reader Screen Styles

import { StyleSheet } from 'react-native';
import { Theme } from '../../src/theme/lightTheme';

export const createTextbookReaderStyles = (theme: Theme, readingThemeBg?: string, readingThemeText?: string) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: readingThemeBg || theme.colors.background,
    },
    topHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: theme.spacing.sm,
      paddingTop: 44,
      paddingBottom: theme.spacing.sm,
      backgroundColor: theme.colors.surface,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
      zIndex: 10,
    },
    backButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingVertical: 6,
      paddingRight: 4,
    },
    backIcon: {
      fontSize: 18,
      color: theme.colors.textPrimary,
      fontWeight: '700',
    },
    backText: {
      ...(theme.typography['label'] as object),
      fontSize: 13,
      color: theme.colors.textPrimary,
      fontWeight: '600',
    },
    headerTitleWrap: {
      flex: 1,
      marginHorizontal: theme.spacing.xs,
      alignItems: 'flex-start',
    },
    headerTitle: {
      ...(theme.typography['label'] as object),
      fontSize: 13,
      fontWeight: '700',
      color: theme.colors.textPrimary,
    },
    headerSubtitle: {
      ...(theme.typography['caption'] as object),
      fontSize: 11,
      color: theme.colors.textSecondary,
    },
    headerActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    iconButton: {
      minWidth: 36,
      height: 36,
      paddingHorizontal: 8,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: theme.radius.sm,
      backgroundColor: theme.colors.surfaceSubtle,
    },
    iconButtonActive: {
      backgroundColor: theme.colors.primary,
    },
    iconText: {
      fontSize: 18,
      color: theme.colors.textPrimary,
    },
    iconTextActive: {
      color: '#FFFFFF',
    },

    // Toolbar (Modes & Settings)
    bottomDock: {
      backgroundColor: theme.colors.surface,
      borderTopWidth: 1,
      borderTopColor: theme.colors.border,
    },
    controlsBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: 6,
      backgroundColor: theme.colors.surfaceSubtle,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
    },
    modeSwitch: {
      flexDirection: 'row',
      backgroundColor: theme.colors.border,
      borderRadius: theme.radius.full,
      padding: 2,
    },
    modeOption: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: theme.radius.full,
    },
    modeOptionActive: {
      backgroundColor: theme.colors.primary,
    },
    modeOptionText: {
      fontSize: 11,
      fontWeight: '600',
      color: theme.colors.textSecondary,
    },
    modeOptionTextActive: {
      color: '#FFFFFF',
    },
    paginationRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    pageNavButton: {
      minWidth: 32,
      height: 30,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 8,
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.xs,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    pageNavDisabled: {
      opacity: 0.4,
    },
    pageNavText: {
      fontSize: 14,
      fontWeight: '700',
      color: theme.colors.textPrimary,
    },
    pageIndicatorText: {
      fontSize: 12,
      fontWeight: '600',
      color: theme.colors.textSecondary,
    },

    // Theme selector row
    themeSelectorBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: 8,
      backgroundColor: theme.colors.surface,
    },
    themeDotsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    themeDot: {
      width: 24,
      height: 24,
      borderRadius: 12,
      borderWidth: 1.5,
      borderColor: theme.colors.border,
    },
    themeDotActive: {
      borderColor: theme.colors.primary,
      borderWidth: 2.5,
      transform: [{ scale: 1.12 }],
    },
    zoomControls: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
    },
    zoomButton: {
      width: 28,
      height: 28,
      borderRadius: theme.radius.xs,
      backgroundColor: theme.colors.surfaceSubtle,
      borderWidth: 1,
      borderColor: theme.colors.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    zoomText: {
      fontSize: 15,
      fontWeight: '700',
      color: theme.colors.textPrimary,
    },
    compactToolButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      height: 30,
      paddingHorizontal: 8,
      borderRadius: theme.radius.sm,
      backgroundColor: theme.colors.surfaceSubtle,
    },

    // PDF View Container
    viewerArea: {
      flex: 1,
      backgroundColor: readingThemeBg || '#000000',
    },
    webView: {
      flex: 1,
      backgroundColor: 'transparent',
    },

    // Comfortable Reading Mode Container
    comfortableContent: {
      padding: theme.spacing.lg,
      paddingBottom: theme.spacing.xxxl * 2,
    },
    comfortableTitle: {
      fontSize: 22,
      fontWeight: '800',
      color: readingThemeText || theme.colors.textPrimary,
      marginBottom: theme.spacing.sm,
    },
    comfortableMeta: {
      fontSize: 12,
      color: readingThemeText ? `${readingThemeText}99` : theme.colors.textSecondary,
      marginBottom: theme.spacing.lg,
    },
    comfortableSectionCard: {
      padding: theme.spacing.lg,
      borderRadius: theme.radius.lg,
      marginBottom: theme.spacing.md,
      borderWidth: 1,
      borderColor: theme.colors.border,
      backgroundColor: readingThemeBg === '#0F172A' ? '#1E293B' : theme.colors.surface,
    },
    comfortableSectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: theme.spacing.xs,
    },
    comfortableSectionTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: readingThemeText || theme.colors.textPrimary,
      flex: 1,
    },
    comfortablePagePill: {
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: 2,
      borderRadius: theme.radius.full,
      backgroundColor: theme.colors.surfaceSubtle,
    },
    comfortablePageText: {
      fontSize: 11,
      fontWeight: '600',
      color: theme.colors.textSecondary,
    },
    comfortableSectionBody: {
      fontSize: 14,
      lineHeight: 22,
      color: readingThemeText || theme.colors.textPrimary,
      marginTop: theme.spacing.xs,
    },

    // Drawer / Modal overlay
    drawerOverlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      zIndex: 50,
      justifyContent: 'flex-end',
    },
    drawerCard: {
      backgroundColor: theme.colors.surface,
      borderTopLeftRadius: theme.radius.xl,
      borderTopRightRadius: theme.radius.xl,
      maxHeight: '75%',
      padding: theme.spacing.lg,
      paddingBottom: theme.spacing.xxl,
    },
    drawerHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: theme.spacing.md,
    },
    drawerTitle: {
      ...(theme.typography['h3'] as object),
      fontSize: 18,
      fontWeight: '700',
      color: theme.colors.textPrimary,
    },
    drawerCloseText: {
      fontSize: 18,
      color: theme.colors.textSecondary,
      fontWeight: '600',
    },
    drawerItem: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: theme.spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
    },
    drawerItemActive: {
      backgroundColor: theme.colors.surfaceSubtle,
      borderRadius: theme.radius.md,
      paddingHorizontal: theme.spacing.sm,
    },
    drawerItemLeft: {
      flex: 1,
      marginRight: theme.spacing.md,
    },
    drawerItemUnit: {
      fontSize: 11,
      fontWeight: '700',
      color: theme.colors.primary,
      textTransform: 'uppercase',
      marginBottom: 2,
    },
    drawerItemTitle: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.colors.textPrimary,
    },
    drawerPageBadge: {
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: 4,
      borderRadius: theme.radius.full,
      backgroundColor: theme.colors.surfaceSubtle,
    },
    drawerPageBadgeText: {
      fontSize: 11,
      fontWeight: '700',
      color: theme.colors.textSecondary,
    },
    emptyDrawerText: {
      textAlign: 'center',
      paddingVertical: theme.spacing.xl,
      color: theme.colors.textSecondary,
      fontSize: 13,
    },

    // Page Jumper Modal
    pageJumperCard: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.xl,
      padding: theme.spacing.lg,
      marginHorizontal: theme.spacing.xl,
      alignItems: 'center',
    },
    pageJumperTitle: {
      fontSize: 16,
      fontWeight: '800',
      color: theme.colors.textPrimary,
      marginBottom: 4,
    },
    pageJumperSubtitle: {
      fontSize: 12,
      color: theme.colors.textSecondary,
      marginBottom: theme.spacing.md,
    },
    pageJumperInput: {
      borderWidth: 1.5,
      borderColor: theme.colors.primary,
      borderRadius: theme.radius.md,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: 10,
      fontSize: 18,
      fontWeight: '700',
      color: theme.colors.textPrimary,
      textAlign: 'center',
      width: 140,
      marginBottom: theme.spacing.md,
    },
    pageJumperActions: {
      flexDirection: 'row',
      gap: theme.spacing.sm,
      width: '100%',
    },
    pageJumperBtnCancel: {
      flex: 1,
      paddingVertical: 10,
      borderRadius: theme.radius.md,
      backgroundColor: theme.colors.surfaceSubtle,
      alignItems: 'center',
    },
    pageJumperBtnConfirm: {
      flex: 1,
      paddingVertical: 10,
      borderRadius: theme.radius.md,
      backgroundColor: theme.colors.primary,
      alignItems: 'center',
    },

    // Search bar
    searchBarContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.surface,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: 8,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
      gap: theme.spacing.sm,
    },
    searchInput: {
      flex: 1,
      backgroundColor: theme.colors.surfaceSubtle,
      borderRadius: theme.radius.md,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: 6,
      fontSize: 13,
      color: theme.colors.textPrimary,
    },
    searchCloseBtn: {
      padding: 6,
    },

    // Note input modal
    noteModalCard: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.xl,
      padding: theme.spacing.lg,
      marginHorizontal: theme.spacing.lg,
    },
    noteInput: {
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: theme.radius.md,
      padding: theme.spacing.md,
      color: theme.colors.textPrimary,
      minHeight: 80,
      textAlignVertical: 'top',
      marginBottom: theme.spacing.md,
    },
    noteSubmitButton: {
      backgroundColor: theme.colors.primary,
      borderRadius: theme.radius.md,
      paddingVertical: theme.spacing.sm,
      alignItems: 'center',
    },
    noteSubmitText: {
      color: '#FFFFFF',
      fontWeight: '700',
      fontSize: 14,
    },
  });
