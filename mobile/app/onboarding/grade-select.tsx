// Grade & Stream Selection Screen

import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
} from 'react-native';
import { router } from 'expo-router';
import { ScreenContainer } from '../../src/components/common/ScreenContainer';
import { AppButton } from '../../src/components/common/AppButton';
import { useThemeStore } from '../../src/store/useThemeStore';
import { useAppStore, StreamType } from '../../src/store/useAppStore';
import { createGradeSelectStyles } from './grade-select.styles';

const GRADES = [
  {
    level: 9,
    title: 'Grade 9',
    description: 'Secondary School\nYear 1',
    badgeColor: '#2563EB',
  },
  {
    level: 10,
    title: 'Grade 10',
    description: 'Secondary School\nYear 2',
    badgeColor: '#059669',
  },
  {
    level: 11,
    title: 'Grade 11',
    description: 'Preparatory School\nStream Selection',
    badgeColor: '#7C3AED',
  },
  {
    level: 12,
    title: 'Grade 12',
    description: 'University Entrance\nPreparation',
    badgeColor: '#F59E0B',
  },
];

const STREAMS: {
  value: StreamType;
  title: string;
  description: string;
  icon: string;
  color: string;
}[] = [
  {
    value: 'NATURAL_SCIENCE',
    title: 'Natural Science',
    description: 'Physics, Chemistry, Biology, Advanced Mathematics',
    icon: '🔬',
    color: '#059669',
  },
  {
    value: 'SOCIAL_SCIENCE',
    title: 'Social Science',
    description: 'Geography, History, Economics, Social Mathematics',
    icon: '🌍',
    color: '#2563EB',
  },
];

export default function GradeSelectScreen() {
  const { theme } = useThemeStore();
  const styles = React.useMemo(() => createGradeSelectStyles(theme), [theme]);

  const {
    selectedGrade: initialGrade,
    selectedStream: initialStream,
    setSelectedGrade: saveGrade,
    setSelectedStream: saveStream,
    setOnboardingCompleted,
  } = useAppStore();

  const [selectedGrade, setSelectedGrade] = useState<number | null>(initialGrade ?? 9);
  const [selectedStream, setSelectedStream] = useState<StreamType>(
    initialStream && initialStream !== 'GENERAL' ? initialStream : 'NATURAL_SCIENCE'
  );

  const isStreamRequired = selectedGrade !== null && selectedGrade >= 11;

  const handleFinish = () => {
    if (!selectedGrade) return;

    saveGrade(selectedGrade);
    if (isStreamRequired) {
      saveStream(selectedStream);
    } else {
      saveStream('GENERAL');
    }

    setOnboardingCompleted(true);
    router.replace('/(tabs)');
  };

  return (
    <ScreenContainer>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.stepBadge}>
            <Text style={styles.stepBadgeText}>Curriculum Setup</Text>
          </View>
          <Text style={styles.title}>What grade are you studying in?</Text>
          <Text style={styles.subtitle}>
            Eduvanta tailors your lessons, question bank, and AI tutor directly to your curriculum.
          </Text>
        </View>

        {/* Grade Selection */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Select Grade</Text>
          <Text style={styles.sectionHint}>Ethiopian Curriculum</Text>
        </View>

        <View style={styles.gradeGrid}>
          {GRADES.map((g) => {
            const isSelected = selectedGrade === g.level;
            return (
              <Pressable
                key={g.level}
                style={[
                  styles.gradeCard,
                  isSelected && styles.gradeCardSelected,
                ]}
                onPress={() => setSelectedGrade(g.level)}
                accessibilityRole="radio"
                accessibilityState={{ selected: isSelected }}
                accessibilityLabel={`Grade ${g.level}`}
              >
                <View style={styles.gradeCardHeader}>
                  <View
                    style={[
                      styles.gradeNumberBadge,
                      { backgroundColor: `${g.badgeColor}20` },
                    ]}
                  >
                    <Text
                      style={[styles.gradeNumberText, { color: g.badgeColor }]}
                    >
                      {g.level}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.radioCircle,
                      isSelected && styles.radioCircleSelected,
                    ]}
                  >
                    {isSelected && <View style={styles.radioInner} />}
                  </View>
                </View>

                <Text style={styles.gradeCardTitle}>{g.title}</Text>
                <Text style={styles.gradeCardDesc}>{g.description}</Text>
              </Pressable>
            );
          })}
        </View>

        {/* Stream Selection (only shown for Grades 11 and 12) */}
        {isStreamRequired && (
          <View style={styles.streamContainer}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Choose Your Stream</Text>
              <Text style={styles.sectionHint}>Grades 11 & 12</Text>
            </View>

            {STREAMS.map((s) => {
              const isSelected = selectedStream === s.value;
              return (
                <Pressable
                  key={s.value}
                  style={[
                    styles.streamCard,
                    isSelected && styles.streamCardSelected,
                  ]}
                  onPress={() => setSelectedStream(s.value)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: isSelected }}
                  accessibilityLabel={s.title}
                >
                  <View
                    style={[
                      styles.streamIconContainer,
                      { backgroundColor: `${s.color}20` },
                    ]}
                  >
                    <Text style={styles.streamIconText}>{s.icon}</Text>
                  </View>

                  <View style={styles.streamTextContainer}>
                    <Text style={styles.streamTitle}>{s.title}</Text>
                    <Text style={styles.streamSubtitle}>{s.description}</Text>
                  </View>

                  <View
                    style={[
                      styles.radioCircle,
                      isSelected && { borderColor: theme.colors.secondary },
                    ]}
                  >
                    {isSelected && (
                      <View
                        style={[
                          styles.radioInner,
                          { backgroundColor: theme.colors.secondary },
                        ]}
                      />
                    )}
                  </View>
                </Pressable>
              );
            })}
          </View>
        )}

        {/* Action Button & Note */}
        <View style={styles.actionSection}>
          <AppButton
            title="Save & Enter Eduvanta"
            onPress={handleFinish}
            variant="primary"
            size="lg"
            disabled={!selectedGrade}
          />
          <Text style={styles.privacyNote}>
            You can change your grade and stream at any time from your Profile settings.
          </Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
