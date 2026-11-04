// Chapter Details Screen — Topics, Lessons, and Activities

import React from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { ScreenContainer } from '../../../src/components/common/ScreenContainer';
import { useThemeStore } from '../../../src/store/useThemeStore';
import { useChapterDetailsQuery } from '../../../src/features/curriculum/hooks/useCurriculum';
import { BackendTopicWithLessons } from '../../../src/services/api/curriculumApi';
import { createChapterDetailsStyles } from './[chapterId].styles';

export default function ChapterDetailsScreen() {
  const { chapterId } = useLocalSearchParams<{ chapterId: string }>();
  const { theme } = useThemeStore();
  const styles = React.useMemo(() => createChapterDetailsStyles(theme), [theme]);

  const { data: chapter, isLoading } = useChapterDetailsQuery(chapterId || null);

  return (
    <ScreenContainer>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Back Navigation */}
        <View style={styles.topNav}>
          <Pressable
            style={styles.backButton}
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <Text style={styles.backIcon}>←</Text>
            <Text style={styles.backText}>Back to Chapters</Text>
          </Pressable>
        </View>

        {isLoading ? (
          <View style={{ paddingVertical: 60, alignItems: 'center' }}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
            <Text style={{ marginTop: 12, color: theme.colors.textSecondary }}>
              Loading chapter topics…
            </Text>
          </View>
        ) : !chapter ? (
          <View style={{ paddingVertical: 60, alignItems: 'center' }}>
            <Text style={{ fontSize: 36 }}>📑</Text>
            <Text style={{ ...theme.typography['h3'], color: theme.colors.textPrimary, marginTop: 12 }}>
              Chapter details unavailable
            </Text>
          </View>
        ) : (
          <>
            {/* Chapter Header Card */}
            <View style={styles.chapterHeaderCard}>
              <Text style={styles.breadcrumb}>
                {chapter.subject?.name} · {chapter.subject?.grade?.name}
              </Text>
              <Text style={styles.chapterTitle}>
                Chapter {chapter.number}: {chapter.title}
              </Text>
              <Text style={styles.chapterDescription}>
                {chapter.description || 'Core curriculum learning unit.'}
              </Text>
            </View>

            {/* Topics Section */}
            <Text style={styles.sectionTitle}>Chapter Topics ({chapter.topics?.length || 0})</Text>

            {chapter.topics?.map((topic: BackendTopicWithLessons) => (
              <View key={topic.id} style={styles.topicCard}>
                <View style={styles.topicHeader}>
                  <View style={styles.topicNumberBadge}>
                    <Text style={styles.topicNumberText}>{topic.number}</Text>
                  </View>
                  <View style={styles.topicInfo}>
                    <Text style={styles.topicTitle}>{topic.title}</Text>
                    {topic.description ? (
                      <Text style={styles.topicDescription}>{topic.description}</Text>
                    ) : null}
                  </View>
                </View>

                {/* Available Lessons */}
                {topic.lessons && topic.lessons.length > 0 ? (
                  <View style={styles.lessonSection}>
                    {topic.lessons.map((lesson: BackendTopicWithLessons['lessons'][number]) => (
                      <Pressable
                        key={lesson.id}
                        style={styles.lessonItem}
                        onPress={() => {
                          // Module 7 lesson reader route
                          router.push(`/(tabs)/learn`);
                        }}
                        accessibilityRole="button"
                        accessibilityLabel={`Start lesson: ${lesson.title}`}
                      >
                        <Text style={styles.lessonTitle}>📖 {lesson.title}</Text>
                        <View style={styles.durationBadge}>
                          <Text style={styles.durationText}>
                            {lesson.durationMin} min
                          </Text>
                        </View>
                      </Pressable>
                    ))}
                  </View>
                ) : null}

                {/* Topic Actions */}
                <View style={styles.topicActionsRow}>
                  <Pressable
                    style={styles.actionChip}
                    onPress={() => router.push('/(tabs)/practice')}
                    accessibilityRole="button"
                    accessibilityLabel="Practice questions"
                  >
                    <Text>📝</Text>
                    <Text style={styles.actionChipText}>Practice</Text>
                  </Pressable>

                  <Pressable
                    style={styles.actionChip}
                    onPress={() => router.push('/(tabs)/tutor')}
                    accessibilityRole="button"
                    accessibilityLabel="Ask AI Tutor"
                  >
                    <Text>🤖</Text>
                    <Text style={styles.actionChipText}>Ask AI</Text>
                  </Pressable>
                </View>
              </View>
            ))}
          </>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}
