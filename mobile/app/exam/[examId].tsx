// Examination Details & Instruction Screen — Ethiopian MoE Examination Guidelines

import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useThemeStore } from '../../src/store/useThemeStore';
import { practiceApi, ExamSummary } from '../../src/services/api/practiceApi';
import { useExamStore } from '../../src/store/useExamStore';
import { createExamIdStyles } from './[examId].styles';

export default function ExamDetailsScreen() {
  const router = useRouter();
  const { examId } = useLocalSearchParams<{ examId: string }>();
  const { theme } = useThemeStore();
  const styles = useMemo(() => createExamIdStyles(theme), [theme]);

  const [exam, setExam] = useState<ExamSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const initializeExam = useExamStore((state) => state.initializeExam);

  useEffect(() => {
    async function fetchExam() {
      if (!examId) return;
      try {
        const data = await practiceApi.getExamDetails(examId);
        setExam(data);
      } catch (err) {
        console.error('Failed to load exam details:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchExam();
  }, [examId]);

  const handleStartExam = async () => {
    if (!exam) return;
    setStarting(true);
    try {
      const booklet = await practiceApi.startExam(exam.id);
      initializeExam(booklet);
      router.push('/exam/session' as any);
    } catch (err) {
      console.error('Error starting examination:', err);
      Alert.alert('Unable to Start Exam', 'Please check your connection or try again.');
    } finally {
      setStarting(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={[styles.examSubject, { marginTop: 12 }]}>Loading examination details...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={theme.colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Examination Guidelines</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Hero Card */}
        <View style={styles.heroCard}>
          <View style={styles.nationalBadge}>
            <Text style={styles.nationalBadgeText}>
              {exam?.isNationalExam ? 'National Examination' : 'Model Assessment'}
            </Text>
          </View>
          <Text style={styles.examTitle}>{exam?.title}</Text>
          <Text style={styles.examSubject}>
            {exam?.subject.grade.name} · {exam?.subject.name}
            {exam?.year ? ` (${exam.year} E.C.)` : ''}
          </Text>

          {/* Specifications Grid */}
          <View style={styles.specsRow}>
            <View style={styles.specItem}>
              <View style={styles.specIconContainer}>
                <Ionicons name="time-outline" size={20} color={theme.colors.primary} />
              </View>
              <View>
                <Text style={styles.specLabel}>Duration</Text>
                <Text style={styles.specValue}>{exam?.durationMinutes || 60} Minutes</Text>
              </View>
            </View>

            <View style={styles.specItem}>
              <View style={styles.specIconContainer}>
                <Ionicons name="help-circle-outline" size={20} color={theme.colors.accent} />
              </View>
              <View>
                <Text style={styles.specLabel}>Questions</Text>
                <Text style={styles.specValue}>{exam?.questionCount || 0} Multiple Choice</Text>
              </View>
            </View>

            <View style={styles.specItem}>
              <View style={styles.specIconContainer}>
                <Ionicons name="trophy-outline" size={20} color={theme.colors.success} />
              </View>
              <View>
                <Text style={styles.specLabel}>Total Marks</Text>
                <Text style={styles.specValue}>{exam?.totalMarks || 100} Pts</Text>
              </View>
            </View>

            <View style={styles.specItem}>
              <View style={styles.specIconContainer}>
                <Ionicons name="ribbon-outline" size={20} color={theme.colors.warning} />
              </View>
              <View>
                <Text style={styles.specLabel}>Pass Benchmark</Text>
                <Text style={styles.specValue}>{exam?.passMarks || 50} Pts (50%)</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Instructions */}
        <Text style={styles.sectionTitle}>Official Instructions</Text>
        <View style={styles.instructionsCard}>
          <View style={styles.instructionItem}>
            <View style={styles.instructionNumber}>
              <Text style={styles.instructionNumberText}>1</Text>
            </View>
            <Text style={styles.instructionText}>
              <Text style={{ fontWeight: '700' }}>Strict Examination Timer: </Text>
              Once you tap "Begin Examination", the countdown timer begins immediately and cannot be paused.
            </Text>
          </View>

          <View style={styles.instructionItem}>
            <View style={styles.instructionNumber}>
              <Text style={styles.instructionNumberText}>2</Text>
            </View>
            <Text style={styles.instructionText}>
              <Text style={{ fontWeight: '700' }}>No Instant Answers: </Text>
              Unlike practice sessions, correct answers are hidden during the test. Your full scorecard will be generated upon final submission.
            </Text>
          </View>

          <View style={styles.instructionItem}>
            <View style={styles.instructionNumber}>
              <Text style={styles.instructionNumberText}>3</Text>
            </View>
            <Text style={styles.instructionText}>
              <Text style={{ fontWeight: '700' }}>Question Palette & Flags: </Text>
              You can jump to any question using the grid palette and flag difficult questions to review before submitting.
            </Text>
          </View>

          <View style={styles.instructionItem}>
            <View style={styles.instructionNumber}>
              <Text style={styles.instructionNumberText}>4</Text>
            </View>
            <Text style={styles.instructionText}>
              <Text style={{ fontWeight: '700' }}>Automatic Submission: </Text>
              If the time expires, your answers will automatically be submitted and evaluated according to Ethiopian university admission criteria.
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Start Action Bar */}
      <View style={styles.ctaContainer}>
        <TouchableOpacity
          style={styles.startButton}
          onPress={handleStartExam}
          disabled={starting}
          activeOpacity={0.8}
        >
          {starting ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <>
              <Ionicons name="play-circle-outline" size={22} color="#FFFFFF" />
              <Text style={styles.startButtonText}>Begin Examination</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}
