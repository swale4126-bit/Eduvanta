// Subject Details Screen — Chapter Explorer

import React from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  ActivityIndicator,
  Linking,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { ScreenContainer } from '../../src/components/common/ScreenContainer';
import { useThemeStore } from '../../src/store/useThemeStore';
import { useSubjectDetailsQuery } from '../../src/features/curriculum/hooks/useCurriculum';
import { textbookApi } from '../../src/services/api/textbookApi';
import { pdfViewerService } from '../../src/services/pdf/pdfViewerService';
import { createSubjectDetailsStyles } from './[subjectId].styles';

export default function SubjectDetailsScreen() {
  const { subjectId } = useLocalSearchParams<{ subjectId: string }>();
  const { theme } = useThemeStore();
  const styles = React.useMemo(() => createSubjectDetailsStyles(theme), [theme]);

  const { data: subject, isLoading } = useSubjectDetailsQuery(subjectId || null);

  const heroColor = subject?.colorHex || theme.colors.primary;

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
            <Text style={styles.backText}>Back to Subjects</Text>
          </Pressable>
        </View>

        {isLoading ? (
          <View style={{ paddingVertical: 60, alignItems: 'center' }}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
            <Text style={{ marginTop: 12, color: theme.colors.textSecondary }}>
              Loading subject curriculum…
            </Text>
          </View>
        ) : !subject ? (
          <View style={{ paddingVertical: 60, alignItems: 'center', paddingHorizontal: 20 }}>
            <Text style={{ fontSize: 36 }}>📖</Text>
            <Text style={{ ...theme.typography['h3'], color: theme.colors.textPrimary, marginTop: 12 }}>
              Subject details unavailable
            </Text>
            <Text style={{ ...theme.typography['bodySmall'], color: theme.colors.textSecondary, marginTop: 4, textAlign: 'center' }}>
              Unable to load chapters for this subject.
            </Text>
            <Pressable
              style={{
                marginTop: 20,
                paddingHorizontal: 24,
                paddingVertical: 12,
                backgroundColor: theme.colors.primary,
                borderRadius: theme.radius.md,
              }}
              onPress={() => router.push('/(tabs)/learn')}
            >
              <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 14 }}>
                Browse All Subjects →
              </Text>
            </Pressable>
          </View>
        ) : (
          <>
            {/* Subject Hero Header */}
            <View style={[styles.heroCard, { backgroundColor: heroColor }]}>
              <View style={styles.heroTopRow}>
                <View style={styles.subjectBadge}>
                  <Text style={styles.subjectBadgeText}>
                    {subject.grade?.name || 'Ethiopian Curriculum'}
                  </Text>
                </View>
                <View style={styles.heroIconContainer}>
                  <Text style={styles.heroIcon}>📚</Text>
                </View>
              </View>

              <Text style={styles.heroTitle}>{subject.name}</Text>
              <Text style={styles.heroSubtitle}>
                {subject.stream === 'NATURAL_SCIENCE'
                  ? 'Natural Science Stream · Advanced Preparatory Curriculum'
                  : subject.stream === 'SOCIAL_SCIENCE'
                  ? 'Social Science Stream · Preparatory Curriculum'
                  : 'General Secondary Education Curriculum'}
              </Text>

              <View style={styles.heroStatsRow}>
                <View style={styles.heroStatItem}>
                  <Text style={styles.heroStatText}>
                    📑 {subject.chapters?.length || 0} Chapters
                  </Text>
                </View>
                <View style={styles.heroStatItem}>
                  <Text style={styles.heroStatText}>
                    🎯 {subject.chapters?.reduce((acc, c) => acc + (c.topics?.length || 0), 0) || 0} Topics
                  </Text>
                </View>
              </View>
            </View>

            {/* Official Ethiopian Textbook Section */}
            <View
              style={{
                backgroundColor: theme.colors.surface,
                borderWidth: 1.5,
                borderColor: heroColor,
                borderRadius: theme.radius.xl,
                padding: theme.spacing.lg,
                marginBottom: theme.spacing.xl,
                ...(theme.shadows['sm'] as object),
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                <View
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: theme.radius.md,
                    backgroundColor: `${heroColor}18`,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Text style={{ fontSize: 24 }}>📖</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 16, fontWeight: '800', color: theme.colors.textPrimary }}>
                    {subject.name} Official Textbook
                  </Text>
                  <Text style={{ fontSize: 12, color: theme.colors.textSecondary, marginTop: 2 }}>
                    Ministry of Education Approved Curriculum • Full High-Res PDF
                  </Text>
                </View>
              </View>

              <View style={{ flexDirection: 'row', gap: 10 }}>
                {/* Direct Native PDF Reader Button */}
                <Pressable
                  style={{
                    flex: 1.2,
                    backgroundColor: heroColor,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                    paddingVertical: 12,
                    borderRadius: theme.radius.md,
                  }}
                  onPress={() => {
                    pdfViewerService.openTextbook(subject.id || subject.code, `${subject.name} Textbook`);
                  }}
                  accessibilityRole="button"
                  accessibilityLabel="Open Official Book in Native PDF Reader"
                >
                  <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 13 }}>
                    📖 Open Book (PDF) ↗
                  </Text>
                </Pressable>

                {/* In-App Reader Button */}
                <Pressable
                  style={{
                    flex: 1,
                    backgroundColor: theme.colors.surfaceSubtle,
                    borderWidth: 1,
                    borderColor: theme.colors.border,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 4,
                    paddingVertical: 12,
                    borderRadius: theme.radius.md,
                  }}
                  onPress={() => router.push(`/textbook/${subject.id}` as any)}
                  accessibilityRole="button"
                  accessibilityLabel="Read in In-App Reader"
                >
                  <Text style={{ color: theme.colors.textPrimary, fontWeight: '700', fontSize: 12 }}>
                    📑 In-App Reader →
                  </Text>
                </Pressable>
              </View>
            </View>

            {/* Chapters Section */}
            <Text style={styles.sectionTitle}>Curriculum Chapters</Text>
            <View style={styles.chapterList}>
              {subject.chapters?.map((chapter) => (
                <Pressable
                  key={chapter.id}
                  style={styles.chapterCard}
                  onPress={() => router.push(`/curriculum/chapter/${chapter.id}` as any)}
                  accessibilityRole="button"
                  accessibilityLabel={`Chapter ${chapter.number}: ${chapter.title}`}
                >
                  <View style={styles.chapterCardHeader}>
                    <View
                      style={[
                        styles.chapterNumberBadge,
                        { backgroundColor: heroColor },
                      ]}
                    >
                      <Text style={styles.chapterNumberText}>
                        {chapter.number}
                      </Text>
                    </View>

                    <View style={styles.chapterInfo}>
                      <Text style={styles.chapterTitle}>{chapter.title}</Text>
                      <Text style={styles.chapterDescription}>
                        {chapter.topics?.length || 0} topics · {chapter.description || 'Core curriculum unit'}
                      </Text>
                    </View>

                    <Text style={styles.chapterChevron}>›</Text>
                  </View>

                  {/* Topics preview */}
                  {chapter.topics && chapter.topics.length > 0 && (
                    <View style={styles.topicsPreview}>
                      {chapter.topics.slice(0, 3).map((topic) => (
                        <View key={topic.id} style={styles.topicPreviewItem}>
                          <View style={[styles.topicBullet, { backgroundColor: heroColor }]} />
                          <Text style={styles.topicPreviewTitle} numberOfLines={1}>
                            {topic.number}. {topic.title}
                          </Text>
                        </View>
                      ))}
                      {chapter.topics.length > 3 && (
                        <Text style={{ ...theme.typography['caption'], color: theme.colors.textMuted }}>
                          + {chapter.topics.length - 3} more topics
                        </Text>
                      )}
                    </View>
                  )}
                </Pressable>
              ))}
            </View>
          </>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}
