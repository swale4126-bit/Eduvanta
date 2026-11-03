// Reusable AppButton Component with Accessibility, Pressed, and Loading States

import React from 'react';
import {
  Pressable,
  Text,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { useThemeStore } from '../../store/useThemeStore';
import {
  createAppButtonStyles,
  ButtonVariant,
  ButtonSize,
} from './AppButton.styles';

interface AppButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  style?: ViewStyle;
  textStyle?: TextStyle;
  accessibilityLabel?: string;
}

export const AppButton: React.FC<AppButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  icon,
  style,
  textStyle,
  accessibilityLabel,
}) => {
  const { theme } = useThemeStore();
  const styles = React.useMemo(
    () => createAppButtonStyles(theme, variant, size, disabled || loading),
    [theme, variant, size, disabled, loading]
  );

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessible={true}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      style={({ pressed }) => [
        styles.button,
        pressed && styles.buttonPressed,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'outline' ? theme.colors.primary : theme.colors.textInverse}
          style={styles.spinner}
        />
      ) : (
        icon
      )}
      <Text style={[styles.text, textStyle]}>
        {loading ? 'Please wait...' : title}
      </Text>
    </Pressable>
  );
};
