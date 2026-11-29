// Interactive Study Mode — Full Scrollable Exam Paper with Immediate Per-Question Answer Checking

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '../../../src/components/common/ScreenContainer';
import { DiagramAssetStrip } from '../../../src/components/content/DiagramAssetStrip';
import { formatMathText } from '../../../src/utils/mathFormat';
import { useThemeStore } from '../../../src/store/useThemeStore';
import { useOfflinePracticeStore } from '../../../src/store/useOfflinePracticeStore';
import { useAiTutorStore } from '../../../src/store/useAiTutorStore';
import { aiApi } from '../../../src/services/api/aiApi';
import {
  EvaluationResult,
  InteractiveStudyPaper,
  InteractiveStudyQuestion,
  StudyCheckResult,
  practiceApi,
} from '../../../src/services/api/practiceApi';
import { Theme } from '../../../src/theme';
import { sanitizeExplanation, hasDistinctStepByStep } from '../../../src/utils/sanitizeExplanation';

type StudyFilter = 'ALL' | 'CORRECT' | 'INCORRECT' | 'UNANSWERED' | 'SAVED' | 'FLAGGED';

export default function InteractiveExamStudyScreen() {
  const { examId } = useLocalSearchParams<{ examId: string }>();
  const { theme } = useThemeStore();

  const savedQuestionIds = useOfflinePracticeStore((s) => s.savedQuestionIds);
  const isExamCachedOffline = useOfflinePracticeStore((s) =>
    Boolean(examId && s.examPacks[examId])
  );

  const flatListRef = useRef<FlatList<InteractiveStudyQuestion>>(null);

  const [paper, setPaper] = useState<InteractiveStudyPaper | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Per-question study interaction state
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [checkedResults, setCheckedResults] = useState<Record<string, EvaluationResult>>({});
  const [checkingId, setCheckingId] = useState<string | null>(null);
  const [flaggedIds, setFlaggedIds] = useState<Record<string, boolean>>({});
  const [expandedPassages, setExpandedPassages] = useState<Record<string, boolean>>({});
  const [simplifiedMap, setSimplifiedMap] = useState<Record<string, string>>({});
  const [simplifyingId, setSimplifyingId] = useState<string | null>(null);

  // UI controls
  const [activeFilter, setActiveFilter] = useState<StudyFilter>('ALL');
  const [navigatorOpen, setNavigatorOpen] = useState(false);
  const [refsOpen, setRefsOpen] = useState(false);
  const [downloadingOffline, setDownloadingOffline] = useState(false);

  const loadStudyPaper = useCallback(async () => {
    if (!examId) return;
    setLoading(true);
    setLoadError(null);

    try {
      const data = await practiceApi.getExamInteractiveStudy(examId);
      setPaper(data);

      const initialSelected: Record<string, string> = {};
      const initialChecked: Record<string, EvaluationResult> = {};
      const initialFlags: Record<string, boolean> = {};
      const localProg = useOfflinePracticeStore.getState().localStudyProgress[examId];

      for (const q of data.questions) {
        if (q.isFlagged) initialFlags[q.id] = true;

        if (q.previousSelectedOptionId) {
          initialSelected[q.id] = q.previousSelectedOptionId;
        }

        const cachedCheck = localProg?.checkedEvaluations?.[q.id];
        if (q.previousIsCorrect !== null && q.previousSelectedOptionId) {
          if (cachedCheck) {
            initialChecked[q.id] = cachedCheck;
          } else {
            // Hydrate explanation for previously checked item so student can inspect it immediately
            try {
              const evalRes = await practiceApi.evaluateQuestion(
                q.id,
                q.previousSelectedOptionId
              );
              initialChecked[q.id] = evalRes;
            } catch {
              // Offline without cached check — student can tap Check again
            }
          }
        }
      }

      setSelectedOptions(initialSelected);
      setCheckedResults(initialChecked);
      setFlaggedIds(initialFlags);

      if (data.lastQuestionIndex > 0 && data.questions.length > data.lastQuestionIndex) {
        setTimeout(() => {
          flatListRef.current?.scrollToIndex({
            index: data.lastQuestionIndex,
            animated: false,
          });
        }, 350);
      }
    } catch (err: any) {
      setLoadError(
        err?.message ||
          'Unable to load examination paper. Check connection or download offline first.'
      );
    } finally {
      setLoading(false);
    }
  }, [examId]);

  useEffect(() => {
    loadStudyPaper();
  }, [loadStudyPaper]);

  // Live counters across ALL questions in the exam
  const stats = useMemo(() => {
    const questions = paper?.questions || [];
    const total = questions.length;
    let answered = 0;
    let correct = 0;
    let incorrect = 0;

    questions.forEach((q) => {
      const res = checkedResults[q.id];
      if (res) {
        answered += 1;
        if (res.isCorrect) correct += 1;
        else incorrect += 1;
      }
    });

    return {
      total,
      answered,
      unanswered: Math.max(0, total - answered),
      correct,
      incorrect,
    };
  }, [paper, checkedResults]);

  const savedSet = useMemo(() => new Set(savedQuestionIds), [savedQuestionIds]);

  const filteredQuestions = useMemo(() => {
    const all = paper?.questions || [];
    if (activeFilter === 'ALL') return all;
    if (activeFilter === 'CORRECT')
      return all.filter((q) => checkedResults[q.id]?.isCorrect);
    if (activeFilter === 'INCORRECT')
      return all.filter((q) => checkedResults[q.id] && !checkedResults[q.id].isCorrect);
    if (activeFilter === 'UNANSWERED') return all.filter((q) => !checkedResults[q.id]);
    if (activeFilter === 'SAVED') return all.filter((q) => savedSet.has(q.id));
    if (activeFilter === 'FLAGGED') return all.filter((q) => flaggedIds[q.id]);
    return all;
  }, [paper, activeFilter, checkedResults, savedSet, flaggedIds]);

  const handleSelectOption = (questionId: string, optionId: string) => {
    if (checkedResults[questionId]) return;
    setSelectedOptions((prev) => ({ ...prev, [questionId]: optionId }));
  };

  const handleCheckAnswer = async (question: InteractiveStudyQuestion) => {
    const selectedOptionId = selectedOptions[question.id];
    if (!selectedOptionId || !paper || checkingId) return;

    setCheckingId(question.id);
    try {
      const result: StudyCheckResult = await practiceApi.checkStudyQuestion(
        paper.examId,
        {
          questionId: question.id,
          selectedOptionId,
          timeSpentSec: 15,
        }
      );
      setCheckedResults((prev) => ({ ...prev, [question.id]: result }));
      void practiceApi.updateStudyProgress(paper.examId, {
        lastQuestionIndex: Math.max(0, question.index - 1),
      });
    } catch (err: any) {
      Alert.alert(
        'Verification Unavailable',
        err?.message || 'Unable to verify this answer right now.'
      );
    } finally {
      setCheckingId(null);
    }
  };

  const handleToggleFlag = (questionId: string) => {
    if (!paper) return;
    const next = !flaggedIds[questionId];
    setFlaggedIds((prev) => ({ ...prev, [questionId]: next }));
    void practiceApi.updateStudyProgress(paper.examId, {
      flagQuestionId: questionId,
      isFlagged: next,
    });
  };

  const handleToggleBookmark = (questionId: string) => {
    void practiceApi.toggleSavedQuestion(questionId, paper?.examId);
  };

  const handleSimplify = async (questionId: string) => {
    if (simplifyingId || simplifiedMap[questionId]) return;
    setSimplifyingId(questionId);
    try {
      const res = await aiApi.simplifyExplanation(questionId);
      setSimplifiedMap((prev) => ({
        ...prev,
        [questionId]: res.simplifiedExplanation,
      }));
    } catch {
      Alert.alert('Offline', 'Connect to the internet to generate an AI study aid.');
    } finally {
      setSimplifyingId(null);
    }
  };

  const handleDownloadOffline = async () => {
    if (!examId || downloadingOffline) return;
    setDownloadingOffline(true);
    try {
      const pack = await practiceApi.downloadExamPack(examId);
      Alert.alert(
        'Saved for Offline Study',
        `"${pack.exam.title}" (${pack.questions.length} questions & verified solutions) is stored on this device.`
      );
    } catch (err: any) {
      Alert.alert('Download Failed', err?.message || 'Check your connection and retry.');
    } finally {
      setDownloadingOffline(false);
    }
  };

  const handleResetStudy = () => {
    if (!paper) return;
    Alert.alert(
      'Reset Study Progress?',
      'Clears your checked answers and lets you re-study every question in this paper.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset Progress',
          style: 'destructive',
          onPress: async () => {
            await practiceApi.updateStudyProgress(paper.examId, { resetStudy: true });
            setSelectedOptions({});
            setCheckedResults({});
            setFlaggedIds({});
            setSimplifiedMap({});
            setActiveFilter('ALL');
            flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
          },
        },
      ]
    );
  };

  const jumpToQuestionNumber = (questionId: string) => {
    setNavigatorOpen(false);
    setActiveFilter('ALL');
    setTimeout(() => {
      const idx = (paper?.questions || []).findIndex((q) => q.id === questionId);
      if (idx >= 0) {
        flatListRef.current?.scrollToIndex({
          index: idx,
          animated: true,
          viewPosition: 0.05,
        });
      }
    }, 80);
  };

  const styles = createStyles(theme);

  const renderQuestionCard = ({
    item,
    index,
  }: {
    item: InteractiveStudyQuestion;
    index: number;
  }) => {
    const selectedId = selectedOptions[item.id];
    const evalResult = checkedResults[item.id];
    const isChecked = Boolean(evalResult);
    const isSaved = savedSet.has(item.id);
    const isFlagged = Boolean(flaggedIds[item.id]);
    const prevItem = index > 0 ? filteredQuestions[index - 1] : null;
    const showSectionHeader =
      Boolean(item.sectionTitle) && item.sectionTitle !== prevItem?.sectionTitle;
    const showPassageHeader =
      Boolean(item.passageText) && item.passageText !== prevItem?.passageText;
    const passageOpen = Boolean(expandedPassages[item.id]);

    const separateStep = sanitizeExplanation(evalResult?.stepByStepExplanation);
    const cleanExp = sanitizeExplanation(evalResult?.explanation);
    const showStepBox = hasDistinctStepByStep(separateStep, cleanExp);

    const simpleText = sanitizeExplanation(
      simplifiedMap[item.id] || evalResult?.simplifiedExplanation || null
    );

    return (
      <View style={styles.questionWrapper}>
        {/* Section Banner */}
        {showSectionHeader && item.sectionTitle && (
          <View style={styles.sectionBanner}>
            <Ionicons name="layers-outline" size={14} color={theme.colors.primary} />
            <Text style={styles.sectionBannerText}>{item.sectionTitle}</Text>
          </View>
        )}

        {/* Shared Reading Passage */}
        {showPassageHeader && item.passageText && (
          <View style={styles.passageCard}>
            <Pressable
              style={styles.passageHeaderBtn}
              onPress={() =>
                setExpandedPassages((prev) => ({
                  ...prev,
                  [item.id]: !prev[item.id],
                }))
              }
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.passageLabel}>Reading Passage / Context</Text>
                {!passageOpen && (
                  <Text style={styles.passagePreview} numberOfLines={2}>
                    {formatMathText(item.passageText)}
                  </Text>
                )}
              </View>
              <Text style={styles.passageToggleText}>
                {passageOpen ? 'Collapse ▲' : 'Read Passage ▼'}
              </Text>
            </Pressable>
            {passageOpen && (
              <Text style={styles.passageFullText}>{formatMathText(item.passageText)}</Text>
            )}
          </View>
        )}

        {/* Main Question Card */}
        <View
          style={[
            styles.card,
            isChecked && {
              borderColor: evalResult.isCorrect
                ? `${theme.colors.success}65`
                : `${theme.colors.error}65`,
            },
          ]}
        >
          {/* Card Header: Q#, Topic badge, Flag, Bookmark */}
          <View style={styles.cardHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
              <View
                style={[
                  styles.qNumBadge,
                  isChecked && {
                    backgroundColor: evalResult.isCorrect
                      ? theme.colors.success
                      : theme.colors.error,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.qNumText,
                    isChecked && { color: '#FFFFFF' },
                  ]}
                >
                  Q{item.questionNumber || item.index}
                </Text>
              </View>

              {item.topicTitle && (
                <Text style={styles.topicBadgeText} numberOfLines={1}>
                  {item.topicTitle}
                </Text>
              )}
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Pressable
                onPress={() => handleToggleFlag(item.id)}
                hitSlop={8}
                accessibilityLabel="Flag difficult question"
              >
                <Ionicons
                  name={isFlagged ? 'flag' : 'flag-outline'}
                  size={19}
                  color={isFlagged ? theme.colors.warning : theme.colors.textSecondary}
                />
              </Pressable>
              <Pressable
                onPress={() => handleToggleBookmark(item.id)}
                hitSlop={8}
                accessibilityLabel="Save question for revision"
              >
                <Ionicons
                  name={isSaved ? 'bookmark' : 'bookmark-outline'}
                  size={19}
                  color={isSaved ? theme.colors.warning : theme.colors.textSecondary}
                />
              </Pressable>
            </View>
          </View>

          {/* Prompt */}
          <Text style={styles.promptText}>{formatMathText(item.prompt)}</Text>

          {/* Question Visual Crop / Diagram */}
          <DiagramAssetStrip
            assets={item.diagramAssetsJson}
            fallbackImageUrl={item.imageUrl}
            roleFilter="question"
            theme={theme}
          />

          {/* Answer Options */}
          <View style={styles.optionsList}>
            {item.options.map((opt) => {
              const isSelected = selectedId === opt.id;
              const isCorrectChoice = isChecked && evalResult.correctOptionId === opt.id;
              const isWrongChoice = isChecked && isSelected && !evalResult.isCorrect;

              let optStyle = styles.optionBtn;
              let badgeBg = theme.colors.surfaceSubtle;
              let badgeFg = theme.colors.textPrimary;

              if (isCorrectChoice) {
                optStyle = [styles.optionBtn, styles.optionCorrect] as any;
                badgeBg = theme.colors.success;
                badgeFg = '#FFFFFF';
              } else if (isWrongChoice) {
                optStyle = [styles.optionBtn, styles.optionWrong] as any;
                badgeBg = theme.colors.error;
                badgeFg = '#FFFFFF';
              } else if (isSelected) {
                optStyle = [styles.optionBtn, styles.optionSelected] as any;
                badgeBg = theme.colors.primary;
                badgeFg = '#FFFFFF';
              }

              return (
                <Pressable
                  key={opt.id}
                  style={optStyle}
                  onPress={() => handleSelectOption(item.id, opt.id)}
                  disabled={isChecked}
                >
                  <View style={[styles.optCircle, { backgroundColor: badgeBg }]}>
                    <Text style={[styles.optCircleText, { color: badgeFg }]}>
                      {isCorrectChoice ? '✓' : isWrongChoice ? '✕' : opt.label}
                    </Text>
                  </View>
                  <Text style={styles.optText}>{formatMathText(opt.text)}</Text>
                </Pressable>
              );
            })}
          </View>

          {/* Per-question Check Answer Button */}
          {!isChecked && (
            <Pressable
              style={[
                styles.checkBtn,
                (!selectedId || checkingId === item.id) && styles.checkBtnDisabled,
              ]}
              onPress={() => handleCheckAnswer(item)}
              disabled={!selectedId || checkingId === item.id}
            >
              {checkingId === item.id ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <>
                  <Ionicons name="checkmark-done-circle-outline" size={18} color="#FFFFFF" />
                  <Text style={styles.checkBtnText}>Check Answer</Text>
                </>
              )}
            </Pressable>
          )}

          {/* Immediate Verified Answer & Official Explanation */}
          {isChecked && evalResult && (
            <View
              style={[
                styles.solutionDrawer,
                {
                  borderLeftColor: evalResult.isCorrect
                    ? theme.colors.success
                    : theme.colors.error,
                },
              ]}
            >
              <View style={styles.solutionStatusRow}>
                <Ionicons
                  name={evalResult.isCorrect ? 'checkmark-circle' : 'close-circle'}
                  size={20}
                  color={evalResult.isCorrect ? theme.colors.success : theme.colors.error}
                />
                <Text
                  style={[
                    styles.solutionStatusText,
                    {
                      color: evalResult.isCorrect
                        ? theme.colors.success
                        : theme.colors.error,
                    },
                  ]}
                >
                  {evalResult.isCorrect
                    ? `Correct! Verified Answer: ${evalResult.correctOptionLabel}`
                    : `Incorrect — Verified Answer: Option ${evalResult.correctOptionLabel || '?'}`}
                </Text>
              </View>

              <Text style={styles.solutionHeading}>Verified Explanation</Text>
              <Text style={styles.solutionBody}>
                {formatMathText(cleanExp)}
              </Text>

              {showStepBox && (
                <View style={styles.stepBox}>
                  <Text style={styles.stepHeading}>Step-by-Step Working</Text>
                  <Text style={styles.solutionBody}>{formatMathText(separateStep)}</Text>
                </View>
              )}

              {/* Solution Diagrams / Worked Formula Crops */}
              <DiagramAssetStrip
                assets={evalResult.diagramAssetsJson || item.diagramAssetsJson}
                roleFilter="explanation"
                theme={theme}
              />

              {/* Layer C AI Simplified Helper */}
              {simpleText && (
                <View style={styles.aiSimpleBox}>
                  <Text style={styles.aiSimpleLabel}>✨ Simplified Explanation (AI Helper)</Text>
                  <Text style={styles.solutionBody}>{formatMathText(simpleText)}</Text>
                </View>
              )}

              {/* Topic & Textbook Reference */}
              {(item.textbookReference || evalResult.textbookReference) && (
                <View style={styles.metaFooter}>
                  <Text style={styles.metaText}>
                    📖 Textbook Reference: {evalResult.textbookReference || item.textbookReference}
                  </Text>
                </View>
              )}

              {/* AI Study Helpers */}
              <View style={styles.studyHelperRow}>
                {!simpleText && (
                  <Pressable
                    style={styles.simplifyChip}
                    onPress={() => handleSimplify(item.id)}
                    disabled={simplifyingId === item.id}
                  >
                    {simplifyingId === item.id ? (
                      <ActivityIndicator size="small" color="#6D28D9" />
                    ) : (
                      <>
                        <Ionicons name="sparkles-outline" size={14} color="#6D28D9" />
                        <Text style={[styles.chipText, { color: '#6D28D9' }]}>
                          Simplify Explanation
                        </Text>
                      </>
                    )}
                  </Pressable>
                )}

                <Pressable
                  style={styles.tutorChip}
                  onPress={() => {
                    useAiTutorStore.getState().setActiveContext({
                      grade: paper?.subject?.grade?.level || 12,
                      stream: paper?.stream || undefined,
                      subject: paper?.subject?.name,
                      chapterTitle: item.chapterTitle || undefined,
                      topicTitle: item.topicTitle || undefined,
                      sourceRef:
                        item.textbookReference ||
                        evalResult.textbookReference ||
                        item.sourceDocument ||
                        undefined,
                      questionPrompt: item.prompt,
                      userAnswer: evalResult.selectedOptionLabel
                        ? `Option ${evalResult.selectedOptionLabel}`
                        : undefined,
                      correctAnswer: evalResult.correctOptionLabel
                        ? `Option ${evalResult.correctOptionLabel}`
                        : undefined,
                      explanation: evalResult.explanation,
                    });
                    router.push('/(tabs)/tutor');
                  }}
                >
                  <Ionicons
                    name="chatbubble-ellipses-outline"
                    size={14}
                    color={theme.colors.primary}
                  />
                  <Text style={[styles.chipText, { color: theme.colors.primary }]}>
                    Ask AI Tutor
                  </Text>
                </Pressable>
              </View>
            </View>
          )}
        </View>
      </View>
    );
  };

  return (
    <ScreenContainer>
      {/* Top Study Header */}
      <View style={styles.topHeader}>
        <Pressable
          style={styles.iconBtn}
          onPress={() => router.back()}
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={20} color={theme.colors.textPrimary} />
        </Pressable>

        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {paper?.title || 'Interactive Study'}
          </Text>
          <Text style={styles.headerSub} numberOfLines={1}>
            Interactive Study Mode •{' '}
            {paper?.subject?.name || ''}{' '}
            {paper?.year ? `${paper.year} E.C.` : ''}
            {paper?.roundLabel ? ` (${paper.roundLabel})` : ''}
          </Text>
        </View>

        <Pressable
          style={styles.iconBtn}
          onPress={handleDownloadOffline}
          disabled={downloadingOffline}
          accessibilityLabel="Download paper offline"
        >
          {downloadingOffline ? (
            <ActivityIndicator size="small" color={theme.colors.primary} />
          ) : (
            <Ionicons
              name={isExamCachedOffline ? 'cloud-done' : 'cloud-download-outline'}
              size={20}
              color={isExamCachedOffline ? theme.colors.success : theme.colors.primary}
            />
          )}
        </Pressable>

        <Pressable
          style={styles.iconBtn}
          onPress={() => setNavigatorOpen(true)}
          accessibilityLabel="Open question navigator"
        >
          <Ionicons name="grid-outline" size={20} color={theme.colors.textPrimary} />
        </Pressable>

        <Pressable
          style={styles.iconBtn}
          onPress={() => setRefsOpen(true)}
          accessibilityLabel="Paper tools and PDF references"
        >
          <Ionicons name="ellipsis-vertical" size={19} color={theme.colors.textPrimary} />
        </Pressable>
      </View>

      {/* Consolidated Live Study Filter Bar */}
      {paper && (
        <View style={styles.stickyStatsContainer}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterPillsRow}
          >
            {(
              [
                { key: 'ALL', label: `All (${stats.total})` },
                { key: 'CORRECT', label: `Correct (${stats.correct})`, activeColor: theme.colors.success },
                { key: 'INCORRECT', label: `Missed (${stats.incorrect})`, activeColor: theme.colors.error },
                { key: 'UNANSWERED', label: `Unanswered (${stats.unanswered})` },
                { key: 'SAVED', label: `Saved (${savedSet.size})` },
                { key: 'FLAGGED', label: `Flagged (${Object.keys(flaggedIds).length})` },
              ] as Array<{ key: StudyFilter; label: string; activeColor?: string }>
            ).map((f) => {
              const active = activeFilter === f.key;
              const bg = active ? (f.activeColor || theme.colors.primary) : theme.colors.surfaceSubtle;
              const border = active ? (f.activeColor || theme.colors.primary) : theme.colors.border;
              return (
                <Pressable
                  key={f.key}
                  style={[
                    styles.filterPill,
                    {
                      backgroundColor: bg,
                      borderColor: border,
                    },
                  ]}
                  onPress={() => setActiveFilter(f.key)}
                >
                  <Text
                    style={[
                      styles.filterPillText,
                      active ? { color: '#FFFFFF', fontWeight: '700' } : { color: theme.colors.textSecondary },
                    ]}
                  >
                    {f.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      )}

      {/* Main Scrollable Paper */}
      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={styles.loadingText}>Opening complete interactive exam paper…</Text>
        </View>
      ) : loadError || !paper ? (
        <View style={styles.centerBox}>
          <Ionicons name="warning-outline" size={44} color={theme.colors.error} />
          <Text style={styles.errorTitle}>Unable to Open Paper</Text>
          <Text style={styles.errorSub}>{loadError}</Text>
          <Pressable style={styles.retryBtn} onPress={loadStudyPaper}>
            <Text style={styles.retryBtnText}>Try Again</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          ref={flatListRef}
          data={filteredQuestions}
          keyExtractor={(item) => item.id}
          renderItem={renderQuestionCard}
          contentContainerStyle={styles.listContent}
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          windowSize={9}
          onScrollToIndexFailed={(info) => {
            setTimeout(() => {
              flatListRef.current?.scrollToOffset({
                offset: info.averageItemLength * info.index,
                animated: true,
              });
            }, 150);
          }}
          ListEmptyComponent={
            <View style={styles.centerBox}>
              <Text style={styles.loadingText}>
                No questions in "{activeFilter.toLowerCase()}" filter.
              </Text>
              <Pressable style={styles.retryBtn} onPress={() => setActiveFilter('ALL')}>
                <Text style={styles.retryBtnText}>Show All Questions</Text>
              </Pressable>
            </View>
          }
        />
      )}

      {/* Question Navigator Modal */}
      <Modal
        visible={navigatorOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setNavigatorOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Question Navigator</Text>
                <Text style={styles.modalSub}>
                  {stats.answered}/{stats.total} checked • Tap any number to jump
                </Text>
              </View>
              <Pressable onPress={() => setNavigatorOpen(false)}>
                <Ionicons name="close" size={24} color={theme.colors.textPrimary} />
              </Pressable>
            </View>

            <ScrollView style={{ maxHeight: 340 }}>
              <View style={styles.gridWrap}>
                {(paper?.questions || []).map((q) => {
                  const res = checkedResults[q.id];
                  const sel = selectedOptions[q.id];
                  const isFl = flaggedIds[q.id];
                  const isSv = savedSet.has(q.id);

                  let cellBg = theme.colors.surfaceSubtle;
                  let cellBorder = theme.colors.border;
                  let textClr = theme.colors.textPrimary;

                  if (res?.isCorrect) {
                    cellBg = '#DCFCE7';
                    cellBorder = theme.colors.success;
                    textClr = '#15803D';
                  } else if (res && !res.isCorrect) {
                    cellBg = '#FEE2E2';
                    cellBorder = theme.colors.error;
                    textClr = '#B91C1C';
                  } else if (sel) {
                    cellBg = `${theme.colors.primary}20`;
                    cellBorder = theme.colors.primary;
                    textClr = theme.colors.primary;
                  }

                  return (
                    <Pressable
                      key={q.id}
                      style={[
                        styles.gridCell,
                        { backgroundColor: cellBg, borderColor: cellBorder },
                      ]}
                      onPress={() => jumpToQuestionNumber(q.id)}
                    >
                      <Text style={[styles.gridCellText, { color: textClr }]}>
                        {q.questionNumber || q.index}
                      </Text>
                      {(isFl || isSv) && (
                        <View
                          style={[
                            styles.dotIndicator,
                            { backgroundColor: isFl ? theme.colors.warning : '#6D28D9' },
                          ]}
                        />
                      )}
                    </Pressable>
                  );
                })}
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Reference PDFs & Tools Sheet */}
      <Modal
        visible={refsOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setRefsOpen(false)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setRefsOpen(false)}>
          <View style={styles.toolsSheet}>
            <Text style={styles.modalTitle}>Paper Options & References</Text>

            <Pressable
              style={styles.toolRow}
              onPress={() => {
                setRefsOpen(false);
                router.push({
                  pathname: '/exam/[examId]',
                  params: { examId: examId || '' },
                });
              }}
            >
              <Ionicons name="timer-outline" size={20} color={theme.colors.primary} />
              <Text style={styles.toolRowText}>Switch to Timed Exam Instructions</Text>
            </Pressable>

            {paper?.originalPdfUrl && (
              <Pressable
                style={styles.toolRow}
                onPress={() => {
                  setRefsOpen(false);
                  router.push(`/textbook/${paper.examId}?examId=${paper.examId}&type=paper` as any);
                }}
              >
                <Ionicons name="document-text-outline" size={20} color={theme.colors.textPrimary} />
                <Text style={styles.toolRowText}>Optional: View Original Question PDF</Text>
              </Pressable>
            )}

            {paper?.answerPdfUrl && (
              <Pressable
                style={styles.toolRow}
                onPress={() => {
                  setRefsOpen(false);
                  router.push(`/textbook/${paper.examId}?examId=${paper.examId}&type=solution` as any);
                }}
              >
                <Ionicons name="key-outline" size={20} color={theme.colors.success} />
                <Text style={styles.toolRowText}>Optional: View Original Explained Solution PDF</Text>
              </Pressable>
            )}

            <Pressable
              style={styles.toolRow}
              onPress={() => {
                setRefsOpen(false);
                handleResetStudy();
              }}
            >
              <Ionicons name="refresh-outline" size={20} color={theme.colors.error} />
              <Text style={[styles.toolRowText, { color: theme.colors.error }]}>
                Reset Interactive Study Progress
              </Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </ScreenContainer>
  );
}

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    topHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 14,
      paddingVertical: 10,
      gap: 8,
      backgroundColor: theme.colors.surface,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
    },
    iconBtn: {
      width: 36,
      height: 36,
      borderRadius: 10,
      backgroundColor: theme.colors.surfaceSubtle,
      alignItems: 'center',
      justifyContent: 'center',
    },
    headerTitle: {
      fontSize: 15,
      fontWeight: '800',
      color: theme.colors.textPrimary,
    },
    headerSub: {
      fontSize: 11.5,
      color: theme.colors.primary,
      fontWeight: '600',
      marginTop: 1,
    },
    stickyStatsContainer: {
      backgroundColor: theme.colors.surface,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
      paddingTop: 8,
      paddingBottom: 10,
    },
    countersRow: {
      flexDirection: 'row',
      paddingHorizontal: 14,
      justifyContent: 'space-around',
      marginBottom: 8,
    },
    counterItem: {
      alignItems: 'center',
    },
    counterVal: {
      fontSize: 15,
      fontWeight: '800',
      color: theme.colors.primary,
    },
    counterLbl: {
      fontSize: 10.5,
      color: theme.colors.textSecondary,
      fontWeight: '600',
    },
    filterPillsRow: {
      paddingHorizontal: 14,
      gap: 8,
    },
    filterPill: {
      paddingHorizontal: 12,
      paddingVertical: 5,
      borderRadius: 16,
      backgroundColor: theme.colors.surfaceSubtle,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    filterPillActive: {
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.primary,
    },
    filterPillText: {
      fontSize: 12,
      fontWeight: '600',
      color: theme.colors.textSecondary,
    },
    filterPillTextActive: {
      color: '#FFFFFF',
    },
    listContent: {
      padding: 14,
      paddingBottom: 56,
      gap: 14,
    },
    questionWrapper: {
      gap: 8,
    },
    sectionBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 12,
      paddingVertical: 7,
      borderRadius: 10,
      backgroundColor: `${theme.colors.primary}15`,
    },
    sectionBannerText: {
      fontSize: 12,
      fontWeight: '800',
      color: theme.colors.primary,
      flex: 1,
    },
    passageCard: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.lg,
      padding: 12,
      borderWidth: 1,
      borderColor: `${theme.colors.primary}30`,
    },
    passageHeaderBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    passageLabel: {
      fontSize: 11,
      fontWeight: '800',
      color: theme.colors.primary,
      textTransform: 'uppercase',
    },
    passagePreview: {
      fontSize: 12,
      color: theme.colors.textSecondary,
      marginTop: 3,
    },
    passageToggleText: {
      fontSize: 11.5,
      fontWeight: '700',
      color: theme.colors.primary,
    },
    passageFullText: {
      fontSize: 13.5,
      lineHeight: 21,
      color: theme.colors.textPrimary,
      marginTop: 8,
    },
    card: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.xl,
      padding: 16,
      borderWidth: 1.5,
      borderColor: theme.colors.border,
      ...theme.shadows.sm,
    },
    cardHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 8,
    },
    qNumBadge: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 8,
      backgroundColor: `${theme.colors.primary}18`,
    },
    qNumText: {
      fontSize: 12.5,
      fontWeight: '800',
      color: theme.colors.primary,
    },
    topicBadgeText: {
      fontSize: 11.5,
      fontWeight: '600',
      color: theme.colors.textSecondary,
      flex: 1,
    },
    reviewNotice: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      backgroundColor: '#FEF3C7',
      padding: 8,
      borderRadius: 8,
      marginBottom: 8,
    },
    reviewNoticeText: {
      fontSize: 11.5,
      color: '#92400E',
      flex: 1,
    },
    promptText: {
      fontSize: 15.5,
      fontWeight: '600',
      lineHeight: 23,
      color: theme.colors.textPrimary,
      marginBottom: 10,
    },
    optionsList: {
      gap: 8,
      marginTop: 2,
    },
    optionBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 11,
      borderRadius: theme.radius.md,
      borderWidth: 1.5,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.background,
      gap: 10,
    },
    optionSelected: {
      borderColor: theme.colors.primary,
      backgroundColor: `${theme.colors.primary}10`,
    },
    optionCorrect: {
      borderColor: theme.colors.success,
      backgroundColor: '#DCFCE745',
    },
    optionWrong: {
      borderColor: theme.colors.error,
      backgroundColor: '#FEE2E245',
    },
    optCircle: {
      width: 26,
      height: 26,
      borderRadius: 13,
      alignItems: 'center',
      justifyContent: 'center',
    },
    optCircleText: {
      fontSize: 12.5,
      fontWeight: '800',
    },
    optText: {
      flex: 1,
      fontSize: 14,
      lineHeight: 20,
      color: theme.colors.textPrimary,
    },
    checkBtn: {
      marginTop: 12,
      height: 44,
      borderRadius: 12,
      backgroundColor: theme.colors.primary,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
    },
    checkBtnDisabled: {
      opacity: 0.45,
    },
    checkBtnText: {
      fontSize: 14,
      fontWeight: '700',
      color: '#FFFFFF',
    },
    solutionDrawer: {
      marginTop: 14,
      padding: 13,
      borderRadius: 12,
      backgroundColor: theme.colors.surfaceSubtle,
      borderLeftWidth: 4,
    },
    solutionStatusRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 7,
      marginBottom: 8,
    },
    solutionStatusText: {
      fontSize: 14,
      fontWeight: '800',
      flex: 1,
    },
    solutionHeading: {
      fontSize: 11.5,
      fontWeight: '800',
      color: theme.colors.textSecondary,
      textTransform: 'uppercase',
      marginBottom: 4,
    },
    solutionBody: {
      fontSize: 13.5,
      lineHeight: 20,
      color: theme.colors.textPrimary,
    },
    stepBox: {
      marginTop: 10,
      padding: 10,
      borderRadius: 8,
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    stepHeading: {
      fontSize: 11.5,
      fontWeight: '800',
      color: theme.colors.primary,
      marginBottom: 3,
    },
    aiSimpleBox: {
      marginTop: 10,
      padding: 10,
      borderRadius: 8,
      backgroundColor: '#F5F3FF',
      borderWidth: 1,
      borderColor: '#DDD6FE',
    },
    aiSimpleLabel: {
      fontSize: 11.5,
      fontWeight: '800',
      color: '#6D28D9',
      marginBottom: 3,
    },
    metaFooter: {
      marginTop: 10,
      paddingTop: 8,
      borderTopWidth: 1,
      borderTopColor: theme.colors.border,
      gap: 3,
    },
    metaText: {
      fontSize: 11.5,
      color: theme.colors.textSecondary,
      fontWeight: '500',
    },
    studyHelperRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      marginTop: 10,
    },
    simplifyChip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 10,
      paddingVertical: 7,
      borderRadius: 8,
      backgroundColor: '#EDE9FE',
    },
    tutorChip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 10,
      paddingVertical: 7,
      borderRadius: 8,
      backgroundColor: `${theme.colors.primary}15`,
    },
    chipText: {
      fontSize: 12,
      fontWeight: '700',
    },
    centerBox: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 28,
    },
    loadingText: {
      marginTop: 12,
      fontSize: 14,
      color: theme.colors.textSecondary,
      textAlign: 'center',
    },
    errorTitle: {
      fontSize: 18,
      fontWeight: '800',
      color: theme.colors.textPrimary,
      marginTop: 12,
    },
    errorSub: {
      fontSize: 13,
      color: theme.colors.textSecondary,
      textAlign: 'center',
      marginTop: 6,
    },
    retryBtn: {
      marginTop: 16,
      paddingHorizontal: 20,
      paddingVertical: 11,
      borderRadius: 10,
      backgroundColor: theme.colors.primary,
    },
    retryBtnText: {
      fontSize: 13.5,
      fontWeight: '700',
      color: '#FFFFFF',
    },
    modalBackdrop: {
      flex: 1,
      backgroundColor: 'rgba(15, 23, 42, 0.55)',
      justifyContent: 'flex-end',
    },
    modalSheet: {
      backgroundColor: theme.colors.surface,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      padding: 20,
      paddingBottom: 32,
    },
    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 16,
    },
    modalTitle: {
      fontSize: 17,
      fontWeight: '800',
      color: theme.colors.textPrimary,
    },
    modalSub: {
      fontSize: 12,
      color: theme.colors.textSecondary,
      marginTop: 2,
    },
    gridWrap: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      paddingBottom: 12,
    },
    gridCell: {
      width: 44,
      height: 44,
      borderRadius: 10,
      borderWidth: 1.5,
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
    },
    gridCellText: {
      fontSize: 13,
      fontWeight: '800',
    },
    dotIndicator: {
      width: 7,
      height: 7,
      borderRadius: 4,
      position: 'absolute',
      top: 4,
      right: 4,
    },
    toolsSheet: {
      backgroundColor: theme.colors.surface,
      margin: 16,
      marginBottom: 36,
      borderRadius: 20,
      padding: 18,
      gap: 6,
    },
    toolRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
    },
    toolRowText: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.colors.textPrimary,
      flex: 1,
    },
  });
