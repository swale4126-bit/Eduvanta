// Interactive Reaction Mass & Conservation of Mass Workbench
// Grade 9 Chemistry — Experiment 3.1: Law of Conservation of Mass
// Reaction: AgNO3(aq) + HCl(aq) -> AgCl(s) + HNO3(aq)

import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { computeReactionMass } from '../../services/labs/simulationEngines';

interface InteractiveReactionMassWorkbenchProps {
  hclVolumeMl?: number;
  agNo3VolumeMl?: number;
  onRecordMeasurement?: (data: {
    initialMass: number;
    finalMass: number;
    isConserved: boolean;
    precipitate: number;
  }) => void;
  isTeacherLocked?: boolean;
}

export const InteractiveReactionMassWorkbench: React.FC<InteractiveReactionMassWorkbenchProps> = ({
  hclVolumeMl = 20,
  agNo3VolumeMl = 10,
  onRecordMeasurement,
  isTeacherLocked = false,
}) => {
  const [hasMixed, setHasMixed] = useState(false);
  const [isStoppered, setIsStoppered] = useState(true);

  const result = computeReactionMass({
    hclVolumeMl,
    agNo3VolumeMl,
    isStoppered,
    hasMixed,
  });

  const handleMixSolutions = () => {
    if (isTeacherLocked) return;
    setHasMixed(true);
  };

  const handleReset = () => {
    if (isTeacherLocked) return;
    setHasMixed(false);
  };

  const currentMass = hasMixed ? result.finalMassGrams : result.initialMassGrams;

  return (
    <View style={styles.card}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Ionicons name="beaker-outline" size={18} color="#2563EB" />
          <Text style={styles.title}>Conservation of Mass Experiment</Text>
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>Exp 3.1 • Chemistry Gr 9</Text>
        </View>
      </View>

      {/* 2D Chemical Apparatus Canvas */}
      <View style={styles.canvasArea}>
        {/* Chemical Equation Bar */}
        <View style={styles.equationBar}>
          <Text style={styles.equationText}>
            AgNO₃(aq) + HCl(aq) → {hasMixed ? 'AgCl(s)↓ + HNO₃(aq)' : '...'}
          </Text>
        </View>

        {/* Flask & Balance Visualizer */}
        <View style={styles.apparatusContainer}>
          {/* Flask Neck & Stopper */}
          <View style={[styles.stopper, !isStoppered && styles.stopperOpen]}>
            <Text style={styles.stopperText}>{isStoppered ? 'Stopper: Sealed' : 'Stopper: Open'}</Text>
          </View>

          {/* Conical Flask Outline */}
          <View style={styles.flaskBody}>
            {/* Suspended Small Test Tube (AgNO3) */}
            {!hasMixed ? (
              <View style={styles.testTubeSuspended}>
                <View style={styles.testTubeLiquid} />
                <Text style={styles.testTubeLabel}>AgNO₃</Text>
              </View>
            ) : (
              /* Settled Precipitate at bottom */
              <View style={styles.precipitateDeposit}>
                <Text style={styles.precipitateText}>Curdy White AgCl Precipitate</Text>
              </View>
            )}

            {/* Bottom Liquid (HCl before / mixed solution after) */}
            <View style={[styles.flaskLiquid, hasMixed && styles.flaskLiquidMixed]}>
              <Text style={styles.flaskLiquidLabel}>
                {hasMixed ? 'HNO₃ Solution + AgCl(s)' : 'Dilute HCl (20 mL)'}
              </Text>
            </View>
          </View>

          {/* Electronic Digital Balance Pan */}
          <View style={styles.balancePan} />

          {/* Electronic Digital Balance Base */}
          <View style={styles.balanceBase}>
            <Text style={styles.balanceBrand}>PRECISION LAB BALANCE</Text>
            <View style={styles.balanceLcd}>
              <Text style={styles.balanceLcdValue}>{currentMass.toFixed(2)}</Text>
              <Text style={styles.balanceLcdUnit}> g</Text>
            </View>
          </View>
        </View>

        {/* Status Callout */}
        <View style={[styles.statusBox, hasMixed ? styles.statusBoxSuccess : styles.statusBoxPending]}>
          <Ionicons
            name={hasMixed ? 'checkmark-circle' : 'information-circle'}
            size={18}
            color={hasMixed ? '#15803D' : '#2563EB'}
          />
          <Text style={[styles.statusText, hasMixed && { color: '#15803D' }]}>
            {!hasMixed
              ? 'Apparatus ready. Initial mass: 142.50 g. Tap "Tip Flask" to initiate chemical reaction.'
              : `Reaction Complete! Curdy white AgCl precipitated. Final mass: ${result.finalMassGrams.toFixed(2)} g (${result.isMassConserved ? 'Mass Exactly Conserved ✓' : 'Mass altered in open system'})`}
          </Text>
        </View>
      </View>

      {/* Interactive Controls */}
      <View style={styles.controlsSection}>
        <View style={styles.buttonsRow}>
          {!hasMixed ? (
            <TouchableOpacity style={styles.primaryButton} onPress={handleMixSolutions}>
              <Ionicons name="color-wand-outline" size={16} color="#FFFFFF" />
              <Text style={styles.primaryButtonText}>Tip Flask & Mix Chemicals</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.resetButton} onPress={handleReset}>
              <Ionicons name="refresh-outline" size={16} color="#475569" />
              <Text style={styles.resetButtonText}>Reset Experiment</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={[styles.toggleButton, !isStoppered && styles.toggleButtonActive]}
            onPress={() => setIsStoppered((p) => !p)}
          >
            <Ionicons name={isStoppered ? 'lock-closed-outline' : 'lock-open-outline'} size={15} color="#334155" />
            <Text style={styles.toggleButtonText}>{isStoppered ? 'Stoppered' : 'Unstoppered'}</Text>
          </TouchableOpacity>
        </View>

        {onRecordMeasurement && hasMixed && (
          <TouchableOpacity
            style={styles.recordButton}
            onPress={() =>
              onRecordMeasurement({
                initialMass: result.initialMassGrams,
                finalMass: result.finalMassGrams,
                isConserved: result.isMassConserved,
                precipitate: result.precipitateGrams,
              })
            }
          >
            <Ionicons name="save-outline" size={15} color="#2563EB" />
            <Text style={styles.recordButtonText}>Record Trial in Observation Table</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  badge: {
    backgroundColor: '#DBEAFE',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1E40AF',
  },
  canvasArea: {
    backgroundColor: '#F1F5F9',
    padding: 16,
    alignItems: 'center',
  },
  equationBar: {
    backgroundColor: '#1E293B',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 16,
  },
  equationText: {
    color: '#38BDF8',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  apparatusContainer: {
    alignItems: 'center',
    width: '100%',
    paddingVertical: 8,
  },
  stopper: {
    backgroundColor: '#78350F',
    width: 48,
    height: 18,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: -2,
    zIndex: 10,
  },
  stopperOpen: {
    transform: [{ rotate: '35deg' }, { translateX: 25 }],
    opacity: 0.7,
  },
  stopperText: {
    color: '#FEF3C7',
    fontSize: 7,
    fontWeight: '700',
  },
  flaskBody: {
    width: 140,
    height: 140,
    borderWidth: 3,
    borderColor: '#94A3B8',
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
    overflow: 'hidden',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 6,
    position: 'relative',
  },
  testTubeSuspended: {
    position: 'absolute',
    top: 20,
    width: 22,
    height: 60,
    borderWidth: 2,
    borderColor: '#64748B',
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.7)',
    transform: [{ rotate: '-18deg' }],
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  testTubeLiquid: {
    height: '65%',
    backgroundColor: '#CBD5E1',
  },
  testTubeLabel: {
    position: 'absolute',
    top: 6,
    left: 2,
    fontSize: 7,
    fontWeight: '800',
    color: '#1E293B',
  },
  precipitateDeposit: {
    position: 'absolute',
    bottom: 4,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    zIndex: 5,
  },
  precipitateText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#0F172A',
  },
  flaskLiquid: {
    width: '100%',
    height: 48,
    backgroundColor: 'rgba(224, 242, 254, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  flaskLiquidMixed: {
    backgroundColor: 'rgba(241, 245, 249, 0.95)',
  },
  flaskLiquidLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#0369A1',
  },
  balancePan: {
    width: 170,
    height: 8,
    backgroundColor: '#94A3B8',
    borderRadius: 4,
    marginTop: 2,
  },
  balanceBase: {
    width: 210,
    backgroundColor: '#334155',
    borderRadius: 10,
    padding: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#475569',
  },
  balanceBrand: {
    color: '#94A3B8',
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 4,
  },
  balanceLcd: {
    flexDirection: 'row',
    alignItems: 'baseline',
    backgroundColor: '#0F172A',
    paddingHorizontal: 16,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#38BDF8',
  },
  balanceLcdValue: {
    color: '#38BDF8',
    fontSize: 22,
    fontWeight: '900',
    fontFamily: 'monospace',
  },
  balanceLcdUnit: {
    color: '#38BDF8',
    fontSize: 12,
    fontWeight: '700',
  },
  statusBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#EFF6FF',
    borderRadius: 10,
    padding: 10,
    marginTop: 12,
    width: '100%',
  },
  statusBoxSuccess: {
    backgroundColor: '#F0FDF4',
  },
  statusBoxPending: {
    backgroundColor: '#EFF6FF',
  },
  statusText: {
    fontSize: 12,
    color: '#1E40AF',
    fontWeight: '600',
    flex: 1,
    lineHeight: 16,
  },
  controlsSection: {
    padding: 14,
    gap: 10,
  },
  buttonsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  primaryButton: {
    flex: 1,
    backgroundColor: '#2563EB',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 10,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  resetButton: {
    flex: 1,
    backgroundColor: '#F1F5F9',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 10,
  },
  resetButtonText: {
    color: '#334155',
    fontWeight: '700',
    fontSize: 13,
  },
  toggleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  toggleButtonActive: {
    backgroundColor: '#FEF3C7',
    borderColor: '#F59E0B',
  },
  toggleButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
  },
  recordButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  recordButtonText: {
    color: '#1D4ED8',
    fontWeight: '700',
    fontSize: 12,
  },
});
