// AppButton Component Styles

import { StyleSheet } from 'react-native';
import { Theme } from '../../theme';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export const createAppButtonStyles = (
  theme: Theme,
  variant: ButtonVariant = 'primary',
  size: ButtonSize = 'md',
  disabled: boolean = false
) => {
  // Height & Padding based on size
  const sizeStyles = {
    sm: {
      height: 36,
      paddingHorizontal: theme.spacing.md,
      fontSize: theme.typography.caption.fontSize,
    },
    md: {
      height: 48,
      paddingHorizontal: theme.spacing.base,
      fontSize: theme.typography.buttonMedium.fontSize,
    },
    lg: {
      height: 56,
      paddingHorizontal: theme.spacing.xl,
      fontSize: theme.typography.buttonLarge.fontSize,
    },
  }[size];

  // Colors based on variant
  const variantStyles = {
    primary: {
      background: theme.colors.primary,
      text: theme.colors.textInverse,
      border: 'transparent',
    },
    secondary: {
      background: theme.colors.secondary,
      text: theme.colors.textInverse,
      border: 'transparent',
    },
    outline: {
      background: 'transparent',
      text: theme.colors.primary,
      border: theme.colors.primary,
    },
    danger: {
      background: theme.colors.error,
      text: theme.colors.textInverse,
      border: 'transparent',
    },
  }[variant];

  return StyleSheet.create({
    button: {
      height: sizeStyles.height,
      paddingHorizontal: sizeStyles.paddingHorizontal,
      backgroundColor: disabled ? theme.colors.border : variantStyles.background,
      borderWidth: variant === 'outline' ? 1.5 : 0,
      borderColor: disabled ? theme.colors.border : variantStyles.border,
      borderRadius: theme.radius.lg,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.spacing.sm,
      ...theme.shadows.sm,
      opacity: disabled ? 0.6 : 1,
    },
    buttonPressed: {
      opacity: 0.85,
      transform: [{ scale: 0.98 }],
    },
    text: {
      color: disabled ? theme.colors.textMuted : variantStyles.text,
      fontSize: sizeStyles.fontSize,
      fontWeight: '600',
    },
    spinner: {
      marginRight: theme.spacing.xs,
    },
  });
};
