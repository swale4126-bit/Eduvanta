// Virtual Laboratories & STEM Simulations Catalog Screen
// Module: Step 6 Virtual Laboratories

import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, Pressable, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { useThemeStore } from '../../src/store/useThemeStore';
import { curriculumApi, VirtualLabItem } from '../../src/services/api/curriculumApi';
import { createLabsIndexStyles } from './index.styles';

export default function VirtualLabsIndexScreen() {
  const { theme } = useThemeStore();
  const styles = useMemo(() => createLabsIndexStyles(theme), [theme]);

  // Discipline filter: 'ALL' | 'NATURAL' | 'SOCIAL'
  const [selectedDiscipline, setSelectedDiscipline] = useState<'ALL' | 'NATURAL' | 'SOCIAL'>('ALL');

  const { data: labs, isLoading } = useQuery({
    queryKey: ['virtualLabsList'],
    queryFn: () => curriculumApi.getVirtualLabs(),
  });

  const filteredLabs = useMemo(() => {
    if (!labs) return [];
    if (selectedDiscipline === 'ALL') return labs;
    if (selectedDiscipline === 'NATURAL') {
      return labs.filter((l) => ['Physics', 'Chemistry', 'Biology'].some((name) => l.subject.name.includes(name)));
    }
    if (selectedDiscipline === 'SOCIAL') {
      return labs.filter((l) => ['Economics', 'Geography', 'History'].some((name) => l.subject.name.includes(name)));
    }
    return labs;
  }, [labs, selectedDiscipline]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable
          style={styles.backButton}
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <Text style={styles.backButtonText}>← Back</Text>
        </Pressable>

        <Text style={styles.headerTitle}>Virtual Laboratories</Text>

        <View style={{ width: 44 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Banner */}
        <View style={styles.bannerCard}>
          <View style={styles.bannerBadge}>
            <Text style={styles.bannerBadgeText}>Scientifically Validated</Text>
          </View>
          <Text style={styles.bannerTitle}>Interactive Learning Labs</Text>
          <Text style={styles.bannerDescription}>
            Explore official Ethiopian textbook experiments in a virtual environment. Adjust variables, test hypotheses, and verify scientific laws with real-time feedback.
          </Text>
        </View>

        {/* Discipline Filters */}
        <View style={styles.filterChipsRow}>
          {[
            { id: 'ALL', label: 'All Labs' },
            { id: 'NATURAL', label: 'Natural Science (STEM)' },
            { id: 'SOCIAL', label: 'Social Science (Economics)' },
          ].map((item) => (
            <Pressable
              key={item.id}
              style={[styles.filterChip, selectedDiscipline === item.id && styles.filterChipActive]}
              onPress={() => setSelectedDiscipline(item.id as any)}
            >
              <Text style={[styles.filterChipText, selectedDiscipline === item.id && styles.filterChipTextActive]}>
                {item.label}
              </Text>
            </Pressable>
          ))}
        </View>

        {isLoading ? (
          <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginTop: 40 }} />
        ) : (
          filteredLabs.map((lab: VirtualLabItem) => {
            const isNatural = ['Physics', 'Chemistry', 'Biology'].some((n) => lab.subject.name.includes(n));
            const badgeColor = isNatural ? '#4F46E5' : '#D97706';

            return (
              <Pressable
                key={lab.id}
                style={styles.labCard}
                onPress={() => router.push(`/labs/${lab.id}` as any)}
                accessibilityRole="button"
              >
                <View style={styles.labCardHeader}>
                  <View style={[styles.disciplineBadge, { backgroundColor: lab.subject.colorHex || badgeColor }]}>
                    <Text style={styles.disciplineBadgeText}>
                      {lab.subject.name} • {lab.subject.grade?.name || 'Secondary'}
                    </Text>
                  </View>

                  <View style={styles.verifiedBadge}>
                    <Text style={{ fontSize: 10 }}>✓</Text>
                    <Text style={styles.verifiedText}>Validated</Text>
                  </View>
                </View>

                <Text style={styles.labTitle}>{lab.title}</Text>
                <Text style={styles.labDesc} numberOfLines={2}>{lab.description}</Text>

                <View style={styles.labCardFooter}>
                  <Text style={styles.topicLinkText} numberOfLines={1}>
                    📚 {lab.topic?.title || 'Core Textbook Concept'}
                  </Text>

                  <View style={styles.launchPill}>
                    <Text style={styles.launchPillText}>Launch Lab →</Text>
                  </View>
                </View>
              </Pressable>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
