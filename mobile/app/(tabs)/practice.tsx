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
    description: 'Instant feedback with step-by-step derivations',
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
  { id: '3', subject: 'Mathematics', topic: 'Vectors & Coordinate Geometry', icon: '📐', score: 80, total: 5, color: '#DCFCE7' },
];

const GRADES = [9, 10, 11, 12];
const STREAMS = [
  { id: 'NATURAL_SCIENCE', label: 'Natural Science' },
  { id: 'SOCIAL_SCIENCE', label: 'Social Science' },
];

const NATURAL_SUBJECTS = ['Physics', 'Chemistry', 'Biology', 'Mathematics', 'English', 'Scholastic Aptitude'];
const SOCIAL_SUBJECTS = ['History', 'Geography', 'Economics', 'Mathematics', 'English', 'Scholastic Aptitude'];
const GENERAL_SUBJECTS = ['Physics', 'Chemistry', 'Biology', 'Mathematics', 'English', 'History', 'Geography', 'Citizenship'];

const SOURCE_FILTERS: Array<{ id: 'ALL' | 'TEXTBOOK_EXERCISE' | 'PAST_ENTRANCE_EXAM' | 'AI_GENERATED'; label: string; icon: string }> = [
  { id: 'ALL', label: 'All Sources', icon: '✨' },
  { id: 'TEXTBOOK_EXERCISE', label: 'Textbook Exercises', icon: '📚' },
  { id: 'PAST_ENTRANCE_EXAM', label: 'Past Entrance Exams', icon: '🏛️' },
  { id: 'AI_GENERATED', label: 'AI Generated', icon: '🤖' },
];

const PAST_YEARS = [
  { id: null, label: 'All Years' },
  { id: 2018, label: '2018 E.C.' },
  { id: 2017, label: '2017 E.C.' },
  { id: 2016, label: '2016 E.C.' },
  { id: 2015, label: '2015 E.C.' },
  { id: 2014, label: '2014 E.C.' },
];

export default function PracticeScreen() {
  const { theme } = useThemeStore();
  const styles = React.useMemo(() => createPracticeScreenStyles(theme), [theme]);
  const { savedQuestionIds, resetSession } = usePracticeStore();

  const [activeTab, setActiveTab] = useState<'topic' | 'past_exam' | 'mock'>('topic');

  // Topic Practice Filters
  const [selectedGrade, setSelectedGrade] = useState<number>(9);
  const [selectedStream, setSelectedStream] = useState<'NATURAL_SCIENCE' | 'SOCIAL_SCIENCE'>('NATURAL_SCIENCE');
  const [selectedSubject, setSelectedSubject] = useState<string>('Physics');
  const [selectedSourceType, setSelectedSourceType] = useState<'ALL' | 'TEXTBOOK_EXERCISE' | 'PAST_ENTRANCE_EXAM' | 'AI_GENERATED'>('ALL');

  // Past Exam Filters
  const [pastStreamFilter, setPastStreamFilter] = useState<'ALL' | 'NATURAL_SCIENCE' | 'SOCIAL_SCIENCE'>('ALL');
  const [pastYearFilter, setPastYearFilter] = useState<number | null>(null);

  const [pastExams, setPastExams] = useState<ExamSummary[]>([]);
  const [mockExams, setMockExams] = useState<ExamSummary[]>([]);
  const [loadingExams, setLoadingExams] = useState(false);

  const savedCount = Object.keys(savedQuestionIds).length;

  // Load Past Exam Papers
  useEffect(() => {
    async function loadPastExams() {
      if (activeTab === 'past_exam') {
        setLoadingExams(true);
        try {
          const data = await practiceApi.getExams({
            examType: 'PAST_NATIONAL_EXAM',
            stream: pastStreamFilter !== 'ALL' ? pastStreamFilter : undefined,
            year: pastYearFilter || undefined,
          });
          setPastExams(data);
        } catch (err) {
          console.error('Error loading past exams:', err);
        } finally {
          setLoadingExams(false);
        }
      } else if (activeTab === 'mock') {
        setLoadingExams(true);
        try {
          const data = await practiceApi.getExams({
            examType: 'FULL_MOCK_SIMULATOR',
          });
          setMockExams(data);
        } catch (err) {
          console.error('Error loading mock exams:', err);
        } finally {
          setLoadingExams(false);
        }
      }
    }
    loadPastExams();
  }, [activeTab, pastStreamFilter, pastYearFilter]);

  // Available subjects based on grade & stream
  const availableSubjects = selectedGrade >= 11
    ? selectedStream === 'NATURAL_SCIENCE' ? NATURAL_SUBJECTS : SOCIAL_SUBJECTS
    : GENERAL_SUBJECTS;

  const handleStartPracticeWithConfig = () => {
    resetSession();
    router.push({
      pathname: '/practice/session' as any,
      params: {
        sourceType: selectedSourceType !== 'ALL' ? selectedSourceType : undefined,
      },
    });
  };

  const handleSelectExamWithMode = (examId: string, initialMode: 'study' | 'timed') => {
    router.push({
      pathname: `/exam/${examId}` as any,
      params: { initialMode },
    });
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
          <Text style={styles.screenTitle}>Examination & Practice Hub</Text>
          <Text style={styles.screenSubtitle}>Official entrance papers, topic drill & timed simulators</Text>
        </View>

        {/* Diagnostic Analytics Banner */}
        <Pressable
          style={{
            marginHorizontal: theme.spacing.lg,
            marginBottom: theme.spacing.sm,
            backgroundColor: '#EFF6FF',
            borderRadius: theme.radius.md,
            padding: theme.spacing.md,
            borderWidth: 1,
            borderColor: '#BFDBFE',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
          onPress={() => router.push('/analytics' as any)}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 8 }}>
            <View
              style={{
                width: 38,
                height: 38,
                borderRadius: 19,
                backgroundColor: '#DBEAFE',
                alignItems: 'center',
                justifyContent: 'center',
                marginRight: 10,
              }}
            >
              <Text style={{ fontSize: 18 }}>📊</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 13, fontWeight: '700', color: '#1E40AF' }}>
                Diagnostic Gap Intelligence
              </Text>
              <Text style={{ fontSize: 11, color: '#3B82F6' }}>
                Confirmed Weaknesses vs Foundational Prerequisite Gaps
              </Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#1E40AF" />
        </Pressable>

        {/* 3-Mode Segment Switcher */}
        <View style={styles.segmentContainer}>
          <Pressable
            style={[styles.segmentButton, activeTab === 'topic' && styles.segmentButtonActive]}
            onPress={() => setActiveTab('topic')}
          >
            <Text style={[styles.segmentText, activeTab === 'topic' && styles.segmentTextActive]}>
              Topic Practice
            </Text>
          </Pressable>
          <Pressable
            style={[styles.segmentButton, activeTab === 'past_exam' && styles.segmentButtonActive]}
            onPress={() => setActiveTab('past_exam')}
          >
            <Text style={[styles.segmentText, activeTab === 'past_exam' && styles.segmentTextActive]}>
              Past Exam Papers
            </Text>
          </Pressable>
          <Pressable
            style={[styles.segmentButton, activeTab === 'mock' && styles.segmentButtonActive]}
            onPress={() => setActiveTab('mock')}
          >
            <Text style={[styles.segmentText, activeTab === 'mock' && styles.segmentTextActive]}>
              Full Mock Exams
            </Text>
          </Pressable>
        </View>

        {/* ============================================================== */}
        {/* MODE 1: TOPIC-BASED PRACTICE                                    */}
        {/* ============================================================== */}
        {activeTab === 'topic' && (
          <>
            {/* Grade Selector */}
            <View style={styles.filterSection}>
              <Text style={styles.filterLabel}>Select Grade</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipScroll}>
                {GRADES.map((grade) => (
                  <Pressable
                    key={grade}
                    style={[styles.filterChip, selectedGrade === grade && styles.filterChipActive]}
                    onPress={() => setSelectedGrade(grade)}
                  >
                    <Text style={[styles.filterChipText, selectedGrade === grade && styles.filterChipTextActive]}>
                      Grade {grade}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>

            {/* Stream Selector (Grades 11–12 only) */}
            {selectedGrade >= 11 && (
              <View style={styles.filterSection}>
                <Text style={styles.filterLabel}>Select Academic Stream</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipScroll}>
                  {STREAMS.map((str) => (
                    <Pressable
                      key={str.id}
                      style={[styles.filterChip, selectedStream === str.id && styles.filterChipActive]}
                      onPress={() => setSelectedStream(str.id as any)}
                    >
                      <Text style={[styles.filterChipText, selectedStream === str.id && styles.filterChipTextActive]}>
                        {str.label}
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>
              </View>
            )}

            {/* Subject Selector */}
            <View style={styles.filterSection}>
              <Text style={styles.filterLabel}>Select Subject</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipScroll}>
                {availableSubjects.map((sub) => (
                  <Pressable
                    key={sub}
                    style={[styles.filterChip, selectedSubject === sub && styles.filterChipActive]}
                    onPress={() => setSelectedSubject(sub)}
                  >
                    <Text style={[styles.filterChipText, selectedSubject === sub && styles.filterChipTextActive]}>
                      {sub}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>

            {/* Content Source Filter */}
            <View style={styles.filterSection}>
              <Text style={styles.filterLabel}>Question Source</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipScroll}>
                {SOURCE_FILTERS.map((filter) => (
                  <Pressable
                    key={filter.id}
                    style={[styles.filterChip, selectedSourceType === filter.id && styles.filterChipActive]}
                    onPress={() => setSelectedSourceType(filter.id)}
                  >
                    <Text style={[styles.filterChipText, selectedSourceType === filter.id && styles.filterChipTextActive]}>
                      {filter.icon} {filter.label}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>

            {/* Launch Action Button */}
            <Pressable
              style={styles.startTopicCta}
              onPress={handleStartPracticeWithConfig}
              accessibilityRole="button"
              accessibilityLabel={`Start practice in ${selectedSubject}`}
            >
              <Ionicons name="play-circle" size={22} color="#FFFFFF" />
              <Text style={styles.startTopicCtaText}>
                Start {selectedSubject} Practice (Grade {selectedGrade}) →
              </Text>
            </Pressable>

            {/* Practice Modes Cards */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Practice Formats</Text>
            </View>
            <View style={styles.modeCardsRow}>
              {PRACTICE_MODES.map((mode) => (
                <Pressable
                  key={mode.id}
                  style={[styles.modeCard, { backgroundColor: mode.color }]}
                  onPress={handleStartPracticeWithConfig}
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

            {/* Recent / Recommended Sessions */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Curriculum Mastery Drill</Text>
            </View>
            {RECENT_SESSIONS.map((session) => (
              <Pressable
                key={session.id}
                style={styles.recentItem}
                onPress={handleStartPracticeWithConfig}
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
                  Practice →
                </Text>
              </Pressable>
            ))}
          </>
        )}

        {/* ============================================================== */}
        {/* MODE 2: PAST ENTRANCE EXAMINATION PAPERS                        */}
        {/* ============================================================== */}
        {activeTab === 'past_exam' && (
          <>
            {/* Stream Filter */}
            <View style={styles.filterSection}>
              <Text style={styles.filterLabel}>Filter by Stream</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipScroll}>
                {[
                  { id: 'ALL', label: 'All Streams' },
                  { id: 'NATURAL_SCIENCE', label: 'Natural Science' },
                  { id: 'SOCIAL_SCIENCE', label: 'Social Science' },
                ].map((item) => (
                  <Pressable
                    key={item.id}
                    style={[styles.filterChip, pastStreamFilter === item.id && styles.filterChipActive]}
                    onPress={() => setPastStreamFilter(item.id as any)}
                  >
                    <Text style={[styles.filterChipText, pastStreamFilter === item.id && styles.filterChipTextActive]}>
                      {item.label}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>

            {/* Year Filter */}
            <View style={styles.filterSection}>
              <Text style={styles.filterLabel}>Filter by Examination Year (E.C.)</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipScroll}>
                {PAST_YEARS.map((yr) => (
                  <Pressable
                    key={String(yr.id)}
                    style={[styles.filterChip, pastYearFilter === yr.id && styles.filterChipActive]}
                    onPress={() => setPastYearFilter(yr.id)}
                  >
                    <Text style={[styles.filterChipText, pastYearFilter === yr.id && styles.filterChipTextActive]}>
                      {yr.label}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Official National Entrance Booklets</Text>
            </View>

            {loadingExams ? (
              <ActivityIndicator color={theme.colors.primary} style={{ marginTop: 24 }} />
            ) : pastExams.length === 0 ? (
              <View style={[styles.statCard, { paddingVertical: 32 }]}>
                <Ionicons name="document-text-outline" size={36} color={theme.colors.textSecondary} />
                <Text style={[styles.statLabel, { marginTop: 8 }]}>
                  No past papers found for this year or stream filter.
                </Text>
              </View>
            ) : (
              pastExams.map((exam) => (
                <View key={exam.id} style={styles.examCard}>
                  <View style={styles.examCardHeader}>
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                        <View style={styles.examCardBadge}>
                          <Text style={styles.examCardBadgeText}>
                            National Entrance Exam {exam.year ? `· ${exam.year} E.C.` : ''}
                          </Text>
                        </View>
                        {exam.stream && (
                          <View style={[styles.examCardBadge, { backgroundColor: theme.colors.surfaceSubtle }]}>
                            <Text style={[styles.examCardBadgeText, { color: theme.colors.textSecondary }]}>
                              {exam.stream.replace('_', ' ')}
                            </Text>
                          </View>
                        )}
                      </View>

                      <Text style={styles.examCardTitle}>{exam.title}</Text>
                      <Text style={styles.examCardSubject}>
                        {exam.subject.grade.name} · {exam.subject.name}
                      </Text>
                    </View>
                  </View>

                  {/* Direct PDF Reader Actions */}
                  {(exam.originalPdfUrl || exam.answerPdfUrl) && (
                    <View style={{ flexDirection: 'row', gap: 6, marginVertical: 8 }}>
                      {exam.originalPdfUrl && (
                        <Pressable
                          style={[styles.cardDocTag, { backgroundColor: `${theme.colors.primary}12`, borderColor: theme.colors.primary, borderWidth: 1 }]}
                          onPress={() => router.push(`/textbook/${exam.id}?examId=${exam.id}&type=paper` as any)}
                        >
                          <Ionicons name="document-text-outline" size={12} color={theme.colors.primary} />
                          <Text style={[styles.cardDocText, { color: theme.colors.primary, fontWeight: '700' }]}>
                            Read Question PDF →
                          </Text>
                        </Pressable>
                      )}
                      {exam.answerPdfUrl && (
                        <Pressable
                          style={[styles.cardDocTag, { backgroundColor: `${theme.colors.success}12`, borderColor: theme.colors.success, borderWidth: 1 }]}
                          onPress={() => router.push(`/textbook/${exam.id}?examId=${exam.id}&type=solution` as any)}
                        >
                          <Ionicons name="checkmark-done-circle-outline" size={12} color={theme.colors.success} />
                          <Text style={[styles.cardDocText, { color: theme.colors.success, fontWeight: '700' }]}>
                            Read Solution PDF →
                          </Text>
                        </Pressable>
                      )}
                    </View>
                  )}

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

                  {/* Dual Action Buttons: Study Mode vs Timed Exam */}
                  <View style={styles.cardActionRow}>
                    <Pressable
                      style={styles.studyCardButton}
                      onPress={() => handleSelectExamWithMode(exam.id, 'study')}
                      accessibilityRole="button"
                      accessibilityLabel="Interactive study mode"
                    >
                      <Ionicons name="book-outline" size={15} color={theme.colors.secondary} />
                      <Text style={styles.studyCardButtonText}>Interactive Study</Text>
                    </Pressable>

                    <Pressable
                      style={styles.examCardButton}
                      onPress={() => handleSelectExamWithMode(exam.id, 'timed')}
                      accessibilityRole="button"
                      accessibilityLabel="Simulate timed exam"
                    >
                      <Ionicons name="play-circle-outline" size={15} color="#FFFFFF" />
                      <Text style={styles.examCardButtonText}>Simulate Exam</Text>
                    </Pressable>
                  </View>
                </View>
              ))
            )}
          </>
        )}

        {/* ============================================================== */}
        {/* MODE 3: FULL MOCK EXAMINATION SIMULATOR                         */}
        {/* ============================================================== */}
        {activeTab === 'mock' && (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>University Entrance Simulators</Text>
            </View>

            {loadingExams ? (
              <ActivityIndicator color={theme.colors.primary} style={{ marginTop: 24 }} />
            ) : mockExams.length === 0 ? (
              <View style={[styles.statCard, { paddingVertical: 32 }]}>
                <Ionicons name="timer-outline" size={36} color={theme.colors.textSecondary} />
                <Text style={[styles.statLabel, { marginTop: 8 }]}>
                  No active mock test simulators available at this moment.
                </Text>
              </View>
            ) : (
              mockExams.map((exam) => (
                <View key={exam.id} style={styles.examCard}>
                  <View style={styles.examCardHeader}>
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                        <View style={[styles.examCardBadge, { backgroundColor: theme.colors.warning + '18' }]}>
                          <Text style={[styles.examCardBadgeText, { color: theme.colors.warning }]}>
                            Timed Entrance Simulator
                          </Text>
                        </View>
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
                      <Text style={styles.examMetaText}>Benchmark: {exam.passMarks} Pts</Text>
                    </View>
                  </View>

                  <Pressable
                    style={styles.examCtaButton}
                    onPress={() => handleSelectExamWithMode(exam.id, 'timed')}
                    accessibilityRole="button"
                    accessibilityLabel={`Start simulator for ${exam.title}`}
                  >
                    <Text style={styles.examCtaButtonText}>Start Timed Simulator →</Text>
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
