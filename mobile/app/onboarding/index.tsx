// Onboarding Carousel Screen — Welcome to Eduvanta

import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  Pressable,
  Dimensions,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { router } from 'expo-router';
import { ScreenContainer } from '../../src/components/common/ScreenContainer';
import { AppButton } from '../../src/components/common/AppButton';
import { useThemeStore } from '../../src/store/useThemeStore';
import { createOnboardingStyles } from './index.styles';

const { width } = Dimensions.get('window');

interface OnboardingSlide {
  id: string;
  emoji: string;
  badge: string;
  title: string;
  description: string;
  color: string;
}

const ONBOARDING_SLIDES: OnboardingSlide[] = [
  {
    id: '1',
    emoji: '📚',
    badge: 'Ethiopian Curriculum',
    title: 'Master Your\nSubjects',
    description:
      'Curriculum-aligned lessons, chapters, and practice questions for Ethiopian Grades 9–12 and university entrance exams.',
    color: '#2563EB',
  },
  {
    id: '2',
    emoji: '🤖',
    badge: 'AI Intelligence',
    title: '24/7 Personal\nAI Tutor',
    description:
      'Stuck on a tricky problem? Get clear, step-by-step solutions and explanations grounded directly in approved educational materials.',
    color: '#059669',
  },
  {
    id: '3',
    emoji: '🧪',
    badge: 'Virtual Laboratories',
    title: 'Interactive\nExperiments',
    description:
      'Explore physics motion, chemical bonding, and biology structures through intuitive interactive diagrams and simulations.',
    color: '#7C3AED',
  },
  {
    id: '4',
    emoji: '⚡',
    badge: 'Offline-First',
    title: 'Study Anywhere,\nAnytime',
    description:
      'Download lessons, review flashcards, and solve practice questions even without an active internet connection.',
    color: '#F59E0B',
  },
];

export default function OnboardingScreen() {
  const { theme } = useThemeStore();
  const styles = React.useMemo(() => createOnboardingStyles(theme), [theme]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList<OnboardingSlide>>(null);

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / width);
    if (index !== currentIndex && index >= 0 && index < ONBOARDING_SLIDES.length) {
      setCurrentIndex(index);
    }
  };

  const handleNext = () => {
    if (currentIndex < ONBOARDING_SLIDES.length - 1) {
      flatListRef.current?.scrollToIndex({
        index: currentIndex + 1,
        animated: true,
      });
    } else {
      router.push('/onboarding/grade-select');
    }
  };

  const handleSkip = () => {
    router.push('/onboarding/grade-select');
  };

  return (
    <ScreenContainer padded={false}>
      <View style={styles.container}>
        {/* Top bar with Skip button */}
        <View style={styles.topBar}>
          {currentIndex < ONBOARDING_SLIDES.length - 1 ? (
            <Pressable
              onPress={handleSkip}
              style={styles.skipButton}
              accessibilityRole="button"
              accessibilityLabel="Skip onboarding"
            >
              <Text style={styles.skipText}>Skip</Text>
            </Pressable>
          ) : null}
        </View>

        {/* Carousel Slides */}
        <FlatList
          ref={flatListRef}
          data={ONBOARDING_SLIDES}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={handleScroll}
          scrollEventThrottle={16}
          keyExtractor={(item) => item.id}
          style={styles.slideList}
          renderItem={({ item }) => (
            <View style={styles.slideItem}>
              <View
                style={[
                  styles.iconOuterContainer,
                  { backgroundColor: `${item.color}15` },
                ]}
              >
                <Text style={styles.iconText}>{item.emoji}</Text>
              </View>

              <View
                style={[
                  styles.badge,
                  { backgroundColor: `${item.color}20` },
                ]}
              >
                <Text style={[styles.badgeText, { color: item.color }]}>
                  {item.badge}
                </Text>
              </View>

              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.description}>{item.description}</Text>
            </View>
          )}
        />

        {/* Footer with indicators and Next/Get Started button */}
        <View style={styles.footer}>
          <View style={styles.dotsRow}>
            {ONBOARDING_SLIDES.map((_, i) => (
              <View
                key={i}
                style={[
                  styles.dot,
                  i === currentIndex ? styles.dotActive : styles.dotInactive,
                ]}
              />
            ))}
          </View>

          <AppButton
            title={
              currentIndex === ONBOARDING_SLIDES.length - 1
                ? 'Get Started'
                : 'Next'
            }
            onPress={handleNext}
            variant="primary"
            size="lg"
          />
        </View>
      </View>
    </ScreenContainer>
  );
}
