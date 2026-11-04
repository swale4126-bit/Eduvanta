// Root Application Layout — Module 2: Navigation Foundation

import React from 'react';
import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useThemeStore } from '../src/store/useThemeStore';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 1000 * 60 * 5,
      refetchOnWindowFocus: false,
    },
  },
});

export default function RootLayout() {
  const { theme } = useThemeStore();

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: theme.colors.background },
            animation: 'slide_from_right',
          }}
        >
          {/* Main app with bottom tabs */}
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />

          {/* Curriculum explorer flow */}
          <Stack.Screen name="curriculum" options={{ headerShown: false }} />

          {/* Lesson reader flow */}
          <Stack.Screen name="lessons" options={{ headerShown: false }} />

          {/* Practice runner & summary flow */}
          <Stack.Screen name="practice" options={{ headerShown: false }} />

          {/* Onboarding flow — outside tabs */}
          <Stack.Screen name="onboarding" options={{ animation: 'fade' }} />

          {/* Auth flow — outside tabs */}
          <Stack.Screen name="(auth)" options={{ animation: 'slide_from_bottom' }} />

          {/* Welcome */}
          <Stack.Screen name="index" options={{ headerShown: false }} />
        </Stack>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
