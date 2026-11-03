// Updated Learn screen — stream-aware subject grid

import React from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { router } from 'expo-router';
import { ScreenContainer } from '../../src/components/common/ScreenContainer';
import { SubjectCard } from '../../src/components/cards/SubjectCard';
import { useThemeStore } from '../../src/store/useThemeStore';
import { useAppStore } from '../../src/store/useAppStore';
import { createLearnScreenStyles } from './learn.styles';
import { getSubjectsByStream } from '../../src/constants/curriculum';

export default function LearnScreen() {
  const { theme } = useThemeStore();
  const { selectedGrade, selectedStream } = useAppStore();
  const styles = React.useMemo(() => createLearnScreenStyles(theme), [theme]);

  const subjects = selectedGrade
    ? getSubjectsByStream(selectedGrade, selectedStream ?? 'GENERAL')
    : [];

  const streamLabel =
    selectedGrade && selectedGrade >= 11 && selectedStream && selectedStream !== 'GENERAL'
      ? selectedStream === 'NATURAL_SCIENCE' ? 'Natural Science' : 'Social Science'
      : null;

  const subjectPairs = subjects.reduce<(typeof subjects)[]>((pairs, s, idx) => {
    if (idx % 2 === 0) pairs.push([s]);
    else pairs[pairs.length - 1].push(s);
    return pairs;
  }, []);

  return (
    <ScreenContainer>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.screenTitle}>Learn</Text>
          <Text style={styles.screenSubtitle}>Browse your curriculum subjects</Text>

          <View style={styles.gradeStreamRow}>
            {selectedGrade && (
              <View style={[styles.chip, { backgroundColor: theme.colors.primaryMuted, borderColor: theme.colors.primary }]}>
                <Text style={[styles.chipText, { color: theme.colors.primaryDark }]}>Grade {selectedGrade}</Text>
              </View>
            )}
            {streamLabel && (
              <View style={[styles.chip, { backgroundColor: theme.colors.secondaryMuted, borderColor: theme.colors.secondary }]}>
                <Text style={[styles.chipText, { color: theme.colors.secondaryDark }]}>{streamLabel}</Text>
              </View>
            )}
          </View>

          <Pressable style={styles.searchBar} accessibilityRole="search">
            <Text style={styles.searchIcon}>🔍</Text>
            <Text style={styles.searchPlaceholder}>Search lessons, topics, chapters…</Text>
          </Pressable>
        </View>

        {subjects.length === 0 ? (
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
                    onPress={() => {}}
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
