// CustomInput Component Styles

import { StyleSheet } from 'react-native';
import { Theme } from '../../theme/lightTheme';

export const createCustomInputStyles = (theme: Theme, isFocused: boolean, hasError: boolean) =>
  StyleSheet.create({
    container: {
      gap: theme.spacing.xs,
      marginBottom: theme.spacing.md,
    },
    label: {
      ...(theme.typography['label'] as object),
      color: hasError ? theme.colors.error : theme.colors.textPrimary,
      fontWeight: '600',
    },
    inputWrapper: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.surface,
      borderWidth: 1.5,
      borderColor: hasError
        ? theme.colors.error
        : isFocused
        ? theme.colors.primary
        : theme.colors.border,
      borderRadius: theme.radius.lg,
      paddingHorizontal: theme.spacing.base,
      height: 50,
      ...(theme.shadows['sm'] as object),
    },
    input: {
      flex: 1,
      ...(theme.typography['bodyRegular'] as object),
      color: theme.colors.textPrimary,
      height: '100%',
    },
    trailingAction: {
      padding: theme.spacing.xs,
    },
    trailingText: {
      fontSize: 16,
    },
    errorText: {
      ...(theme.typography['caption'] as object),
      color: theme.colors.error,
      marginTop: 2,
    },
    helperText: {
      ...(theme.typography['caption'] as object),
      color: theme.colors.textMuted,
      marginTop: 2,
    },
  });
