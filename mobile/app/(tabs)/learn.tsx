// Learn Tab Screen — Connected to live backend with offline fallback

import React, { useEffect } from 'react';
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
import { useAppStore, StreamType } from '../../src/store/useAppStore';
import { useSubjectsQuery } from '../../src/features/curriculum/hooks/useCurriculum';
import { createLearnScreenStyles } from './learn.styles';

const GRADES = [9, 10, 11, 12];

export default function LearnScreen() {
  const { theme } = useThemeStore();
  const {
    selectedGrade,
    selectedStream,
    setSelectedGrade,
    setSelectedStream,
  } = useAppStore();
  const styles = React.useMemo(() => createLearnScreenStyles(theme), [theme]);

  // Default to Grade 9 if not set
  useEffect(() => {
    if (!selectedGrade) {
      setSelectedGrade(9);
    }
  }, [selectedGrade, setSelectedGrade]);

  const activeGrade = selectedGrade || 9;
  const isPreparatory = activeGrade >= 11;
  const activeStream = isPreparatory ? selectedStream || 'NATURAL_SCIENCE' : 'GENERAL';

  // Query live subjects from PostgreSQL backend or offline cache
  const {
    data: subjects = [],
    isLoading,
    isRefetching,
    refetch,
  } = useSubjectsQuery(activeGrade, activeStream);

  const handleGradeSelect = (grade: number) => {
    setSelectedGrade(grade);
    if (grade >= 11 && (!selectedStream || selectedStream === 'GENERAL')) {
      setSelectedStream('NATURAL_SCIENCE');
    }
  };

  const handleStreamSelect = (stream: StreamType) => {
    setSelectedStream(stream);
  };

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

          {/* Grade Selector Pills */}
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
            {GRADES.map((g) => {
              const isActive = activeGrade === g;
              return (
                <Pressable
                  key={g}
                  style={{
                    flex: 1,
                    paddingVertical: 8,
                    borderRadius: theme.radius.md,
                    backgroundColor: isActive ? theme.colors.primary : theme.colors.surfaceSubtle,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                  onPress={() => handleGradeSelect(g)}
                >
                  <Text
                    style={{
                      fontSize: 13,
                      fontWeight: '700',
                      color: isActive ? '#FFFFFF' : theme.colors.textSecondary,
                    }}
                  >
                    Grade {g}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Stream Selector for Grades 11 and 12 */}
          {isPreparatory && (
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
              <Pressable
                style={{
                  flex: 1,
                  paddingVertical: 7,
                  borderRadius: theme.radius.md,
                  backgroundColor:
                    activeStream === 'NATURAL_SCIENCE'
                      ? `${theme.colors.secondary}20`
                      : theme.colors.surfaceSubtle,
                  borderWidth: 1.5,
                  borderColor:
                    activeStream === 'NATURAL_SCIENCE' ? theme.colors.secondary : 'transparent',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                onPress={() => handleStreamSelect('NATURAL_SCIENCE')}
              >
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: '700',
                    color:
                      activeStream === 'NATURAL_SCIENCE'
                        ? theme.colors.secondary
                        : theme.colors.textSecondary,
                  }}
                >
                  🌿 Natural Science
                </Text>
              </Pressable>

              <Pressable
                style={{
                  flex: 1,
                  paddingVertical: 7,
                  borderRadius: theme.radius.md,
                  backgroundColor:
                    activeStream === 'SOCIAL_SCIENCE'
                      ? `${theme.colors.secondary}20`
                      : theme.colors.surfaceSubtle,
                  borderWidth: 1.5,
                  borderColor:
                    activeStream === 'SOCIAL_SCIENCE' ? theme.colors.secondary : 'transparent',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                onPress={() => handleStreamSelect('SOCIAL_SCIENCE')}
              >
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: '700',
                    color:
                      activeStream === 'SOCIAL_SCIENCE'
                        ? theme.colors.secondary
                        : theme.colors.textSecondary,
                  }}
                >
                  🏛️ Social Science
                </Text>
              </Pressable>
            </View>
          )}

          <Pressable
            style={styles.searchBar}
            onPress={() => router.push('/curriculum/progression' as any)}
            accessibilityRole="button"
          >
            <Text style={styles.searchIcon}>🔍</Text>
            <Text style={styles.searchPlaceholder}>Search Grade {activeGrade} topics & units…</Text>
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
                    subject={{ ...subject, gradeLevel: activeGrade }}
                    size="large"
                    onPress={() => router.push(`/textbook/${subject.id || subject.code}` as any)}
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
