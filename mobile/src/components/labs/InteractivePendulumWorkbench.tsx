import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  PanResponder,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { computePendulum } from '../../services/labs/simulationEngines';

interface InteractivePendulumWorkbenchProps {
  stringLengthM: number;
  onLengthChange: (len: number) => void;
  bobMaterial: 'Lead' | 'Brass' | 'Wood';
  onBobMaterialChange: (mat: 'Lead' | 'Brass' | 'Wood') => void;
  gravityMps2: number;
  onGravityChange: (g: number) => void;
  onMeasurementCompleted: (data: {
    lengthM: number;
    time10s: number;
    periodS: number;
    gravityMs2: number;
  }) => void;
  isTeacherLocked?: boolean;
}

export const InteractivePendulumWorkbench: React.FC<InteractivePendulumWorkbenchProps> = ({
  stringLengthM,
  onLengthChange,
  bobMaterial,
  onBobMaterialChange,
  gravityMps2,
  onGravityChange,
  onMeasurementCompleted,
  isTeacherLocked = false,
}) => {
  // Bob mass mapped from material
  const bobMassKg = bobMaterial === 'Lead' ? 0.2 : bobMaterial === 'Brass' ? 0.1 : 0.03;

  // Oscillation State
  const [angleDeg, setAngleDeg] = useState(12);
  const [isSwinging, setIsSwinging] = useState(false);
  const [initialReleaseAngle, setInitialReleaseAngle] = useState(12);

  // Stopwatch state
  const [stopwatchRunning, setStopwatchRunning] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [swingCount, setSwingCount] = useState(0);

  // Compute exact theoretical period
  const theory = computePendulum({
    lengthMeters: stringLengthM,
    gravity: gravityMps2,
    massKg: bobMassKg,
    initialAngleDeg: initialReleaseAngle,
  });

  const periodSeconds = theory.periodSeconds;

  // Animation frame loop for physical oscillation
  const startTimeRef = useRef<number>(0);
  const animFrameRef = useRef<any>(null);
  const lastCrossRef = useRef<number>(0);

  useEffect(() => {
    if (isSwinging) {
      startTimeRef.current = Date.now();
      const loop = () => {
        const elapsed = (Date.now() - startTimeRef.current) / 1000;
        const currentAngle = initialReleaseAngle * Math.cos((2 * Math.PI * elapsed) / periodSeconds);
        setAngleDeg(currentAngle);

        // Count complete oscillations (crossing zero from positive to negative)
        const cycles = Math.floor(elapsed / periodSeconds);
        if (cycles > swingCount) {
          setSwingCount(cycles);
        }

        animFrameRef.current = requestAnimationFrame(loop);
      };
      animFrameRef.current = requestAnimationFrame(loop);
    } else {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    }

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isSwinging, periodSeconds, initialReleaseAngle]);

  // Stopwatch timer loop
  useEffect(() => {
    let interval: any = null;
    if (stopwatchRunning) {
      interval = setInterval(() => {
        setElapsedSeconds((prev) => {
          const next = prev + 0.05;
          return parseFloat(next.toFixed(2));
        });
      }, 50);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [stopwatchRunning]);

  // Touch drag gesture for pulling the pendulum bob
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => !isTeacherLocked,
      onMoveShouldSetPanResponder: () => !isTeacherLocked,
      onPanResponderMove: (_, gestureState) => {
        if (isSwinging) setIsSwinging(false);
        // Drag dx translates into angle: dx of 100px ~ 25 degrees
        const newAngle = Math.max(-25, Math.min(25, gestureState.dx / 4));
        setAngleDeg(newAngle);
      },
      onPanResponderRelease: () => {
        const release = Math.max(5, Math.abs(angleDeg));
        setInitialReleaseAngle(release);
        setIsSwinging(true);
      },
    })
  ).current;

  const handleStartStopwatch = () => {
    if (!stopwatchRunning) {
      setStopwatchRunning(true);
    } else {
      setStopwatchRunning(false);
      // If student timed 10 swings or more, report measurement
      if (elapsedSeconds > 2) {
        const measuredT = elapsedSeconds / (swingCount > 0 ? swingCount : 10);
        const calculatedG = (4 * Math.PI * Math.PI * stringLengthM) / (measuredT * measuredT);
        onMeasurementCompleted({
          lengthM: stringLengthM,
          time10s: elapsedSeconds,
          periodS: parseFloat(measuredT.toFixed(2)),
          gravityMs2: parseFloat(calculatedG.toFixed(2)),
        });
      }
    }
  };

  const handleResetStopwatch = () => {
    setStopwatchRunning(false);
    setElapsedSeconds(0);
    setSwingCount(0);
  };

  const bobColor =
    bobMaterial === 'Lead' ? '#475569' : bobMaterial === 'Brass' ? '#D97706' : '#92400E';

  const visualArmLength = Math.min(190, Math.max(80, stringLengthM * 90));

  return (
    <View style={styles.workbenchCard}>
      {/* Workbench Header Controls */}
      <View style={styles.workbenchHeader}>
        <View style={styles.headerLeft}>
          <Ionicons name="hardware-chip-outline" size={18} color="#2563EB" />
          <Text style={styles.workbenchTitle}>Pendulum Apparatus Workbench</Text>
        </View>
        <View style={styles.stateBadge}>
          <Text style={styles.stateBadgeText}>
            {isSwinging ? '🟢 Oscillating' : '🟡 Ready (Drag Bob)'}
          </Text>
        </View>
      </View>

      {/* 2D Canvas Area */}
      <View style={styles.canvasArea}>
        {/* Retort Stand Vertical Column */}
        <View style={styles.standColumn} />
        <View style={styles.standBase} />

        {/* Stand Horizontal Clamp Arm */}
        <View style={styles.clampArm} />
        <View style={styles.clampPivot} />

        {/* Protractor Scale Arc */}
        <View style={styles.protractorArc}>
          <Text style={styles.protractorLabel}>0°</Text>
          <Text style={[styles.protractorLabel, { left: 40 }]}>10°</Text>
          <Text style={[styles.protractorLabel, { left: 70 }]}>20°</Text>
        </View>

        {/* Pivoting String & Bob */}
        <View
          style={[
            styles.pendulumHolder,
            {
              height: visualArmLength,
              transform: [{ rotate: `${angleDeg}deg` }],
            },
          ]}
          {...panResponder.panHandlers}
        >
          <View style={styles.stringLine} />
          {/* Bob sphere */}
          <View
            style={[
              styles.bobSphere,
              {
                backgroundColor: bobColor,
              },
            ]}
          >
            <View style={styles.bobShine} />
          </View>
        </View>

        {/* Digital Telemetry Panel */}
        <View style={styles.telemetryOverlay}>
          <View style={styles.telemetryItem}>
            <Text style={styles.telemetryLabel}>String Length</Text>
            <Text style={styles.telemetryValue}>{stringLengthM.toFixed(2)} m</Text>
          </View>
          <View style={styles.telemetryItem}>
            <Text style={styles.telemetryLabel}>Period (T)</Text>
            <Text style={styles.telemetryValue}>{periodSeconds.toFixed(2)} s</Text>
          </View>
          <View style={styles.telemetryItem}>
            <Text style={styles.telemetryLabel}>Swings Count</Text>
            <Text style={[styles.telemetryValue, { color: '#16A34A' }]}>{swingCount}</Text>
          </View>
        </View>
      </View>

      {/* Digital Stopwatch Tool */}
      <View style={styles.stopwatchCard}>
        <View style={styles.stopwatchLeft}>
          <Ionicons name="timer-outline" size={24} color="#2563EB" />
          <View>
            <Text style={styles.stopwatchTime}>{elapsedSeconds.toFixed(2)} s</Text>
            <Text style={styles.stopwatchSub}>
              {stopwatchRunning ? 'Stopwatch is running…' : 'Tap start to time 10 swings'}
            </Text>
          </View>
        </View>

        <View style={styles.stopwatchActions}>
          <TouchableOpacity
            style={[styles.stopwatchBtn, stopwatchRunning ? styles.btnStop : styles.btnStart]}
            onPress={handleStartStopwatch}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel={stopwatchRunning ? 'Stop Timer' : 'Start Timer'}
          >
            <Ionicons
              name={stopwatchRunning ? 'stop' : 'play'}
              size={18}
              color="#FFFFFF"
            />
            <Text style={styles.stopwatchBtnText}>
              {stopwatchRunning ? 'Stop & Record' : 'Start'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.stopwatchBtn, styles.btnReset]}
            onPress={handleResetStopwatch}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Reset Timer"
          >
            <Ionicons name="refresh" size={16} color="#475569" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Apparatus Variable Controls */}
      <View style={styles.controlsSection}>
        {/* 1. String Length Selector */}
        <View style={styles.controlRow}>
          <Text style={styles.controlLabel}>Change String Length (L):</Text>
          <View style={styles.pillGroup}>
            {[0.5, 0.75, 1.0, 1.5].map((len) => (
              <TouchableOpacity
                key={len}
                style={[
                  styles.selectorPill,
                  stringLengthM === len && styles.selectorPillActive,
                  isTeacherLocked && styles.pillDisabled,
                ]}
                onPress={() => !isTeacherLocked && onLengthChange(len)}
                disabled={isTeacherLocked}
                accessibilityRole="button"
              >
                <Text
                  style={[
                    styles.selectorPillText,
                    stringLengthM === len && styles.selectorPillTextActive,
                  ]}
                >
                  {len} m
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* 2. Bob Material (Mass) Selector */}
        <View style={styles.controlRow}>
          <Text style={styles.controlLabel}>Bob Material (Does mass change T?):</Text>
          <View style={styles.pillGroup}>
            {(['Lead', 'Brass', 'Wood'] as const).map((mat) => (
              <TouchableOpacity
                key={mat}
                style={[
                  styles.selectorPill,
                  bobMaterial === mat && styles.selectorPillActive,
                  isTeacherLocked && styles.pillDisabled,
                ]}
                onPress={() => !isTeacherLocked && onBobMaterialChange(mat)}
                disabled={isTeacherLocked}
                accessibilityRole="button"
              >
                <Text
                  style={[
                    styles.selectorPillText,
                    bobMaterial === mat && styles.selectorPillTextActive,
                  ]}
                >
                  {mat}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* 3. Gravitational Environment */}
        <View style={styles.controlRow}>
          <Text style={styles.controlLabel}>Gravity Environment (g):</Text>
          <View style={styles.pillGroup}>
            {[
              { name: 'Earth', g: 9.8 },
              { name: 'Moon', g: 1.62 },
              { name: 'Mars', g: 3.71 },
            ].map((env) => (
              <TouchableOpacity
                key={env.name}
                style={[
                  styles.selectorPill,
                  gravityMps2 === env.g && styles.selectorPillActive,
                  isTeacherLocked && styles.pillDisabled,
                ]}
                onPress={() => !isTeacherLocked && onGravityChange(env.g)}
                disabled={isTeacherLocked}
                accessibilityRole="button"
              >
                <Text
                  style={[
                    styles.selectorPillText,
                    gravityMps2 === env.g && styles.selectorPillTextActive,
                  ]}
                >
                  {env.name} ({env.g})
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  workbenchCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginHorizontal: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  workbenchHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  workbenchTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  stateBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: '#F1F5F9',
  },
  stateBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#334155',
  },
  canvasArea: {
    height: 240,
    backgroundColor: '#FAF5FF',
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'flex-start',
    overflow: 'hidden',
  },
  standColumn: {
    position: 'absolute',
    top: 20,
    left: 40,
    width: 8,
    height: 200,
    backgroundColor: '#64748B',
    borderRadius: 2,
  },
  standBase: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    width: 60,
    height: 12,
    backgroundColor: '#334155',
    borderRadius: 3,
  },
  clampArm: {
    position: 'absolute',
    top: 25,
    left: 44,
    width: 90,
    height: 6,
    backgroundColor: '#475569',
  },
  clampPivot: {
    position: 'absolute',
    top: 23,
    left: 130,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#1E293B',
    zIndex: 10,
  },
  protractorArc: {
    position: 'absolute',
    top: 30,
    left: 90,
    width: 80,
    height: 35,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(37, 99, 235, 0.4)',
    borderStyle: 'dashed',
    flexDirection: 'row',
  },
  protractorLabel: {
    position: 'absolute',
    bottom: -15,
    fontSize: 9,
    color: '#64748B',
    fontWeight: '600',
  },
  pendulumHolder: {
    position: 'absolute',
    top: 28,
    left: 134,
    width: 32,
    alignItems: 'center',
    transformOrigin: 'top center',
    zIndex: 5,
  },
  stringLine: {
    width: 2,
    flex: 1,
    backgroundColor: '#1E293B',
  },
  bobSphere: {
    width: 30,
    height: 30,
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
    position: 'relative',
    marginTop: -2,
  },
  bobShine: {
    position: 'absolute',
    top: 5,
    left: 6,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
  },
  telemetryOverlay: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    padding: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 4,
  },
  telemetryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  telemetryLabel: {
    fontSize: 10,
    color: '#64748B',
    fontWeight: '600',
  },
  telemetryValue: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0F172A',
  },
  stopwatchCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#E2E8F0',
  },
  stopwatchLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  stopwatchTime: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
    fontVariant: ['tabular-nums'],
  },
  stopwatchSub: {
    fontSize: 11,
    color: '#64748B',
  },
  stopwatchActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stopwatchBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  btnStart: {
    backgroundColor: '#16A34A',
  },
  btnStop: {
    backgroundColor: '#DC2626',
  },
  btnReset: {
    backgroundColor: '#E2E8F0',
    paddingHorizontal: 10,
  },
  stopwatchBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  controlsSection: {
    padding: 14,
    gap: 12,
  },
  controlRow: {
    gap: 6,
  },
  controlLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
  },
  pillGroup: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  selectorPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  selectorPillActive: {
    backgroundColor: '#2563EB',
    borderColor: '#1D4ED8',
  },
  pillDisabled: {
    opacity: 0.5,
  },
  selectorPillText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#475569',
  },
  selectorPillTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});
