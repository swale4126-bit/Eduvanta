// Practice Tab Screen

import React from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { ScreenContainer } from '../../src/components/common/ScreenContainer';
import { useThemeStore } from '../../src/store/useThemeStore';
import { createPracticeScreenStyles } from './practice.styles';

const PRACTICE_MODES = [
  {
    id: 'topic',
    emoji: '📖',
    title: 'Topic Practice',
    description: 'Practice questions from a specific topic',
    color: '#2563EB',
  },
  {
    id: 'mock',
    emoji: '⏱️',
    title: 'Mock Exam',
    description: 'Timed full-length examination simulation',
    color: '#059669',
  },
];

const RECENT_SESSIONS = [
  { id: '1', subject: 'Physics', topic: 'Kinematics', icon: '⚡', score: 85, total: 10, color: '#EDE9FE' },
  { id: '2', subject: 'Chemistry', topic: 'Periodic Table', icon: '⚗️', score: 70, total: 10, color: '#FCE7F3' },
  { id: '3', subject: 'Mathematics', topic: 'Quadratic Functions', icon: '📐', score: 90, total: 10, color: '#FEF3C7' },
];

export default function PracticeScreen() {
  const { theme } = useThemeStore();
  const styles = React.useMemo(() => createPracticeScreenStyles(theme), [theme]);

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
          <Text style={styles.screenTitle}>Practice</Text>
          <Text style={styles.screenSubtitle}>Test your knowledge and prepare for exams</Text>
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
          <Text style={styles.sectionTitle}>Your Stats</Text>
        </View>
        <View style={styles.statsRow}>
          {[
            { value: '248', label: 'Questions\nAnswered' },
            { value: '78%', label: 'Average\nScore' },
            { value: '12', label: 'Sessions\nCompleted' },
          ].map((stat, i) => (
            <View key={i} style={styles.statCard}>
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>

        {/* Recent Sessions */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Sessions</Text>
        </View>
        {RECENT_SESSIONS.map((session) => (
          <Pressable
            key={session.id}
            style={styles.recentItem}
            accessibilityRole="button"
            accessibilityLabel={`${session.subject} · ${session.topic}`}
          >
            <View style={[styles.recentIconContainer, { backgroundColor: session.color }]}>
              <Text style={styles.recentIcon}>{session.icon}</Text>
            </View>
            <View style={styles.recentInfo}>
              <Text style={styles.recentTitle}>{session.topic}</Text>
              <Text style={styles.recentMeta}>{session.subject} · {session.total} questions</Text>
            </View>
            <Text style={[styles.recentScore, { color: getScoreColor(session.score) }]}>
              {session.score}%
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </ScreenContainer>
  );
}
