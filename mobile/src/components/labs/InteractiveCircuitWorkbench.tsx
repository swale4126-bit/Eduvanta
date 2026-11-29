import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { computeCircuit } from '../../services/labs/simulationEngines';

interface InteractiveCircuitWorkbenchProps {
  voltageVolts: number;
  onVoltageChange: (v: number) => void;
  resistorOhms: number;
  onResistorChange: (r: number) => void;
  onMeasurementCompleted: (data: {
    voltageV: number;
    currentMa: number;
    resistanceOhms: number;
    powerW: number;
  }) => void;
  isTeacherLocked?: boolean;
}

export const InteractiveCircuitWorkbench: React.FC<InteractiveCircuitWorkbenchProps> = ({
  voltageVolts,
  onVoltageChange,
  resistorOhms,
  onResistorChange,
  onMeasurementCompleted,
  isTeacherLocked = false,
}) => {
  const [switchClosed, setSwitchClosed] = useState(false);
  const [meterMode, setMeterMode] = useState<'Ammeter' | 'Voltmeter'>('Ammeter');
  const [shortCircuitError, setShortCircuitError] = useState(false);

  const circuitResult = computeCircuit({
    voltageVolts,
    resistorOhms: shortCircuitError ? 0.01 : resistorOhms,
    temperatureKelvin: 293,
  });

  const currentMa = switchClosed ? circuitResult.currentMilliamps : 0;
  const currentAmps = switchClosed ? circuitResult.currentAmps : 0;
  const effectiveOhms = circuitResult.effectiveResistanceOhms;
  const powerWatts = switchClosed ? circuitResult.powerWatts : 0;

  // Bulb brightness scales with current (up to 250 mA)
  const bulbBrightness = Math.min(1.0, Math.max(0.08, currentMa / 250));

  const handleToggleSwitch = () => {
    if (isTeacherLocked) return;

    if (!switchClosed && resistorOhms === 0) {
      setShortCircuitError(true);
      setSwitchClosed(false);
      return;
    }

    setShortCircuitError(false);
    const nextState = !switchClosed;
    setSwitchClosed(nextState);

    if (nextState) {
      onMeasurementCompleted({
        voltageV: voltageVolts,
        currentMa: circuitResult.currentMilliamps,
        resistanceOhms: effectiveOhms,
        powerW: circuitResult.powerWatts,
      });
    }
  };

  return (
    <View style={styles.card}>
      {/* Workbench Header */}
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Ionicons name="flash-outline" size={18} color="#2563EB" />
          <Text style={styles.title}>DC Electric Circuit Breadboard</Text>
        </View>
        <View style={[styles.statusBadge, switchClosed ? styles.statusClosed : styles.statusOpen]}>
          <Text style={styles.statusText}>
            {switchClosed ? '🟢 Circuit Closed (ON)' : '⚪ Circuit Open (OFF)'}
          </Text>
        </View>
      </View>

      {/* Breadboard Visual Canvas */}
      <View style={styles.canvasArea}>
        {/* Circuit Loop Track */}
        <View style={styles.circuitLoop}>
          {/* 1. DC Battery Cell (Top Left) */}
          <View style={styles.componentBox}>
            <Text style={styles.batteryIcon}>🔋</Text>
            <Text style={styles.componentName}>DC Source</Text>
            <Text style={styles.componentValue}>{voltageVolts} V</Text>
          </View>

          {/* Wire Top */}
          <View style={[styles.wireH, { width: 40 }]} />

          {/* 2. SPST Knife Switch (Top Right) */}
          <TouchableOpacity
            style={[styles.switchBox, switchClosed && styles.switchBoxClosed]}
            onPress={handleToggleSwitch}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel={switchClosed ? 'Open Knife Switch' : 'Close Knife Switch'}
          >
            <Ionicons
              name={switchClosed ? 'toggle' : 'toggle-outline'}
              size={28}
              color={switchClosed ? '#16A34A' : '#64748B'}
            />
            <Text style={styles.switchLabel}>{switchClosed ? 'CLOSED' : 'OPEN'}</Text>
          </TouchableOpacity>

          {/* Wire Right */}
          <View style={[styles.wireV, { height: 30 }]} />

          {/* 3. Carbon Resistor (Right) */}
          <View style={styles.resistorBox}>
            <Text style={{ fontSize: 18 }}>〰️</Text>
            <Text style={styles.componentName}>Resistor (R)</Text>
            <Text style={styles.componentValue}>{resistorOhms} Ω</Text>
          </View>

          {/* Wire Bottom */}
          <View style={[styles.wireH, { width: 40 }]} />

          {/* 4. Indicator Light Bulb (Bottom) */}
          <View
            style={[
              styles.bulbBox,
              switchClosed && {
                backgroundColor: `rgba(250, 204, 21, ${bulbBrightness})`,
                borderColor: '#EAB308',
                shadowColor: '#EAB308',
                shadowOpacity: bulbBrightness * 0.9,
                shadowRadius: 8,
                elevation: 4,
              },
            ]}
          >
            <Text style={styles.bulbEmoji}>💡</Text>
            <Text style={styles.bulbSubText}>
              {switchClosed ? `${currentMa.toFixed(1)} mA` : '0 mA'}
            </Text>
          </View>
        </View>

        {/* Digital Multimeter Display */}
        <View style={styles.multimeter}>
          <View style={styles.meterHeader}>
            <Ionicons name="speedometer-outline" size={14} color="#2563EB" />
            <Text style={styles.meterTitle}>Digital Multimeter</Text>
          </View>

          <View style={styles.meterDisplay}>
            <Text style={styles.meterValue}>
              {meterMode === 'Ammeter'
                ? `${currentMa.toFixed(2)} mA`
                : `${(switchClosed ? voltageVolts : 0).toFixed(2)} V`}
            </Text>
            <Text style={styles.meterUnit}>
              {meterMode === 'Ammeter' ? 'Current (I)' : 'Voltage (V)'}
            </Text>
          </View>

          <View style={styles.meterToggles}>
            <TouchableOpacity
              style={[styles.meterToggleBtn, meterMode === 'Ammeter' && styles.meterToggleActive]}
              onPress={() => setMeterMode('Ammeter')}
            >
              <Text style={[styles.meterToggleText, meterMode === 'Ammeter' && styles.meterToggleTextActive]}>
                Ammeter (A)
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.meterToggleBtn, meterMode === 'Voltmeter' && styles.meterToggleActive]}
              onPress={() => setMeterMode('Voltmeter')}
            >
              <Text style={[styles.meterToggleText, meterMode === 'Voltmeter' && styles.meterToggleTextActive]}>
                Voltmeter (V)
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Short Circuit Warning Alert */}
      {shortCircuitError && (
        <View style={styles.shortErrorBox}>
          <Ionicons name="warning" size={18} color="#DC2626" />
          <Text style={styles.shortErrorText}>
            Short Circuit Warning! You cannot close the switch with 0Ω resistance. Select a resistor before turning on power.
          </Text>
        </View>
      )}

      {/* Switch Tap Button */}
      <View style={{ paddingHorizontal: 14, paddingTop: 6 }}>
        <TouchableOpacity
          style={[styles.mainSwitchBtn, switchClosed ? styles.btnRed : styles.btnGreen]}
          onPress={handleToggleSwitch}
          activeOpacity={0.8}
        >
          <Ionicons name={switchClosed ? 'power' : 'play'} size={18} color="#FFFFFF" />
          <Text style={styles.mainSwitchBtnText}>
            {switchClosed ? 'Open Knife Switch (Cut Current)' : 'Close Knife Switch (Complete Circuit)'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Circuit Parameter Controls */}
      <View style={styles.controlsSection}>
        {/* Voltage Selector */}
        <View style={styles.controlRow}>
          <Text style={styles.controlLabel}>Battery Voltage (V):</Text>
          <View style={styles.pillGroup}>
            {[1.5, 3.0, 6.0, 9.0, 12.0].map((v) => (
              <TouchableOpacity
                key={v}
                style={[
                  styles.pill,
                  voltageVolts === v && styles.pillActive,
                  isTeacherLocked && styles.pillDisabled,
                ]}
                onPress={() => !isTeacherLocked && onVoltageChange(v)}
                disabled={isTeacherLocked}
              >
                <Text style={[styles.pillText, voltageVolts === v && styles.pillTextActive]}>
                  {v} V
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Resistor Selector */}
        <View style={styles.controlRow}>
          <Text style={styles.controlLabel}>Resistor Value (R):</Text>
          <View style={styles.pillGroup}>
            {[10, 20, 50, 100, 200].map((r) => (
              <TouchableOpacity
                key={r}
                style={[
                  styles.pill,
                  resistorOhms === r && styles.pillActive,
                  isTeacherLocked && styles.pillDisabled,
                ]}
                onPress={() => !isTeacherLocked && onResistorChange(r)}
                disabled={isTeacherLocked}
              >
                <Text style={[styles.pillText, resistorOhms === r && styles.pillTextActive]}>
                  {r} Ω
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
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  statusClosed: {
    backgroundColor: '#DCFCE7',
  },
  statusOpen: {
    backgroundColor: '#F1F5F9',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#1E293B',
  },
  canvasArea: {
    height: 240,
    backgroundColor: '#F0FDF4',
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  circuitLoop: {
    width: '60%',
    height: 200,
    borderWidth: 3,
    borderColor: '#334155',
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    padding: 10,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  componentBox: {
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    padding: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    width: 68,
  },
  batteryIcon: {
    fontSize: 20,
  },
  componentName: {
    fontSize: 9,
    color: '#64748B',
    fontWeight: '600',
  },
  componentValue: {
    fontSize: 11,
    fontWeight: '800',
    color: '#0F172A',
  },
  switchBox: {
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    padding: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    width: 68,
  },
  switchBoxClosed: {
    backgroundColor: '#DCFCE7',
    borderColor: '#86EFAC',
  },
  switchLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: '#334155',
  },
  resistorBox: {
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    padding: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    width: 68,
  },
  bulbBox: {
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    padding: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    width: 68,
  },
  bulbEmoji: {
    fontSize: 22,
  },
  bulbSubText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#475569',
  },
  wireH: {
    height: 3,
    backgroundColor: '#334155',
  },
  wireV: {
    width: 3,
    backgroundColor: '#334155',
  },
  multimeter: {
    width: '37%',
    backgroundColor: '#0F172A',
    borderRadius: 12,
    padding: 10,
    gap: 6,
  },
  meterHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  meterTitle: {
    fontSize: 10,
    fontWeight: '700',
    color: '#94A3B8',
  },
  meterDisplay: {
    backgroundColor: '#020617',
    borderRadius: 8,
    padding: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  meterValue: {
    fontSize: 16,
    fontWeight: '800',
    color: '#22C55E',
    fontVariant: ['tabular-nums'],
  },
  meterUnit: {
    fontSize: 9,
    color: '#64748B',
    marginTop: 2,
  },
  meterToggles: {
    gap: 4,
    marginTop: 4,
  },
  meterToggleBtn: {
    backgroundColor: '#1E293B',
    paddingVertical: 5,
    borderRadius: 6,
    alignItems: 'center',
  },
  meterToggleActive: {
    backgroundColor: '#2563EB',
  },
  meterToggleText: {
    fontSize: 10,
    color: '#94A3B8',
    fontWeight: '600',
  },
  meterToggleTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  shortErrorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEF2F2',
    padding: 10,
    marginHorizontal: 14,
    marginTop: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FCA5A5',
  },
  shortErrorText: {
    fontSize: 11,
    color: '#991B1B',
    flex: 1,
  },
  mainSwitchBtn: {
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
  mainSwitchBtnText: {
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
});
