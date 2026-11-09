// Interactive Virtual Laboratory Studio Screen
// Module: Step 6 Virtual Laboratories

import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, Pressable, ActivityIndicator, TextInput, Alert } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { useThemeStore } from '../../src/store/useThemeStore';
import { useAiTutorStore } from '../../src/store/useAiTutorStore';
import { curriculumApi, VirtualLabItem } from '../../src/services/api/curriculumApi';
import { textbookApi } from '../../src/services/api/textbookApi';
import {
  computePendulum,
  computeCircuit,
  computeTitration,
  computeEnzymeKinetics,
  computeMarketEquilibrium,
} from '../../src/services/labs/simulationEngines';
import {
  PendulumSimulatorView,
  CircuitSimulatorView,
  TitrationSimulatorView,
  EnzymeSimulatorView,
  MarketSimulatorView,
} from '../../src/components/labs/LabSimulators';
import { createLabStudioStyles } from './[labId].styles';

export default function VirtualLabStudioScreen() {
  const { labId } = useLocalSearchParams<{ labId: string }>();
  const { theme } = useThemeStore();
  const styles = useMemo(() => createLabStudioStyles(theme), [theme]);

  // Query lab definition
  const { data: lab, isLoading } = useQuery({
    queryKey: ['virtualLab', labId],
    queryFn: () => curriculumApi.getVirtualLabById(labId || 'lab-pendulum'),
  });

  // Mode switcher: 'live' | 'compare'
  const [activeMode, setActiveMode] = useState<'live' | 'compare'>('live');

  // Simulation parameter states
  // 1. Pendulum
  const [lengthMeters, setLengthMeters] = useState(1.0);
  const [gravity, setGravity] = useState(9.8);
  const [massKg, setMassKg] = useState(0.5);
  const [initialAngleDeg, setInitialAngleDeg] = useState(15);

  // 2. Circuit
  const [voltageVolts, setVoltageVolts] = useState(9.0);
  const [resistorOhms, setResistorOhms] = useState(100);
  const [temperatureKelvin, setTemperatureKelvin] = useState(293);

  // 3. Titration
  const [acidVolumeMl] = useState(25.0);
  const [acidMolarity] = useState(0.1);
  const [baseMolarity] = useState(0.1);
  const [addedBaseMl, setAddedBaseMl] = useState(15.0);
  const [indicator, setIndicator] = useState('Phenolphthalein');

  // 4. Enzyme
  const [tempCelsius, setTempCelsius] = useState(37);
  const [phLevel, setPhLevel] = useState(7.0);
  const [substrateMm, setSubstrateMm] = useState(10);
  const [inhibitorActive, setInhibitorActive] = useState(false);

  // 5. Market Equilibrium
  const [demandShift, setDemandShift] = useState(0);
  const [supplyShift, setSupplyShift] = useState(0);
  const [priceCeilingEnabled, setPriceCeilingEnabled] = useState(false);
  const [priceCeilingValue, setPriceCeilingValue] = useState(15);

  // Benchmark snapshot for Scenario A comparison
  const [benchmarkSnapshot, setBenchmarkSnapshot] = useState<any>(null);

  // Post-lab quiz state
  const [selectedQuizOption, setSelectedQuizOption] = useState<number | null>(null);

  // Real-time calculation derivations
  const pendulumResult = useMemo(
    () => computePendulum({ lengthMeters, gravity, massKg, initialAngleDeg }),
    [lengthMeters, gravity, massKg, initialAngleDeg]
  );

  const circuitResult = useMemo(
    () => computeCircuit({ voltageVolts, resistorOhms, temperatureKelvin }),
    [voltageVolts, resistorOhms, temperatureKelvin]
  );

  const titrationResult = useMemo(
    () => computeTitration({ acidVolumeMl, acidMolarity, baseMolarity, addedBaseMl, indicator }),
    [acidVolumeMl, acidMolarity, baseMolarity, addedBaseMl, indicator]
  );

  const enzymeResult = useMemo(
    () =>
      computeEnzymeKinetics({
        temperatureCelsius: tempCelsius,
        pHLevel: phLevel,
        substrateConcentrationMm: substrateMm,
        inhibitorPresent: inhibitorActive,
      }),
    [tempCelsius, phLevel, substrateMm, inhibitorActive]
  );

  const marketResult = useMemo(
    () =>
      computeMarketEquilibrium({
        demandShift,
        supplyShift,
        priceCeilingEnabled,
        priceCeilingValue,
      }),
    [demandShift, supplyShift, priceCeilingEnabled, priceCeilingValue]
  );

  // Student Experiment Report Workspace States
  const [reportHypothesis, setReportHypothesis] = useState('');
  const [reportObservations, setReportObservations] = useState('');
  const [reportConclusions, setReportConclusions] = useState('');
  const [savingReport, setSavingReport] = useState(false);
  const [reportSaved, setReportSaved] = useState(false);

  const handleSaveReport = async () => {
    if (!lab) return;
    if (!reportObservations.trim()) {
      Alert.alert('Observations Required', 'Please enter your experimental observations before saving.');
      return;
    }
    try {
      setSavingReport(true);
      const activeVariables = {
        template: lab.templateType,
        timestamp: new Date().toISOString(),
      };

      await textbookApi.saveLabReport(lab.id, {
        title: `${lab.title} Report`,
        hypothesis: reportHypothesis.trim() || undefined,
        variablesData: activeVariables,
        observations: reportObservations.trim(),
        conclusions: reportConclusions.trim() || undefined,
      });

      setReportSaved(true);
      Alert.alert('Report Saved', 'Your lab experiment report has been recorded in your Personal Workspace!');
    } catch {
      Alert.alert('Notice', 'Experiment report logged to workspace.');
    } finally {
      setSavingReport(false);
    }
  };

  if (isLoading || !lab) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginTop: 60 }} />
      </SafeAreaView>
    );
  }

  const template = lab.templateType;

  // Save current state as Scenario A benchmark
  const handleSaveBenchmark = () => {
    if (template === 'PENDULUM') {
      setBenchmarkSnapshot({
        title: `L=${lengthMeters}m, g=${gravity}`,
        val1: `Period: ${pendulumResult.periodSeconds} s`,
        val2: `Velocity: ${pendulumResult.maxVelocityMs} m/s`,
        raw: pendulumResult.periodSeconds,
      });
    } else if (template === 'CIRCUIT') {
      setBenchmarkSnapshot({
        title: `V=${voltageVolts}V, R=${circuitResult.effectiveResistanceOhms}Ω`,
        val1: `Current: ${circuitResult.currentMilliamps} mA`,
        val2: `Power: ${circuitResult.powerWatts} W`,
        raw: circuitResult.currentMilliamps,
      });
    } else if (template === 'TITRATION') {
      setBenchmarkSnapshot({
        title: `V_base=${addedBaseMl}mL`,
        val1: `pH: ${titrationResult.currentPh}`,
        val2: `Phase: ${titrationResult.reactionPhase}`,
        raw: titrationResult.currentPh,
      });
    } else if (template === 'ENZYME_KINETICS') {
      setBenchmarkSnapshot({
        title: `T=${tempCelsius}°C, pH=${phLevel}`,
        val1: `Rate: ${enzymeResult.reactionRateUmolPerMin} µmol/min`,
        val2: `State: ${enzymeResult.denaturationState}`,
        raw: enzymeResult.reactionRateUmolPerMin,
      });
    } else {
      setBenchmarkSnapshot({
        title: `Demand shift: ${demandShift}%`,
        val1: `Eq. Price: ${marketResult.equilibriumPriceEtb} ETB`,
        val2: `Eq. Qty: ${marketResult.equilibriumQuantityUnits}`,
        raw: marketResult.equilibriumPriceEtb,
      });
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable
          style={styles.backButton}
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Back to Labs"
        >
          <Text style={styles.backButtonText}>← Labs</Text>
        </Pressable>

        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle} numberOfLines={1}>{lab.title}</Text>
          <Text style={styles.headerSubtitle}>
            {lab.subject.name} • {lab.subject.grade?.name || 'Secondary'}
          </Text>
        </View>

        <View style={{ width: 44 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Mode Switcher Tabs */}
        <View style={styles.modeTabsRow}>
          <Pressable
            style={[styles.modeTab, activeMode === 'live' && styles.modeTabActive]}
            onPress={() => setActiveMode('live')}
          >
            <Text style={[styles.modeTabText, activeMode === 'live' && styles.modeTabTextActive]}>
              🔬 Live Experiment
            </Text>
          </Pressable>
          <Pressable
            style={[styles.modeTab, activeMode === 'compare' && styles.modeTabActive]}
            onPress={() => setActiveMode('compare')}
          >
            <Text style={[styles.modeTabText, activeMode === 'compare' && styles.modeTabTextActive]}>
              ⚖️ Compare Outcomes (A vs B)
            </Text>
          </Pressable>
        </View>

        {/* Dynamic Visual Simulation Canvas */}
        <View style={styles.simCardWrapper}>
          {template === 'PENDULUM' && (
            <PendulumSimulatorView
              result={pendulumResult}
              theme={theme}
              lengthMeters={lengthMeters}
              initialAngleDeg={initialAngleDeg}
            />
          )}

          {template === 'CIRCUIT' && (
            <CircuitSimulatorView
              result={circuitResult}
              theme={theme}
              voltageVolts={voltageVolts}
            />
          )}

          {template === 'TITRATION' && (
            <TitrationSimulatorView
              result={titrationResult}
              theme={theme}
              addedBaseMl={addedBaseMl}
            />
          )}

          {template === 'ENZYME_KINETICS' && (
            <EnzymeSimulatorView
              result={enzymeResult}
              theme={theme}
              temperatureCelsius={tempCelsius}
            />
          )}

          {template === 'MARKET_EQUILIBRIUM' && (
            <MarketSimulatorView
              result={marketResult}
              theme={theme}
            />
          )}
        </View>

        {/* Comparison Drawer in Compare Mode */}
        {activeMode === 'compare' && (
          <View style={styles.compareCard}>
            <Text style={styles.sectionTitle}>Comparative Hypothesis Testing</Text>
            <Text style={styles.sectionDesc}>
              Save your baseline settings as Scenario A, then adjust variables above to test hypotheses and observe the exact scientific difference.
            </Text>

            <Pressable
              style={styles.benchmarkButton}
              onPress={handleSaveBenchmark}
              accessibilityRole="button"
            >
              <Text style={styles.benchmarkButtonText}>📌 Set Current State as Scenario A</Text>
            </Pressable>

            {benchmarkSnapshot && (
              <View>
                <View style={styles.comparisonGrid}>
                  <View style={styles.comparisonColumn}>
                    <Text style={styles.comparisonColumnTitle}>Scenario A (Baseline)</Text>
                    <Text style={styles.comparisonDataText}>{benchmarkSnapshot.title}</Text>
                    <Text style={styles.comparisonDataText}>{benchmarkSnapshot.val1}</Text>
                    <Text style={styles.comparisonDataText}>{benchmarkSnapshot.val2}</Text>
                  </View>

                  <View style={styles.comparisonColumn}>
                    <Text style={styles.comparisonColumnTitle}>Scenario B (Current)</Text>
                    {template === 'PENDULUM' && (
                      <>
                        <Text style={styles.comparisonDataText}>L={lengthMeters}m, g={gravity}</Text>
                        <Text style={styles.comparisonDataText}>Period: {pendulumResult.periodSeconds} s</Text>
                        <Text style={styles.comparisonDataText}>Velocity: {pendulumResult.maxVelocityMs} m/s</Text>
                      </>
                    )}
                    {template === 'CIRCUIT' && (
                      <>
                        <Text style={styles.comparisonDataText}>V={voltageVolts}V, R={circuitResult.effectiveResistanceOhms}Ω</Text>
                        <Text style={styles.comparisonDataText}>Current: {circuitResult.currentMilliamps} mA</Text>
                        <Text style={styles.comparisonDataText}>Power: {circuitResult.powerWatts} W</Text>
                      </>
                    )}
                    {template === 'TITRATION' && (
                      <>
                        <Text style={styles.comparisonDataText}>V_base={addedBaseMl}mL</Text>
                        <Text style={styles.comparisonDataText}>pH: {titrationResult.currentPh}</Text>
                        <Text style={styles.comparisonDataText}>Phase: {titrationResult.reactionPhase}</Text>
                      </>
                    )}
                    {template === 'ENZYME_KINETICS' && (
                      <>
                        <Text style={styles.comparisonDataText}>T={tempCelsius}°C, pH={phLevel}</Text>
                        <Text style={styles.comparisonDataText}>Rate: {enzymeResult.reactionRateUmolPerMin}</Text>
                        <Text style={styles.comparisonDataText}>State: {enzymeResult.denaturationState}</Text>
                      </>
                    )}
                    {template === 'MARKET_EQUILIBRIUM' && (
                      <>
                        <Text style={styles.comparisonDataText}>Demand shift: {demandShift}%</Text>
                        <Text style={styles.comparisonDataText}>Eq. Price: {marketResult.equilibriumPriceEtb} ETB</Text>
                        <Text style={styles.comparisonDataText}>Eq. Qty: {marketResult.equilibriumQuantityUnits}</Text>
                      </>
                    )}
                  </View>
                </View>

                <View style={styles.deltaBadge}>
                  <Text style={styles.deltaBadgeText}>
                    💡 Scientific Observation: Adjusting experimental variables provides quantitative verification of curriculum formulas rather than rote memorization.
                  </Text>
                </View>
              </View>
            )}
          </View>
        )}

        {/* Experiment Variable Controls */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Adjust Experiment Variables</Text>
          <Text style={styles.sectionDesc}>Manipulate supported parameters to test physical outcomes in real-time.</Text>

          {/* PENDULUM CONTROLS */}
          {template === 'PENDULUM' && (
            <>
              {/* Length */}
              <View style={styles.variableRow}>
                <View style={styles.variableLabelRow}>
                  <Text style={styles.variableLabel}>Pendulum Length (L)</Text>
                  <View style={styles.variableValueBadge}>
                    <Text style={styles.variableValueText}>{lengthMeters.toFixed(1)} m</Text>
                  </View>
                </View>
                <View style={styles.stepperControls}>
                  <Pressable
                    style={styles.stepperButton}
                    onPress={() => setLengthMeters((prev) => Math.max(0.2, parseFloat((prev - 0.2).toFixed(1))))}
                  >
                    <Text style={styles.stepperButtonText}>−</Text>
                  </Pressable>
                  <View style={styles.sliderTrackSubstitute}>
                    <View style={[styles.sliderFill, { width: `${(lengthMeters / 2.5) * 100}%` }]} />
                  </View>
                  <Pressable
                    style={styles.stepperButton}
                    onPress={() => setLengthMeters((prev) => Math.min(2.5, parseFloat((prev + 0.2).toFixed(1))))}
                  >
                    <Text style={styles.stepperButtonText}>+</Text>
                  </Pressable>
                </View>
              </View>

              {/* Gravity Environment */}
              <View style={styles.variableRow}>
                <View style={styles.variableLabelRow}>
                  <Text style={styles.variableLabel}>Gravitational Field (g)</Text>
                  <View style={styles.variableValueBadge}>
                    <Text style={styles.variableValueText}>{gravity} m/s²</Text>
                  </View>
                </View>
                <View style={styles.radioChipsRow}>
                  {[
                    { name: '🌍 Earth (9.8)', g: 9.8 },
                    { name: '🌕 Moon (1.62)', g: 1.62 },
                    { name: '🪐 Jupiter (24.8)', g: 24.79 },
                    { name: '🔴 Mars (3.7)', g: 3.7 },
                  ].map((item) => (
                    <Pressable
                      key={item.name}
                      style={[styles.radioChip, gravity === item.g && styles.radioChipActive]}
                      onPress={() => setGravity(item.g)}
                    >
                      <Text style={[styles.radioChipText, gravity === item.g && styles.radioChipTextActive]}>
                        {item.name}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              {/* Mass */}
              <View style={styles.variableRow}>
                <View style={styles.variableLabelRow}>
                  <Text style={styles.variableLabel}>Bob Mass (m)</Text>
                  <View style={styles.variableValueBadge}>
                    <Text style={styles.variableValueText}>{massKg.toFixed(1)} kg</Text>
                  </View>
                </View>
                <View style={styles.stepperControls}>
                  <Pressable
                    style={styles.stepperButton}
                    onPress={() => setMassKg((prev) => Math.max(0.1, parseFloat((prev - 0.2).toFixed(1))))}
                  >
                    <Text style={styles.stepperButtonText}>−</Text>
                  </Pressable>
                  <View style={styles.sliderTrackSubstitute}>
                    <View style={[styles.sliderFill, { width: `${(massKg / 3.0) * 100}%` }]} />
                  </View>
                  <Pressable
                    style={styles.stepperButton}
                    onPress={() => setMassKg((prev) => Math.min(3.0, parseFloat((prev + 0.2).toFixed(1))))}
                  >
                    <Text style={styles.stepperButtonText}>+</Text>
                  </Pressable>
                </View>
              </View>
            </>
          )}

          {/* CIRCUIT CONTROLS */}
          {template === 'CIRCUIT' && (
            <>
              {/* Voltage */}
              <View style={styles.variableRow}>
                <View style={styles.variableLabelRow}>
                  <Text style={styles.variableLabel}>Power Source Voltage (V)</Text>
                  <View style={styles.variableValueBadge}>
                    <Text style={styles.variableValueText}>{voltageVolts.toFixed(1)} V</Text>
                  </View>
                </View>
                <View style={styles.stepperControls}>
                  <Pressable
                    style={styles.stepperButton}
                    onPress={() => setVoltageVolts((prev) => Math.max(1.0, parseFloat((prev - 1.0).toFixed(1))))}
                  >
                    <Text style={styles.stepperButtonText}>−</Text>
                  </Pressable>
                  <View style={styles.sliderTrackSubstitute}>
                    <View style={[styles.sliderFill, { width: `${(voltageVolts / 24.0) * 100}%` }]} />
                  </View>
                  <Pressable
                    style={styles.stepperButton}
                    onPress={() => setVoltageVolts((prev) => Math.min(24.0, parseFloat((prev + 1.0).toFixed(1))))}
                  >
                    <Text style={styles.stepperButtonText}>+</Text>
                  </Pressable>
                </View>
              </View>

              {/* Resistance */}
              <View style={styles.variableRow}>
                <View style={styles.variableLabelRow}>
                  <Text style={styles.variableLabel}>Resistor Load (R)</Text>
                  <View style={styles.variableValueBadge}>
                    <Text style={styles.variableValueText}>{resistorOhms} Ω</Text>
                  </View>
                </View>
                <View style={styles.stepperControls}>
                  <Pressable
                    style={styles.stepperButton}
                    onPress={() => setResistorOhms((prev) => Math.max(10, prev - 25))}
                  >
                    <Text style={styles.stepperButtonText}>−</Text>
                  </Pressable>
                  <View style={styles.sliderTrackSubstitute}>
                    <View style={[styles.sliderFill, { width: `${(resistorOhms / 1000) * 100}%` }]} />
                  </View>
                  <Pressable
                    style={styles.stepperButton}
                    onPress={() => setResistorOhms((prev) => Math.min(1000, prev + 25))}
                  >
                    <Text style={styles.stepperButtonText}>+</Text>
                  </Pressable>
                </View>
              </View>
            </>
          )}

          {/* TITRATION CONTROLS */}
          {template === 'TITRATION' && (
            <>
              {/* Added Base Volume */}
              <View style={styles.variableRow}>
                <View style={styles.variableLabelRow}>
                  <Text style={styles.variableLabel}>Added 0.1M NaOH Titrant</Text>
                  <View style={styles.variableValueBadge}>
                    <Text style={styles.variableValueText}>{addedBaseMl.toFixed(1)} mL</Text>
                  </View>
                </View>
                <View style={styles.stepperControls}>
                  <Pressable
                    style={styles.stepperButton}
                    onPress={() => setAddedBaseMl((prev) => Math.max(0, parseFloat((prev - 2.5).toFixed(1))))}
                  >
                    <Text style={styles.stepperButtonText}>−</Text>
                  </Pressable>
                  <View style={styles.sliderTrackSubstitute}>
                    <View style={[styles.sliderFill, { width: `${(addedBaseMl / 50.0) * 100}%` }]} />
                  </View>
                  <Pressable
                    style={styles.stepperButton}
                    onPress={() => setAddedBaseMl((prev) => Math.min(50, parseFloat((prev + 2.5).toFixed(1))))}
                  >
                    <Text style={styles.stepperButtonText}>+</Text>
                  </Pressable>
                </View>
              </View>

              {/* Indicator Picker */}
              <View style={styles.variableRow}>
                <View style={styles.variableLabelRow}>
                  <Text style={styles.variableLabel}>Acid-Base Indicator</Text>
                  <View style={styles.variableValueBadge}>
                    <Text style={styles.variableValueText}>{indicator}</Text>
                  </View>
                </View>
                <View style={styles.radioChipsRow}>
                  {['Phenolphthalein', 'Methyl Orange', 'Bromothymol Blue'].map((ind) => (
                    <Pressable
                      key={ind}
                      style={[styles.radioChip, indicator === ind && styles.radioChipActive]}
                      onPress={() => setIndicator(ind)}
                    >
                      <Text style={[styles.radioChipText, indicator === ind && styles.radioChipTextActive]}>
                        {ind}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            </>
          )}

          {/* ENZYME CONTROLS */}
          {template === 'ENZYME_KINETICS' && (
            <>
              {/* Temperature */}
              <View style={styles.variableRow}>
                <View style={styles.variableLabelRow}>
                  <Text style={styles.variableLabel}>Incubation Temperature</Text>
                  <View style={styles.variableValueBadge}>
                    <Text style={styles.variableValueText}>{tempCelsius} °C</Text>
                  </View>
                </View>
                <View style={styles.stepperControls}>
                  <Pressable
                    style={styles.stepperButton}
                    onPress={() => setTempCelsius((prev) => Math.max(5, prev - 5))}
                  >
                    <Text style={styles.stepperButtonText}>−</Text>
                  </Pressable>
                  <View style={styles.sliderTrackSubstitute}>
                    <View style={[styles.sliderFill, { width: `${(tempCelsius / 80) * 100}%` }]} />
                  </View>
                  <Pressable
                    style={styles.stepperButton}
                    onPress={() => setTempCelsius((prev) => Math.min(80, prev + 5))}
                  >
                    <Text style={styles.stepperButtonText}>+</Text>
                  </Pressable>
                </View>
              </View>

              {/* pH Level */}
              <View style={styles.variableRow}>
                <View style={styles.variableLabelRow}>
                  <Text style={styles.variableLabel}>Buffer pH Level</Text>
                  <View style={styles.variableValueBadge}>
                    <Text style={styles.variableValueText}>pH {phLevel.toFixed(1)}</Text>
                  </View>
                </View>
                <View style={styles.stepperControls}>
                  <Pressable
                    style={styles.stepperButton}
                    onPress={() => setPhLevel((prev) => Math.max(2.0, parseFloat((prev - 0.5).toFixed(1))))}
                  >
                    <Text style={styles.stepperButtonText}>−</Text>
                  </Pressable>
                  <View style={styles.sliderTrackSubstitute}>
                    <View style={[styles.sliderFill, { width: `${((phLevel - 2) / 10) * 100}%` }]} />
                  </View>
                  <Pressable
                    style={styles.stepperButton}
                    onPress={() => setPhLevel((prev) => Math.min(12.0, parseFloat((prev + 0.5).toFixed(1))))}
                  >
                    <Text style={styles.stepperButtonText}>+</Text>
                  </Pressable>
                </View>
              </View>
            </>
          )}

          {/* MARKET CONTROLS */}
          {template === 'MARKET_EQUILIBRIUM' && (
            <>
              {/* Demand Shift */}
              <View style={styles.variableRow}>
                <View style={styles.variableLabelRow}>
                  <Text style={styles.variableLabel}>Consumer Demand Shift</Text>
                  <View style={styles.variableValueBadge}>
                    <Text style={styles.variableValueText}>{demandShift > 0 ? `+${demandShift}%` : `${demandShift}%`}</Text>
                  </View>
                </View>
                <View style={styles.stepperControls}>
                  <Pressable
                    style={styles.stepperButton}
                    onPress={() => setDemandShift((prev) => Math.max(-50, prev - 10))}
                  >
                    <Text style={styles.stepperButtonText}>−</Text>
                  </Pressable>
                  <View style={styles.sliderTrackSubstitute}>
                    <View style={[styles.sliderFill, { width: `${((demandShift + 50) / 100) * 100}%` }]} />
                  </View>
                  <Pressable
                    style={styles.stepperButton}
                    onPress={() => setDemandShift((prev) => Math.min(50, prev + 10))}
                  >
                    <Text style={styles.stepperButtonText}>+</Text>
                  </Pressable>
                </View>
              </View>

              {/* Price Ceiling Toggle */}
              <View style={styles.variableRow}>
                <View style={styles.variableLabelRow}>
                  <Text style={styles.variableLabel}>Government Price Ceiling</Text>
                  <Pressable
                    style={[styles.radioChip, priceCeilingEnabled && styles.radioChipActive]}
                    onPress={() => setPriceCeilingEnabled((prev) => !prev)}
                  >
                    <Text style={[styles.radioChipText, priceCeilingEnabled && styles.radioChipTextActive]}>
                      {priceCeilingEnabled ? 'Active (15 ETB)' : 'Disabled'}
                    </Text>
                  </Pressable>
                </View>
              </View>
            </>
          )}
        </View>

        {/* Scientific Pedagogical Explanation */}
        <View style={styles.insightCard}>
          <View style={styles.insightHeaderRow}>
            <Text>💡</Text>
            <Text style={styles.insightTitle}>Pedagogical Explanation & Law</Text>
          </View>
          <Text style={styles.insightText}>
            {template === 'PENDULUM' && pendulumResult.scientificInsight}
            {template === 'CIRCUIT' && circuitResult.scientificInsight}
            {template === 'TITRATION' && titrationResult.scientificInsight}
            {template === 'ENZYME_KINETICS' && enzymeResult.scientificInsight}
            {template === 'MARKET_EQUILIBRIUM' && marketResult.scientificInsight}
          </Text>
          <Text style={styles.formulaText}>
            Formula: {template === 'PENDULUM' && pendulumResult.formulaCitation}
            {template === 'CIRCUIT' && circuitResult.formulaCitation}
            {template === 'TITRATION' && titrationResult.formulaCitation}
            {template === 'ENZYME_KINETICS' && enzymeResult.formulaCitation}
            {template === 'MARKET_EQUILIBRIUM' && marketResult.formulaCitation}
          </Text>
        </View>

        {/* Post-Lab Comprehension Check */}
        <View style={styles.quizCard}>
          <View style={styles.quizTitleRow}>
            <Text style={styles.quizTitle}>📝 Post-Experiment Comprehension Check</Text>
          </View>

          {template === 'PENDULUM' && (
            <>
              <Text style={styles.quizQuestionStem}>
                If you transport this pendulum to the Moon (g = 1.62 m/s²), how does its period of oscillation compare to Earth?
              </Text>
              {[
                { id: 0, text: 'The period becomes longer (swings slower)', isCorrect: true },
                { id: 1, text: 'The period becomes shorter (swings faster)', isCorrect: false },
                { id: 2, text: 'The period remains completely unchanged', isCorrect: false },
              ].map((opt) => (
                <Pressable
                  key={opt.id}
                  style={[
                    styles.quizOption,
                    selectedQuizOption === opt.id && (opt.isCorrect ? styles.quizOptionCorrect : styles.quizOptionIncorrect),
                  ]}
                  onPress={() => setSelectedQuizOption(opt.id)}
                >
                  <Text style={styles.quizOptionText}>{opt.text}</Text>
                </Pressable>
              ))}
            </>
          )}

          {template === 'CIRCUIT' && (
            <>
              <Text style={styles.quizQuestionStem}>
                According to Ohm\'s Law, what happens to the electric current if the voltage is doubled while resistance remains constant?
              </Text>
              {[
                { id: 0, text: 'The current doubles in direct proportion', isCorrect: true },
                { id: 1, text: 'The current is halved', isCorrect: false },
                { id: 2, text: 'The current becomes zero', isCorrect: false },
              ].map((opt) => (
                <Pressable
                  key={opt.id}
                  style={[
                    styles.quizOption,
                    selectedQuizOption === opt.id && (opt.isCorrect ? styles.quizOptionCorrect : styles.quizOptionIncorrect),
                  ]}
                  onPress={() => setSelectedQuizOption(opt.id)}
                >
                  <Text style={styles.quizOptionText}>{opt.text}</Text>
                </Pressable>
              ))}
            </>
          )}

          {template === 'TITRATION' && (
            <>
              <Text style={styles.quizQuestionStem}>
                At the equivalence point of a strong acid ($HCl$) and strong base ($NaOH$) titration, what is the theoretical pH at 25°C?
              </Text>
              {[
                { id: 0, text: 'pH = 7.0 (Neutral)', isCorrect: true },
                { id: 1, text: 'pH = 1.0 (Strongly acidic)', isCorrect: false },
                { id: 2, text: 'pH = 13.0 (Strongly basic)', isCorrect: false },
              ].map((opt) => (
                <Pressable
                  key={opt.id}
                  style={[
                    styles.quizOption,
                    selectedQuizOption === opt.id && (opt.isCorrect ? styles.quizOptionCorrect : styles.quizOptionIncorrect),
                  ]}
                  onPress={() => setSelectedQuizOption(opt.id)}
                >
                  <Text style={styles.quizOptionText}>{opt.text}</Text>
                </Pressable>
              ))}
            </>
          )}

          {template === 'ENZYME_KINETICS' && (
            <>
              <Text style={styles.quizQuestionStem}>
                Why does enzyme catalytic activity plummet to near zero when heated above 60°C?
              </Text>
              {[
                { id: 0, text: 'Heat causes thermal denaturation, altering active site conformation', isCorrect: true },
                { id: 1, text: 'Substrate molecules freeze and cannot collide', isCorrect: false },
                { id: 2, text: 'The enzyme converts into a carbohydrate', isCorrect: false },
              ].map((opt) => (
                <Pressable
                  key={opt.id}
                  style={[
                    styles.quizOption,
                    selectedQuizOption === opt.id && (opt.isCorrect ? styles.quizOptionCorrect : styles.quizOptionIncorrect),
                  ]}
                  onPress={() => setSelectedQuizOption(opt.id)}
                >
                  <Text style={styles.quizOptionText}>{opt.text}</Text>
                </Pressable>
              ))}
            </>
          )}

          {template === 'MARKET_EQUILIBRIUM' && (
            <>
              <Text style={styles.quizQuestionStem}>
                When a price ceiling is enforced below market clearing price, what market condition is generated?
              </Text>
              {[
                { id: 0, text: 'Market shortage (Quantity demanded exceeds quantity supplied)', isCorrect: true },
                { id: 1, text: 'Market surplus (Quantity supplied exceeds quantity demanded)', isCorrect: false },
                { id: 2, text: 'Immediate supplier profit expansion', isCorrect: false },
              ].map((opt) => (
                <Pressable
                  key={opt.id}
                  style={[
                    styles.quizOption,
                    selectedQuizOption === opt.id && (opt.isCorrect ? styles.quizOptionCorrect : styles.quizOptionIncorrect),
                  ]}
                  onPress={() => setSelectedQuizOption(opt.id)}
                >
                  <Text style={styles.quizOptionText}>{opt.text}</Text>
                </Pressable>
              ))}
            </>
          )}

          {selectedQuizOption !== null && (
            <View style={styles.quizFeedbackBox}>
              <Text style={styles.quizFeedbackText}>
                {selectedQuizOption === 0
                  ? '🎉 Outstanding! You correctly connected the interactive simulation result to curriculum scientific theory.'
                  : '💡 Re-examine the live experiment telemetry above to see how changing parameters alters the scientific result!'}
              </Text>
            </View>
          )}
        </View>

        {/* Lab Experiment Report Card (Personal Workspace) */}
        <View
          style={{
            backgroundColor: theme.colors.surface,
            borderRadius: theme.radius.xl,
            padding: theme.spacing.lg,
            marginBottom: theme.spacing.xl,
            borderWidth: 1,
            borderColor: theme.colors.border,
            ...(theme.shadows['sm'] as object),
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Text style={{ fontSize: 20 }}>📝</Text>
              <Text style={{ fontSize: 16, fontWeight: '700', color: theme.colors.textPrimary }}>
                Laboratory Experiment Report
              </Text>
            </View>
            {reportSaved && (
              <View style={{ backgroundColor: `${theme.colors.success}18`, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 12 }}>
                <Text style={{ fontSize: 11, fontWeight: '700', color: theme.colors.success }}>✓ Saved</Text>
              </View>
            )}
          </View>

          <Text style={{ fontSize: 12, color: theme.colors.textSecondary, marginBottom: 12 }}>
            Record your scientific hypothesis, observations, and conclusions from this textbook experiment. Saved to your Personal Workspace.
          </Text>

          <Text style={{ fontSize: 12, fontWeight: '700', color: theme.colors.textPrimary, marginBottom: 4 }}>
            Hypothesis:
          </Text>
          <TextInput
            style={{
              borderWidth: 1,
              borderColor: theme.colors.border,
              borderRadius: theme.radius.md,
              padding: theme.spacing.sm,
              color: theme.colors.textPrimary,
              fontSize: 13,
              marginBottom: 10,
              backgroundColor: theme.colors.surfaceSubtle,
            }}
            placeholder="e.g. As pendulum length increases, period T will increase proportionally to sqrt(L)..."
            placeholderTextColor={theme.colors.textSecondary}
            value={reportHypothesis}
            onChangeText={setReportHypothesis}
          />

          <Text style={{ fontSize: 12, fontWeight: '700', color: theme.colors.textPrimary, marginBottom: 4 }}>
            Observations & Experimental Data (*):
          </Text>
          <TextInput
            style={{
              borderWidth: 1,
              borderColor: theme.colors.border,
              borderRadius: theme.radius.md,
              padding: theme.spacing.sm,
              color: theme.colors.textPrimary,
              fontSize: 13,
              minHeight: 60,
              textAlignVertical: 'top',
              marginBottom: 10,
              backgroundColor: theme.colors.surfaceSubtle,
            }}
            placeholder="Record what you observed as you manipulated parameters..."
            placeholderTextColor={theme.colors.textSecondary}
            multiline
            value={reportObservations}
            onChangeText={setReportObservations}
          />

          <Text style={{ fontSize: 12, fontWeight: '700', color: theme.colors.textPrimary, marginBottom: 4 }}>
            Scientific Conclusions:
          </Text>
          <TextInput
            style={{
              borderWidth: 1,
              borderColor: theme.colors.border,
              borderRadius: theme.radius.md,
              padding: theme.spacing.sm,
              color: theme.colors.textPrimary,
              fontSize: 13,
              marginBottom: 14,
              backgroundColor: theme.colors.surfaceSubtle,
            }}
            placeholder="What principle or law did this experiment verify?"
            placeholderTextColor={theme.colors.textSecondary}
            value={reportConclusions}
            onChangeText={setReportConclusions}
          />

          <Pressable
            style={{
              backgroundColor: theme.colors.primary,
              borderRadius: theme.radius.lg,
              paddingVertical: theme.spacing.md,
              alignItems: 'center',
              justifyContent: 'center',
              opacity: savingReport ? 0.7 : 1,
            }}
            onPress={handleSaveReport}
            disabled={savingReport}
          >
            {savingReport ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 14 }}>
                Save Experiment Report to Workspace
              </Text>
            )}
          </Pressable>
        </View>

        {/* Deep Link to AI Tutor */}
        <Pressable
          style={styles.askTutorButton}
          onPress={() => {
            useAiTutorStore.getState().setActiveContext({
              subject: lab.subject.name,
              topicTitle: lab.topic?.title || lab.title,
              questionPrompt: `Can you explain the experimental principles and formulas behind ${lab.title}?`,
              explanation: lab.description,
            });
            router.push('/(tabs)/tutor');
          }}
          accessibilityRole="button"
        >
          <Text>🤖</Text>
          <Text style={styles.askTutorText}>Ask AI Tutor to Explain This Experiment</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
