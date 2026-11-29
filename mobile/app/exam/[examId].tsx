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
import { useOfflinePracticeStore } from '../../src/store/useOfflinePracticeStore';
import { useExamStore } from '../../src/store/useExamStore';
import { createExamIdStyles } from './[examId].styles';

export default function ExamDetailsScreen() {
  const router = useRouter();
  const { examId, initialMode } = useLocalSearchParams<{ examId: string; initialMode?: 'study' | 'timed' }>();
  const { theme } = useThemeStore();
  const styles = useMemo(() => createExamIdStyles(theme), [theme]);
  const [downloadingOffline, setDownloadingOffline] = useState(false);
  const isOfflineCached = useOfflinePracticeStore((s) => Boolean(examId && s.examPacks[examId]));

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

  const handleDownloadOffline = async () => {
    if (!exam || downloadingOffline) return;
    setDownloadingOffline(true);
    try {
      const pack = await practiceApi.downloadExamPack(exam.id);
      Alert.alert(
        'Offline Exam Saved',
        `"${exam.title}" (${pack.questions.length} Qs + verified solutions & diagrams) is cached on your device.`
      );
    } catch {
      Alert.alert('Download Failed', 'Check your network connection and try again.');
    } finally {
      setDownloadingOffline(false);
    }
  };

  const handleStartWithMode = async (mode: 'study' | 'timed') => {
    if (!exam) return;
    if (mode === 'study') {
      router.push(`/exam/study/${exam.id}` as any);
      return;
    }
    setStarting(true);
    try {
      const booklet = await practiceApi.startExam(exam.id);
      initializeExam(booklet, 'timed');
      router.push('/exam/session' as any);
    } catch (err) {
      console.error('Error starting examination:', err);
      Alert.alert('Unable to Start Exam', 'Please check your connection or try again.');
    } finally {
      setStarting(false);
    }
  };

  const isPastExam = exam?.examType === 'PAST_NATIONAL_EXAM';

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

          {/* Offline Download & Optional Archived Reference PDFs */}
          <View style={styles.documentsRow}>
            <TouchableOpacity
              style={[
                styles.docBadge,
                {
                  borderColor: isOfflineCached ? theme.colors.success : theme.colors.primary,
                  borderWidth: 1,
                },
              ]}
              onPress={handleDownloadOffline}
              disabled={downloadingOffline}
              activeOpacity={0.7}
            >
              <Ionicons
                name={isOfflineCached ? 'cloud-done-outline' : 'cloud-download-outline'}
                size={16}
                color={isOfflineCached ? theme.colors.success : theme.colors.primary}
              />
              <Text
                style={[
                  styles.docBadgeText,
                  {
                    color: isOfflineCached ? theme.colors.success : theme.colors.primary,
                    fontWeight: '700',
                  },
                ]}
                numberOfLines={1}
              >
                {downloadingOffline
                  ? 'Downloading Offline Pack…'
                  : isOfflineCached
                  ? 'Saved for Offline Study & Exam ✓'
                  : 'Download Exam Pack Offline'}
              </Text>
            </TouchableOpacity>

            {exam?.originalPdfUrl && (
              <TouchableOpacity
                style={[styles.docBadge, { borderColor: theme.colors.border, borderWidth: 1 }]}
                onPress={() => router.push(`/textbook/${exam.id}?examId=${exam.id}&type=paper` as any)}
                activeOpacity={0.7}
              >
                <Ionicons name="document-text-outline" size={16} color={theme.colors.textSecondary} />
                <Text style={[styles.docBadgeText, { color: theme.colors.textSecondary, fontWeight: '600' }]} numberOfLines={1}>
                  Optional: Original Question Paper PDF →
                </Text>
              </TouchableOpacity>
            )}

            {exam?.answerPdfUrl && (
              <TouchableOpacity
                style={[styles.docBadge, { borderColor: theme.colors.success, borderWidth: 1 }]}
                onPress={() => router.push(`/textbook/${exam.id}?examId=${exam.id}&type=solution` as any)}
                activeOpacity={0.7}
              >
                <Ionicons name="checkmark-done-circle-outline" size={16} color={theme.colors.success} />
                <Text style={[styles.docBadgeText, { color: theme.colors.success, fontWeight: '600' }]} numberOfLines={1}>
                  Optional: Verified Solution Booklet PDF →
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Instructions */}
        <Text style={styles.sectionTitle}>
          {isPastExam ? 'Past Examination Instructions' : 'Official Instructions'}
        </Text>
        <View style={styles.instructionsCard}>
          <View style={styles.instructionItem}>
            <View style={styles.instructionNumber}>
              <Text style={styles.instructionNumberText}>1</Text>
            </View>
            <Text style={styles.instructionText}>
              <Text style={{ fontWeight: '700' }}>Strict Answer Confidentiality: </Text>
              Correct answers and explanations are never revealed beforehand. In Study Mode, answers unlock immediately after you submit each question.
            </Text>
          </View>

          <View style={styles.instructionItem}>
            <View style={styles.instructionNumber}>
              <Text style={styles.instructionNumberText}>2</Text>
            </View>
            <Text style={styles.instructionText}>
              <Text style={{ fontWeight: '700' }}>Official Ministry of Education Papers: </Text>
              Questions are authentic national entrance examinations extracted directly from Ministry booklets and verified by educators.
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
              <Text style={{ fontWeight: '700' }}>National University Entrance Rating: </Text>
              Upon final completion, receive an official scorecard benchmarked against Ethiopian public university cut-off standards.
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Start Action Bar */}
      <View style={styles.ctaContainer}>
        {isPastExam && (
          <TouchableOpacity
            style={styles.startButton}
            onPress={() => handleStartWithMode('study')}
            disabled={starting}
            activeOpacity={0.8}
          >
            <Ionicons name="book-outline" size={20} color="#FFFFFF" />
            <Text style={styles.startButtonText}>Interactive Study (Scroll & Check Answers)</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={isPastExam ? styles.studyButton : styles.startButton}
          onPress={() => handleStartWithMode('timed')}
          disabled={starting}
          activeOpacity={0.8}
        >
          {starting ? (
            <ActivityIndicator color={isPastExam ? theme.colors.secondary : '#FFFFFF'} size="small" />
          ) : (
            <>
              <Ionicons
                name="play-circle-outline"
                size={22}
                color={isPastExam ? theme.colors.secondary : '#FFFFFF'}
              />
              <Text style={isPastExam ? styles.studyButtonText : styles.startButtonText}>
                {isPastExam ? 'Simulate Timed Exam' : 'Begin Examination'}
              </Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}
