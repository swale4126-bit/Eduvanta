// Practice Tab Screen — Practice Mode & National Entrance Exam Simulator

import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Pressable, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '../../src/components/common/ScreenContainer';
import { useThemeStore } from '../../src/store/useThemeStore';
import { usePracticeStore } from '../../src/store/usePracticeStore';
import { practiceApi, ExamSummary } from '../../src/services/api/practiceApi';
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
  { id: '2', subject: 'Physics', topic: 'Thermodynamics & Heat Engines', icon: '🔥', score: 90, total: 5, color: '#FEF3C7' },
];

export default function PracticeScreen() {
  const { theme } = useThemeStore();
  const styles = React.useMemo(() => createPracticeScreenStyles(theme), [theme]);
  const { savedQuestionIds, resetSession } = usePracticeStore();

  const [activeTab, setActiveTab] = useState<'practice' | 'exams'>('practice');
  const [exams, setExams] = useState<ExamSummary[]>([]);
  const [loadingExams, setLoadingExams] = useState(false);

  const savedCount = Object.keys(savedQuestionIds).length;

  useEffect(() => {
    async function loadExams() {
      setLoadingExams(true);
      try {
        const data = await practiceApi.getExams();
        setExams(data);
      } catch (err) {
        console.error('Error loading exams:', err);
      } finally {
        setLoadingExams(false);
      }
    }
    loadExams();
  }, []);

  const handleStartPractice = () => {
    resetSession();
    router.push('/practice/session' as any);
  };

  const handleSelectExam = (examId: string) => {
    router.push(`/exam/${examId}` as any);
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

        {/* Tab Segment Switcher */}
        <View style={styles.segmentContainer}>
          <Pressable
            style={[styles.segmentButton, activeTab === 'practice' && styles.segmentButtonActive]}
            onPress={() => setActiveTab('practice')}
          >
            <Text style={[styles.segmentText, activeTab === 'practice' && styles.segmentTextActive]}>
              Topic Practice
            </Text>
          </Pressable>
          <Pressable
            style={[styles.segmentButton, activeTab === 'exams' && styles.segmentButtonActive]}
            onPress={() => setActiveTab('exams')}
          >
            <Text style={[styles.segmentText, activeTab === 'exams' && styles.segmentTextActive]}>
              National Mock Exams
            </Text>
          </Pressable>
        </View>

        {activeTab === 'practice' ? (
          <>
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
                { value: '24', label: 'Questions\nSolved' },
                { value: '88%', label: 'Average\nAccuracy' },
                { value: savedCount.toString(), label: 'Saved\nQuestions' },
              ].map((stat, i) => (
                <View key={i} style={styles.statCard}>
                  <Text style={styles.statValue}>{stat.value}</Text>
                  <Text style={styles.statLabel}>{stat.label}</Text>
                </View>
              ))}
            </View>

            {/* Recent Practice Sessions */}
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
          </>
        ) : (
          <>
            {/* National Mock Exams List */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Official National Examinations</Text>
            </View>

            {loadingExams ? (
              <ActivityIndicator color={theme.colors.primary} style={{ marginTop: 24 }} />
            ) : (
              exams.map((exam) => (
                <View key={exam.id} style={styles.examCard}>
                  <View style={styles.examCardHeader}>
                    <View>
                      <View style={styles.examCardBadge}>
                        <Text style={styles.examCardBadgeText}>
                          {exam.isNationalExam ? 'National Entrance Exam' : 'Model Assessment'}
                        </Text>
                      </View>
                      <Text style={styles.examCardTitle}>{exam.title}</Text>
                      <Text style={styles.examCardSubject}>
                        {exam.subject.grade.name} · {exam.subject.name}
                        {exam.year ? ` · ${exam.year} E.C.` : ''}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.examMetaRow}>
                    <View style={styles.examMetaItem}>
                      <Ionicons name="time-outline" size={14} color={theme.colors.textSecondary} />
                      <Text style={styles.examMetaText}>{exam.durationMinutes} Mins</Text>
                    </View>
                    <View style={styles.examMetaItem}>
                      <Ionicons name="help-circle-outline" size={14} color={theme.colors.textSecondary} />
                      <Text style={styles.examMetaText}>{exam.questionCount} Questions</Text>
                    </View>
                    <View style={styles.examMetaItem}>
                      <Ionicons name="ribbon-outline" size={14} color={theme.colors.textSecondary} />
                      <Text style={styles.examMetaText}>Pass: {exam.passMarks} Pts</Text>
                    </View>
                  </View>

                  <Pressable
                    style={styles.examCtaButton}
                    onPress={() => handleSelectExam(exam.id)}
                    accessibilityRole="button"
                    accessibilityLabel={`Take ${exam.title}`}
                  >
                    <Text style={styles.examCtaButtonText}>Take Exam →</Text>
                  </Pressable>
                </View>
              ))
            )}
          </>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}
