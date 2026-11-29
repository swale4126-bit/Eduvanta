// Teacher Lesson Preparation & Classroom Demonstration Hub
// Module: Step 6 & Master Charter §8 Teacher Support

import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useThemeStore } from '../../src/store/useThemeStore';
import { createTeacherStyles } from './index.styles';

const DEMO_EXPERIMENTS = [
  {
    id: 'lab-pendulum',
    title: 'Simple Pendulum & Gravity Verification',
    subject: 'Physics',
    gradeLevel: 'Grade 9 & 11',
    badgeColor: '#DBEAFE',
    badgeTextColor: '#1D4ED8',
    description:
      'Classroom demonstration of Simple Harmonic Motion, small-angle approximation (T = 2π√(L/g)), and empirical gravity derivation.',
    features: ['Stopwatch Lap Counter', 'Angle Protractor', 'Parameter Lock', 'Planetary Gravity Switch'],
  },
  {
    id: 'lab-circuit',
    title: "Ohm's Law & Circuit Analysis",
    subject: 'Physics',
    gradeLevel: 'Grade 10 & 12',
    badgeColor: '#FEF3C7',
    badgeTextColor: '#B45309',
    description:
      'Demonstrate V = I * R with animated knife switch, ammeter/voltmeter multimeter toggles, and bulb glow heat simulation.',
    features: ['SPST Knife Switch', 'Dual Multimeter Modes', 'Short-Circuit Protection', 'Bulb Glow'],
  },
  {
    id: 'lab-titration',
    title: 'Acid-Base Titration (Neutralization)',
    subject: 'Chemistry',
    gradeLevel: 'Grade 10 & 11',
    badgeColor: '#FCE7F3',
    badgeTextColor: '#BE185D',
    description:
      'Step-by-step titration of 0.1 M HCl with 0.1 M NaOH showing graduated burette stopcock, magnetic stirring, and color change.',
    features: ['Drop-by-Drop Valve', '3 Indicator Droppers', 'Sigmoidal pH Curve', 'Over-Titration Alert'],
  },
  {
    id: 'lab-enzyme',
    title: 'Catalase Enzyme Kinetics & Denaturation',
    subject: 'Biology',
    gradeLevel: 'Grade 9 & 11',
    badgeColor: '#D1FAE5',
    badgeTextColor: '#047857',
    description:
      'Demonstrate biological catalysis of H2O2, water bath temperature regulation, pH buffers, and irreversible thermal denaturation.',
    features: ['Water Bath Heater', 'pH Buffer Regulator', 'Gas Syringe O2 Meter', 'Effervescence Bubbles'],
  },
  {
    id: 'lab-market',
    title: 'Agricultural Market Equilibrium & Ceilings',
    subject: 'Economics',
    gradeLevel: 'Grade 9 & 11',
    badgeColor: '#EDE9FE',
    badgeTextColor: '#6D28D9',
    description:
      'Demonstrate grain supply harvest shocks, consumer holiday demand surges, and government price ceiling shortages in Addis Merkato.',
    features: ['Harvest Shock Scenarios', 'Price Ceiling Policy', 'Visual Waiting Queue', 'Surplus Indicators'],
  },
];

const TEACHER_LESSON_GUIDES = [
  {
    subject: 'Physics',
    grade: 11,
    unit: 'Unit 3: Simple Harmonic Motion',
    periods: 8,
    objectives: 'Derive T = 2π√(L/g) using small angle approximation. Distinguish restored force from inertia.',
    textbookSubjectId: 'sub-physics-11',
  },
  {
    subject: 'Chemistry',
    grade: 11,
    unit: 'Unit 4: Acid-Base Equilibria',
    periods: 10,
    objectives: 'Explain titration curve inflections, calculate equivalence volume using MaVa = MbVb, and explain indicator selection.',
    textbookSubjectId: 'sub-chem-11',
  },
  {
    subject: 'Biology',
    grade: 11,
    unit: 'Unit 1: Enzymes as Biological Catalysts',
    periods: 6,
    objectives: 'Demonstrate lock-and-key vs induced fit models. Illustrate Arrhenius temperature curve and active site denaturation.',
    textbookSubjectId: 'sub-bio-11',
  },
  {
    subject: 'Economics',
    grade: 11,
    unit: 'Unit 2: Theory of Demand & Supply',
    periods: 8,
    objectives: 'Explain market clearing price determination, shifts vs movements along curves, and non-clearing rationing effects.',
    textbookSubjectId: 'sub-econ-11',
  },
];

export default function TeacherPortalScreen() {
  const { theme } = useThemeStore();
  const styles = useMemo(() => createTeacherStyles(theme), [theme]);

  const [selectedGrade, setSelectedGrade] = useState<number | 'ALL'>('ALL');

  const filteredDemos = useMemo(() => {
    if (selectedGrade === 'ALL') return DEMO_EXPERIMENTS;
    return DEMO_EXPERIMENTS.filter((d) => d.gradeLevel.includes(String(selectedGrade)));
  }, [selectedGrade]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <Ionicons name="arrow-back" size={16} color={theme.colors.textPrimary} />
          <Text style={styles.backButtonText}>Back</Text>
        </TouchableOpacity>

        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>Teacher Demonstration Portal</Text>
          <Text style={styles.headerSubtitle}>Classroom Lesson Prep & Projection Mode</Text>
        </View>

        <View style={{ width: 44 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Banner Card */}
        <View style={styles.bannerCard}>
          <View style={styles.bannerBadge}>
            <Text style={styles.bannerBadgeText}>CLASSROOM PRESENTATION READY</Text>
          </View>
          <Text style={styles.bannerTitle}>Interactive Demonstrator</Text>
          <Text style={styles.bannerDesc}>
            Connect your device to a classroom projector or screen. In Teacher Demonstration Mode, step
            progression is paused and parameters can be locked to prevent accidental changes while
            explaining scientific laws.
          </Text>
        </View>

        {/* Section 1: Virtual Workbenches */}
        <Text style={styles.sectionTitle}>Interactive Experiment Demonstrations</Text>
        <Text style={styles.sectionSubtitle}>
          Textbook-aligned virtual equipment ready for projector demonstration
        </Text>

        {/* Grade Filter Row */}
        <View style={styles.gradeFilterRow}>
          {['ALL', 9, 10, 11, 12].map((g) => (
            <TouchableOpacity
              key={String(g)}
              style={[styles.gradePill, selectedGrade === g && styles.gradePillActive]}
              onPress={() => setSelectedGrade(g as any)}
            >
              <Text
                style={[
                  styles.gradePillText,
                  selectedGrade === g && styles.gradePillTextActive,
                ]}
              >
                {g === 'ALL' ? 'All Grades' : `Grade ${g}`}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.demoGrid}>
          {filteredDemos.map((demo) => (
            <View key={demo.id} style={styles.demoCard}>
              <View style={styles.demoCardTop}>
                <View style={[styles.demoBadge, { backgroundColor: demo.badgeColor }]}>
                  <Text style={[styles.demoBadgeText, { color: demo.badgeTextColor }]}>
                    {demo.subject} • {demo.gradeLevel}
                  </Text>
                </View>
              </View>

              <Text style={styles.demoTitle}>{demo.title}</Text>
              <Text style={styles.demoDesc}>{demo.description}</Text>

              <View style={styles.demoFeaturesRow}>
                {demo.features.map((f, i) => (
                  <View key={i} style={styles.featureTag}>
                    <Text style={styles.featureTagText}>✓ {f}</Text>
                  </View>
                ))}
              </View>

              <TouchableOpacity
                style={styles.launchBtn}
                onPress={() =>
                  router.push({
                    pathname: `/labs/${demo.id}` as any,
                  })
                }
              >
                <Ionicons name="play" size={16} color="#ffffff" />
                <Text style={styles.launchBtnText}>Launch Classroom Demonstration</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        {/* Section 2: MoE Teacher Guide Lesson Plans */}
        <Text style={styles.sectionTitle}>MoE Syllabus Lesson Preparation Guides</Text>
        <Text style={styles.sectionSubtitle}>
          Instructional unit objectives, allocated periods, and curriculum chapter references
        </Text>

        {TEACHER_LESSON_GUIDES.map((guide, idx) => (
          <View key={idx} style={styles.guideCard}>
            <View style={styles.guideHeader}>
              <Text style={styles.guideTitle}>
                {guide.subject} (Grade {guide.grade})
              </Text>
              <Text style={{ fontSize: 11, fontWeight: '700', color: theme.colors.textSecondary }}>
                {guide.periods} Teaching Periods
              </Text>
            </View>
            <Text style={styles.guideChapter}>{guide.unit}</Text>
            <Text style={styles.guideSummary}>{guide.objectives}</Text>

            <TouchableOpacity
              style={styles.guideLinkBtn}
              onPress={() => router.push(`/textbook/${guide.textbookSubjectId}` as any)}
            >
              <Text style={styles.guideLinkBtnText}>📖 Open Official Student Textbook Unit →</Text>
            </TouchableOpacity>
          </View>
        ))}

        {/* Section 3: Past National Entrance Exam Classroom Drill Projector */}
        <View style={{ marginTop: 12 }}>
          <Text style={styles.sectionTitle}>Classroom Entrance Exam Drill Projector</Text>
          <Text style={styles.sectionSubtitle}>
            Project real EUEE questions onto the classroom blackboard with step-by-step solution reveals
          </Text>

          <Pressable
            style={[styles.demoCard, { backgroundColor: '#F8FAFC' }]}
            onPress={() =>
              router.push({
                pathname: '/(tabs)/practice',
                params: { tab: 'past_exam' },
              })
            }
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View style={{ width: 44, height: 44, borderRadius: 8, backgroundColor: '#FEF3C7', alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontSize: 22 }}>🏆</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 14, fontWeight: '700', color: '#0F172A' }}>
                  62 National EUEE Examination Papers
                </Text>
                <Text style={{ fontSize: 11, color: '#475569', marginTop: 2 }}>
                  Display authentic 2014–2018 E.C. exam questions for group problem solving & discussion
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#64748B" />
            </View>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
