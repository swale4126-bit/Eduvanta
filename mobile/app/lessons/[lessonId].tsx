// Lesson Reader Screen — Rich Markdown, Math Expressions & Learning Actions

import React from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { ScreenContainer } from '../../src/components/common/ScreenContainer';
import { useThemeStore } from '../../src/store/useThemeStore';
import { useLessonDetailsQuery } from '../../src/features/curriculum/hooks/useCurriculum';
import {
  useLessonProgressStore,
  ReaderFontSize,
} from '../../src/store/useLessonProgressStore';
import { useAiTutorStore } from '../../src/store/useAiTutorStore';
import { LessonContentRenderer } from '../../src/components/content/LessonContentRenderer';
import { createLessonReaderStyles } from './[lessonId].styles';

export default function LessonReaderScreen() {
  const { lessonId } = useLocalSearchParams<{ lessonId: string }>();
  const { theme } = useThemeStore();
  const styles = React.useMemo(() => createLessonReaderStyles(theme), [theme]);

  const { data: lesson, isLoading } = useLessonDetailsQuery(lessonId || null);

  const {
    completedLessons,
    bookmarkedLessons,
    toggleLessonCompleted,
    toggleBookmark,
    readerFontSize,
    setReaderFontSize,
  } = useLessonProgressStore();

  const isCompleted = lessonId ? !!completedLessons[lessonId] : false;
  const isBookmarked = lessonId ? !!bookmarkedLessons[lessonId] : false;

  const cycleFontSize = () => {
    const sequence: ReaderFontSize[] = ['small', 'medium', 'large'];
    const nextIdx = (sequence.indexOf(readerFontSize) + 1) % sequence.length;
    setReaderFontSize(sequence[nextIdx]);
  };

  // Sibling lessons for navigation
  const siblingLessons = lesson?.topic?.lessons || [];
  const currentIndex = siblingLessons.findIndex((l) => l.id === lessonId);
  const prevLesson = currentIndex > 0 ? siblingLessons[currentIndex - 1] : null;
  const nextLesson =
    currentIndex >= 0 && currentIndex < siblingLessons.length - 1
      ? siblingLessons[currentIndex + 1]
      : null;

  return (
    <ScreenContainer>
      {/* Sticky Reader Top Bar */}
      <View style={styles.topBar}>
        <Pressable
          style={styles.backButton}
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Text style={styles.backIcon}>←</Text>
          <Text style={styles.backText}>Back</Text>
        </Pressable>

        <View style={styles.topBarActions}>
          {/* Font Size Adjuster */}
          <Pressable
            style={styles.fontButton}
            onPress={cycleFontSize}
            accessibilityRole="button"
            accessibilityLabel={`Font size: ${readerFontSize}. Tap to change.`}
          >
            <Text style={styles.fontButtonText}>
              A {readerFontSize === 'small' ? 'S' : readerFontSize === 'large' ? 'L' : 'M'}
            </Text>
          </Pressable>

          {/* Bookmark Toggle */}
          <Pressable
            style={styles.iconButton}
            onPress={() => lessonId && toggleBookmark(lessonId)}
            accessibilityRole="button"
            accessibilityLabel={isBookmarked ? 'Remove bookmark' : 'Bookmark lesson'}
          >
            <Text style={{ fontSize: 16 }}>{isBookmarked ? '★' : '☆'}</Text>
          </Pressable>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {isLoading ? (
          <View style={{ paddingVertical: 60, alignItems: 'center' }}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
            <Text style={{ marginTop: 12, color: theme.colors.textSecondary }}>
              Loading lesson content…
            </Text>
          </View>
        ) : !lesson ? (
          <View style={{ paddingVertical: 60, alignItems: 'center' }}>
            <Text style={{ fontSize: 36 }}>📖</Text>
            <Text
              style={{
                ...theme.typography.h3,
                color: theme.colors.textPrimary,
                marginTop: 12,
              }}
            >
              Lesson not available
            </Text>
            <Text
              style={{
                ...theme.typography.bodySmall,
                color: theme.colors.textSecondary,
                marginTop: 4,
              }}
            >
              Could not load the requested lesson content.
            </Text>
          </View>
        ) : (
          <>
            {/* Breadcrumb Hierarchy */}
            <View style={styles.breadcrumbRow}>
              <Text style={styles.breadcrumbText}>
                {lesson.topic?.chapter?.subject?.grade?.name || 'Curriculum'}
              </Text>
              <Text style={styles.breadcrumbText}>›</Text>
              <Text style={styles.breadcrumbText}>
                {lesson.topic?.chapter?.subject?.name}
              </Text>
              <Text style={styles.breadcrumbText}>›</Text>
              <Text style={styles.breadcrumbText}>
                Unit {lesson.topic?.chapter?.number}
              </Text>
            </View>

            {/* Lesson Title & Reading Metadata */}
            <View style={styles.lessonHeader}>
              <Text style={styles.lessonTitle}>{lesson.title}</Text>
              <View style={styles.metaRow}>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>⏱️ {lesson.durationMin} min read</Text>
                </View>
                <View
                  style={[
                    styles.badge,
                    isCompleted && styles.badgeCompleted,
                  ]}
                >
                  <Text
                    style={[
                      styles.badgeText,
                      isCompleted && styles.badgeTextCompleted,
                    ]}
                  >
                    {isCompleted ? '✓ Completed' : 'In Progress'}
                  </Text>
                </View>
              </View>
            </View>

            {/* Main Rich Content */}
            <View style={styles.readerCard}>
              <LessonContentRenderer
                content={lesson.contentBody}
                theme={theme}
                fontSize={readerFontSize}
              />
            </View>

            {/* Source Reference Citation */}
            {lesson.sourceRef ? (
              <View style={styles.sourceCard}>
                <Text style={styles.sourceTitle}>Curriculum Reference</Text>
                <Text style={styles.sourceText}>{lesson.sourceRef}</Text>
              </View>
            ) : null}

            {/* Completion Trigger */}
            <Pressable
              style={[
                styles.completeButton,
                isCompleted && styles.completeButtonActive,
              ]}
              onPress={() => lessonId && toggleLessonCompleted(lessonId)}
              accessibilityRole="button"
              accessibilityLabel={isCompleted ? 'Mark as incomplete' : 'Mark as completed'}
            >
              <Text style={{ fontSize: 18 }}>{isCompleted ? '✓' : '○'}</Text>
              <Text style={styles.completeButtonText}>
                {isCompleted ? 'Completed — Tap to Undo' : 'Mark Lesson as Completed'}
              </Text>
            </Pressable>

            {/* Interactive Learning Actions */}
            <View style={styles.actionButtonsRow}>
              <Pressable
                style={styles.contextCard}
                onPress={() => router.push(`/practice/session?topicId=${lesson.topic?.id}` as any)}
                accessibilityRole="button"
                accessibilityLabel="Practice questions for this topic"
              >
                <Text style={styles.contextCardIcon}>📝</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.contextCardTitle}>Practice Topic</Text>
                  <Text style={styles.contextCardSub}>Test your knowledge</Text>
                </View>
              </Pressable>

              <Pressable
                style={styles.contextCard}
                onPress={() => {
                  useAiTutorStore.getState().setActiveContext({
                    grade: lesson.topic?.chapter?.subject?.grade?.name,
                    subject: lesson.topic?.chapter?.subject?.name,
                    chapterTitle: lesson.topic?.chapter?.title,
                    topicTitle: lesson.topic?.title,
                    lessonTitle: lesson.title,
                    sourceRef: lesson.sourceRef || undefined,
                  });
                  router.push('/(tabs)/tutor');
                }}
                accessibilityRole="button"
                accessibilityLabel="Ask AI Tutor about this lesson"
              >
                <Text style={styles.contextCardIcon}>🤖</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.contextCardTitle}>Ask AI Tutor</Text>
                  <Text style={styles.contextCardSub}>Step-by-step help</Text>
                </View>
              </Pressable>
            </View>

            {/* Previous / Next Lesson Navigation */}
            {(prevLesson || nextLesson) && (
              <View style={styles.siblingNavRow}>
                {prevLesson ? (
                  <Pressable
                    style={styles.siblingButton}
                    onPress={() => router.replace(`/lessons/${prevLesson.id}` as any)}
                    accessibilityRole="button"
                    accessibilityLabel={`Previous lesson: ${prevLesson.title}`}
                  >
                    <Text style={styles.siblingLabel}>← Previous</Text>
                    <Text style={styles.siblingTitle} numberOfLines={1}>
                      {prevLesson.title}
                    </Text>
                  </Pressable>
                ) : (
                  <View style={{ flex: 1 }} />
                )}

                {nextLesson ? (
                  <Pressable
                    style={[styles.siblingButton, { alignItems: 'flex-end' }]}
                    onPress={() => router.replace(`/lessons/${nextLesson.id}` as any)}
                    accessibilityRole="button"
                    accessibilityLabel={`Next lesson: ${nextLesson.title}`}
                  >
                    <Text style={styles.siblingLabel}>Next →</Text>
                    <Text style={styles.siblingTitle} numberOfLines={1}>
                      {nextLesson.title}
                    </Text>
                  </Pressable>
                ) : (
                  <View style={{ flex: 1 }} />
                )}
              </View>
            )}
          </>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}
