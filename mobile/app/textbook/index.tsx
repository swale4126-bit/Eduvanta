// Textbooks Library Screen — Direct Access to All Grade 9–12 Official Ethiopian Textbooks
// Aligned with Eduvanta Master Charter §9.2–9.4 & Requirement #2

import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Linking,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { ScreenContainer } from '../../src/components/common/ScreenContainer';
import { useThemeStore } from '../../src/store/useThemeStore';
import { useAppStore, StreamType } from '../../src/store/useAppStore';
import { useSubjectsQuery } from '../../src/features/curriculum/hooks/useCurriculum';
import { textbookApi } from '../../src/services/api/textbookApi';
import { pdfViewerService } from '../../src/services/pdf/pdfViewerService';

const GRADES = [9, 10, 11, 12];

export default function TextbooksLibraryScreen() {
  const { theme } = useThemeStore();
  const { selectedGrade, selectedStream, setSelectedGrade, setSelectedStream } = useAppStore();

  const [activeGrade, setActiveGrade] = useState<number>(selectedGrade || 9);
  const isPreparatory = activeGrade >= 11;
  const [activeStream, setActiveStream] = useState<StreamType>(
    isPreparatory ? selectedStream || 'NATURAL_SCIENCE' : 'GENERAL'
  );
  const [openingSubjectId, setOpeningSubjectId] = useState<string | null>(null);
  const [downloadPercent, setDownloadPercent] = useState<number>(0);

  const { data: subjects = [], isLoading } = useSubjectsQuery(activeGrade, activeStream);

  const handleGradeChange = (grade: number) => {
    setActiveGrade(grade);
    setSelectedGrade(grade);
    if (grade >= 11 && (!activeStream || activeStream === 'GENERAL')) {
      setActiveStream('NATURAL_SCIENCE');
      setSelectedStream('NATURAL_SCIENCE');
    }
  };

  const handleStreamChange = (stream: StreamType) => {
    setActiveStream(stream);
    setSelectedStream(stream);
  };

  const handleOpenPdfDirectly = async (subjectIdOrCode: string, subjectName: string) => {
    setOpeningSubjectId(subjectIdOrCode);
    setDownloadPercent(0);
    try {
      await pdfViewerService.openTextbook(
        subjectIdOrCode,
        `${subjectName} Student Textbook`,
        (progress) => {
          setDownloadPercent(progress.percent);
        }
      );
    } catch {
      router.push(`/textbook/${subjectIdOrCode}` as any);
    } finally {
      setOpeningSubjectId(null);
      setDownloadPercent(0);
    }
  };

  return (
    <ScreenContainer>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 60 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Header */}
        <View style={{ paddingTop: 16, paddingBottom: 12 }}>
          <Pressable
            style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 12 }}
            onPress={() => router.back()}
          >
            <Text style={{ fontSize: 18, color: theme.colors.primary, fontWeight: '700' }}>←</Text>
            <Text style={{ fontSize: 14, color: theme.colors.primary, fontWeight: '600' }}>
              Back to Dashboard
            </Text>
          </Pressable>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text style={{ fontSize: 26 }}>📚</Text>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 22, fontWeight: '800', color: theme.colors.textPrimary }}>
                Official Ethiopian Textbooks
              </Text>
              <Text style={{ fontSize: 12, color: theme.colors.textSecondary, marginTop: 2 }}>
                Ministry of Education Approved Curriculum • Full Print Editions
              </Text>
            </View>
          </View>
        </View>

        {/* Grade Selector Pills */}
        <View
          style={{
            backgroundColor: theme.colors.surface,
            borderRadius: theme.radius.xl,
            padding: theme.spacing.md,
            marginVertical: 12,
            borderWidth: 1,
            borderColor: theme.colors.border,
            ...(theme.shadows['sm'] as object),
          }}
        >
          <Text
            style={{
              fontSize: 11,
              fontWeight: '700',
              color: theme.colors.textMuted,
              textTransform: 'uppercase',
              letterSpacing: 0.6,
              marginBottom: 8,
            }}
          >
            Select Grade Level
          </Text>

          <View style={{ flexDirection: 'row', gap: 8 }}>
            {GRADES.map((g) => {
              const isActive = activeGrade === g;
              return (
                <Pressable
                  key={g}
                  style={{
                    flex: 1,
                    paddingVertical: 9,
                    borderRadius: theme.radius.md,
                    backgroundColor: isActive ? theme.colors.primary : theme.colors.surfaceSubtle,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                  onPress={() => handleGradeChange(g)}
                >
                  <Text
                    style={{
                      fontSize: 13,
                      fontWeight: '700',
                      color: isActive ? '#FFFFFF' : theme.colors.textSecondary,
                    }}
                  >
                    Grade {g}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Stream Selector for Grades 11 and 12 */}
          {isPreparatory && (
            <View
              style={{
                flexDirection: 'row',
                gap: 8,
                marginTop: 10,
                paddingTop: 10,
                borderTopWidth: 1,
                borderTopColor: theme.colors.border,
              }}
            >
              <Pressable
                style={{
                  flex: 1,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  paddingVertical: 8,
                  borderRadius: theme.radius.md,
                  backgroundColor:
                    activeStream === 'NATURAL_SCIENCE'
                      ? `${theme.colors.secondary}20`
                      : theme.colors.surfaceSubtle,
                  borderWidth: 1.5,
                  borderColor:
                    activeStream === 'NATURAL_SCIENCE' ? theme.colors.secondary : 'transparent',
                }}
                onPress={() => handleStreamChange('NATURAL_SCIENCE')}
              >
                <Text style={{ fontSize: 13 }}>🌿</Text>
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: '700',
                    color:
                      activeStream === 'NATURAL_SCIENCE'
                        ? theme.colors.secondary
                        : theme.colors.textSecondary,
                  }}
                >
                  Natural Science
                </Text>
              </Pressable>

              <Pressable
                style={{
                  flex: 1,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  paddingVertical: 8,
                  borderRadius: theme.radius.md,
                  backgroundColor:
                    activeStream === 'SOCIAL_SCIENCE'
                      ? `${theme.colors.secondary}20`
                      : theme.colors.surfaceSubtle,
                  borderWidth: 1.5,
                  borderColor:
                    activeStream === 'SOCIAL_SCIENCE' ? theme.colors.secondary : 'transparent',
                }}
                onPress={() => handleStreamChange('SOCIAL_SCIENCE')}
              >
                <Text style={{ fontSize: 13 }}>🏛️</Text>
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: '700',
                    color:
                      activeStream === 'SOCIAL_SCIENCE'
                        ? theme.colors.secondary
                        : theme.colors.textSecondary,
                  }}
                >
                  Social Science
                </Text>
              </Pressable>
            </View>
          )}
        </View>

        {/* Textbooks List */}
        <View style={{ marginTop: 8 }}>
          <Text
            style={{
              fontSize: 16,
              fontWeight: '800',
              color: theme.colors.textPrimary,
              marginBottom: 12,
            }}
          >
            Grade {activeGrade} Textbooks ({subjects.length})
          </Text>

          {isLoading ? (
            <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginVertical: 30 }} />
          ) : (
            subjects.map((sub) => {
              const subjectIdOrCode = sub.id || sub.code;
              return (
                <View
                  key={sub.code}
                  style={{
                    backgroundColor: theme.colors.surface,
                    borderRadius: theme.radius.xl,
                    padding: theme.spacing.lg,
                    marginBottom: 14,
                    borderWidth: 1,
                    borderColor: theme.colors.border,
                    ...(theme.shadows['sm'] as object),
                  }}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                    <View
                      style={{
                        width: 48,
                        height: 48,
                        borderRadius: theme.radius.lg,
                        backgroundColor: `${theme.colors.primary}15`,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Text style={{ fontSize: 24 }}>{sub.icon || '📖'}</Text>
                    </View>

                    <View style={{ flex: 1 }}>
                      <Text
                        style={{
                          fontSize: 16,
                          fontWeight: '800',
                          color: theme.colors.textPrimary,
                        }}
                      >
                        {sub.name} Student Textbook
                      </Text>
                      <Text
                        style={{
                          fontSize: 12,
                          color: theme.colors.textSecondary,
                          marginTop: 2,
                        }}
                      >
                        Ethiopian Grade {activeGrade} • {sub.chapters || 10} Units • Official MoE Framework
                      </Text>
                    </View>
                  </View>

                  {/* Action Buttons Row */}
                  <View style={{ flexDirection: 'row', gap: 10, marginTop: 4 }}>
                    {/* Primary Button: Directly Open Real PDF (Like Image 3 & 4) */}
                    <Pressable
                      style={{
                        flex: 1.2,
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 6,
                        backgroundColor: openingSubjectId === subjectIdOrCode ? '#059669' : theme.colors.primary,
                        paddingVertical: 12,
                        borderRadius: theme.radius.md,
                      }}
                      disabled={openingSubjectId === subjectIdOrCode}
                      onPress={() => handleOpenPdfDirectly(subjectIdOrCode, sub.name)}
                      accessibilityRole="button"
                      accessibilityLabel={`Open ${sub.name} Book PDF`}
                    >
                      {openingSubjectId === subjectIdOrCode ? (
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                          <ActivityIndicator size="small" color="#FFFFFF" />
                          <Text style={{ color: '#FFFFFF', fontSize: 13, fontWeight: '800' }}>
                            {downloadPercent > 0 ? `Loading ${downloadPercent}%` : 'Opening Book…'}
                          </Text>
                        </View>
                      ) : (
                        <Text style={{ color: '#FFFFFF', fontSize: 13, fontWeight: '800' }}>
                          📖 Open Book (PDF) ↗
                        </Text>
                      )}
                    </Pressable>

                    {/* Secondary Button: View Table of Contents & In-App Reader */}
                    <Pressable
                      style={{
                        flex: 1,
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 4,
                        backgroundColor: theme.colors.surfaceSubtle,
                        borderWidth: 1,
                        borderColor: theme.colors.border,
                        paddingVertical: 12,
                        borderRadius: theme.radius.md,
                      }}
                      onPress={() => router.push(`/textbook/${subjectIdOrCode}` as any)}
                      accessibilityRole="button"
                      accessibilityLabel={`View ${sub.name} Units`}
                    >
                      <Text
                        style={{
                          color: theme.colors.textPrimary,
                          fontSize: 12,
                          fontWeight: '700',
                        }}
                      >
                        📑 View Units →
                      </Text>
                    </Pressable>
                  </View>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
