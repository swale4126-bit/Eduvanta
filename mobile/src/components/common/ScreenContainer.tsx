// Reusable ScreenContainer Component with Safe Area Support

import React from 'react';
import { View, ViewStyle, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useThemeStore } from '../../store/useThemeStore';
import { createScreenContainerStyles } from './ScreenContainer.styles';

interface ScreenContainerProps {
  children: React.ReactNode;
  padded?: boolean;
  style?: ViewStyle;
}

export const ScreenContainer: React.FC<ScreenContainerProps> = ({
  children,
  padded = true,
  style,
}) => {
  const { theme, isDarkMode } = useThemeStore();
  const styles = React.useMemo(() => createScreenContainerStyles(theme), [theme]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        barStyle={isDarkMode ? 'light-content' : 'dark-content'}
        backgroundColor={theme.colors.background}
      />
      <View style={[styles.container, padded && styles.padded, style]}>
        {children}
      </View>
    </SafeAreaView>
  );
};
