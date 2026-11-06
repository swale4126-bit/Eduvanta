// Curriculum Stack Layout

import React from 'react';
import { Stack } from 'expo-router';
import { useThemeStore } from '../../src/store/useThemeStore';

export default function CurriculumLayout() {
  const { theme } = useThemeStore();

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: theme.colors.background },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="[subjectId]" options={{ headerShown: false }} />
      <Stack.Screen name="chapter/[chapterId]" options={{ headerShown: false }} />
      <Stack.Screen name="progression" options={{ headerShown: false }} />
    </Stack>
  );
}
