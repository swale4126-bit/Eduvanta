// Home Tab Screen — Dashboard (Live-connected with TanStack Query)

import React from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { ScreenContainer } from '../../src/components/common/ScreenContainer';
import { SubjectCard } from '../../src/components/cards/SubjectCard';
import { useThemeStore } from '../../src/store/useThemeStore';
import { useAppStore } from '../../src/store/useAppStore';
import { useSubjectsQuery } from '../../src/features/curriculum/hooks/useCurriculum';
import { createHomeScreenStyles } from './index.styles';

const QUICK_ACTIONS = [
  { id: 'ai',        emoji: '🤖', title: 'Ask AI Tutor',   route: '/(tabs)/tutor',    color: '#DBEAFE' },
  { id: 'practice',  emoji: '📝', title: 'Quick Practice', route: '/(tabs)/practice', color: '#D1FAE5' },
  { id: 'workspace', emoji: '📓', title: 'My Notes',       route: '/(tabs)/profile',  color: '#FEF3C7' },
  { id: 'labs',      emoji: '🧪', title: 'Virtual Labs',   route: '/(tabs)/learn',    color: '#EDE9FE' },
];

export default function HomeScreen() {
  const { theme } = useThemeStore();
  const { selectedGrade, selectedStream } = useAppStore();
  const styles = React.useMemo(() => createHomeScreenStyles(theme), [theme]);

  // Live query for subjects
  const { data: allSubjects = [], isLoading } = useSubjectsQuery(selectedGrade, selectedStream);
  const subjects = allSubjects.slice(0, 6);

  const gradeLabel = selectedGrade
    ? `Grade ${selectedGrade}${
        selectedGrade >= 11 && selectedStream && selectedStream !== 'GENERAL'
          ? ` · ${selectedStream === 'NATURAL_SCIENCE' ? 'Natural Science' : 'Social Science'}`
          : ''
      }`
    : 'Select your grade in Profile';

  return (
    <ScreenContainer>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Greeting */}
        <View style={styles.greetingSection}>
          <Text style={styles.greetingSubtitle}>Good Evening 👋</Text>
          <Text style={styles.greetingName}>Welcome to Eduvanta</Text>
          <Text style={styles.greetingGrade}>{gradeLabel}</Text>
        </View>

        {/* Continue Learning */}
        <Pressable
          style={styles.continueCard}
          onPress={() => router.push('/curriculum/PHY' as any)}
          accessibilityRole="button"
          accessibilityLabel="Continue learning Kinematics"
        >
          <Text style={styles.continueCardLabel}>Continue Learning</Text>
          <Text style={styles.continueCardTitle}>Chapter 3 · Kinematics</Text>
          <Text style={styles.continueCardSubtitle}>
            Physics · Grade {selectedGrade ?? 9}
          </Text>
          <View style={styles.continueCardFooter}>
            <View style={styles.progressBarContainer}>
              <View style={[styles.progressBarFill, { width: '45%' }]} />
            </View>
            <Text style={styles.continueCardProgressText}>45%</Text>
          </View>
        </Pressable>

        {/* Quick Actions */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Quick Access</Text>
        </View>
        <View style={styles.quickActionsGrid}>
          {QUICK_ACTIONS.map((action) => (
            <Pressable
              key={action.id}
              style={styles.quickActionCard}
              onPress={() => router.push(action.route as any)}
              accessibilityRole="button"
              accessibilityLabel={action.title}
            >
              <View style={[styles.quickActionIconContainer, { backgroundColor: action.color }]}>
                <Text style={styles.quickActionEmoji}>{action.emoji}</Text>
              </View>
              <Text style={styles.quickActionTitle}>{action.title}</Text>
            </Pressable>
          ))}
        </View>

        {/* Daily Goal */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Daily Goal</Text>
        </View>
        <View style={styles.goalCard}>
          <View style={styles.goalRow}>
            <Text style={styles.goalLabel}>Study Target</Text>
            <Text style={styles.goalValue}>30 min</Text>
          </View>
          <View style={styles.goalBarTrack}>
            <View style={[styles.goalBarFill, { width: '35%' }]} />
          </View>
          <Text style={styles.goalFooterText}>10 of 30 minutes completed today</Text>
        </View>

        {/* Subjects */}
        {selectedGrade && (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Your Subjects</Text>
              <Pressable onPress={() => router.push('/(tabs)/learn')}>
                <Text style={styles.sectionLink}>See all</Text>
              </Pressable>
            </View>
            {isLoading ? (
              <ActivityIndicator color={theme.colors.primary} style={{ marginVertical: 20 }} />
            ) : (
              <FlatList
                data={subjects}
                horizontal
                showsHorizontalScrollIndicator={false}
                keyExtractor={(item) => item.code}
                contentContainerStyle={styles.subjectScrollContent}
                renderItem={({ item }) => (
                  <SubjectCard
                    subject={item}
                    onPress={() => router.push(`/curriculum/${item.id || item.code}` as any)}
                  />
                )}
              />
            )}
          </>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}
