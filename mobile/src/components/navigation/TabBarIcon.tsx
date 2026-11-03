// TabBarIcon — Custom icon component for bottom navigation

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeStore } from '../../store/useThemeStore';

type IconName = 'home' | 'learn' | 'tutor' | 'practice' | 'profile';

interface TabBarIconProps {
  name: IconName;
  color: string;
  focused: boolean;
  isCenter?: boolean;
}

const iconMap: Record<IconName, { active: keyof typeof Ionicons.glyphMap; inactive: keyof typeof Ionicons.glyphMap }> = {
  home: { active: 'home', inactive: 'home-outline' },
  learn: { active: 'book', inactive: 'book-outline' },
  tutor: { active: 'sparkles', inactive: 'sparkles-outline' },
  practice: { active: 'document-text', inactive: 'document-text-outline' },
  profile: { active: 'person', inactive: 'person-outline' },
};

export const TabBarIcon: React.FC<TabBarIconProps> = ({
  name,
  color,
  focused,
  isCenter = false,
}) => {
  const { theme } = useThemeStore();
  const icon = iconMap[name];

  if (isCenter) {
    return (
      <View style={[
        styles.centerButton,
        { backgroundColor: focused ? theme.colors.primary : theme.colors.primaryMuted },
      ]}>
        <Ionicons
          name={focused ? icon.active : icon.inactive}
          size={22}
          color={focused ? theme.colors.textInverse : theme.colors.primary}
        />
      </View>
    );
  }

  return (
    <Ionicons
      name={focused ? icon.active : icon.inactive}
      size={22}
      color={color}
    />
  );
};

const styles = StyleSheet.create({
  centerButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
});
