// AI Tutor Tab Screen Styles

import { StyleSheet } from 'react-native';
import { Theme } from '../../src/theme/lightTheme';

export const createTutorScreenStyles = (theme: Theme) =>
  StyleSheet.create({
    container: {
      flex: 1,
    },
    header: {
      paddingTop: theme.spacing.xl,
      paddingBottom: theme.spacing.base,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.md,
    },
    headerIconContainer: {
      width: 44,
      height: 44,
      borderRadius: theme.radius.md,
      backgroundColor: theme.colors.primaryMuted,
      alignItems: 'center',
      justifyContent: 'center',
    },
    headerIcon: {
      fontSize: 22,
    },
    screenTitle: {
      ...(theme.typography['h2'] as object),
      color: theme.colors.textPrimary,
    },
    screenSubtitle: {
      ...(theme.typography['caption'] as object),
      color: theme.colors.textMuted,
    },
    messagesContainer: {
      flex: 1,
      padding: theme.spacing.screenPadding,
    },
    messagesContent: {
      gap: theme.spacing.md,
      paddingBottom: theme.spacing.md,
    },
    // Welcome state
    welcomeContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.spacing.md,
      paddingHorizontal: theme.spacing.xl,
    },
    welcomeEmoji: {
      fontSize: 56,
    },
    welcomeTitle: {
      ...(theme.typography['h2'] as object),
      color: theme.colors.textPrimary,
      textAlign: 'center',
    },
    welcomeSubtitle: {
      ...(theme.typography['bodyRegular'] as object),
      color: theme.colors.textSecondary,
      textAlign: 'center',
    },
    suggestionsGrid: {
      gap: theme.spacing.sm,
      marginTop: theme.spacing.lg,
      width: '100%',
    },
    suggestionChip: {
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: theme.radius.lg,
      padding: theme.spacing.md,
      ...(theme.shadows['sm'] as object),
    },
    suggestionText: {
      ...(theme.typography['bodySmall'] as object),
      color: theme.colors.textPrimary,
    },
    // Message bubbles
    messageBubble: {
      maxWidth: '85%',
      padding: theme.spacing.md,
      borderRadius: theme.radius.xl,
    },
    userBubble: {
      alignSelf: 'flex-end',
      backgroundColor: theme.colors.primary,
      borderBottomRightRadius: theme.radius.xs,
    },
    aiBubble: {
      alignSelf: 'flex-start',
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderBottomLeftRadius: theme.radius.xs,
    },
    userBubbleText: {
      ...(theme.typography['bodyRegular'] as object),
      color: theme.colors.textInverse,
    },
    aiBubbleText: {
      ...(theme.typography['bodyRegular'] as object),
      color: theme.colors.textPrimary,
    },
    // Input bar
    inputBar: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      gap: theme.spacing.sm,
      padding: theme.spacing.md,
      borderTopWidth: 1,
      borderTopColor: theme.colors.border,
      backgroundColor: theme.colors.surface,
    },
    inputField: {
      flex: 1,
      backgroundColor: theme.colors.background,
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: theme.radius.xl,
      paddingHorizontal: theme.spacing.base,
      paddingVertical: theme.spacing.sm,
      ...(theme.typography['bodyRegular'] as object),
      color: theme.colors.textPrimary,
      maxHeight: 120,
      minHeight: 44,
    },
    sendButton: {
      width: 44,
      height: 44,
      borderRadius: theme.radius.full,
      backgroundColor: theme.colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      ...(theme.shadows['sm'] as object),
    },
    sendButtonDisabled: {
      backgroundColor: theme.colors.border,
    },
    sendIcon: {
      fontSize: 18,
    },
    micButton: {
      width: 44,
      height: 44,
      borderRadius: theme.radius.full,
      backgroundColor: theme.colors.surfaceSubtle,
      borderWidth: 1,
      borderColor: theme.colors.border,
      alignItems: 'center',
      justifyContent: 'center',
      ...(theme.shadows['sm'] as object),
    },
    aiMessageHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: theme.spacing.xs,
      paddingBottom: 4,
      borderBottomWidth: 1,
      borderBottomColor: 'rgba(0,0,0,0.05)',
    },
    aiBadgeRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    aiBadgeText: {
      ...(theme.typography['caption'] as object),
      fontWeight: '700',
      color: theme.colors.primary,
      fontSize: 11,
    },
    // Voice Modal Styles
    voiceModalBackdrop: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.45)',
      justifyContent: 'flex-end',
    },
    voiceModalCard: {
      backgroundColor: theme.colors.surface,
      borderTopLeftRadius: theme.radius.xl,
      borderTopRightRadius: theme.radius.xl,
      padding: theme.spacing.lg,
      maxHeight: '65%',
      gap: theme.spacing.md,
    },
    voiceModalHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    voiceModalTitle: {
      ...(theme.typography['h3'] as object),
      color: theme.colors.textPrimary,
    },
    voiceModalSubtitle: {
      ...(theme.typography['caption'] as object),
      color: theme.colors.textMuted,
      marginTop: 2,
    },
    voicePromptList: {
      gap: theme.spacing.sm,
    },
    voicePromptItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.md,
      backgroundColor: theme.colors.surfaceSubtle,
      padding: theme.spacing.md,
      borderRadius: theme.radius.lg,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    voicePromptIconContainer: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: theme.colors.primaryMuted,
      alignItems: 'center',
      justifyContent: 'center',
    },
    voicePromptText: {
      ...(theme.typography['bodyRegular'] as object),
      color: theme.colors.textPrimary,
      flex: 1,
      fontWeight: '500',
    },
    // Context Banner
    contextBanner: {
      backgroundColor: theme.colors.primaryMuted,
      paddingHorizontal: theme.spacing.screenPadding,
      paddingVertical: theme.spacing[2],
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.primaryLight,
    },
    contextBannerText: {
      ...theme.typography.caption,
      color: theme.colors.primary,
      fontWeight: '700',
      flex: 1,
    },
    contextBannerDismiss: {
      padding: theme.spacing[1],
    },
    // Attachment bar
    attachmentRow: {
      flexDirection: 'row',
      gap: theme.spacing.sm,
      paddingHorizontal: theme.spacing.md,
      paddingTop: theme.spacing.sm,
      backgroundColor: theme.colors.surface,
    },
    attachmentChip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.xs,
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: theme.spacing.xs,
      backgroundColor: theme.colors.surfaceSubtle,
      borderRadius: theme.radius.full,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    attachmentIcon: {
      fontSize: 14,
    },
    attachmentLabel: {
      ...(theme.typography['caption'] as object),
      color: theme.colors.textSecondary,
      fontWeight: '600',
    },
    // Citations & RAG Grounding
    citationBox: {
      marginTop: theme.spacing.sm,
      padding: theme.spacing.sm,
      backgroundColor: theme.colors.surfaceSubtle,
      borderRadius: theme.radius.md,
      borderLeftWidth: 3,
      borderLeftColor: theme.colors.primary,
      gap: 4,
    },
    citationHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    citationTitle: {
      ...(theme.typography['caption'] as object),
      fontWeight: '700',
      color: theme.colors.primary,
    },
    citationPages: {
      ...(theme.typography['caption'] as object),
      color: theme.colors.textMuted,
      fontSize: 11,
    },
    citationExcerpt: {
      ...(theme.typography['caption'] as object),
      color: theme.colors.textSecondary,
      fontStyle: 'italic',
      fontSize: 12,
      lineHeight: 16,
    },
    // Conversation Management Modal / Drawer
    historyDrawer: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.45)',
      justifyContent: 'flex-end',
      zIndex: 999,
    },
    historyModalContent: {
      backgroundColor: theme.colors.surface,
      borderTopLeftRadius: theme.radius.xl,
      borderTopRightRadius: theme.radius.xl,
      maxHeight: '75%',
      padding: theme.spacing.screenPadding,
      gap: theme.spacing.md,
    },
    historyHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingBottom: theme.spacing.sm,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
    },
    historyTitle: {
      ...(theme.typography['h3'] as object),
      color: theme.colors.textPrimary,
    },
    newChatBtn: {
      backgroundColor: theme.colors.primary,
      paddingVertical: theme.spacing.sm,
      paddingHorizontal: theme.spacing.md,
      borderRadius: theme.radius.full,
      alignItems: 'center',
      flexDirection: 'row',
      justifyContent: 'center',
      gap: 6,
    },
    newChatBtnText: {
      color: theme.colors.textInverse,
      fontWeight: '700',
      fontSize: 14,
    },
    conversationRow: {
      paddingVertical: theme.spacing.md,
      paddingHorizontal: theme.spacing.sm,
      borderRadius: theme.radius.md,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    conversationRowActive: {
      backgroundColor: theme.colors.primaryMuted,
    },
    conversationItemTitle: {
      ...(theme.typography['bodyRegular'] as object),
      fontWeight: '600',
      color: theme.colors.textPrimary,
    },
    conversationItemDate: {
      ...(theme.typography['caption'] as object),
      color: theme.colors.textMuted,
      marginTop: 2,
    },
  });
