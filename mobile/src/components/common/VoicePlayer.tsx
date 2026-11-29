import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useVoiceStore } from '../../store/useVoiceStore';
import { styles } from './VoicePlayer.styles';

interface VoicePlayerProps {
  id: string;
  text: string;
  title?: string;
  subtitle?: string;
  compact?: boolean;
}

export const VoicePlayer: React.FC<VoicePlayerProps> = ({
  id,
  text,
  title = 'Listen to explanation',
  subtitle = 'Clear English audio',
  compact = false,
}) => {
  const { activeSpeechId, isSpeaking, rate, playSpeech, stopSpeech, cycleRate, initialize } =
    useVoiceStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  const isActive = activeSpeechId === id && isSpeaking;

  const handleToggle = () => {
    if (isActive) {
      stopSpeech();
    } else {
      playSpeech(id, text);
    }
  };

  const handleRateCycle = () => {
    cycleRate();
  };

  if (compact) {
    return (
      <View style={styles.compactContainer}>
        <TouchableOpacity
          style={[styles.compactBtn, isActive && styles.compactBtnActive]}
          onPress={handleToggle}
          accessibilityLabel={isActive ? 'Stop reading' : 'Read aloud'}
          accessibilityRole="button"
          activeOpacity={0.7}
        >
          <Ionicons
            name={isActive ? 'stop' : 'volume-high-outline'}
            size={18}
            color={isActive ? '#FFFFFF' : '#2563EB'}
          />
        </TouchableOpacity>
        {isActive && (
          <TouchableOpacity
            style={styles.rateBadge}
            onPress={handleRateCycle}
            accessibilityLabel={`Speed ${rate}x, tap to change`}
            accessibilityRole="button"
            activeOpacity={0.7}
          >
            <Text style={styles.rateText}>{rate}x</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  return (
    <View style={[styles.fullContainer, isActive && styles.fullContainerActive]}>
      <TouchableOpacity
        style={styles.fullLeft}
        onPress={handleToggle}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel={isActive ? 'Stop audio reading' : 'Listen to explanation aloud'}
      >
        <View style={[styles.playIconBtn, isActive && styles.playIconBtnActive]}>
          <Ionicons
            name={isActive ? 'stop' : 'volume-high'}
            size={20}
            color="#FFFFFF"
          />
        </View>
        <View style={styles.fullLabelCol}>
          <Text style={styles.fullTitle} numberOfLines={1}>
            {isActive ? 'Speaking now...' : title}
          </Text>
          <Text style={styles.fullSubtitle} numberOfLines={1}>
            {isActive ? 'Tap to stop speech' : subtitle}
          </Text>
        </View>
      </TouchableOpacity>

      <View style={styles.fullRight}>
        <TouchableOpacity
          style={styles.ratePill}
          onPress={handleRateCycle}
          accessibilityLabel={`Speed ${rate}x, tap to change`}
          accessibilityRole="button"
          activeOpacity={0.7}
        >
          <Text style={styles.ratePillText}>{rate}x</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};
