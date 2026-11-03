// Welcome & Architecture Verification Screen

import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { ScreenContainer } from '../src/components/common/ScreenContainer';
import { AppButton } from '../src/components/common/AppButton';
import { useThemeStore } from '../src/store/useThemeStore';
import { apiClient } from '../src/services/api/apiClient';
import { createIndexScreenStyles } from './index.styles';

interface HealthResponse {
  success: boolean;
  message: string;
  data: {
    service: string;
    version: string;
    environment: string;
    uptimeSeconds: number;
  };
}

export default function IndexScreen() {
  const { theme, isDarkMode, toggleTheme } = useThemeStore();
  const styles = React.useMemo(() => createIndexScreenStyles(theme), [theme]);

  // Query backend health endpoint
  const {
    data: healthData,
    isLoading: isCheckingHealth,
    isError: isHealthError,
    refetch: refetchHealth,
  } = useQuery<HealthResponse>({
    queryKey: ['systemHealth'],
    queryFn: async () => {
      const response = await apiClient.get<HealthResponse>('/health');
      return response.data;
    },
  });

  return (
    <ScreenContainer>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>Ethiopian Grades 9–12 & University Prep</Text>
          </View>
          <Text style={styles.title}>Eduvanta</Text>
          <Text style={styles.tagline}>
            Intelligent, curriculum-aligned mobile learning for every Ethiopian student.
          </Text>
        </View>

        {/* Backend Connectivity Status Card */}
        <View style={styles.statusCard}>
          <View style={styles.statusHeader}>
            <Text style={styles.statusTitle}>Backend API Status</Text>
            <View style={styles.statusIndicatorRow}>
              <View
                style={[
                  styles.statusDot,
                  {
                    backgroundColor: isCheckingHealth
                      ? theme.colors.warning
                      : isHealthError
                      ? theme.colors.error
                      : theme.colors.success,
                  },
                ]}
              />
              <Text
                style={[
                  styles.statusLabel,
                  {
                    color: isCheckingHealth
                      ? theme.colors.warning
                      : isHealthError
                      ? theme.colors.error
                      : theme.colors.success,
                  },
                ]}
              >
                {isCheckingHealth
                  ? 'Connecting...'
                  : isHealthError
                  ? 'Offline / Standalone'
                  : 'Operational'}
              </Text>
            </View>
          </View>
          <Text style={styles.statusDetails}>
            {isCheckingHealth
              ? 'Pinging Node.js / Express backend service...'
              : isHealthError
              ? 'Backend API not reachable or offline. Run "npm run dev" inside backend/.'
              : `${healthData?.data?.service} v${healthData?.data?.version} (${healthData?.data?.environment} mode)`}
          </Text>
        </View>

        {/* Core Pillars */}
        <View style={styles.featureList}>
          <View style={styles.featureCard}>
            <View
              style={[
                styles.featureIconContainer,
                { backgroundColor: theme.colors.primaryMuted },
              ]}
            >
              <Text style={styles.featureIconText}>📚</Text>
            </View>
            <View style={styles.featureTextContainer}>
              <Text style={styles.featureTitle}>Curriculum Aligned</Text>
              <Text style={styles.featureDescription}>
                Organized Natural & Social Science streams for Ethiopian secondary education.
              </Text>
            </View>
          </View>

          <View style={styles.featureCard}>
            <View
              style={[
                styles.featureIconContainer,
                { backgroundColor: theme.colors.secondaryMuted },
              ]}
            >
              <Text style={styles.featureIconText}>🤖</Text>
            </View>
            <View style={styles.featureTextContainer}>
              <Text style={styles.featureTitle}>AI Tutor & Problem Solver</Text>
              <Text style={styles.featureDescription}>
                Step-by-step problem explanations grounded in approved educational resources.
              </Text>
            </View>
          </View>

          <View style={styles.featureCard}>
            <View
              style={[
                styles.featureIconContainer,
                { backgroundColor: theme.colors.accentMuted },
              ]}
            >
              <Text style={styles.featureIconText}>🧪</Text>
            </View>
            <View style={styles.featureTextContainer}>
              <Text style={styles.featureTitle}>Virtual Laboratory</Text>
              <Text style={styles.featureDescription}>
                Interactive science simulations for physics motion, chemical reactions, and biology.
              </Text>
            </View>
          </View>

          <View style={styles.featureCard}>
            <View
              style={[
                styles.featureIconContainer,
                { backgroundColor: theme.colors.surfaceSubtle },
              ]}
            >
              <Text style={styles.featureIconText}>⚡</Text>
            </View>
            <View style={styles.featureTextContainer}>
              <Text style={styles.featureTitle}>Offline-First Resilience</Text>
              <Text style={styles.featureDescription}>
                Download lessons, review notes, and practice exam questions without an active internet connection.
              </Text>
            </View>
          </View>
        </View>

        {/* Action Controls */}
        <View style={styles.actionsContainer}>
          <AppButton
            title="Check API Connection"
            onPress={() => refetchHealth()}
            variant="primary"
            loading={isCheckingHealth}
          />

          <AppButton
            title={isDarkMode ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
            onPress={toggleTheme}
            variant="outline"
          />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
