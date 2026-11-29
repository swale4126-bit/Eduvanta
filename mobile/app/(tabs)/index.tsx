// Home Tab Screen — Redesigned for All Grades & Core Educational Pillars
// Aligned with Eduvanta Master Charter §9.2–9.4

import React, { useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '../../src/components/common/ScreenContainer';
import { SubjectCard } from '../../src/components/cards/SubjectCard';
import { useThemeStore } from '../../src/store/useThemeStore';
import { useAppStore, StreamType } from '../../src/store/useAppStore';
import { useSubjectsQuery } from '../../src/features/curriculum/hooks/useCurriculum';
import { createHomeScreenStyles } from './index.styles';

const GRADES = [9, 10, 11, 12];

export default function HomeScreen() {
  const { theme } = useThemeStore();
  const {
    selectedGrade,
    selectedStream,
    setSelectedGrade,
    setSelectedStream,
  } = useAppStore();

  const styles = React.useMemo(() => createHomeScreenStyles(theme), [theme]);

  // Default to Grade 9 if not set
  useEffect(() => {
    if (!selectedGrade) {
      setSelectedGrade(9);
    }
  }, [selectedGrade, setSelectedGrade]);

  const activeGrade = selectedGrade || 9;
  const isPreparatory = activeGrade >= 11;
  const activeStream = isPreparatory ? selectedStream || 'NATURAL_SCIENCE' : 'GENERAL';

  // Live or Offline-cached subjects for the selected grade and stream
  const { data: subjects = [], isLoading } = useSubjectsQuery(activeGrade, activeStream);

  const handleGradeSelect = (grade: number) => {
    setSelectedGrade(grade);
    if (grade >= 11 && (!selectedStream || selectedStream === 'GENERAL')) {
      setSelectedStream('NATURAL_SCIENCE');
    }
  };

  const handleStreamSelect = (stream: StreamType) => {
    setSelectedStream(stream);
  };

  return (
    <ScreenContainer>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Header & Platform Badge */}
        <View style={styles.topHeader}>
          <View style={styles.platformBadgeRow}>
            <View style={styles.platformBadge}>
              <Text style={styles.platformBadgeText}>Ethiopian National Curriculum</Text>
            </View>
            <View style={styles.onlineStatusDot}>
              <View style={styles.dot} />
              <Text style={styles.statusText}>Offline-Ready</Text>
            </View>
          </View>

          <Text style={styles.greetingTitle}>Welcome to Eduvanta</Text>
          <Text style={styles.greetingSubtitle}>
            Comprehensive Secondary & University Entrance Learning Platform
          </Text>
        </View>

        {/* Grade & Stream Interactive Selector Bar */}
        <View style={styles.gradeSelectorContainer}>
          <Text style={styles.gradeSelectorLabel}>Select Target Grade Level</Text>
          <View style={styles.gradePillsRow}>
            {GRADES.map((g) => {
              const isActive = activeGrade === g;
              return (
                <Pressable
                  key={g}
                  style={[styles.gradePill, isActive && styles.gradePillActive]}
                  onPress={() => handleGradeSelect(g)}
                  accessibilityRole="button"
                  accessibilityLabel={`Select Grade ${g}`}
                >
                  <Text style={[styles.gradePillText, isActive && styles.gradePillTextActive]}>
                    Grade {g}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Stream Selector for Grades 11 and 12 */}
          {isPreparatory && (
            <View style={styles.streamSelectorRow}>
              <Pressable
                style={[
                  styles.streamPill,
                  activeStream === 'NATURAL_SCIENCE' && styles.streamPillActive,
                ]}
                onPress={() => handleStreamSelect('NATURAL_SCIENCE')}
                accessibilityRole="button"
                accessibilityLabel="Natural Science Stream"
              >
                <Text style={{ fontSize: 14 }}>🌿</Text>
                <Text
                  style={[
                    styles.streamPillText,
                    activeStream === 'NATURAL_SCIENCE' && styles.streamPillTextActive,
                  ]}
                >
                  Natural Science
                </Text>
              </Pressable>

              <Pressable
                style={[
                  styles.streamPill,
                  activeStream === 'SOCIAL_SCIENCE' && styles.streamPillActive,
                ]}
                onPress={() => handleStreamSelect('SOCIAL_SCIENCE')}
                accessibilityRole="button"
                accessibilityLabel="Social Science Stream"
              >
                <Text style={{ fontSize: 14 }}>🏛️</Text>
                <Text
                  style={[
                    styles.streamPillText,
                    activeStream === 'SOCIAL_SCIENCE' && styles.streamPillTextActive,
                  ]}
                >
                  Social Science
                </Text>
              </Pressable>
            </View>
          )}
        </View>

        {/* 4 Core Educational Pillars */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Learning Portals</Text>
        </View>

        <View style={styles.pillarsGrid}>
          {/* Pillar 1: Complete Official Textbooks */}
          <Pressable
            style={styles.pillarCard}
            onPress={() => {
              router.push('/textbook' as any);
            }}
            accessibilityRole="button"
            accessibilityLabel="Read Complete Student Textbooks"
          >
            <View style={[styles.pillarIconContainer, { backgroundColor: '#DBEAFE' }]}>
              <Text style={{ fontSize: 24 }}>📖</Text>
            </View>
            <Text style={styles.pillarTitle}>Student Textbooks</Text>
            <Text style={styles.pillarSubtitle}>
              Original MoE PDFs • Comfortable Mode • 5 Themes • Bookmarks
            </Text>
          </Pressable>

          {/* Pillar 2: Past Entrance Examinations */}
          <Pressable
            style={styles.pillarCard}
            onPress={() => router.push({ pathname: '/(tabs)/practice', params: { tab: 'past_exam' } })}
            accessibilityRole="button"
            accessibilityLabel="Past Entrance Examinations"
          >
            <View style={[styles.pillarIconContainer, { backgroundColor: '#FEF3C7' }]}>
              <Text style={{ fontSize: 24 }}>🏆</Text>
            </View>
            <Text style={styles.pillarTitle}>Entrance Exams</Text>
            <Text style={styles.pillarSubtitle}>
              2014–2018 E.C. Papers • Verified Solution Booklets • Timed CBT
            </Text>
          </Pressable>

          {/* Pillar 3: Textbook Virtual Laboratories */}
          <Pressable
            style={styles.pillarCard}
            onPress={() => router.push('/labs' as any)}
            accessibilityRole="button"
            accessibilityLabel="Textbook Virtual Laboratories"
          >
            <View style={[styles.pillarIconContainer, { backgroundColor: '#EDE9FE' }]}>
              <Text style={{ fontSize: 24 }}>🧪</Text>
            </View>
            <Text style={styles.pillarTitle}>Virtual Labs</Text>
            <Text style={styles.pillarSubtitle}>
              Pendulum • Ohm's Circuit • Titration • Enzyme Kinetics • Reports
            </Text>
          </Pressable>

          {/* Pillar 4: AI Entrance Exam Question Generator & Tutor */}
          <Pressable
            style={styles.pillarCard}
            onPress={() => router.push('/(tabs)/tutor')}
            accessibilityRole="button"
            accessibilityLabel="AI Exam Question Generator"
          >
            <View style={[styles.pillarIconContainer, { backgroundColor: '#D1FAE5' }]}>
              <Text style={{ fontSize: 24 }}>🤖</Text>
            </View>
            <Text style={styles.pillarTitle}>AI Tutor & Drills</Text>
            <Text style={styles.pillarSubtitle}>
              Entrance-style question generation with step-by-step verified logic
            </Text>
          </Pressable>
        </View>

        {/* 4-Year University Entrance Progression Bridge */}
        <Pressable
          style={styles.progressionBanner}
          onPress={() => router.push('/curriculum/progression' as any)}
          accessibilityRole="button"
          accessibilityLabel="View University Entrance Progression Roadmap"
        >
          <View style={styles.progressionIconWrap}>
            <Ionicons name="git-network-outline" size={24} color="#38BDF8" />
          </View>
          <View style={styles.progressionContent}>
            <Text style={styles.progressionTitle}>Entrance Preparation Roadmap</Text>
            <Text style={styles.progressionSubtitle}>
              See how Grade {activeGrade} concepts progressively build to the University Entrance Exam
            </Text>
          </View>
          <Text style={styles.progressionArrow}>→</Text>
        </Pressable>

        {/* Student Learning Workspace (SM-2 Flashcards, Notes & Daily Planner) */}
        <Pressable
          style={[styles.progressionBanner, { backgroundColor: '#F0FDF4', borderColor: '#BBF7D0' }]}
          onPress={() => router.push('/workspace' as any)}
          accessibilityRole="button"
          accessibilityLabel="Open Student Learning Workspace"
        >
          <View style={[styles.progressionIconWrap, { backgroundColor: '#DCFCE7' }]}>
            <Text style={{ fontSize: 24 }}>🗂️</Text>
          </View>
          <View style={styles.progressionContent}>
            <Text style={[styles.progressionTitle, { color: '#166534' }]}>
              Student Workspace & Flashcards
            </Text>
            <Text style={[styles.progressionSubtitle, { color: '#15803D' }]}>
              SM-2 Spaced Repetition Decks • Personal Notes • Daily Study Planner
            </Text>
          </View>
          <Text style={[styles.progressionArrow, { color: '#166534' }]}>→</Text>
        </Pressable>

        {/* All Subjects Grid */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Grade {activeGrade} Subjects ({subjects.length})
          </Text>
          <Pressable onPress={() => router.push('/(tabs)/learn')}>
            <Text style={styles.sectionLink}>View Units & Topics →</Text>
          </Pressable>
        </View>

        {isLoading ? (
          <ActivityIndicator color={theme.colors.primary} style={{ marginVertical: 30 }} />
        ) : (
          <View style={styles.subjectGrid}>
            {subjects.map((item) => (
              <View key={item.code} style={styles.subjectCardCol}>
                <SubjectCard
                  subject={{ ...item, gradeLevel: activeGrade }}
                  size="large"
                  onPress={() => router.push(`/textbook/${item.id || item.code}` as any)}
                />
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}
