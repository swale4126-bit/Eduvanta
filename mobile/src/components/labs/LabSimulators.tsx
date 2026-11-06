// Interactive Laboratory Simulators — Renderers for Validated Educational Models
// Module: Step 6 Virtual Laboratories

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Theme } from '../../theme/lightTheme';
import {
  PendulumResult,
  CircuitResult,
  TitrationResult,
  EnzymeResult,
  MarketEquilibriumResult,
} from '../../services/labs/simulationEngines';

interface SimulatorProps<T> {
  result: T;
  theme: Theme;
}

// =========================================================================
// 1. PENDULUM SIMULATOR VIEW
// =========================================================================
export const PendulumSimulatorView: React.FC<SimulatorProps<PendulumResult> & { lengthMeters: number; initialAngleDeg: number }> = ({
  result,
  theme,
  lengthMeters,
  initialAngleDeg,
}) => {
  const styles = createStyles(theme);
  const visualLength = Math.min(180, Math.max(70, lengthMeters * 65));

  return (
    <View style={styles.container}>
      <View style={styles.canvasArea}>
        {/* Top Ceiling / Pivot */}
        <View style={styles.pivotCeiling} />
        <View style={styles.pivotPoint} />

        {/* Pendulum Arm & Bob */}
        <View
          style={[
            styles.pendulumArm,
            {
              height: visualLength,
              transform: [{ rotate: `${initialAngleDeg}deg` }],
            },
          ]}
        >
          <View style={styles.bob} />
        </View>

        {/* Velocity Indicator */}
        <View style={styles.velocityBadge}>
          <Text style={styles.velocityBadgeText}>v_max = {result.maxVelocityMs} m/s</Text>
        </View>
      </View>

      {/* Telemetry Bar */}
      <View style={styles.telemetryRow}>
        <View style={styles.telemetryCard}>
          <Text style={styles.telemetryLabel}>Period (T)</Text>
          <Text style={styles.telemetryValue}>{result.periodSeconds} s</Text>
        </View>
        <View style={styles.telemetryCard}>
          <Text style={styles.telemetryLabel}>Frequency (f)</Text>
          <Text style={styles.telemetryValue}>{result.frequencyHz} Hz</Text>
        </View>
        <View style={styles.telemetryCard}>
          <Text style={styles.telemetryLabel}>Max Energy</Text>
          <Text style={styles.telemetryValue}>{result.maxKineticEnergyJoules} J</Text>
        </View>
      </View>
    </View>
  );
};

// =========================================================================
// 2. CIRCUIT SIMULATOR VIEW
// =========================================================================
export const CircuitSimulatorView: React.FC<SimulatorProps<CircuitResult> & { voltageVolts: number }> = ({
  result,
  theme,
  voltageVolts,
}) => {
  const styles = createStyles(theme);
  const bulbBrightness = Math.min(1.0, Math.max(0.15, result.currentMilliamps / 200));

  return (
    <View style={styles.container}>
      <View style={styles.canvasArea}>
        {/* Circuit Loop Outline */}
        <View style={styles.circuitLoop}>
          {/* Battery */}
          <View style={styles.circuitBattery}>
            <Text style={styles.circuitComponentText}>⚡ {voltageVolts}V</Text>
          </View>

          {/* Resistor Component */}
          <View style={styles.circuitResistor}>
            <Text style={styles.circuitComponentText}>〰️ {result.effectiveResistanceOhms} Ω</Text>
          </View>

          {/* Virtual Light Indicator */}
          <View
            style={[
              styles.circuitBulb,
              {
                backgroundColor: `rgba(250, 204, 21, ${bulbBrightness})`,
                shadowOpacity: bulbBrightness * 0.8,
              },
            ]}
          >
            <Text style={styles.bulbText}>💡</Text>
          </View>
        </View>
      </View>

      {/* Telemetry */}
      <View style={styles.telemetryRow}>
        <View style={styles.telemetryCard}>
          <Text style={styles.telemetryLabel}>Current (I)</Text>
          <Text style={styles.telemetryValue}>{result.currentMilliamps} mA</Text>
        </View>
        <View style={styles.telemetryCard}>
          <Text style={styles.telemetryLabel}>Power Dissipated</Text>
          <Text style={styles.telemetryValue}>{result.powerWatts} W</Text>
        </View>
        <View style={styles.telemetryCard}>
          <Text style={styles.telemetryLabel}>Heat Rate</Text>
          <Text style={styles.telemetryValue}>{result.jouleHeatingRate}</Text>
        </View>
      </View>
    </View>
  );
};

// =========================================================================
// 3. TITRATION SIMULATOR VIEW
// =========================================================================
export const TitrationSimulatorView: React.FC<SimulatorProps<TitrationResult> & { addedBaseMl: number }> = ({
  result,
  theme,
  addedBaseMl,
}) => {
  const styles = createStyles(theme);
  const liquidLevelPct = Math.min(100, (addedBaseMl / 50) * 100);

  return (
    <View style={styles.container}>
      <View style={styles.canvasArea}>
        {/* Burette Top */}
        <View style={styles.buretteBody}>
          <Text style={styles.buretteGraduationText}>NaOH Titrant: {addedBaseMl} mL</Text>
          <View style={styles.titrantDroplet} />
        </View>

        {/* Flask Vessel */}
        <View style={styles.flaskVessel}>
          {/* Animated Solution Layer */}
          <View
            style={[
              styles.flaskLiquid,
              {
                backgroundColor: result.indicatorHex,
                height: `${Math.max(25, liquidLevelPct * 0.8 + 20)}%`,
              },
            ]}
          >
            <Text style={styles.solutionText}>pH {result.currentPh}</Text>
          </View>
        </View>
      </View>

      {/* Telemetry */}
      <View style={styles.telemetryRow}>
        <View style={styles.telemetryCard}>
          <Text style={styles.telemetryLabel}>Analyte pH</Text>
          <Text style={[styles.telemetryValue, { color: result.indicatorHex === '#F1F5F9' ? '#0F172A' : result.indicatorHex }]}>
            {result.currentPh}
          </Text>
        </View>
        <View style={styles.telemetryCard}>
          <Text style={styles.telemetryLabel}>Equivalence V_b</Text>
          <Text style={styles.telemetryValue}>{result.equivalencePointMl} mL</Text>
        </View>
        <View style={styles.telemetryCard}>
          <Text style={styles.telemetryLabel}>Indicator State</Text>
          <Text style={styles.telemetryValueSmall} numberOfLines={1}>{result.indicatorColor}</Text>
        </View>
      </View>
    </View>
  );
};

// =========================================================================
// 4. ENZYME KINETICS SIMULATOR VIEW
// =========================================================================
export const EnzymeSimulatorView: React.FC<SimulatorProps<EnzymeResult> & { temperatureCelsius: number }> = ({
  result,
  theme,
  temperatureCelsius,
}) => {
  const styles = createStyles(theme);

  const statusColor =
    result.denaturationState === 'Normal Active Conformation'
      ? '#10B981'
      : result.denaturationState === 'Thermal Denaturation'
      ? '#EF4444'
      : '#F59E0B';

  return (
    <View style={styles.container}>
      <View style={styles.canvasArea}>
        {/* Reaction Test Tube */}
        <View style={styles.testTubeVessel}>
          <View style={[styles.enzymeLiquid, { opacity: Math.max(0.2, result.relativeActivityPercent / 100) }]}>
            <Text style={styles.bubbleAnimation}>{result.relativeActivityPercent > 20 ? '🫧 🫧 🫧' : '💤'}</Text>
          </View>
        </View>

        {/* Temperature State Badge */}
        <View style={[styles.stateBadge, { borderColor: statusColor }]}>
          <Text style={[styles.stateBadgeText, { color: statusColor }]}>
            {temperatureCelsius}°C — {result.denaturationState}
          </Text>
        </View>
      </View>

      {/* Telemetry */}
      <View style={styles.telemetryRow}>
        <View style={styles.telemetryCard}>
          <Text style={styles.telemetryLabel}>Rate (v)</Text>
          <Text style={styles.telemetryValue}>{result.reactionRateUmolPerMin}</Text>
        </View>
        <View style={styles.telemetryCard}>
          <Text style={styles.telemetryLabel}>Max Efficiency</Text>
          <Text style={styles.telemetryValue}>{result.relativeActivityPercent}%</Text>
        </View>
        <View style={styles.telemetryCard}>
          <Text style={styles.telemetryLabel}>Conformation</Text>
          <Text style={[styles.telemetryValueSmall, { color: statusColor }]}>
            {result.isOptimal ? '⭐ Optimal' : result.denaturationState.split(' ')[0]}
          </Text>
        </View>
      </View>
    </View>
  );
};

// =========================================================================
// 5. MARKET EQUILIBRIUM SIMULATOR VIEW
// =========================================================================
export const MarketSimulatorView: React.FC<SimulatorProps<MarketEquilibriumResult>> = ({
  result,
  theme,
}) => {
  const styles = createStyles(theme);

  return (
    <View style={styles.container}>
      <View style={styles.canvasArea}>
        {/* Coordinate Chart Representation */}
        <View style={styles.marketCoordinateBox}>
          {/* Demand curve line (downward slope) */}
          <View style={styles.demandCurveLine} />
          <Text style={styles.demandLabel}>Demand (D)</Text>

          {/* Supply curve line (upward slope) */}
          <View style={styles.supplyCurveLine} />
          <Text style={styles.supplyLabel}>Supply (S)</Text>

          {/* Equilibrium intersection point */}
          <View style={styles.equilibriumIntersection}>
            <Text style={styles.equilibriumPointText}>P*={result.equilibriumPriceEtb}</Text>
          </View>
        </View>

        {/* Market Outcome Status */}
        <View style={styles.marketOutcomeBadge}>
          <Text style={styles.marketOutcomeText}>Market: {result.marketOutcome}</Text>
        </View>
      </View>

      {/* Telemetry */}
      <View style={styles.telemetryRow}>
        <View style={styles.telemetryCard}>
          <Text style={styles.telemetryLabel}>Eq. Price</Text>
          <Text style={styles.telemetryValue}>{result.equilibriumPriceEtb} ETB</Text>
        </View>
        <View style={styles.telemetryCard}>
          <Text style={styles.telemetryLabel}>Eq. Quantity</Text>
          <Text style={styles.telemetryValue}>{result.equilibriumQuantityUnits}</Text>
        </View>
        <View style={styles.telemetryCard}>
          <Text style={styles.telemetryLabel}>Shortage/Surplus</Text>
          <Text style={styles.telemetryValue}>{result.shortageOrSurplusUnits}</Text>
        </View>
      </View>
    </View>
  );
};

// =========================================================================
// SHARED STYLES FACTORY
// =========================================================================
function createStyles(theme: Theme) {
  return StyleSheet.create({
    container: {
      width: '100%',
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.lg,
      borderWidth: 1,
      borderColor: theme.colors.border,
      overflow: 'hidden',
    },
    canvasArea: {
      height: 200,
      backgroundColor: '#0F172A',
      justifyContent: 'center',
      alignItems: 'center',
      position: 'relative',
    },
    // Pendulum
    pivotCeiling: {
      position: 'absolute',
      top: 10,
      width: 140,
      height: 6,
      backgroundColor: '#475569',
      borderRadius: 3,
    },
    pivotPoint: {
      position: 'absolute',
      top: 12,
      width: 12,
      height: 12,
      borderRadius: 6,
      backgroundColor: '#94A3B8',
    },
    pendulumArm: {
      position: 'absolute',
      top: 16,
      width: 2,
      backgroundColor: '#CBD5E1',
      alignItems: 'center',
      transformOrigin: 'top center',
    },
    bob: {
      position: 'absolute',
      bottom: -16,
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: '#6366F1',
      borderWidth: 2,
      borderColor: '#A5B4FC',
      shadowColor: '#6366F1',
      shadowRadius: 8,
      shadowOpacity: 0.8,
      elevation: 6,
    },
    velocityBadge: {
      position: 'absolute',
      bottom: 12,
      right: 14,
      backgroundColor: 'rgba(30, 41, 59, 0.85)',
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 12,
    },
    velocityBadgeText: {
      color: '#38BDF8',
      fontSize: 12,
      fontWeight: '600',
    },
    // Circuit
    circuitLoop: {
      width: 220,
      height: 130,
      borderWidth: 3,
      borderColor: '#0284C7',
      borderRadius: 16,
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: 10,
    },
    circuitBattery: {
      backgroundColor: '#1E293B',
      paddingHorizontal: 12,
      paddingVertical: 4,
      borderRadius: 6,
      borderWidth: 1,
      borderColor: '#38BDF8',
    },
    circuitResistor: {
      backgroundColor: '#1E293B',
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 6,
      borderWidth: 1,
      borderColor: '#F97316',
    },
    circuitBulb: {
      width: 36,
      height: 36,
      borderRadius: 18,
      justifyContent: 'center',
      alignItems: 'center',
      shadowColor: '#FACC15',
      shadowRadius: 12,
      elevation: 8,
    },
    bulbText: {
      fontSize: 20,
    },
    circuitComponentText: {
      color: '#F8FAFC',
      fontSize: 12,
      fontWeight: '700',
    },
    // Titration
    buretteBody: {
      position: 'absolute',
      top: 10,
      alignItems: 'center',
    },
    buretteGraduationText: {
      color: '#94A3B8',
      fontSize: 11,
      fontWeight: '600',
    },
    titrantDroplet: {
      width: 4,
      height: 12,
      backgroundColor: '#38BDF8',
      borderRadius: 2,
      marginTop: 4,
    },
    flaskVessel: {
      position: 'absolute',
      bottom: 10,
      width: 100,
      height: 100,
      borderWidth: 3,
      borderColor: '#94A3B8',
      borderRadius: 16,
      borderTopLeftRadius: 6,
      borderTopRightRadius: 6,
      overflow: 'hidden',
      justifyContent: 'flex-end',
    },
    flaskLiquid: {
      width: '100%',
      justifyContent: 'center',
      alignItems: 'center',
    },
    solutionText: {
      fontSize: 13,
      fontWeight: '800',
      color: '#0F172A',
    },
    // Enzyme
    testTubeVessel: {
      width: 60,
      height: 120,
      borderWidth: 3,
      borderColor: '#94A3B8',
      borderRadius: 30,
      borderTopLeftRadius: 4,
      borderTopRightRadius: 4,
      overflow: 'hidden',
      justifyContent: 'flex-end',
    },
    enzymeLiquid: {
      width: '100%',
      height: '75%',
      backgroundColor: '#10B981',
      justifyContent: 'center',
      alignItems: 'center',
    },
    bubbleAnimation: {
      fontSize: 16,
    },
    stateBadge: {
      position: 'absolute',
      bottom: 10,
      paddingHorizontal: 12,
      paddingVertical: 4,
      borderRadius: 12,
      borderWidth: 1,
      backgroundColor: 'rgba(15, 23, 42, 0.9)',
    },
    stateBadgeText: {
      fontSize: 12,
      fontWeight: '700',
    },
    // Market
    marketCoordinateBox: {
      width: 220,
      height: 140,
      borderLeftWidth: 2,
      borderBottomWidth: 2,
      borderColor: '#64748B',
      position: 'relative',
    },
    demandCurveLine: {
      position: 'absolute',
      top: 15,
      left: 10,
      width: 180,
      height: 3,
      backgroundColor: '#EF4444',
      transform: [{ rotate: '32deg' }],
    },
    demandLabel: {
      position: 'absolute',
      top: 10,
      left: 12,
      color: '#EF4444',
      fontSize: 11,
      fontWeight: '700',
    },
    supplyCurveLine: {
      position: 'absolute',
      bottom: 20,
      left: 10,
      width: 180,
      height: 3,
      backgroundColor: '#10B981',
      transform: [{ rotate: '-32deg' }],
    },
    supplyLabel: {
      position: 'absolute',
      bottom: 8,
      left: 12,
      color: '#10B981',
      fontSize: 11,
      fontWeight: '700',
    },
    equilibriumIntersection: {
      position: 'absolute',
      top: 60,
      left: 95,
      backgroundColor: '#F59E0B',
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: 8,
    },
    equilibriumPointText: {
      color: '#0F172A',
      fontSize: 10,
      fontWeight: '800',
    },
    marketOutcomeBadge: {
      position: 'absolute',
      bottom: 8,
      backgroundColor: 'rgba(30, 41, 59, 0.9)',
      paddingHorizontal: 10,
      paddingVertical: 3,
      borderRadius: 10,
    },
    marketOutcomeText: {
      color: '#F8FAFC',
      fontSize: 11,
      fontWeight: '600',
    },
    // Telemetry Footer
    telemetryRow: {
      flexDirection: 'row',
      padding: 12,
      gap: 8,
      backgroundColor: theme.colors.surface,
    },
    telemetryCard: {
      flex: 1,
      backgroundColor: theme.colors.surfaceSubtle,
      borderRadius: theme.radius.md,
      paddingVertical: 8,
      paddingHorizontal: 6,
      alignItems: 'center',
    },
    telemetryLabel: {
      fontSize: 11,
      color: theme.colors.textSecondary,
      marginBottom: 2,
    },
    telemetryValue: {
      fontSize: 14,
      fontWeight: '700',
      color: theme.colors.textPrimary,
    },
    telemetryValueSmall: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.colors.textPrimary,
    },
  });
}
