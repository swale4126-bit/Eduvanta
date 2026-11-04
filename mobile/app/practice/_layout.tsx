// Practice Stack Layout

import React from 'react';
import { Stack } from 'expo-router';
import { useThemeStore } from '../../src/store/useThemeStore';

export default function PracticeLayout() {
  const { theme } = useThemeStore();

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: theme.colors.background },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="session" options={{ headerShown: false, gestureEnabled: false }} />
      <Stack.Screen name="summary" options={{ headerShown: false, gestureEnabled: false }} />
    </Stack>
  );
}
