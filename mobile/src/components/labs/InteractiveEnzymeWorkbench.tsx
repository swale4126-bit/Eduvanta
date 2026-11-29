import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { computeEnzymeKinetics } from '../../services/labs/simulationEngines';

interface InteractiveEnzymeWorkbenchProps {
  temperatureCelsius: number;
  onTemperatureChange: (temp: number) => void;
  phLevel: number;
  onPhChange: (ph: number) => void;
  substrateConcentrationMm: number;
  onSubstrateChange: (sub: number) => void;
  inhibitorPresent: boolean;
  onInhibitorChange: (inh: boolean) => void;
  isTeacherLocked?: boolean;
}

export const InteractiveEnzymeWorkbench: React.FC<InteractiveEnzymeWorkbenchProps> = ({
  temperatureCelsius,
  onTemperatureChange,
  phLevel,
  onPhChange,
  substrateConcentrationMm,
  onSubstrateChange,
  inhibitorPresent,
  onInhibitorChange,
  isTeacherLocked = false,
}) => {
  const [reactionActive, setReactionActive] = useState(false);
  const [oxygenCollectedMl, setOxygenCollectedMl] = useState(0);

  const enzyme = computeEnzymeKinetics({
    temperatureCelsius,
    pHLevel: phLevel,
    substrateConcentrationMm,
    inhibitorPresent,
  });

  // Reaction timer effect
  useEffect(() => {
    let interval: any = null;
    if (reactionActive) {
      interval = setInterval(() => {
        setOxygenCollectedMl((prev) => {
          // Increase O2 volume proportional to reaction rate
          const increment = (enzyme.reactionRateUmolPerMin / 60) * 0.4;
          const next = Math.min(50, prev + increment);
          return parseFloat(next.toFixed(1));
        });
      }, 200);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [reactionActive, enzyme.reactionRateUmolPerMin]);

  const handleStartReaction = () => {
    if (isTeacherLocked) return;
    setReactionActive(true);
  };

  const handleResetReaction = () => {
    if (isTeacherLocked) return;
    setReactionActive(false);
    setOxygenCollectedMl(0);
  };

  // Gas syringe plunger displacement percent (0 to 50 mL)
  const syringePercent = (oxygenCollectedMl / 50) * 100;

  return (
    <View style={styles.card}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Ionicons name="leaf-outline" size={18} color="#16A34A" />
          <Text style={styles.title}>Enzyme Catalysis Laboratory</Text>
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>Catalase + H₂O₂ → H₂O + O₂↑</Text>
        </View>
      </View>

      {/* 2D Biology Lab Workbench Canvas */}
      <View style={styles.canvasArea}>
        {/* Test Tube in Water Bath */}
        <View style={styles.waterBathVessel}>
          <Text style={styles.bathTempTag}>{temperatureCelsius}°C Water Bath</Text>

          {/* Reaction Test Tube */}
          <View style={styles.testTube}>
            {/* Effervescing bubbles inside tube if reacting */}
            {reactionActive && enzyme.reactionRateUmolPerMin > 5 && (
              <View style={styles.bubbleArea}>
                <Text style={styles.bubbleText}>🫧 🫧 🫧</Text>
              </View>
            )}

            {/* Catalase & Substrate Liquid */}
            <View
              style={[
                styles.enzymeLiquid,
                enzyme.denaturationState !== 'Normal Active Conformation' && styles.denaturedLiquid,
              ]}
            >
              <Text style={styles.liquidLabel}>Enzyme + H₂O₂</Text>
            </View>
          </View>
        </View>

        {/* Gas Delivery Tube & Measuring Syringe */}
        <View style={styles.gasSyringeAssembly}>
          <Text style={styles.syringeLabel}>Oxygen Gas Syringe (O₂)</Text>
          <View style={styles.syringeBarrel}>
            {/* Plunger extending outward */}
            <View style={[styles.syringePlunger, { width: `${syringePercent}%` }]} />
            <Text style={styles.syringeReadout}>{oxygenCollectedMl.toFixed(1)} mL O₂</Text>
          </View>
          <Text style={styles.gasSubNote}>
            {enzyme.reactionRateUmolPerMin === 0 ? 'No gas producing' : 'Gas collecting steadily…'}
          </Text>
        </View>

        {/* Real-time Telemetry Monitor */}
        <View style={styles.monitorCard}>
          <Text style={styles.monitorTitle}>Catalytic Telemetry</Text>
          <Text style={styles.rateValue}>{enzyme.reactionRateUmolPerMin.toFixed(1)} µmol/min</Text>
          <Text style={styles.activityValue}>Relative Activity: {enzyme.relativeActivityPercent.toFixed(0)}%</Text>

          <View
            style={[
              styles.statePill,
              enzyme.denaturationState === 'Normal Active Conformation' ? styles.stateNormal : styles.stateDenatured,
            ]}
          >
            <Text style={styles.statePillText}>{enzyme.denaturationState}</Text>
          </View>
        </View>
      </View>

      {/* Start / Reset Reaction Controls */}
      <View style={{ paddingHorizontal: 14, paddingTop: 10 }}>
        <View style={styles.btnRow}>
          <TouchableOpacity
            style={[styles.actionBtn, reactionActive ? styles.btnRed : styles.btnGreen]}
            onPress={reactionActive ? () => setReactionActive(false) : handleStartReaction}
            activeOpacity={0.8}
          >
            <Ionicons name={reactionActive ? 'pause' : 'play'} size={18} color="#FFFFFF" />
            <Text style={styles.actionBtnText}>
              {reactionActive ? 'Pause Reaction' : 'Start Catalytic Reaction'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.resetBtn} onPress={handleResetReaction}>
            <Ionicons name="refresh" size={16} color="#475569" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Enzyme Parameter Controls */}
      <View style={styles.controlsSection}>
        {/* Temperature Bath Selector */}
        <View style={styles.controlRow}>
          <Text style={styles.controlLabel}>Water Bath Temperature (T):</Text>
          <View style={styles.pillGroup}>
            {[
              { label: '0°C (Ice)', val: 0 },
              { label: '20°C (Room)', val: 20 },
              { label: '37°C (Optimum)', val: 37 },
              { label: '60°C (Warm)', val: 60 },
              { label: '85°C (Boiling)', val: 85 },
            ].map((t) => (
              <TouchableOpacity
                key={t.val}
                style={[
                  styles.pill,
                  temperatureCelsius === t.val && styles.pillActive,
                  isTeacherLocked && styles.pillDisabled,
                ]}
                onPress={() => !isTeacherLocked && onTemperatureChange(t.val)}
                disabled={isTeacherLocked}
              >
                <Text style={[styles.pillText, temperatureCelsius === t.val && styles.pillTextActive]}>
                  {t.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* pH Buffer Selector */}
        <View style={styles.controlRow}>
          <Text style={styles.controlLabel}>pH Buffer Environment:</Text>
          <View style={styles.pillGroup}>
            {[3.0, 5.0, 7.0, 9.0, 11.0].map((ph) => (
              <TouchableOpacity
                key={ph}
                style={[
                  styles.pill,
                  phLevel === ph && styles.pillActive,
                  isTeacherLocked && styles.pillDisabled,
                ]}
                onPress={() => !isTeacherLocked && onPhChange(ph)}
                disabled={isTeacherLocked}
              >
                <Text style={[styles.pillText, phLevel === ph && styles.pillTextActive]}>
                  pH {ph.toFixed(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Competitive Inhibitor Toggle */}
        <View style={styles.controlRow}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={styles.controlLabel}>Competitive Inhibitor:</Text>
            <TouchableOpacity
              style={[styles.toggleBtn, inhibitorPresent && styles.toggleBtnActive]}
              onPress={() => !isTeacherLocked && onInhibitorChange(!inhibitorPresent)}
              disabled={isTeacherLocked}
            >
              <Text style={[styles.toggleText, inhibitorPresent && styles.toggleTextActive]}>
                {inhibitorPresent ? 'Present (Inhibited)' : 'None (Active)'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: '#DCFCE7',
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#15803D',
  },
  canvasArea: {
    height: 240,
    backgroundColor: '#F0FDF4',
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  waterBathVessel: {
    width: 100,
    height: 180,
    backgroundColor: '#BFDBFE',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#60A5FA',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 8,
  },
  bathTempTag: {
    position: 'absolute',
    top: 6,
    fontSize: 9,
    fontWeight: '700',
    color: '#1E40AF',
  },
  testTube: {
    width: 38,
    height: 130,
    borderWidth: 2,
    borderColor: '#334155',
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
    justifyContent: 'flex-end',
    overflow: 'hidden',
    position: 'relative',
  },
  bubbleArea: {
    position: 'absolute',
    top: 20,
    alignSelf: 'center',
  },
  bubbleText: {
    fontSize: 12,
  },
  enzymeLiquid: {
    width: '100%',
    height: 60,
    backgroundColor: '#86EFAC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  denaturedLiquid: {
    backgroundColor: '#CBD5E1',
  },
  liquidLabel: {
    fontSize: 7,
    fontWeight: '700',
    color: '#064E3B',
    textAlign: 'center',
  },
  gasSyringeAssembly: {
    width: 100,
    alignItems: 'center',
    gap: 4,
  },
  syringeLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: '#334155',
  },
  syringeBarrel: {
    width: 90,
    height: 26,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#334155',
    borderRadius: 4,
    overflow: 'hidden',
    justifyContent: 'center',
    position: 'relative',
  },
  syringePlunger: {
    height: '100%',
    backgroundColor: '#38BDF8',
  },
  syringeReadout: {
    position: 'absolute',
    alignSelf: 'center',
    fontSize: 10,
    fontWeight: '800',
    color: '#0F172A',
  },
  gasSubNote: {
    fontSize: 9,
    color: '#64748B',
    textAlign: 'center',
  },
  monitorCard: {
    width: '36%',
    backgroundColor: '#0F172A',
    borderRadius: 12,
    padding: 8,
    gap: 4,
  },
  monitorTitle: {
    fontSize: 9,
    fontWeight: '700',
    color: '#94A3B8',
  },
  rateValue: {
    fontSize: 15,
    fontWeight: '800',
    color: '#4ADE80',
    fontVariant: ['tabular-nums'],
  },
  activityValue: {
    fontSize: 10,
    color: '#E2E8F0',
  },
  statePill: {
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
    alignItems: 'center',
    marginTop: 2,
  },
  stateNormal: {
    backgroundColor: '#16A34A',
  },
  stateDenatured: {
    backgroundColor: '#DC2626',
  },
  statePillText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  btnRow: {
    flexDirection: 'row',
    gap: 8,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 10,
    gap: 8,
  },
  btnGreen: {
    backgroundColor: '#16A34A',
  },
  btnRed: {
    backgroundColor: '#DC2626',
  },
  resetBtn: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 16,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionBtnText: {
    fontSize: 13,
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
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  pillActive: {
    backgroundColor: '#16A34A',
    borderColor: '#15803D',
  },
  pillDisabled: {
    opacity: 0.5,
  },
  pillText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#475569',
  },
  pillTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  toggleBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  toggleBtnActive: {
    backgroundColor: '#DC2626',
    borderColor: '#B91C1C',
  },
  toggleText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#475569',
  },
  toggleTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});
