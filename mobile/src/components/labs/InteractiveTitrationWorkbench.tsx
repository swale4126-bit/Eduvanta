import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { computeTitration } from '../../services/labs/simulationEngines';

interface InteractiveTitrationWorkbenchProps {
  addedBaseMl: number;
  onAddedBaseChange: (val: number) => void;
  indicator: string;
  onIndicatorChange: (ind: string) => void;
  onRecordMeasurement: (data: {
    addedBaseMl: number;
    ph: number;
    indicatorColor: string;
    phase: string;
  }) => void;
  isTeacherLocked?: boolean;
}

export const InteractiveTitrationWorkbench: React.FC<InteractiveTitrationWorkbenchProps> = ({
  addedBaseMl,
  onAddedBaseChange,
  indicator,
  onIndicatorChange,
  onRecordMeasurement,
  isTeacherLocked = false,
}) => {
  const [indicatorAdded, setIndicatorAdded] = useState(false);
  const [isSwirling, setIsSwirling] = useState(false);
  const [warningMessage, setWarningMessage] = useState<string | null>(null);

  const titration = computeTitration({
    acidVolumeMl: 25.0,
    acidMolarity: 0.1,
    baseMolarity: 0.1,
    addedBaseMl,
    indicator,
  });

  const handleAddBase = (delta: number) => {
    if (isTeacherLocked) return;

    if (!indicatorAdded) {
      setWarningMessage(
        'Indicator Missing! Add 3 drops of indicator to the flask before titrating so you can see the color change.'
      );
      return;
    }

    setWarningMessage(null);
    const next = Math.min(50, parseFloat((addedBaseMl + delta).toFixed(2)));
    onAddedBaseChange(next);

    // Flash swirling animation
    setIsSwirling(true);
    setTimeout(() => setIsSwirling(false), 300);

    // Over-titration warning check
    if (next > 25.5 && indicator.includes('Phenolphthalein')) {
      setWarningMessage(
        'Over-titration Warning! You added more than 25.5 mL. The solution is now dark magenta. In analytical chemistry, stop at the first persistent faint pink drop (25.0 mL)!'
      );
    }
  };

  const handleResetBurette = () => {
    if (isTeacherLocked) return;
    onAddedBaseChange(0);
    setIndicatorAdded(false);
    setWarningMessage(null);
  };

  const handleAddIndicator = () => {
    setIndicatorAdded(true);
    setWarningMessage(null);
  };

  // Liquid height in burette: decreases from 50 mL
  const buretteRemainingMl = Math.max(0, 50 - addedBaseMl);
  const buretteFillPercent = (buretteRemainingMl / 50) * 100;

  // Flask liquid color
  const flaskColor = indicatorAdded ? titration.indicatorHex : '#F1F5F9';

  return (
    <View style={styles.card}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Ionicons name="beaker-outline" size={18} color="#2563EB" />
          <Text style={styles.title}>Acid-Base Titration Apparatus</Text>
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>0.1 M HCl vs 0.1 M NaOH</Text>
        </View>
      </View>

      {/* 2D Chemistry Workbench Canvas */}
      <View style={styles.canvasArea}>
        {/* Retort Stand with Burette Column */}
        <View style={styles.standRetort}>
          <View style={styles.standBase} />
          <View style={styles.standRod} />
          <View style={styles.standClamp} />

          {/* Graduated Glass Burette */}
          <View style={styles.buretteBody}>
            <View style={[styles.buretteLiquid, { height: `${buretteFillPercent}%` }]} />
            <Text style={styles.buretteTick}>0 mL</Text>
            <Text style={[styles.buretteTick, { top: '50%' }]}>25 mL</Text>
            <Text style={[styles.buretteTick, { bottom: 2 }]}>50 mL</Text>
          </View>

          {/* Burette Stopcock Valve */}
          <View style={styles.stopcockValve} />
          <View style={styles.buretteTip} />
        </View>

        {/* Erlenmeyer Flask on White Tile */}
        <View style={styles.flaskArea}>
          <View style={styles.whiteTile} />
          <View style={[styles.flaskVessel, isSwirling && styles.flaskSwirling]}>
            {/* Liquid inside flask */}
            <View
              style={[
                styles.flaskLiquid,
                {
                  backgroundColor: flaskColor,
                },
              ]}
            >
              <Text style={styles.flaskVolText}>{(25 + addedBaseMl).toFixed(1)} mL</Text>
            </View>
          </View>
          <Text style={styles.flaskLabel}>25.0 mL HCl + {indicator}</Text>
        </View>

        {/* Real-time pH & Titration Monitor */}
        <View style={styles.monitorCard}>
          <Text style={styles.monitorTitle}>Digital pH Meter</Text>
          <Text style={styles.phValue}>pH {titration.currentPh.toFixed(2)}</Text>
          <Text style={styles.phaseLabel}>{titration.reactionPhase}</Text>

          <View style={[styles.colorPreview, { backgroundColor: flaskColor }]}>
            <Text style={styles.colorName}>{indicatorAdded ? titration.indicatorColor : 'No Indicator'}</Text>
          </View>

          <View style={styles.telemetryMini}>
            <Text style={styles.telemetryMiniText}>Delivered Base: {addedBaseMl.toFixed(2)} mL</Text>
            <Text style={styles.telemetryMiniText}>Equivalence: 25.0 mL</Text>
          </View>
        </View>
      </View>

      {/* Warning Alert if any */}
      {warningMessage && (
        <View style={styles.warningBox}>
          <Ionicons name="information-circle" size={18} color="#B45309" />
          <Text style={styles.warningText}>{warningMessage}</Text>
        </View>
      )}

      {/* Burette Delivery Controls */}
      <View style={styles.deliverySection}>
        <Text style={styles.sectionLabel}>Burette Stopcock Operation:</Text>
        <View style={styles.btnRow}>
          <TouchableOpacity
            style={[styles.dripBtn, styles.btnBlue]}
            onPress={() => handleAddBase(2.0)}
            accessibilityRole="button"
          >
            <Text style={styles.dripBtnText}>+ 2.0 mL (Run)</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.dripBtn, styles.btnBlue]}
            onPress={() => handleAddBase(0.5)}
            accessibilityRole="button"
          >
            <Text style={styles.dripBtnText}>+ 0.5 mL (Slow)</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.dripBtn, styles.btnGreen]}
            onPress={() => handleAddBase(0.05)}
            accessibilityRole="button"
          >
            <Text style={styles.dripBtnText}>+ 1 Drop (0.05 mL)</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.dripBtn, styles.btnReset]}
            onPress={handleResetBurette}
            accessibilityRole="button"
          >
            <Ionicons name="refresh" size={16} color="#475569" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Flask & Indicator Controls */}
      <View style={styles.indicatorSection}>
        <View style={styles.indicatorRow}>
          <Text style={styles.sectionLabel}>Indicator Dropper:</Text>
          {!indicatorAdded ? (
            <TouchableOpacity
              style={styles.addIndicatorBtn}
              onPress={handleAddIndicator}
              activeOpacity={0.8}
            >
              <Text style={styles.addIndicatorBtnText}>💧 Add 3 Drops of Indicator</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.indicatorAddedBadge}>
              <Text style={styles.indicatorAddedText}>✓ Indicator Added</Text>
            </View>
          )}
        </View>

        <View style={styles.pillGroup}>
          {['Phenolphthalein', 'Methyl Orange', 'Bromothymol Blue'].map((ind) => (
            <TouchableOpacity
              key={ind}
              style={[styles.pill, indicator === ind && styles.pillActive]}
              onPress={() => {
                onIndicatorChange(ind);
                setIndicatorAdded(true);
              }}
            >
              <Text style={[styles.pillText, indicator === ind && styles.pillTextActive]}>
                {ind}
              </Text>
            </TouchableOpacity>
          ))}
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
    backgroundColor: '#EFF6FF',
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#2563EB',
  },
  canvasArea: {
    height: 250,
    backgroundColor: '#F8FAFC',
    padding: 12,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  standRetort: {
    width: 60,
    height: 230,
    position: 'relative',
    alignItems: 'center',
  },
  standBase: {
    position: 'absolute',
    bottom: 0,
    width: 50,
    height: 10,
    backgroundColor: '#334155',
    borderRadius: 2,
  },
  standRod: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    width: 6,
    height: 210,
    backgroundColor: '#64748B',
  },
  standClamp: {
    position: 'absolute',
    top: 30,
    left: 12,
    width: 25,
    height: 6,
    backgroundColor: '#475569',
  },
  buretteBody: {
    position: 'absolute',
    top: 15,
    left: 32,
    width: 14,
    height: 160,
    borderWidth: 1.5,
    borderColor: '#334155',
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    borderRadius: 2,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  buretteLiquid: {
    width: '100%',
    backgroundColor: 'rgba(59, 130, 246, 0.45)',
  },
  buretteTick: {
    position: 'absolute',
    right: 1,
    fontSize: 7,
    color: '#475569',
    fontWeight: '700',
  },
  stopcockValve: {
    position: 'absolute',
    top: 178,
    left: 30,
    width: 18,
    height: 8,
    backgroundColor: '#DC2626',
    borderRadius: 2,
  },
  buretteTip: {
    position: 'absolute',
    top: 186,
    left: 37,
    width: 4,
    height: 14,
    backgroundColor: '#334155',
  },
  flaskArea: {
    alignItems: 'center',
    width: 110,
    marginBottom: 4,
  },
  whiteTile: {
    width: 90,
    height: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 2,
    marginBottom: -2,
  },
  flaskVessel: {
    width: 74,
    height: 85,
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
    borderWidth: 2,
    borderColor: '#334155',
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  flaskSwirling: {
    transform: [{ rotate: '4deg' }],
  },
  flaskLiquid: {
    width: '100%',
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
  },
  flaskVolText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#1E293B',
  },
  flaskLabel: {
    fontSize: 10,
    color: '#475569',
    marginTop: 4,
    textAlign: 'center',
  },
  monitorCard: {
    width: '40%',
    backgroundColor: '#0F172A',
    borderRadius: 12,
    padding: 10,
    gap: 4,
    alignSelf: 'center',
  },
  monitorTitle: {
    fontSize: 10,
    fontWeight: '700',
    color: '#94A3B8',
  },
  phValue: {
    fontSize: 20,
    fontWeight: '900',
    color: '#38BDF8',
  },
  phaseLabel: {
    fontSize: 10,
    color: '#E2E8F0',
    fontWeight: '600',
  },
  colorPreview: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
    alignItems: 'center',
    marginTop: 2,
  },
  colorName: {
    fontSize: 10,
    fontWeight: '700',
    color: '#0F172A',
  },
  telemetryMini: {
    marginTop: 4,
    borderTopWidth: 1,
    borderTopColor: '#1E293B',
    paddingTop: 4,
  },
  telemetryMiniText: {
    fontSize: 9,
    color: '#94A3B8',
  },
  warningBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFFBEB',
    padding: 10,
    marginHorizontal: 14,
    marginTop: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  warningText: {
    fontSize: 11,
    color: '#92400E',
    flex: 1,
  },
  deliverySection: {
    padding: 14,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
  },
  btnRow: {
    flexDirection: 'row',
    gap: 8,
  },
  dripBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnBlue: {
    backgroundColor: '#2563EB',
  },
  btnGreen: {
    backgroundColor: '#16A34A',
  },
  btnReset: {
    backgroundColor: '#F1F5F9',
    flex: 0.4,
  },
  dripBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  indicatorSection: {
    padding: 14,
    gap: 10,
  },
  indicatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  addIndicatorBtn: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  addIndicatorBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#2563EB',
  },
  indicatorAddedBadge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  indicatorAddedText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#15803D',
  },
  pillGroup: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  pillActive: {
    backgroundColor: '#2563EB',
    borderColor: '#1D4ED8',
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
});
