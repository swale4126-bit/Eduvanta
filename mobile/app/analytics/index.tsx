// Student Analytics & Diagnostic Engine Screen
// §7: Distinguishing Confirmed Weaknesses from Prerequisite Knowledge Gaps

import React, { useState, useEffect, useMemo, useCallback } from 'react';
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
import { useThemeStore } from '../../src/store/useThemeStore';
import {
  analyticsApi,
  NationalEntranceReadiness,
  TopicDiagnosticItem,
  RemediationRecommendation,
  DiagnosticClassification,
} from '../../src/services/api/analyticsApi';
import { createAnalyticsStyles } from './index.styles';

export default function AnalyticsScreen() {
  const { theme } = useThemeStore();
  const styles = useMemo(() => createAnalyticsStyles(theme), [theme]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [overview, setOverview] = useState<NationalEntranceReadiness | null>(null);
  const [diagnostics, setDiagnostics] = useState<TopicDiagnosticItem[]>([]);
  const [recommendations, setRecommendations] = useState<RemediationRecommendation[]>([]);
  const [selectedFilter, setSelectedFilter] = useState<DiagnosticClassification | 'ALL'>('ALL');

  const loadData = useCallback(async () => {
    try {
      const [ovData, diagData, recData] = await Promise.all([
        analyticsApi.getOverview(),
        analyticsApi.getDiagnosticGaps(),
        analyticsApi.getRecommendations(),
      ]);
      setOverview(ovData);
      setDiagnostics(diagData);
      setRecommendations(recData);
    } catch (err) {
      console.warn('Analytics loading error, relying on default/cached state:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const filteredDiagnostics = useMemo(() => {
    if (selectedFilter === 'ALL') return diagnostics;
    return diagnostics.filter((d) => d.classification === selectedFilter);
  }, [diagnostics, selectedFilter]);

  const prereqCount = useMemo(
    () => diagnostics.filter((d) => d.classification === 'PREREQUISITE_KNOWLEDGE_GAP').length,
    [diagnostics]
  );
  const weakCount = useMemo(
    () => diagnostics.filter((d) => d.classification === 'CONFIRMED_WEAKNESS').length,
    [diagnostics]
  );
  const masteredCount = useMemo(
    () => diagnostics.filter((d) => d.classification === 'MASTERED').length,
    [diagnostics]
  );

  return (
    <ScreenContainer>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={theme.colors.primary}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <Pressable
            style={styles.backButton}
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <Ionicons name="arrow-back" size={20} color={theme.colors.primary} />
            <Text style={styles.backButtonText}>Back</Text>
          </Pressable>
          <View style={styles.headerTitleRow}>
            <View>
              <Text style={styles.screenTitle}>Diagnostic Intelligence</Text>
              <Text style={styles.screenSubtitle}>
                Entrance exam readiness & root cause prerequisite mapping
              </Text>
            </View>
          </View>
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
            <Text style={styles.loadingText}>Synthesizing student telemetry & prerequisite graph...</Text>
          </View>
        ) : (
          <>
            {/* National Entrance Readiness Index Gauge */}
            {overview && (
              <View style={styles.readinessCard}>
                <View style={styles.gaugeHeaderRow}>
                  <Text style={styles.gaugeTitle}>National Entrance Readiness</Text>
                  <View style={styles.placementBadge}>
                    <Text style={styles.placementBadgeText}>EUEE / ESLCE 2018</Text>
                  </View>
                </View>

                <View style={styles.gaugeBodyRow}>
                  <View style={styles.scoreCircle}>
                    <Text style={styles.scoreValue}>{overview.readinessScore}%</Text>
                    <Text style={styles.scoreLabel}>Readiness</Text>
                  </View>
                  <View style={styles.gaugeDetails}>
                    <Text style={styles.readinessLevelText}>{overview.readinessLevel}</Text>
                    <Text style={styles.readinessDescText}>{overview.readinessDescription}</Text>
                  </View>
                </View>

                {/* Key Metrics Grid */}
                <View style={styles.metricsRow}>
                  <View style={styles.metricCol}>
                    <Text style={styles.metricValue}>{overview.overallAccuracy}%</Text>
                    <Text style={styles.metricLabel}>Accuracy</Text>
                  </View>
                  <View style={styles.metricCol}>
                    <Text style={styles.metricValue}>{overview.mockExamAverage}%</Text>
                    <Text style={styles.metricLabel}>Mock Avg</Text>
                  </View>
                  <View style={styles.metricCol}>
                    <Text style={styles.metricValue}>{overview.prerequisiteGapsCount}</Text>
                    <Text style={[styles.metricLabel, { color: '#B45309', fontWeight: '700' }]}>
                      Prereq Gaps
                    </Text>
                  </View>
                  <View style={styles.metricCol}>
                    <Text style={styles.metricValue}>{overview.confirmedWeaknessesCount}</Text>
                    <Text style={[styles.metricLabel, { color: '#B91C1C', fontWeight: '700' }]}>
                      Weaknesses
                    </Text>
                  </View>
                </View>

                {/* Extended Study Volume & Correct/Incorrect Counters (§6) */}
                <View
                  style={[
                    styles.metricsRow,
                    {
                      marginTop: 8,
                      paddingTop: 10,
                      borderTopWidth: 1,
                      borderTopColor: theme.colors.borderSubtle,
                    },
                  ]}
                >
                  <View style={styles.metricCol}>
                    <Text style={styles.metricValue}>{overview.totalQuestionsPracticed}</Text>
                    <Text style={styles.metricLabel}>Attempted</Text>
                  </View>
                  <View style={styles.metricCol}>
                    <Text style={[styles.metricValue, { color: '#16A34A' }]}>
                      {overview.correctCount}
                    </Text>
                    <Text style={styles.metricLabel}>Correct</Text>
                  </View>
                  <View style={styles.metricCol}>
                    <Text style={[styles.metricValue, { color: '#DC2626' }]}>
                      {overview.incorrectCount}
                    </Text>
                    <Text style={styles.metricLabel}>Incorrect</Text>
                  </View>
                  <View style={styles.metricCol}>
                    <Text style={styles.metricValue}>{overview.studyTimeMinutes}m</Text>
                    <Text style={styles.metricLabel}>Study Time</Text>
                  </View>
                  <View style={styles.metricCol}>
                    <Text style={styles.metricValue}>{overview.savedQuestionsCount}</Text>
                    <Text style={styles.metricLabel}>Saved</Text>
                  </View>
                </View>

                {/* Curriculum Coverage Progress Bar */}
                <View style={styles.coverageRow}>
                  <View style={styles.coverageHeader}>
                    <Text style={styles.coverageLabel}>Curriculum Breadth Coverage</Text>
                    <Text style={styles.coveragePct}>{overview.curriculumCoveragePct}%</Text>
                  </View>
                  <View style={styles.progressBarTrack}>
                    <View
                      style={[
                        styles.progressBarFill,
                        { width: `${overview.curriculumCoveragePct}%` },
                      ]}
                    />
                  </View>
                </View>
              </View>
            )}

            {/* Subject Performance & Entrance Readiness Breakdown (§6) */}
            {overview && overview.subjectReadiness.length > 0 && (
              <View style={styles.sectionContainer}>
                <Text style={styles.sectionTitle}>Subject Performance</Text>
                <Text style={styles.sectionSubtitle}>
                  Accuracy and mastery across subjects you have practiced
                </Text>

                {overview.subjectReadiness.map((sub) => {
                  const bandColor =
                    sub.readinessBand === 'HIGH'
                      ? '#16A34A'
                      : sub.readinessBand === 'MEDIUM'
                      ? '#D97706'
                      : '#DC2626';
                  return (
                    <Pressable
                      key={sub.subjectId}
                      style={[styles.diagnosticCard, { marginBottom: 10 }]}
                      onPress={() =>
                        router.push({
                          pathname: '/practice/session' as any,
                          params: {
                            subjectId: sub.subjectId,
                            subjectName: sub.subjectName,
                          },
                        })
                      }
                    >
                      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
                          <View
                            style={{
                              width: 10,
                              height: 10,
                              borderRadius: 5,
                              backgroundColor: sub.colorHex || theme.colors.primary,
                            }}
                          />
                          <Text style={{ fontSize: 14, fontWeight: '700', color: theme.colors.textPrimary }}>
                            {sub.subjectName}
                          </Text>
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                          <Text style={{ fontSize: 12, color: theme.colors.textSecondary }}>
                            {sub.questionsAttempted} Qs
                          </Text>
                          <View style={{ paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999, backgroundColor: bandColor + '1A' }}>
                            <Text style={{ fontSize: 11, fontWeight: '700', color: bandColor }}>
                              {sub.accuracyPercentage}% • {sub.readinessBand}
                            </Text>
                          </View>
                        </View>
                      </View>
                      <View style={styles.progressBarTrack}>
                        <View
                          style={[
                            styles.progressBarFill,
                            {
                              width: `${Math.min(100, Math.max(0, sub.accuracyPercentage))}%`,
                              backgroundColor: bandColor,
                            },
                          ]}
                        />
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            )}

            {/* Examination-Year Performance (§6) */}
            {overview && overview.examYearPerformance.length > 0 && (
              <View style={styles.sectionContainer}>
                <Text style={styles.sectionTitle}>Entrance Examination-Year Performance</Text>
                <Text style={styles.sectionSubtitle}>
                  Your accuracy across EUEE past paper cohorts by year
                </Text>

                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
                  {overview.examYearPerformance.map((yr) => {
                    const yrColor =
                      yr.accuracyPercentage >= 75
                        ? '#16A34A'
                        : yr.accuracyPercentage >= 50
                        ? '#D97706'
                        : '#DC2626';
                    return (
                      <View
                        key={yr.year}
                        style={[
                          styles.diagnosticCard,
                          {
                            flexBasis: '48%',
                            flexGrow: 1,
                            marginBottom: 0,
                            paddingVertical: 12,
                          },
                        ]}
                      >
                        <Text style={{ fontSize: 12, fontWeight: '600', color: theme.colors.textSecondary }}>
                          {yr.year} E.C. Paper
                        </Text>
                        <Text style={{ fontSize: 20, fontWeight: '800', color: yrColor, marginTop: 2 }}>
                          {yr.accuracyPercentage}%
                        </Text>
                        <Text style={{ fontSize: 11, color: theme.colors.textSecondary, marginTop: 2 }}>
                          {yr.correctCount}/{yr.questionsAttempted} correct
                        </Text>
                      </View>
                    );
                  })}
                </View>
              </View>
            )}

            {/* Improvement Over Time (§6) */}
            {overview && overview.improvementTrend.length > 0 && (
              <View style={styles.sectionContainer}>
                <Text style={styles.sectionTitle}>Improvement Over Time</Text>
                <Text style={styles.sectionSubtitle}>
                  Recent interactive study, practice sets, and mock exam trajectory
                </Text>

                <View style={styles.diagnosticCard}>
                  {overview.improvementTrend.slice(-6).map((pt, idx) => {
                    const ptColor =
                      pt.accuracyPercentage >= 75
                        ? '#16A34A'
                        : pt.accuracyPercentage >= 50
                        ? '#D97706'
                        : '#DC2626';
                    return (
                      <View
                        key={`${pt.date}-${idx}`}
                        style={{
                          paddingVertical: 8,
                          borderTopWidth: idx === 0 ? 0 : 1,
                          borderTopColor: theme.colors.borderSubtle,
                        }}
                      >
                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                          <View style={{ flex: 1, paddingRight: 8 }}>
                            <Text numberOfLines={1} style={{ fontSize: 13, fontWeight: '600', color: theme.colors.textPrimary }}>
                              {pt.label}
                            </Text>
                            <Text style={{ fontSize: 11, color: theme.colors.textSecondary }}>
                              {pt.mode} • {pt.score}/{pt.maxScore}
                            </Text>
                          </View>
                          <Text style={{ fontSize: 13, fontWeight: '800', color: ptColor }}>
                            {pt.accuracyPercentage}%
                          </Text>
                        </View>
                        <View style={styles.progressBarTrack}>
                          <View
                            style={[
                              styles.progressBarFill,
                              {
                                width: `${Math.min(100, Math.max(0, pt.accuracyPercentage))}%`,
                                backgroundColor: ptColor,
                              },
                            ]}
                          />
                        </View>
                      </View>
                    );
                  })}
                </View>
              </View>
            )}

            {/* Repeated Mistakes & Saved Questions Quick Revision (§6) */}
            {overview && (overview.repeatedMistakes.length > 0 || overview.savedQuestionsCount > 0) && (
              <View style={styles.sectionContainer}>
                <Text style={styles.sectionTitle}>Personalized Revision Queue</Text>
                <Text style={styles.sectionSubtitle}>
                  Questions missed multiple times and saved revision bookmarks
                </Text>

                <View style={{ flexDirection: 'row', gap: 10, marginBottom: 12 }}>
                  {overview.repeatedMistakes.length > 0 && (
                    <Pressable
                      style={[styles.remedyButton, { flex: 1, justifyContent: 'center', paddingVertical: 10 }]}
                      onPress={() => router.push('/practice/session?onlyMistakes=true' as any)}
                    >
                      <Ionicons name="refresh-outline" size={15} color="#FFFFFF" />
                      <Text style={styles.remedyButtonText}>
                        Retry Mistakes ({overview.repeatedMistakes.length})
                      </Text>
                    </Pressable>
                  )}
                  {overview.savedQuestionsCount > 0 && (
                    <Pressable
                      style={[
                        styles.remedyButton,
                        {
                          flex: 1,
                          justifyContent: 'center',
                          paddingVertical: 10,
                          backgroundColor: theme.colors.surfaceSubtle,
                          borderWidth: 1,
                          borderColor: theme.colors.primary,
                        },
                      ]}
                      onPress={() => router.push('/practice/session?onlySaved=true' as any)}
                    >
                      <Ionicons name="bookmark" size={15} color={theme.colors.primary} />
                      <Text style={[styles.remedyButtonText, { color: theme.colors.primary }]}>
                        Saved ({overview.savedQuestionsCount})
                      </Text>
                    </Pressable>
                  )}
                </View>

                {overview.repeatedMistakes.slice(0, 5).map((m) => (
                  <Pressable
                    key={m.questionId}
                    style={[styles.diagnosticCard, { marginBottom: 8 }]}
                    onPress={() =>
                      router.push({
                        pathname: '/practice/session' as any,
                        params: {
                          subjectId: m.subjectId,
                          subjectName: m.subjectName,
                          topicId: m.topicId,
                          topicTitle: m.topicTitle,
                          onlyMistakes: 'true',
                        },
                      })
                    }
                  >
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                      <Text style={{ fontSize: 11, fontWeight: '700', color: theme.colors.primary }}>
                        Grade {m.gradeLevel} • {m.subjectName} • {m.topicTitle}
                      </Text>
                      <View style={{ paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999, backgroundColor: '#FEE2E2' }}>
                        <Text style={{ fontSize: 11, fontWeight: '700', color: '#B91C1C' }}>
                          Missed {m.wrongCount}×
                        </Text>
                      </View>
                    </View>
                    <Text numberOfLines={2} style={{ fontSize: 13, color: theme.colors.textPrimary, lineHeight: 18 }}>
                      {m.prompt}
                    </Text>
                  </Pressable>
                ))}
              </View>
            )}

            {/* Diagnostic Intelligence Section */}
            <View style={styles.sectionContainer}>
              <Text style={styles.sectionTitle}>Syllabus Mastery Diagnostics</Text>
              <Text style={styles.sectionSubtitle}>
                Differentiating foundational knowledge gaps from confirmed topic weaknesses
              </Text>

              {/* Distinction Explainer Banner */}
              <View style={styles.explainerBanner}>
                <Text style={styles.explainerTitle}>💡 How Eduvanta Diagnoses Your Gaps</Text>
                <Text style={styles.explainerText}>
                  • <Text style={{ fontWeight: '700', color: '#B45309' }}>Prerequisite Gap:</Text> You
                  struggle with a senior topic because earlier Grade 9–10 foundations are missing or
                  untested. Remediation requires building the foundation first.
                  {'\n'}• <Text style={{ fontWeight: '700', color: '#B91C1C' }}>Confirmed Weakness:</Text>{' '}
                  Your foundation is verified solid, but you struggle with this topic's specific senior
                  formulas or exam nuances.
                </Text>
              </View>

              {/* Filter Tabs */}
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.tabsScroll}
              >
                <Pressable
                  style={[styles.tabPill, selectedFilter === 'ALL' && styles.tabPillActive]}
                  onPress={() => setSelectedFilter('ALL')}
                >
                  <Text
                    style={[
                      styles.tabPillText,
                      selectedFilter === 'ALL' && styles.tabPillTextActive,
                    ]}
                  >
                    All Topics ({diagnostics.length})
                  </Text>
                </Pressable>

                <Pressable
                  style={[
                    styles.tabPill,
                    selectedFilter === 'PREREQUISITE_KNOWLEDGE_GAP' && styles.tabPillActive,
                  ]}
                  onPress={() => setSelectedFilter('PREREQUISITE_KNOWLEDGE_GAP')}
                >
                  <Text
                    style={[
                      styles.tabPillText,
                      selectedFilter === 'PREREQUISITE_KNOWLEDGE_GAP' && styles.tabPillTextActive,
                    ]}
                  >
                    ⚠️ Prerequisite Gaps ({prereqCount})
                  </Text>
                </Pressable>

                <Pressable
                  style={[
                    styles.tabPill,
                    selectedFilter === 'CONFIRMED_WEAKNESS' && styles.tabPillActive,
                  ]}
                  onPress={() => setSelectedFilter('CONFIRMED_WEAKNESS')}
                >
                  <Text
                    style={[
                      styles.tabPillText,
                      selectedFilter === 'CONFIRMED_WEAKNESS' && styles.tabPillTextActive,
                    ]}
                  >
                    🎯 Confirmed Weaknesses ({weakCount})
                  </Text>
                </Pressable>

                <Pressable
                  style={[
                    styles.tabPill,
                    selectedFilter === 'MASTERED' && styles.tabPillActive,
                  ]}
                  onPress={() => setSelectedFilter('MASTERED')}
                >
                  <Text
                    style={[
                      styles.tabPillText,
                      selectedFilter === 'MASTERED' && styles.tabPillTextActive,
                    ]}
                  >
                    🌟 Mastered ({masteredCount})
                  </Text>
                </Pressable>
              </ScrollView>

              {/* Diagnostic Item Cards */}
              {filteredDiagnostics.length === 0 ? (
                <View style={styles.emptyCard}>
                  <Ionicons name="checkmark-circle-outline" size={48} color={theme.colors.success} />
                  <Text style={styles.emptyTitle}>No Gaps In This Category</Text>
                  <Text style={styles.emptyText}>
                    Keep practicing across subjects to unlock comprehensive diagnostic coverage.
                  </Text>
                </View>
              ) : (
                filteredDiagnostics.map((diag) => {
                  const isPrereq = diag.classification === 'PREREQUISITE_KNOWLEDGE_GAP';
                  const isWeak = diag.classification === 'CONFIRMED_WEAKNESS';
                  const isMastered = diag.classification === 'MASTERED';

                  return (
                    <View key={diag.topicId} style={styles.diagnosticCard}>
                      <View style={styles.gapHeaderRow}>
                        <View style={styles.subjectGradeBadge}>
                          <View
                            style={[
                              styles.subjectPill,
                              { backgroundColor: diag.subjectColorHex || theme.colors.primary },
                            ]}
                          >
                            <Text style={styles.subjectPillText}>{diag.subjectName}</Text>
                          </View>
                          <View style={styles.gradePill}>
                            <Text style={styles.gradePillText}>Grade {diag.grade}</Text>
                          </View>
                        </View>

                        <View
                          style={[
                            styles.classBadge,
                            isPrereq && styles.classBadgePrereq,
                            isWeak && styles.classBadgeWeak,
                            isMastered && styles.classBadgeMastered,
                          ]}
                        >
                          <Text
                            style={[
                              isPrereq && styles.classBadgeTextPrereq,
                              isWeak && styles.classBadgeTextWeak,
                              isMastered && styles.classBadgeTextMastered,
                            ]}
                          >
                            {isPrereq
                              ? 'PREREQUISITE GAP'
                              : isWeak
                              ? 'CONFIRMED WEAKNESS'
                              : isMastered
                              ? 'MASTERED'
                              : 'DEVELOPING'}
                          </Text>
                        </View>
                      </View>

                      <Text style={styles.topicTitleText}>{diag.topicTitle}</Text>
                      <Text style={styles.chapterTitleText}>{diag.chapterTitle}</Text>

                      {/* Prerequisite Connection Trace Box (for Prerequisite Gaps) */}
                      {isPrereq && diag.prerequisites && diag.prerequisites.length > 0 && (
                        <View style={styles.prereqTraceBox}>
                          <View style={styles.prereqTraceHeader}>
                            <Ionicons name="git-branch-outline" size={14} color="#92400E" />
                            <Text style={styles.prereqTraceTitle}>
                              Root Foundational Prerequisite
                            </Text>
                          </View>
                          {diag.prerequisites.map((prereq) => (
                            <View key={prereq.id} style={styles.prereqItemRow}>
                              <Text style={styles.prereqItemName}>
                                Grade {prereq.grade}: {prereq.title}
                              </Text>
                              <View
                                style={[
                                  styles.prereqStatusPill,
                                  prereq.status === 'MISSING_FOUNDATION' || prereq.status === 'UNTESTED'
                                    ? styles.prereqStatusUntested
                                    : prereq.status === 'WEAK_FOUNDATION'
                                    ? styles.prereqStatusWeak
                                    : styles.prereqStatusSolid,
                                ]}
                              >
                                <Text
                                  style={[
                                    styles.prereqStatusText,
                                    {
                                      color:
                                        prereq.status === 'MISSING_FOUNDATION' || prereq.status === 'UNTESTED'
                                          ? '#B91C1C'
                                          : prereq.status === 'WEAK_FOUNDATION'
                                          ? '#B45309'
                                          : '#15803D',
                                    },
                                  ]}
                                >
                                  {prereq.status === 'MISSING_FOUNDATION' || prereq.status === 'UNTESTED'
                                    ? 'UNTESTED FOUNDATION'
                                    : prereq.status === 'WEAK_FOUNDATION'
                                    ? `WEAK (${prereq.userAccuracy}%)`
                                    : 'VERIFIED'}
                                </Text>
                              </View>
                            </View>
                          ))}
                        </View>
                      )}

                      {/* Root Cause Analysis Description */}
                      <View style={styles.rootCauseBox}>
                        <Text style={styles.rootCauseTitle}>Diagnostic Assessment</Text>
                        <Text style={styles.rootCauseText}>{diag.rootCauseAnalysis}</Text>
                      </View>

                      {/* Action buttons */}
                      <View style={styles.actionRow}>
                        {diag.recommendedLabId && (
                          <Pressable
                            style={styles.labButton}
                            onPress={() => router.push(`/labs/${diag.recommendedLabId}` as any)}
                          >
                            <Ionicons name="flask-outline" size={14} color="#6D28D9" />
                            <Text style={styles.labButtonText}>Virtual Lab</Text>
                          </Pressable>
                        )}

                        <Pressable
                          style={styles.remedyButton}
                          onPress={() => router.push('/(tabs)/practice')}
                        >
                          <Ionicons
                            name={isPrereq ? 'arrow-undo-outline' : 'play-outline'}
                            size={14}
                            color="#FFFFFF"
                          />
                          <Text style={styles.remedyButtonText}>
                            {isPrereq ? 'Review Foundation' : 'Start Targeted Drill'}
                          </Text>
                        </Pressable>
                      </View>
                    </View>
                  );
                })
              )}
            </View>

            {/* Actionable Remediation Plan Section */}
            {recommendations.length > 0 && (
              <View style={styles.sectionContainer}>
                <Text style={styles.sectionTitle}>Targeted Remediation Plan</Text>
                <Text style={styles.sectionSubtitle}>
                  Step-by-step actions prioritized by prerequisite urgency
                </Text>

                {recommendations.map((rec) => {
                  const isCrit = rec.priority === 'CRITICAL';
                  const isHigh = rec.priority === 'HIGH';

                  return (
                    <Pressable
                      key={rec.id}
                      style={[
                        styles.recCard,
                        isCrit && styles.recCardCritical,
                        isHigh && styles.recCardHigh,
                        !isCrit && !isHigh && styles.recCardMedium,
                      ]}
                      onPress={() => {
                        if (rec.targetLabId) {
                          router.push(`/labs/${rec.targetLabId}` as any);
                        } else {
                          router.push('/(tabs)/practice');
                        }
                      }}
                    >
                      <View style={styles.recHeaderRow}>
                        <View
                          style={[
                            styles.priorityBadge,
                            isCrit && styles.priorityCritical,
                            isHigh && styles.priorityHigh,
                            !isCrit && !isHigh && styles.priorityMedium,
                          ]}
                        >
                          <Text
                            style={[
                              styles.priorityText,
                              {
                                color: isCrit ? '#B91C1C' : isHigh ? '#B45309' : '#1D4ED8',
                              },
                            ]}
                          >
                            {rec.priority} PRIORITY
                          </Text>
                        </View>
                        <Text style={styles.recTimeText}>⏱️ ~{rec.estimatedTimeMinutes} min</Text>
                      </View>

                      <Text style={styles.recTitle}>{rec.title}</Text>
                      <Text style={styles.recSubtitle}>{rec.subtitle}</Text>
                      <Text style={styles.rootCauseText}>{rec.description}</Text>
                      <Text style={styles.recCitation}>📖 {rec.sourceTextbookCitation}</Text>
                    </Pressable>
                  );
                })}
              </View>
            )}
          </>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}
