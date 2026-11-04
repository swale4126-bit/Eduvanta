// Practice Tab Screen

import React from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { router } from 'expo-router';
import { ScreenContainer } from '../../src/components/common/ScreenContainer';
import { useThemeStore } from '../../src/store/useThemeStore';
import { usePracticeStore } from '../../src/store/usePracticeStore';
import { createPracticeScreenStyles } from './practice.styles';

const PRACTICE_MODES = [
  {
    id: 'topic',
    emoji: '📖',
    title: 'Topic Practice',
    description: 'Instant feedback with step-by-step explanations',
    color: '#2563EB',
  },
  {
    id: 'mock',
    emoji: '⏱️',
    title: 'Timed Drill',
    description: 'Rapid pace practice with question timer',
    color: '#059669',
  },
];

const RECENT_SESSIONS = [
  { id: '1', subject: 'Physics', topic: 'Kinematics & Acceleration', icon: '⚡', score: 85, total: 6, color: '#EDE9FE' },
  { id: '2', subject: 'Physics', topic: 'Vectors and Scalars', icon: '📐', score: 90, total: 5, color: '#FEF3C7' },
];

export default function PracticeScreen() {
  const { theme } = useThemeStore();
  const styles = React.useMemo(() => createPracticeScreenStyles(theme), [theme]);
  const { savedQuestionIds, resetSession } = usePracticeStore();

  const savedCount = Object.keys(savedQuestionIds).length;

  const handleStartPractice = () => {
    resetSession();
    router.push('/practice/session' as any);
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return theme.colors.success;
    if (score >= 60) return theme.colors.warning;
    return theme.colors.error;
  };

  return (
    <ScreenContainer>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.screenTitle}>Practice Hub</Text>
          <Text style={styles.screenSubtitle}>Curriculum questions with instant explanations</Text>
        </View>

        {/* Practice Modes */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Start a Session</Text>
        </View>
        <View style={styles.modeCardsRow}>
          {PRACTICE_MODES.map((mode) => (
            <Pressable
              key={mode.id}
              style={[styles.modeCard, { backgroundColor: mode.color }]}
              onPress={handleStartPractice}
              accessibilityRole="button"
              accessibilityLabel={mode.title}
            >
              <Text style={styles.modeEmoji}>{mode.emoji}</Text>
              <Text style={styles.modeTitle}>{mode.title}</Text>
              <Text style={styles.modeDescription}>{mode.description}</Text>
            </Pressable>
          ))}
        </View>

        {/* Quick Stats */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Your Activity</Text>
        </View>
        <View style={styles.statsRow}>
          {[
            { value: '18', label: 'Questions\nSolved' },
            { value: '85%', label: 'Average\nAccuracy' },
            { value: savedCount.toString(), label: 'Saved\nQuestions' },
          ].map((stat, i) => (
            <View key={i} style={styles.statCard}>
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>

        {/* Recent Sessions */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recommended Practice</Text>
        </View>
        {RECENT_SESSIONS.map((session) => (
          <Pressable
            key={session.id}
            style={styles.recentItem}
            onPress={handleStartPractice}
            accessibilityRole="button"
            accessibilityLabel={`${session.subject} · ${session.topic}`}
          >
            <View style={[styles.recentIconContainer, { backgroundColor: session.color }]}>
              <Text style={styles.recentIcon}>{session.icon}</Text>
            </View>
            <View style={styles.recentInfo}>
              <Text style={styles.recentTitle}>{session.topic}</Text>
              <Text style={styles.recentMeta}>{session.subject} · {session.total} questions available</Text>
            </View>
            <Text style={[styles.recentScore, { color: getScoreColor(session.score) }]}>
              Start →
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </ScreenContainer>
  );
}
