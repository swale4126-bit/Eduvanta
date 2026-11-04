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
  });
