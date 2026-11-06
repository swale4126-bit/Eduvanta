// 4-Year University Entrance Progression Screen — Grades 9 to 12 Concept Roadmap

import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useThemeStore } from '../../src/store/useThemeStore';
import { useAppStore } from '../../src/store/useAppStore';
import { curriculumApi, ProgressionGraphResponse, ProgressionStage } from '../../src/services/api/curriculumApi';
import { createProgressionStyles } from './progression.styles';

const DISCIPLINES = ['Physics', 'Mathematics', 'Chemistry', 'Biology'];

export default function ProgressionScreen() {
  const router = useRouter();
  const { theme } = useThemeStore();
  const styles = useMemo(() => createProgressionStyles(theme), [theme]);
  const { selectedGrade } = useAppStore();

  const [selectedDiscipline, setSelectedDiscipline] = useState<string>('Physics');
  const [loading, setLoading] = useState<boolean>(true);
  const [graphData, setGraphData] = useState<ProgressionGraphResponse | null>(null);

  useEffect(() => {
    async function loadGraph() {
      setLoading(true);
      try {
        const data = await curriculumApi.getProgressionGraph(selectedDiscipline);
        setGraphData(data);
      } catch (err) {
        console.error('Failed to load progression graph:', err);
      } finally {
        setLoading(false);
      }
    }
    loadGraph();
  }, [selectedDiscipline]);

  const stages: ProgressionStage[] = useMemo(() => {
    if (!graphData || !graphData.disciplines) return [];
    return graphData.disciplines[selectedDiscipline] || [];
  }, [graphData, selectedDiscipline]);

  const handleStartFoundationPractice = () => {
    router.push({
      pathname: '/(tabs)/practice' as any,
    });
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={theme.colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Entrance Preparation Roadmap</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Hero Card */}
        <View style={styles.heroCard}>
          <View style={styles.heroBadge}>
            <Text style={styles.heroBadgeText}>Grade 9 to University Entrance</Text>
          </View>
          <Text style={styles.heroTitle}>4-Year Curriculum Bridge</Text>
          <Text style={styles.heroSubtitle}>
            Ethiopian university entrance exams test cumulative mastery. Here is how your Grade 9 foundation
            connects step-by-step to the national examination.
          </Text>
        </View>

        {/* Discipline Filter Row */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.disciplineRow}>
          {DISCIPLINES.map((d) => (
            <TouchableOpacity
              key={d}
              style={[styles.disciplineChip, selectedDiscipline === d && styles.disciplineChipActive]}
              onPress={() => setSelectedDiscipline(d)}
              activeOpacity={0.7}
            >
              <Text
                style={[styles.disciplineChipText, selectedDiscipline === d && styles.disciplineChipTextActive]}
              >
                {d}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Stages Timeline */}
        {loading ? (
          <ActivityIndicator color={theme.colors.primary} style={{ marginTop: 32 }} />
        ) : (
          stages.map((stage) => {
            const isUserGrade = selectedGrade === stage.gradeLevel;
            const weightPercent = stage.gradeLevel === 9 ? '25%' : stage.gradeLevel === 10 ? '25%' : stage.gradeLevel === 11 ? '25%' : '25%';

            return (
              <View
                key={stage.subjectId}
                style={[
                  styles.stageCard,
                  isUserGrade && { borderColor: theme.colors.primary, borderWidth: 2 },
                ]}
              >
                <View style={styles.stageHeader}>
                  <View style={styles.stageGradeBadge}>
                    <View
                      style={[
                        styles.gradeLevelDot,
                        stage.gradeLevel === 12 && { backgroundColor: theme.colors.error },
                        stage.gradeLevel === 9 && { backgroundColor: theme.colors.success },
                      ]}
                    />
                    <Text style={styles.stageGradeText}>
                      {stage.gradeName} {isUserGrade ? '(Your Current Grade)' : ''}
                    </Text>
                  </View>

                  <View style={styles.stageWeightBadge}>
                    <Text style={styles.stageWeightText}>EUEE Weight: ~{weightPercent}</Text>
                  </View>
                </View>

                <Text style={styles.stageDescription}>
                  {stage.gradeLevel === 9
                    ? 'Foundational secondary principles: vectors, kinematics, and energy conservation form 25% of university entrance questions.'
                    : stage.gradeLevel === 10
                    ? 'Core scientific laws: circuits, electrostatics, and resistor networks tested extensively in national exams.'
                    : stage.gradeLevel === 11
                    ? 'Two-dimensional mechanics, dynamics, and projectile equations bridging high school to entrance level.'
                    : 'Advanced thermal cycles, electromagnetism, and direct university entrance examination focus.'}
                </Text>

                {stage.chapters.map((ch) => (
                  <View key={ch.id} style={styles.chapterItem}>
                    <Text style={styles.chapterTitle}>
                      Chapter {ch.number}: {ch.title}
                    </Text>
                    <View style={styles.chapterTopicRow}>
                      {ch.topics.map((t) => (
                        <View key={t.id} style={styles.topicPill}>
                          <Text style={styles.topicPillText}>
                            {t.title} {t.prerequisiteCount > 0 ? '🌱' : ''}
                          </Text>
                        </View>
                      ))}
                    </View>
                  </View>
                ))}
              </View>
            );
          })
        )}

        {/* Advice Card for Progressive Learners */}
        <View style={styles.adviceCard}>
          <View style={styles.adviceHeader}>
            <Ionicons name="sparkles" size={18} color={theme.colors.secondary} />
            <Text style={styles.adviceTitle}>Starting Entrance Preparation Early</Text>
          </View>
          <Text style={styles.adviceText}>
            Over 50% of the Ethiopian University Entrance Examination (EUEE) content comes from Grade 9 and 10
            curriculum fundamentals. Solidifying your understanding today prevents intense cramming in Grade 12!
          </Text>

          <TouchableOpacity
            style={styles.adviceCta}
            onPress={handleStartFoundationPractice}
            activeOpacity={0.8}
          >
            <Ionicons name="play-circle-outline" size={18} color="#FFFFFF" />
            <Text style={styles.adviceCtaText}>Start Foundation Practice Now</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}
