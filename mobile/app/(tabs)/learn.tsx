// Learn Tab Screen — Connected to live backend with offline fallback

import React from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '../../src/components/common/ScreenContainer';
import { SubjectCard } from '../../src/components/cards/SubjectCard';
import { useThemeStore } from '../../src/store/useThemeStore';
import { useAppStore } from '../../src/store/useAppStore';
import { useSubjectsQuery } from '../../src/features/curriculum/hooks/useCurriculum';
import { createLearnScreenStyles } from './learn.styles';

export default function LearnScreen() {
  const { theme } = useThemeStore();
  const { selectedGrade, selectedStream } = useAppStore();
  const styles = React.useMemo(() => createLearnScreenStyles(theme), [theme]);

  // Query live subjects from PostgreSQL backend via TanStack Query
  const {
    data: subjects = [],
    isLoading,
    isRefetching,
    refetch,
  } = useSubjectsQuery(selectedGrade, selectedStream);

  const streamLabel =
    selectedGrade && selectedGrade >= 11 && selectedStream && selectedStream !== 'GENERAL'
      ? selectedStream === 'NATURAL_SCIENCE'
        ? 'Natural Science'
        : 'Social Science'
      : null;

  const subjectPairs = subjects.reduce<(typeof subjects)[]>((pairs, s, idx) => {
    if (idx % 2 === 0) pairs.push([s]);
    else pairs[pairs.length - 1].push(s);
    return pairs;
  }, []);

  return (
    <ScreenContainer>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => {
              refetch();
            }}
            tintColor={theme.colors.primary}
            colors={[theme.colors.primary]}
          />
        }
      >
        <View style={styles.header}>
          <Text style={styles.screenTitle}>Learn</Text>
          <Text style={styles.screenSubtitle}>Curriculum-aligned Ethiopian subjects</Text>

          <View style={styles.gradeStreamRow}>
            {selectedGrade ? (
              <View
                style={[
                  styles.chip,
                  {
                    backgroundColor: theme.colors.primaryMuted,
                    borderColor: theme.colors.primary,
                  },
                ]}
              >
                <Text style={[styles.chipText, { color: theme.colors.primaryDark }]}>
                  Grade {selectedGrade}
                </Text>
              </View>
            ) : null}

            {streamLabel ? (
              <View
                style={[
                  styles.chip,
                  {
                    backgroundColor: theme.colors.secondaryMuted,
                    borderColor: theme.colors.secondary,
                  },
                ]}
              >
                <Text style={[styles.chipText, { color: theme.colors.secondaryDark }]}>
                  {streamLabel}
                </Text>
              </View>
            ) : null}
          </View>

          <Pressable style={styles.searchBar} accessibilityRole="search">
            <Text style={styles.searchIcon}>🔍</Text>
            <Text style={styles.searchPlaceholder}>Search lessons, topics, chapters…</Text>
          </Pressable>

          {/* 4-Year University Entrance Progression Bridge Banner */}
          <Pressable
            style={styles.progressionBanner}
            onPress={() => router.push('/curriculum/progression' as any)}
            accessibilityRole="button"
            accessibilityLabel="View 4-Year University Entrance Progression Roadmap"
          >
            <View style={styles.progressionIconContainer}>
              <Ionicons name="git-network-outline" size={22} color="#FFFFFF" />
            </View>
            <View style={styles.progressionContent}>
              <Text style={styles.progressionTitle}>Entrance Preparation Roadmap</Text>
              <Text style={styles.progressionSubtitle}>
                See how Grade 9 concepts connect to the University Entrance Exam
              </Text>
            </View>
            <Text style={styles.progressionArrow}>→</Text>
          </Pressable>

          {/* Virtual Science & Economics Laboratories Banner */}
          <Pressable
            style={styles.labsBanner}
            onPress={() => router.push('/labs' as any)}
            accessibilityRole="button"
            accessibilityLabel="Open Virtual Science and Economics Laboratories"
          >
            <View style={styles.labsIconContainer}>
              <Ionicons name="flask-outline" size={22} color="#FFFFFF" />
            </View>
            <View style={styles.labsContent}>
              <Text style={styles.labsTitle}>Textbook Virtual Laboratories</Text>
              <Text style={styles.labsSubtitle}>
                Simulate verified STEM & Economics experiments from your textbooks
              </Text>
            </View>
            <Text style={styles.labsArrow}>→</Text>
          </Pressable>
        </View>

        {isLoading ? (
          <View style={styles.emptyContainer}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
            <Text style={styles.emptySubtitle}>Loading curriculum subjects…</Text>
          </View>
        ) : subjects.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyEmoji}>🎓</Text>
            <Text style={styles.emptyTitle}>No grade selected</Text>
            <Text style={styles.emptySubtitle}>
              Select your grade in the Profile tab to browse curriculum subjects.
            </Text>
            <Pressable onPress={() => router.push('/(tabs)/profile')}>
              <Text style={styles.setupLink}>Set up your profile →</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.subjectGrid}>
            {subjectPairs.map((pair, rowIdx) => (
              <View key={rowIdx} style={styles.subjectRow}>
                {pair.map((subject) => (
                  <SubjectCard
                    key={subject.code}
                    subject={subject}
                    size="large"
                    onPress={() => router.push(`/curriculum/${subject.id || subject.code}` as any)}
                    style={{ flex: 1 }}
                  />
                ))}
                {pair.length === 1 && <View style={{ flex: 1 }} />}
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}
