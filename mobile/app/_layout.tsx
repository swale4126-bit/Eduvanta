// Root Application Layout — Module 2: Navigation Foundation

import React, { useEffect } from 'react';
import { AppState } from 'react-native';
import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useThemeStore } from '../src/store/useThemeStore';
import { practiceApi } from '../src/services/api/practiceApi';
import { getToken } from '../src/services/storage/tokenStorage';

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

  useEffect(() => {
    const attemptSync = async () => {
      try {
        const token = await getToken();
        if (token) {
          await practiceApi.flushPendingSync();
        }
      } catch {
        // Offline or unreachable — pending queue remains safely queued
      }
    };

    void attemptSync();
    const sub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        void attemptSync();
      }
    });
    return () => sub.remove();
  }, []);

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
