// Root Entry Point — Smart Onboarding & Authentication Router

import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { Redirect } from 'expo-router';
import { useAppStore } from '../src/store/useAppStore';
import { useThemeStore } from '../src/store/useThemeStore';

export default function Root() {
  const { hasCompletedOnboarding } = useAppStore();
  const { theme } = useThemeStore();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: theme.colors.background,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  // First-time users route to onboarding
  if (!hasCompletedOnboarding) {
    return <Redirect href="/onboarding" />;
  }

  // Returning users route directly to main dashboard
  return <Redirect href="/(tabs)" />;
}
