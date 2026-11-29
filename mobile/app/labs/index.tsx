// Virtual Laboratories & Practical Learning Catalog Hub
// Module: Step 6 Virtual Laboratories & Textbook Practical Learning System
// Aligned with Ethiopian MoE Secondary Curriculum (Grades 9–12)

import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  ActivityIndicator,
  TouchableOpacity,
  Modal,
  TextInput,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { useThemeStore } from '../../src/store/useThemeStore';
import {
  curriculumApi,
  PracticalActivityItem,
} from '../../src/services/api/curriculumApi';
import { VoicePlayer } from '../../src/components/common/VoicePlayer';
import { createLabsIndexStyles } from './index.styles';

// ============================================================================
// OFFICIAL ETHIOPIAN MOE CURRICULUM CHAPTERS (GRADES 9–12)
// ============================================================================
const CURRICULUM_UNITS: Record<string, { number: number; title: string }[]> = {
  '9-Physics': [
    { number: 1, title: 'Physics and Human Society' },
    { number: 2, title: 'Physical Quantities and Measurement' },
    { number: 3, title: 'Motion in a Straight Line' },
    { number: 4, title: 'Force and Newton’s Laws of Motion' },
    { number: 5, title: 'Work, Energy and Power' },
    { number: 6, title: 'Simple Machines' },
    { number: 7, title: 'Temperature and Heat' },
  ],
  '9-Chemistry': [
    { number: 1, title: 'Chemistry and Its Importance' },
    { number: 2, title: 'Measurements and Scientific Methods' },
    { number: 3, title: 'Structure of the Atom' },
    { number: 4, title: 'Periodic Classification of Elements' },
    { number: 5, title: 'Chemical Bonding' },
  ],
  '9-Biology': [
    { number: 1, title: 'Introduction to Biology' },
    { number: 2, title: 'Characteristics and Classification of Organisms' },
    { number: 3, title: 'Cells' },
    { number: 4, title: 'Reproduction' },
    { number: 5, title: 'Human Health, Nutrition and Diseases' },
    { number: 6, title: 'Ecology' },
  ],
  '10-Physics': [
    { number: 1, title: 'Vector Quantities' },
    { number: 2, title: 'Motion in Two Dimensions' },
    { number: 3, title: 'Electromagnetism and Static Electricity' },
    { number: 4, title: 'Heat and Thermodynamics' },
  ],
  '10-Chemistry': [
    { number: 1, title: 'Chemical Reactions and Stoichiometry' },
    { number: 2, title: 'Solutions' },
    { number: 3, title: 'Important Inorganic Compounds' },
    { number: 4, title: 'Energy Changes and Electrochemistry' },
    { number: 5, title: 'Metals and Non-Metals' },
    { number: 6, title: 'Hydrocarbons and Their Natural Sources' },
  ],
  '10-Biology': [
    { number: 1, title: 'Sub-fields of Biology' },
    { number: 2, title: 'Plants' },
    { number: 3, title: 'Biochemical Molecules' },
    { number: 4, title: 'Cell Reproduction' },
    { number: 5, title: 'Human Biology and Health' },
  ],
  '11-Physics': [
    { number: 1, title: 'Physics and Human Society' },
    { number: 2, title: 'Vectors' },
    { number: 3, title: 'Motion in One and Two Dimensions' },
    { number: 4, title: 'Dynamics and Gravitation' },
    { number: 5, title: 'Work, Energy and Power' },
    { number: 6, title: 'Rotational Motion' },
  ],
  '11-Chemistry': [
    { number: 1, title: 'Atomic Structure and Periodic Properties' },
    { number: 2, title: 'Chemical Bonding and Structure' },
    { number: 3, title: 'Physical States of Matter' },
    { number: 4, title: 'Chemical Kinetics' },
    { number: 5, title: 'Chemical Equilibrium' },
  ],
  '11-Biology': [
    { number: 1, title: 'Biology and Technology' },
    { number: 2, title: 'Animals (Behavior and Homeostasis)' },
    { number: 3, title: 'Enzymes and Cellular Metabolism' },
    { number: 4, title: 'Genetics and Evolution' },
    { number: 5, title: 'Human Anatomy and Physiology' },
  ],
  '12-Physics': [
    { number: 1, title: 'Application of Physics in Other Fields' },
    { number: 2, title: 'Two-Dimensional Motion' },
    { number: 3, title: 'Fluid Mechanics' },
    { number: 4, title: 'Electromagnetism' },
    { number: 5, title: 'Electronics and Modern Physics' },
  ],
  '12-Chemistry': [
    { number: 1, title: 'Acid-Base Equilibria' },
    { number: 2, title: 'Electrochemistry' },
    { number: 3, title: 'Industrial Chemistry' },
    { number: 4, title: 'Polymers' },
    { number: 5, title: 'Introduction to Environmental Chemistry' },
  ],
  '12-Biology': [
    { number: 1, title: 'Applications of Biology in Day-to-Day Life' },
    { number: 2, title: 'Energy Transformation (Photosynthesis & Respiration)' },
    { number: 3, title: 'Genetics, Biotechnology and Molecular Biology' },
    { number: 4, title: 'Ecology and Conservation of Natural Resources' },
  ],
};

const SUBJECTS_CONFIG = [
  { name: 'Physics', icon: '⚛️', color: '#4F46E5', bg: '#EEF2FF', border: '#C7D2FE' },
  { name: 'Chemistry', icon: '🧪', color: '#EC4899', bg: '#FDF2F8', border: '#FBCFE8' },
  { name: 'Biology', icon: '🔬', color: '#10B981', bg: '#ECFDF5', border: '#A7F3D0' },
];

// ============================================================================
// VERIFIED INTERACTIVE VIRTUAL LABORATORIES & SIMULATION ENGINES
// ============================================================================
export interface FeaturedLabItem {
  id: string;
  workbenchLabId: string;
  gradeLevels: number[];
  subject: 'Physics' | 'Chemistry' | 'Biology';
  title: string;
  badge: string;
  curriculumRef: string;
  description: string;
  apparatus: string[];
  icon: string;
  color: string;
  bg: string;
  border: string;
}

const FEATURED_LABS: FeaturedLabItem[] = [
  // 1. Chemistry: Conservation of Mass (Exp 3.1)
  {
    id: 'feat-chem-conservation-mass',
    workbenchLabId: 'lab-reaction-mass',
    gradeLevels: [9, 10, 11, 12],
    subject: 'Chemistry',
    title: 'Experiment 3.1: Conservation of Mass & Precipitation',
    badge: '3D Chemical Workbench',
    curriculumRef: 'Grade 9 Unit 3 (Exp 3.1) • Grade 10 Unit 1 (Stoichiometry)',
    description:
      'Tilt flask to mix silver nitrate and dilute hydrochloric acid on digital electronic balance. Observe white AgCl precipitate and test open vs sealed stopper to verify mass conservation.',
    apparatus: ['Digital Electronic Balance', 'Conical Flask (100 mL)', 'Suspended Test Tube', 'AgNO₃ & Dilute HCl', 'Rubber Stopper'],
    icon: '⚗️',
    color: '#EC4899',
    bg: '#FDF2F8',
    border: '#FBCFE8',
  },

  // 2. Chemistry: Acid-Base Neutralization Titration (Exp 1.1)
  {
    id: 'feat-chem-titration',
    workbenchLabId: 'lab-titration',
    gradeLevels: [9, 10, 11, 12],
    subject: 'Chemistry',
    title: 'Acid-Base Neutralization Titration & pH Curve Studio',
    badge: 'Quantitative Titration Lab',
    curriculumRef: 'Grade 10 Unit 3 • Grade 12 Unit 1 (Exp 1.1)',
    description:
      'Dispense 0.1 M NaOH titrant drop-by-drop into hydrochloric acid with phenolphthalein indicator. Watch color transition to pink and trace the steep sigmoidal pH curve at equivalence.',
    apparatus: ['50 mL Precision Burette', 'Erlenmeyer Flask', 'Phenolphthalein Indicator', '0.1 M NaOH & HCl Solutions'],
    icon: '🧪',
    color: '#E11D48',
    bg: '#FFF1F2',
    border: '#FECDD3',
  },

  // 3. Biology: Compound Light Microscope & Cell Biology (Act 3.1)
  {
    id: 'feat-bio-microscope',
    workbenchLabId: 'lab-microscope',
    gradeLevels: [9, 10, 11, 12],
    subject: 'Biology',
    title: 'Compound Light Microscope & Cell Biology Studio',
    badge: 'Optical Microscope Workbench',
    curriculumRef: 'Grade 9 Unit 3 (Act 3.1) • Grade 10 Unit 2 (Plants)',
    description:
      'Operate an optical microscope: adjust coarse and fine focus knobs, rotate 4x/10x/40x turret, and examine stained plant cell walls, animal cell membranes, and nuclei.',
    apparatus: ['Compound Light Microscope', 'Prepared Slides (Onion & Cheek Cells)', 'Iodine & Methylene Blue Stains', 'Focus Knobs'],
    icon: '🔬',
    color: '#10B981',
    bg: '#ECFDF5',
    border: '#A7F3D0',
  },

  // 4. Biology: Enzyme Catalysis & Reaction Kinetics (Act 3.1)
  {
    id: 'feat-bio-enzyme',
    workbenchLabId: 'lab-enzyme',
    gradeLevels: [9, 10, 11, 12],
    subject: 'Biology',
    title: 'Enzyme Catalysis & Reaction Kinetics Lab',
    badge: 'Biochemical Kinetics Simulator',
    curriculumRef: 'Grade 10 Unit 3 • Grade 11 Unit 3 (Act 3.1) • Grade 12 Unit 2',
    description:
      'Simulate catalase breakdown of hydrogen peroxide (H₂O₂). Adjust temperature (0–80°C) and buffer pH (2–12) to observe reaction velocity and thermal denaturation.',
    apparatus: ['Catalase Enzyme Extract', '3% Hydrogen Peroxide (H₂O₂)', 'Water Bath (0–80°C)', 'pH Buffer Solutions'],
    icon: '🧬',
    color: '#059669',
    bg: '#F0FDF4',
    border: '#BBF7D0',
  },

  // 5. Physics: Vernier Caliper & Precision Measurement (Act 2.6)
  {
    id: 'feat-phy-vernier',
    workbenchLabId: 'lab-vernier',
    gradeLevels: [9, 10, 11, 12],
    subject: 'Physics',
    title: 'Vernier Caliper Precision Measurement Workbench',
    badge: 'Precision Measurement Workbench',
    curriculumRef: 'Grade 9 Unit 2 (Act 2.6) • Grade 11 Unit 2',
    description:
      'Slide the vernier caliper jaw to measure cylinder diameter, sphere radius, and beaker depth with 0.1 mm precision. Master main and vernier scale coincidence reading.',
    apparatus: ['Standard Vernier Caliper (0.1 mm)', 'Solid Metal Cylinder', 'Steel Sphere', 'Hollow Glass Beaker'],
    icon: '📏',
    color: '#2563EB',
    bg: '#EFF6FF',
    border: '#BFDBFE',
  },

  // 6. Physics: Electric Circuits & Ohm’s Law (Act 4.5)
  {
    id: 'feat-phy-circuit',
    workbenchLabId: 'lab-circuit',
    gradeLevels: [9, 10, 11, 12],
    subject: 'Physics',
    title: 'Electric Circuits & Ohm’s Law Interactive Workbench',
    badge: 'DC Circuit Workbench',
    curriculumRef: 'Grade 10 Unit 3 (Act 4.5) • Grade 12 Unit 4',
    description:
      'Construct a closed direct-current circuit. Vary voltage from 1V to 24V, change resistance, watch the incandescent bulb glow, and verify Ohm’s Law V = IR.',
    apparatus: ['DC Power Supply (1–24V)', 'Resistors (10–1000 Ω)', 'Digital Ammeter & Voltmeter', 'Incandescent Bulb & Leads'],
    icon: '⚡',
    color: '#4F46E5',
    bg: '#EEF2FF',
    border: '#C7D2FE',
  },

  // 7. Physics: Simple Pendulum & Gravitational Acceleration (Act 6.2)
  {
    id: 'feat-phy-pendulum',
    workbenchLabId: 'lab-pendulum',
    gradeLevels: [9, 10, 11, 12],
    subject: 'Physics',
    title: 'Simple Harmonic Motion: Pendulum Studio',
    badge: 'Harmonic Motion Simulation',
    curriculumRef: 'Grade 9 Unit 6 (Act 6.2) • Grade 10 Unit 2 • Grade 11 Unit 4',
    description:
      'Adjust string length and select planetary gravity (Earth, Moon, Mars, Jupiter). Release bob from angle θ to measure oscillation period T = 2π√(L/g).',
    apparatus: ['Pendulum Bob (Lead/Brass)', 'Inextensible Thread (1.5 m)', 'Clamp Stand & Boss Head', 'Digital Stopwatch (0.01s)'],
    icon: '⏱️',
    color: '#7C3AED',
    bg: '#F5F3FF',
    border: '#DDD6FE',
  },
];

const FORMAT_CONFIG: Record<
  string,
  { label: string; icon: keyof typeof Ionicons.glyphMap; color: string; bg: string }
> = {
  ALL: { label: 'All Activities', icon: 'apps-outline', color: '#1E293B', bg: '#F1F5F9' },
  VIRTUAL_WORKBENCH: { label: 'Virtual Workbenches', icon: 'flask-outline', color: '#4F46E5', bg: '#EEF2FF' },
  INTERACTIVE_SIMULATION: { label: 'Interactive Simulations', icon: 'hardware-chip-outline', color: '#0284C7', bg: '#F0F9FF' },
  SCIENTIFIC_ANIMATION: { label: 'Scientific Animations', icon: 'film-outline', color: '#D97706', bg: '#FFFBEB' },
  INTERACTIVE_DIAGRAM: { label: 'Interactive Diagrams', icon: 'git-network-outline', color: '#059669', bg: '#ECFDF5' },
  INTERACTIVE_MEASUREMENT: { label: 'Measurements & Tools', icon: 'speedometer-outline', color: '#2563EB', bg: '#EFF6FF' },
  GUIDED_INVESTIGATION: { label: 'Guided Investigations', icon: 'document-text-outline', color: '#475569', bg: '#F8FAFC' },
  CLASSROOM_DEMONSTRATION: { label: 'Teacher Demonstrations', icon: 'easel-outline', color: '#7C3AED', bg: '#F5F3FF' },
  DATA_OBSERVATION: { label: 'Data & Observations', icon: 'analytics-outline', color: '#0D9488', bg: '#F0FDFA' },
  FIELDWORK: { label: 'Fieldwork & Projects', icon: 'leaf-outline', color: '#15803D', bg: '#F0FDF4' },
};

export default function VirtualLabsIndexScreen() {
  const { theme } = useThemeStore();
  const styles = useMemo(() => createLabsIndexStyles(theme), [theme]);

  // Level 1: Selected Grade (9, 10, 11, 12)
  const [selectedGrade, setSelectedGrade] = useState<number>(9);

  // Level 2: Selected Subject (Physics, Chemistry, Biology)
  const [selectedSubject, setSelectedSubject] = useState<string>('Chemistry');

  // Primary View Mode: 'VIRTUAL_LABS' (Featured Interactive Workbenches) vs 'CURRICULUM_ACTIVITIES'
  const [viewMode, setViewMode] = useState<'VIRTUAL_LABS' | 'CURRICULUM_ACTIVITIES'>('VIRTUAL_LABS');

  // Level 3: Selected Chapter ('ALL' or specific unit number)
  const [selectedChapterNumber, setSelectedChapterNumber] = useState<number | 'ALL'>('ALL');

  // Level 4: Selected Learning Format ('ALL' or specific format)
  const [selectedFormat, setSelectedFormat] = useState<string>('ALL');

  // Search keyword filter
  const [searchQuery, setSearchQuery] = useState('');

  // Selected practical activity for detail modal
  const [selectedActivity, setSelectedActivity] = useState<PracticalActivityItem | null>(null);

  // Query authentic practical activities from curriculumApi
  const { data: activitiesData, isLoading: isLoadingActivities } = useQuery({
    queryKey: [
      'practicalActivities',
      selectedGrade,
      selectedSubject,
      selectedChapterNumber,
      selectedFormat,
      searchQuery,
    ],
    queryFn: () =>
      curriculumApi.getPracticalActivities({
        gradeLevel: selectedGrade,
        subject: selectedSubject,
        chapterNumber: selectedChapterNumber === 'ALL' ? undefined : selectedChapterNumber,
        format: selectedFormat === 'ALL' ? undefined : selectedFormat,
        search: searchQuery.trim() || undefined,
        limit: 100,
      }),
  });

  const allItems = activitiesData?.items || [];

  // Units list for current Grade + Subject
  const currentUnits = useMemo(() => {
    const key = `${selectedGrade}-${selectedSubject}`;
    return CURRICULUM_UNITS[key] || [];
  }, [selectedGrade, selectedSubject]);

  // Featured Interactive Labs for currently selected Grade & Subject
  const currentFeaturedLabs = useMemo(() => {
    return FEATURED_LABS.filter(
      (lab) => lab.subject === selectedSubject && lab.gradeLevels.includes(selectedGrade)
    );
  }, [selectedGrade, selectedSubject]);

  // Available learning formats in current subject & chapter
  const availableFormats = useMemo(() => {
    const set = new Set<string>();
    allItems.forEach((a) => {
      if (a.learningFormat) set.add(a.learningFormat);
    });
    return ['ALL', ...Array.from(set)];
  }, [allItems]);

  // Change grade handler
  const handleSelectGrade = (grade: number) => {
    setSelectedGrade(grade);
    setSelectedChapterNumber('ALL');
    setSelectedFormat('ALL');
  };

  // Change subject handler
  const handleSelectSubject = (subject: string) => {
    setSelectedSubject(subject);
    setSelectedChapterNumber('ALL');
    setSelectedFormat('ALL');
  };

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

        <Text style={styles.headerTitle}>Practical Learning Hub</Text>

        <View style={{ width: 44 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Hero Banner */}
        <View style={styles.bannerCard}>
          <View style={styles.bannerBadge}>
            <Text style={styles.bannerBadgeText}>Ethiopian MoE Curriculum</Text>
          </View>
          <Text style={styles.bannerTitle}>Virtual Practical Learning System</Text>
          <Text style={styles.bannerDescription}>
            Authentic textbook experiments, interactive workbenches, and scientific investigations for Grades 9–12.
          </Text>
        </View>

        {/* Step 1: Grade Selection (Level 1) */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>1. Select Grade</Text>
          <Text style={styles.sectionMeta}>Secondary Curriculum</Text>
        </View>

        <View style={styles.gradeTabsContainer}>
          {[9, 10, 11, 12].map((grade) => {
            const isActive = selectedGrade === grade;
            return (
              <TouchableOpacity
                key={grade}
                style={[styles.gradeTab, isActive && styles.gradeTabActive]}
                onPress={() => handleSelectGrade(grade)}
                activeOpacity={0.7}
              >
                <Text style={[styles.gradeTabText, isActive && styles.gradeTabTextActive]}>
                  Grade {grade}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Step 2: Subject Cards (Level 2) */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>2. Choose Subject</Text>
          <Text style={styles.sectionMeta}>Science Disciplines</Text>
        </View>

        <View style={styles.subjectCardsRow}>
          {SUBJECTS_CONFIG.map((subj) => {
            const isActive = selectedSubject === subj.name;
            return (
              <TouchableOpacity
                key={subj.name}
                style={[
                  styles.subjectCard,
                  isActive && {
                    borderColor: subj.color,
                    backgroundColor: subj.bg,
                  },
                ]}
                onPress={() => handleSelectSubject(subj.name)}
                activeOpacity={0.7}
              >
                <View style={[styles.subjectIconContainer, { backgroundColor: `${subj.color}15` }]}>
                  <Text style={styles.subjectIconText}>{subj.icon}</Text>
                </View>
                <Text
                  style={[
                    styles.subjectTitle,
                    isActive && { color: subj.color, fontWeight: '800' },
                  ]}
                >
                  {subj.name}
                </Text>
                <Text style={styles.subjectMeta}>Grade {selectedGrade}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* View Mode Switcher: Virtual Labs vs Textbook Activities */}
        <View style={styles.viewModeSwitcher}>
          <TouchableOpacity
            style={[
              styles.viewModeTab,
              viewMode === 'VIRTUAL_LABS' && styles.viewModeTabActive,
            ]}
            onPress={() => setViewMode('VIRTUAL_LABS')}
            activeOpacity={0.7}
          >
            <Ionicons
              name="flash"
              size={15}
              color={viewMode === 'VIRTUAL_LABS' ? '#4F46E5' : '#64748B'}
            />
            <Text
              style={[
                styles.viewModeTabText,
                viewMode === 'VIRTUAL_LABS' && styles.viewModeTabTextActive,
              ]}
            >
              Interactive Labs ({currentFeaturedLabs.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.viewModeTab,
              viewMode === 'CURRICULUM_ACTIVITIES' && styles.viewModeTabActive,
            ]}
            onPress={() => setViewMode('CURRICULUM_ACTIVITIES')}
            activeOpacity={0.7}
          >
            <Ionicons
              name="book-outline"
              size={15}
              color={viewMode === 'CURRICULUM_ACTIVITIES' ? '#0F172A' : '#64748B'}
            />
            <Text
              style={[
                styles.viewModeTabText,
                viewMode === 'CURRICULUM_ACTIVITIES' && styles.viewModeTabTextActive,
              ]}
            >
              Textbook Activities ({allItems.length})
            </Text>
          </TouchableOpacity>
        </View>

        {/* ================================================================= */}
        {/* VIEW MODE 1: FEATURED INTERACTIVE VIRTUAL LABORATORIES */}
        {/* ================================================================= */}
        {viewMode === 'VIRTUAL_LABS' && (
          <View style={styles.featuredSectionContainer}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                ⚡ Grade {selectedGrade} {selectedSubject} Workbenches
              </Text>
              <Text style={styles.sectionMeta}>3D Simulations</Text>
            </View>

            {currentFeaturedLabs.map((lab) => (
              <View
                key={lab.id}
                style={[
                  styles.featuredLabCard,
                  { borderColor: lab.border },
                ]}
              >
                <View style={styles.featuredLabCardTop}>
                  <View style={[styles.featuredIconCircle, { backgroundColor: lab.bg }]}>
                    <Text style={styles.featuredIconEmoji}>{lab.icon}</Text>
                  </View>

                  <View style={styles.featuredMetaColumn}>
                    <View style={styles.featuredBadgeRow}>
                      <View style={[styles.featuredBadgePill, { backgroundColor: lab.bg }]}>
                        <Text style={[styles.featuredBadgePillText, { color: lab.color }]}>
                          {lab.badge}
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.featuredCurriculumRef}>{lab.curriculumRef}</Text>
                    <Text style={styles.featuredLabTitle}>{lab.title}</Text>
                  </View>
                </View>

                <Text style={styles.featuredLabDescription}>{lab.description}</Text>

                {/* Apparatus chips */}
                <View style={styles.featuredApparatusContainer}>
                  {lab.apparatus.map((app, idx) => (
                    <View key={idx} style={styles.featuredApparatusPill}>
                      <Text style={styles.featuredApparatusText}>• {app}</Text>
                    </View>
                  ))}
                </View>

                {/* Direct Launch Button */}
                <TouchableOpacity
                  style={[styles.featuredLaunchButton, { backgroundColor: lab.color }]}
                  onPress={() => router.push(`/labs/${lab.workbenchLabId}` as any)}
                  activeOpacity={0.8}
                >
                  <Ionicons name="flash" size={16} color="#FFFFFF" />
                  <Text style={styles.featuredLaunchButtonText}>
                    Launch Interactive Workbench ⚡
                  </Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}

        {/* ================================================================= */}
        {/* VIEW MODE 2: TEXTBOOK CURRICULUM ACTIVITIES */}
        {/* ================================================================= */}
        {viewMode === 'CURRICULUM_ACTIVITIES' && (
          <>
            {/* Step 3: Chapter / Unit Filter (Level 3) */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Chapters & Units</Text>
              <Text style={styles.sectionMeta}>
                {selectedChapterNumber === 'ALL'
                  ? 'All Units'
                  : `Unit ${selectedChapterNumber}`}
              </Text>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.chapterScrollContainer}
            >
              <TouchableOpacity
                style={[
                  styles.chapterPill,
                  selectedChapterNumber === 'ALL' && styles.chapterPillActive,
                ]}
                onPress={() => setSelectedChapterNumber('ALL')}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.chapterPillText,
                    selectedChapterNumber === 'ALL' && styles.chapterPillTextActive,
                  ]}
                >
                  All Units
                </Text>
              </TouchableOpacity>

              {currentUnits.map((u) => {
                const isUnitActive = selectedChapterNumber === u.number;
                return (
                  <TouchableOpacity
                    key={u.number}
                    style={[
                      styles.chapterPill,
                      isUnitActive && styles.chapterPillActive,
                    ]}
                    onPress={() => setSelectedChapterNumber(u.number)}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.chapterPillText,
                        isUnitActive && styles.chapterPillTextActive,
                      ]}
                    >
                      Unit {u.number}: {u.title}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {/* Search Bar */}
            <View style={styles.searchContainer}>
              <Ionicons name="search" size={18} color="#94A3B8" />
              <TextInput
                style={styles.searchInput}
                placeholder={`Search ${selectedSubject} activities...`}
                placeholderTextColor="#94A3B8"
                value={searchQuery}
                onChangeText={setSearchQuery}
                returnKeyType="search"
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery('')}>
                  <Ionicons name="close-circle" size={18} color="#94A3B8" />
                </TouchableOpacity>
              )}
            </View>

            {/* Step 4: Learning Format Filter (Level 4) */}
            {availableFormats.length > 1 && (
              <View style={{ marginBottom: 12 }}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Learning Format</Text>
                  <Text style={styles.sectionMeta}>{allItems.length} Activities</Text>
                </View>

                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={styles.formatScrollContainer}
                >
                  {availableFormats.map((fmtKey) => {
                    const cfg = FORMAT_CONFIG[fmtKey] || {
                      label: fmtKey.replace(/_/g, ' '),
                      icon: 'flask-outline',
                      color: '#475569',
                      bg: '#F8FAFC',
                    };
                    const isFormatActive = selectedFormat === fmtKey;

                    return (
                      <TouchableOpacity
                        key={fmtKey}
                        style={[
                          styles.formatChip,
                          isFormatActive && styles.formatChipActive,
                        ]}
                        onPress={() => setSelectedFormat(fmtKey)}
                        activeOpacity={0.7}
                      >
                        <Ionicons
                          name={cfg.icon}
                          size={14}
                          color={isFormatActive ? '#FFFFFF' : cfg.color}
                        />
                        <Text
                          style={[
                            styles.formatChipText,
                            isFormatActive && styles.formatChipTextActive,
                          ]}
                        >
                          {cfg.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>
            )}

            {/* Practical Activities List */}
            {isLoadingActivities ? (
              <ActivityIndicator
                size="large"
                color={theme.colors.primary}
                style={{ marginTop: 40 }}
              />
            ) : allItems.length === 0 ? (
              <View style={{ alignItems: 'center', paddingVertical: 40 }}>
                <Ionicons name="flask-outline" size={48} color="#CBD5E1" />
                <Text
                  style={{
                    fontSize: 15,
                    fontWeight: '600',
                    color: '#64748B',
                    marginTop: 10,
                    textAlign: 'center',
                  }}
                >
                  No practical activities found for this filter.
                </Text>
                <Text
                  style={{
                    fontSize: 13,
                    color: '#94A3B8',
                    marginTop: 4,
                    textAlign: 'center',
                  }}
                >
                  Try selecting "All Units" or clearing your search.
                </Text>
              </View>
            ) : (
              allItems.map((act) => {
                const formatCfg = FORMAT_CONFIG[act.learningFormat] || {
                  label: act.learningFormat?.replace(/_/g, ' ') || 'Practical',
                  icon: 'flask-outline',
                  color: '#475569',
                  bg: '#F8FAFC',
                };

                const hasWorkbench = Boolean(act.workbenchLabId);

                return (
                  <TouchableOpacity
                    key={act.id}
                    style={styles.activityCard}
                    onPress={() => setSelectedActivity(act)}
                    activeOpacity={0.8}
                  >
                    <View style={styles.activityCardHeader}>
                      <View style={styles.codeBadge}>
                        <Text style={styles.codeBadgeText}>{act.activityCode}</Text>
                      </View>

                      <View
                        style={[
                          styles.formatTag,
                          { backgroundColor: formatCfg.bg },
                        ]}
                      >
                        <Ionicons
                          name={formatCfg.icon}
                          size={11}
                          color={formatCfg.color}
                        />
                        <Text
                          style={[
                            styles.formatTagText,
                            { color: formatCfg.color },
                          ]}
                        >
                          {formatCfg.label}
                        </Text>
                      </View>
                    </View>

                    <Text style={styles.activityTitle}>{act.title}</Text>
                    <Text style={styles.activityObjective} numberOfLines={2}>
                      {act.objective}
                    </Text>

                    <View style={styles.activityCardFooter}>
                      <Text style={styles.textbookRefText} numberOfLines={1}>
                        📖 {act.textbookName} • Page {act.pageNumber}
                      </Text>

                      {hasWorkbench ? (
                        <TouchableOpacity
                          style={[styles.actionPill, styles.launchWorkbenchPill]}
                          onPress={() =>
                            router.push(`/labs/${act.workbenchLabId}` as any)
                          }
                        >
                          <Ionicons name="flash" size={12} color="#FFFFFF" />
                          <Text style={[styles.actionPillText, styles.launchWorkbenchPillText]}>
                            Launch Lab ⚡
                          </Text>
                        </TouchableOpacity>
                      ) : (
                        <View style={styles.actionPill}>
                          <Text style={styles.actionPillText}>Guide →</Text>
                        </View>
                      )}
                    </View>
                  </TouchableOpacity>
                );
              })
            )}
          </>
        )}
      </ScrollView>

      {/* Practical Activity Detail Modal with Audio Guidance (VoicePlayer) */}
      <Modal
        visible={!!selectedActivity}
        animationType="slide"
        transparent
        onRequestClose={() => setSelectedActivity(null)}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: 'rgba(0,0,0,0.5)',
            justifyContent: 'flex-end',
          }}
        >
          <View
            style={{
              backgroundColor: '#FFFFFF',
              borderTopLeftRadius: 22,
              borderTopRightRadius: 22,
              padding: 20,
              maxHeight: '85%',
              gap: 12,
            }}
          >
            {selectedActivity && (
              <>
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <View style={{ flex: 1, paddingRight: 8 }}>
                    <Text
                      style={{
                        fontSize: 11,
                        fontWeight: '700',
                        color: '#4F46E5',
                        textTransform: 'uppercase',
                      }}
                    >
                      {selectedActivity.activityCode} • Grade {selectedActivity.gradeLevel}{' '}
                      {selectedActivity.subject}
                    </Text>
                    <Text
                      style={{
                        fontSize: 17,
                        fontWeight: '800',
                        color: '#0F172A',
                        marginTop: 2,
                      }}
                    >
                      {selectedActivity.title}
                    </Text>
                  </View>

                  <TouchableOpacity
                    onPress={() => setSelectedActivity(null)}
                    style={{ padding: 4 }}
                  >
                    <Ionicons name="close-circle" size={26} color="#64748B" />
                  </TouchableOpacity>
                </View>

                {/* Voice Player Audio Guidance for Ethiopian Students */}
                <VoicePlayer
                  compact
                  id={`activity-${selectedActivity.id}`}
                  text={`${selectedActivity.title}. Learning Objective: ${selectedActivity.objective}. Safety precautions: ${selectedActivity.safetyPrecautions?.join('. ')}. Procedure: ${selectedActivity.procedureSummary}`}
                />

                <ScrollView
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={{ gap: 12, paddingBottom: 20 }}
                >
                  {/* Objective */}
                  <View
                    style={{
                      backgroundColor: '#F8FAFC',
                      padding: 12,
                      borderRadius: 10,
                      borderLeftWidth: 3,
                      borderLeftColor: '#4F46E5',
                    }}
                  >
                    <Text style={{ fontSize: 12, fontWeight: '700', color: '#1E293B' }}>
                      Learning Objective:
                    </Text>
                    <Text style={{ fontSize: 13, color: '#334155', marginTop: 2, lineHeight: 18 }}>
                      {selectedActivity.objective}
                    </Text>
                  </View>

                  {/* Safety Precautions */}
                  {selectedActivity.safetyPrecautions &&
                    selectedActivity.safetyPrecautions.length > 0 && (
                      <View
                        style={{
                          backgroundColor: '#FFFBEB',
                          padding: 12,
                          borderRadius: 10,
                          borderLeftWidth: 3,
                          borderLeftColor: '#F59E0B',
                        }}
                      >
                        <Text style={{ fontSize: 12, fontWeight: '700', color: '#92400E' }}>
                          Safety Instructions:
                        </Text>
                        {selectedActivity.safetyPrecautions.map((s, i) => (
                          <Text
                            key={i}
                            style={{ fontSize: 12, color: '#78350F', marginTop: 2, lineHeight: 17 }}
                          >
                            • {s}
                          </Text>
                        ))}
                      </View>
                    )}

                  {/* Required Materials */}
                  {selectedActivity.materialsRequired &&
                    selectedActivity.materialsRequired.length > 0 && (
                      <View
                        style={{
                          backgroundColor: '#F0FDF4',
                          padding: 12,
                          borderRadius: 10,
                          borderLeftWidth: 3,
                          borderLeftColor: '#10B981',
                        }}
                      >
                        <Text style={{ fontSize: 12, fontWeight: '700', color: '#065F46' }}>
                          Apparatus & Materials:
                        </Text>
                        {selectedActivity.materialsRequired.map((mat, i) => (
                          <Text
                            key={i}
                            style={{ fontSize: 12, color: '#047857', marginTop: 2 }}
                          >
                            • {mat}
                          </Text>
                        ))}
                      </View>
                    )}

                  {/* Procedure */}
                  <View>
                    <Text
                      style={{
                        fontSize: 13,
                        fontWeight: '700',
                        color: '#0F172A',
                        marginBottom: 4,
                      }}
                    >
                      Step-by-Step Procedure from Textbook:
                    </Text>
                    <Text
                      style={{ fontSize: 13, color: '#475569', lineHeight: 19 }}
                    >
                      {selectedActivity.procedureSummary}
                    </Text>
                  </View>

                  {/* Expected Observations */}
                  {selectedActivity.expectedObservations && (
                    <View>
                      <Text
                        style={{
                          fontSize: 13,
                          fontWeight: '700',
                          color: '#0F172A',
                          marginBottom: 4,
                        }}
                      >
                        Expected Observations & Data Table:
                      </Text>
                      <Text
                        style={{ fontSize: 13, color: '#475569', lineHeight: 19 }}
                      >
                        {selectedActivity.expectedObservations}
                      </Text>
                    </View>
                  )}

                  {/* Scientific Explanation */}
                  {selectedActivity.scientificExplanation && (
                    <View
                      style={{
                        backgroundColor: '#F1F5F9',
                        padding: 12,
                        borderRadius: 10,
                      }}
                    >
                      <Text
                        style={{ fontSize: 12, fontWeight: '700', color: '#334155' }}
                      >
                        Scientific Principle & Explanation:
                      </Text>
                      <Text
                        style={{ fontSize: 12, color: '#475569', marginTop: 2, lineHeight: 17 }}
                      >
                        {selectedActivity.scientificExplanation}
                      </Text>
                    </View>
                  )}

                  {/* Official Textbook Citation */}
                  <View
                    style={{
                      padding: 10,
                      backgroundColor: '#EFF6FF',
                      borderRadius: 8,
                    }}
                  >
                    <Text
                      style={{ fontSize: 11, color: '#1E40AF', fontWeight: '600' }}
                    >
                      Official Ethiopian MoE Textbook Citation: {selectedActivity.textbookName}{' '}
                      (Original Page {selectedActivity.pageNumber})
                    </Text>
                  </View>

                  {/* Launch Virtual Workbench if simulation template exists */}
                  {selectedActivity.workbenchLabId && (
                    <TouchableOpacity
                      style={{
                        backgroundColor: '#4F46E5',
                        paddingVertical: 14,
                        borderRadius: 12,
                        alignItems: 'center',
                        flexDirection: 'row',
                        justifyContent: 'center',
                        gap: 6,
                        marginTop: 4,
                      }}
                      onPress={() => {
                        const targetId = selectedActivity.workbenchLabId;
                        setSelectedActivity(null);
                        router.push(`/labs/${targetId}` as any);
                      }}
                    >
                      <Ionicons name="flash" size={16} color="#FFFFFF" />
                      <Text
                        style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 14 }}
                      >
                        Open Interactive Workbench Simulation →
                      </Text>
                    </TouchableOpacity>
                  )}
                </ScrollView>
              </>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
