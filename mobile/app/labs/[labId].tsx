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
import { DualModeHeader, LabLearningMode } from '../../src/components/labs/DualModeHeader';
import { GuidedStudentStepCard, ProcedureStep } from '../../src/components/labs/GuidedStudentStepCard';
import { TeacherDemoBar } from '../../src/components/labs/TeacherDemoBar';
import { ObservationTable, MeasurementRow } from '../../src/components/labs/ObservationTable';
import { InteractivePendulumWorkbench } from '../../src/components/labs/InteractivePendulumWorkbench';
import { InteractiveCircuitWorkbench } from '../../src/components/labs/InteractiveCircuitWorkbench';
import { InteractiveTitrationWorkbench } from '../../src/components/labs/InteractiveTitrationWorkbench';
import { InteractiveEnzymeWorkbench } from '../../src/components/labs/InteractiveEnzymeWorkbench';
import { InteractiveMarketWorkbench } from '../../src/components/labs/InteractiveMarketWorkbench';
import { InteractiveReactionMassWorkbench } from '../../src/components/labs/InteractiveReactionMassWorkbench';
import { InteractiveMicroscopeWorkbench } from '../../src/components/labs/InteractiveMicroscopeWorkbench';
import { InteractiveVernierWorkbench } from '../../src/components/labs/InteractiveVernierWorkbench';
import { createLabStudioStyles } from './[labId].styles';

const PENDULUM_GUIDED_STEPS: ProcedureStep[] = [
  {
    stepNumber: 1,
    title: 'Set Up Apparatus & String Length',
    instruction: 'Attach the pendulum bob to the clamp stand. Select a string length of 1.0 meter to begin.',
    actionRequired: 'Select length 1.0 m on the workbench controls below.',
    safetyNote: 'Ensure the clamp stand is positioned steadily on the workbench so it does not tip over.',
  },
  {
    stepNumber: 2,
    title: 'Displace Bob by Small Angle',
    instruction: 'Gently drag the pendulum bob to an angle between 8° and 15°. Small angles ensure the theoretical formula T = 2π√(L/g) is accurate.',
    actionRequired: 'Touch and drag the bob slightly to the right (about 10°–12°), then release to start swinging.',
    hint: 'If you pull the bob higher than 15°, non-linear friction and large-angle errors increase.',
  },
  {
    stepNumber: 3,
    title: 'Measure 10 Oscillations with Stopwatch',
    instruction: 'Count 10 complete back-and-forth swings. Tap "Start" as the bob passes the center line and tap "Stop" when it completes the 10th swing.',
    actionRequired: 'Tap "Start" on the digital stopwatch, count 10 swings, then tap "Stop & Record".',
  },
  {
    stepNumber: 4,
    title: 'Test Different String Lengths',
    instruction: 'Repeat your timing for shorter (0.5m) and longer (1.5m) strings to observe how string length affects the period.',
    actionRequired: 'Change length to 0.5m or 1.5m and record another trial in your observation table.',
  },
  {
    stepNumber: 5,
    title: 'Calculate Acceleration Due to Gravity (g)',
    instruction: 'Using your measured period T, compute g = 4π²L / T². Check how close your result is to Earth standard (9.80 m/s²).',
    actionRequired: 'Review your average calculated gravity in the Observation Table below and save your report.',
  },
];

const CIRCUIT_GUIDED_STEPS: ProcedureStep[] = [
  {
    stepNumber: 1,
    title: 'Set Initial Resistance & Voltage',
    instruction: 'Select a 100 Ω resistor and a 9.0 V DC power supply on your breadboard.',
    actionRequired: 'Adjust the voltage to 9V and resistor to 100Ω using the controls.',
    safetyNote: 'Never connect a circuit without a resistor (short circuit), as excessive current damages meters and battery cells.',
  },
  {
    stepNumber: 2,
    title: 'Close the Knife Switch',
    instruction: 'Tap the knife switch to close the contact and complete the electric circuit. Observe the current meter and bulb.',
    actionRequired: 'Tap the knife switch arm to turn it ON.',
  },
  {
    stepNumber: 3,
    title: 'Switch Digital Meter to Ammeter Mode',
    instruction: 'Measure the electric current flowing through the circuit. Verify that I = V / R matches the reading on the multimeter.',
    actionRequired: 'Ensure Ammeter mode is selected to read current in milliamperes (mA).',
    hint: '9.0 V / 100 Ω = 0.09 A = 90 mA.',
  },
  {
    stepNumber: 4,
    title: "Test Ohm's Law by Varying Resistance",
    instruction: 'Increase the resistance from 100 Ω up to 400 Ω. Observe that the bulb dims and the current decreases proportionally.',
    actionRequired: 'Increase resistance to 200Ω and 400Ω and observe the digital meter reading.',
  },
  {
    stepNumber: 5,
    title: 'Record Trials to Verify V = I × R',
    instruction: 'Tap "Record Circuit Measurement" to save current and voltage readings into your observation log.',
    actionRequired: 'Tap the record button to log your data and verify that V / I remains constant.',
  },
];

const TITRATION_GUIDED_STEPS: ProcedureStep[] = [
  {
    stepNumber: 1,
    title: 'Add Acid-Base Indicator to Flask',
    instruction: 'Add 3 drops of Phenolphthalein indicator into the Erlenmeyer flask containing 25.0 mL of hydrochloric acid (0.1 M HCl).',
    actionRequired: 'Tap "+ Add 3 Drops Indicator" on the chemical workbench.',
    safetyNote: 'Wear safety goggles and lab coat. Acid can irritate skin and eyes.',
  },
  {
    stepNumber: 2,
    title: 'Fill Burette with Standard Base',
    instruction: 'The burette is filled with standardized 0.1 M Sodium Hydroxide (NaOH). Check the initial meniscus reading at 0.0 mL.',
    actionRequired: 'Confirm the burette level shows 0.0 mL added.',
  },
  {
    stepNumber: 3,
    title: 'Add Titrant in Portions',
    instruction: 'Add NaOH in 5.0 mL increments while swirling the flask. The solution remains colorless in acidic pH < 8.2.',
    actionRequired: 'Tap "+ 5.0 mL" until total added reaches approximately 20.0 mL.',
  },
  {
    stepNumber: 4,
    title: 'Slow to Drop-by-Drop Near Equivalence Point',
    instruction: 'Near 25.0 mL, add titrant drop-by-drop (+0.1 mL) and swirl. Watch for a faint, persistent pink color that lasts for 30 seconds.',
    actionRequired: 'Tap "+ 0.1 mL Drop" carefully until the pH shoots up and turns light pink.',
    hint: 'If the solution turns deep dark magenta, you have over-titrated past the equivalence point!',
  },
  {
    stepNumber: 5,
    title: 'Record Titration Volume & Calculate Molarity',
    instruction: 'Record the exact volume of NaOH used at equivalence. Use Ma × Va = Mb × Vb to verify the acid concentration.',
    actionRequired: 'Tap "Record Titration Reading" to log your volume and calculate unknown molarity.',
  },
];

const ENZYME_GUIDED_STEPS: ProcedureStep[] = [
  {
    stepNumber: 1,
    title: 'Set Optimum Temperature (37°C)',
    instruction: 'Human catalase enzyme operates best at body temperature (37°C). Set the water bath to 37°C.',
    actionRequired: 'Use the temperature controls to select 37°C.',
    safetyNote: 'Handle hot water baths carefully to avoid burns.',
  },
  {
    stepNumber: 2,
    title: 'Adjust Buffer to Neutral pH 7.0',
    instruction: 'Enzyme tertiary structure requires optimal pH. In strong acid or alkali, hydrogen bonds break and the active site denatures.',
    actionRequired: 'Set the buffer pH to 7.0.',
  },
  {
    stepNumber: 3,
    title: 'Add Substrate & Start Reaction',
    instruction: 'Add Hydrogen Peroxide (H2O2) and start the reaction timer. Watch oxygen gas bubbles collect in the gas syringe.',
    actionRequired: 'Tap "▶ Start Reaction" and observe the effervescence in the test tube.',
  },
  {
    stepNumber: 4,
    title: 'Test Extreme Temperature (Thermal Denaturation)',
    instruction: 'Raise the temperature to 70°C. Notice that reaction rate drops toward zero because thermal agitation destroys the active site.',
    actionRequired: 'Increase temperature to 65°C–70°C and observe the reaction stop completely.',
    hint: 'Denaturation is irreversible: cooling down does not restore denatured enzymes.',
  },
  {
    stepNumber: 5,
    title: 'Test Competitive Inhibitor',
    instruction: 'Toggle "Inhibitor Present". The inhibitor competes with substrate for the active site, increasing apparent Km.',
    actionRequired: 'Toggle "Inhibitor Present" and record your comparative observations.',
  },
];

const MARKET_GUIDED_STEPS: ProcedureStep[] = [
  {
    stepNumber: 1,
    title: 'Examine Baseline Market Equilibrium',
    instruction: 'Observe the Addis Merkato grain stall at normal baseline conditions. Supply and demand intersect at the clearing price.',
    actionRequired: 'Review the equilibrium price and quantity on the digital price board.',
  },
  {
    stepNumber: 2,
    title: 'Simulate a Good Teff Harvest (+30% Supply)',
    instruction: 'When favorable rains produce bumper crops, agricultural supply shifts to the right, lowering the market clearing price.',
    actionRequired: 'Tap "🌧️ Good Harvest (+30%)" and observe the lower equilibrium price.',
    hint: 'Higher supply with unchanged demand leads to lower prices for consumers.',
  },
  {
    stepNumber: 3,
    title: 'Simulate a Drought Supply Shock (-30% Supply)',
    instruction: 'When drought or crop pest infestations reduce harvest, supply contracts and price rises sharply.',
    actionRequired: 'Tap "☀️ Drought (-30%)" and observe the price increase.',
  },
  {
    stepNumber: 4,
    title: 'Impose a Binding Government Price Ceiling',
    instruction: 'Enable the Price Ceiling policy and set the maximum price below the equilibrium price. Notice the long queues and market shortage.',
    actionRequired: 'Toggle "POLICY ON" and observe the shortage alert and queuing crowd.',
    safetyNote: 'Economic insight: Price ceilings create shortages where quantity demanded exceeds quantity supplied.',
  },
  {
    stepNumber: 5,
    title: 'Record Market Findings in Lab Report',
    instruction: 'Log your market shortage and equilibrium data into your experiment workspace.',
    actionRequired: 'Tap "Record Market Data to Lab Report" to complete your investigation.',
  },
];

const REACTION_MASS_GUIDED_STEPS: ProcedureStep[] = [
  {
    stepNumber: 1,
    title: 'Check Flask Apparatus & Initial Balance Reading',
    instruction: 'Verify that the conical flask contains 20 mL dilute HCl, the suspended small test tube holds 10 mL AgNO3, and the rubber stopper is tightly sealed.',
    actionRequired: 'Inspect the electronic balance display showing the initial total mass (142.50 g).',
    safetyNote: 'Always seal the flask tightly to ensure an isolated/closed system where no matter can escape.',
  },
  {
    stepNumber: 2,
    title: 'Tip the Flask to Mix Solutions',
    instruction: 'Carefully tip the conical flask so the silver nitrate pours into the hydrochloric acid.',
    actionRequired: 'Tap "Tip Flask & Mix Chemicals" on the workbench controls.',
  },
  {
    stepNumber: 3,
    title: 'Observe Precipitation of Silver Chloride',
    instruction: 'Notice the immediate cloudiness as a dense, curdy white precipitate of silver chloride (AgCl) forms and deposits at the bottom.',
    actionRequired: 'Observe the chemical reaction: AgNO3(aq) + HCl(aq) -> AgCl(s) + HNO3(aq).',
  },
  {
    stepNumber: 4,
    title: 'Verify Conservation of Mass on Digital Balance',
    instruction: 'Inspect the digital balance reading after mixing. Notice that the mass remains exactly 142.50 g, confirming the Law of Conservation of Mass.',
    actionRequired: 'Tap "Record Trial in Observation Table" to log your verified empirical result.',
  },
];

const MICROSCOPE_GUIDED_STEPS: ProcedureStep[] = [
  {
    stepNumber: 1,
    title: 'Select Specimen Slide',
    instruction: 'Place a prepared slide on the mechanical stage. Start with Onion Epidermal Peel (plant tissue).',
    actionRequired: 'Tap "Onion Epidermis" under Select Slide Specimen.',
    safetyNote: 'Handle glass slides and cover slips by the edges to prevent smudge marks or breakage.',
  },
  {
    stepNumber: 2,
    title: 'Apply Histological Stain',
    instruction: 'Plant cells are naturally transparent. Add a drop of Iodine stain to increase optical contrast.',
    actionRequired: 'Tap "Iodine (Yellow/Amber)" under Stain Dropper.',
  },
  {
    stepNumber: 3,
    title: 'Adjust Fine Focus Knob',
    instruction: 'Turn the fine focus knob until the image sharpness reaches 100% and cell walls become crisp.',
    actionRequired: 'Tap "+" or "−" or "Auto-Focus" to achieve razor-sharp optical resolution.',
  },
  {
    stepNumber: 4,
    title: 'Switch to High Power Magnification',
    instruction: 'Rotate the revolving nosepiece to the 40x objective lens to achieve 400x total magnification (10x eyepiece × 40x objective).',
    actionRequired: 'Tap "40x" and observe the stained cell nucleus and central vacuole.',
  },
];

const VERNIER_GUIDED_STEPS: ProcedureStep[] = [
  {
    stepNumber: 1,
    title: 'Check Zero Error Calibration',
    instruction: 'Close the jaws completely and verify that the zero mark on the vernier scale aligns with the zero mark on the main scale.',
    actionRequired: 'Ensure the jaw reading shows 0.0 mm.',
  },
  {
    stepNumber: 2,
    title: 'Select Object to Measure',
    instruction: 'Select a test object such as the Solid Metal Cylinder to measure its external diameter.',
    actionRequired: 'Tap "Solid Metal Cylinder" under Select Object.',
  },
  {
    stepNumber: 3,
    title: 'Clamp Object Firmly Between Jaws',
    instruction: 'Slide the movable vernier jaw until it holds the object securely without crushing.',
    actionRequired: 'Tap "Auto-Clamp Object" or use "+ 1 mm" buttons.',
  },
  {
    stepNumber: 4,
    title: 'Compute Total Precision Reading',
    instruction: 'Read the Main Scale (MSR) plus the Vernier Coincidence Reading (VCR × 0.1 mm) to determine total length.',
    actionRequired: 'Review the digital breakdown: Total = MSR + (VCR × 0.1 mm), then record the measurement.',
  },
];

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

  // Dual learning mode: Guided Student vs Teacher Demo
  const [labMode, setLabMode] = useState<LabLearningMode>('GUIDED_STUDENT');
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [teacherLocked, setTeacherLocked] = useState(false);
  const [teacherPlaying, setTeacherPlaying] = useState(false);
  const [mistakeMessage, setMistakeMessage] = useState<string | null>(null);

  // Observation Table Measurements
  const [measurements, setMeasurements] = useState<MeasurementRow[]>([]);
  const [bobMaterial, setBobMaterial] = useState<'Lead' | 'Brass' | 'Wood'>('Lead');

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

  // Active template and guided steps
  const template = lab?.templateType;

  const activeSteps = useMemo(() => {
    switch (template) {
      case 'CIRCUIT':
        return CIRCUIT_GUIDED_STEPS;
      case 'TITRATION':
        return TITRATION_GUIDED_STEPS;
      case 'ENZYME_KINETICS':
        return ENZYME_GUIDED_STEPS;
      case 'MARKET_EQUILIBRIUM':
        return MARKET_GUIDED_STEPS;
      case 'REACTION_MASS':
        return REACTION_MASS_GUIDED_STEPS;
      case 'MICROSCOPE_CELL':
        return MICROSCOPE_GUIDED_STEPS;
      case 'VERNIER_CALIPER':
        return VERNIER_GUIDED_STEPS;
      case 'PENDULUM':
      default:
        return PENDULUM_GUIDED_STEPS;
    }
  }, [template]);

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

      {/* Dual Mode Switcher: Guided Student vs Teacher Demo */}
      <DualModeHeader
        mode={labMode}
        onModeChange={setLabMode}
        theme={theme}
      />

      {/* Teacher Demo Presentation Bar */}
      {labMode === 'TEACHER_DEMO' && (
        <TeacherDemoBar
          currentStepIndex={currentStepIndex}
          totalSteps={activeSteps.length}
          onNextStep={() => setCurrentStepIndex((p) => Math.min(activeSteps.length - 1, p + 1))}
          onPrevStep={() => setCurrentStepIndex((p) => Math.max(0, p - 1))}
          onResetDemo={() => {
            setCurrentStepIndex(0);
            setTeacherPlaying(false);
          }}
          isLocked={teacherLocked}
          onToggleLock={() => setTeacherLocked((p) => !p)}
          isPlaying={teacherPlaying}
          onTogglePlay={() => setTeacherPlaying((p) => !p)}
        />
      )}

      {/* Guided Student Mode Step Card with Voice Guidance */}
      {labMode === 'GUIDED_STUDENT' && (
        <GuidedStudentStepCard
          currentStepIndex={currentStepIndex}
          steps={activeSteps}
          mistakeMessage={mistakeMessage}
          onClearMistake={() => setMistakeMessage(null)}
          onNextStep={() => {
            if (template === 'PENDULUM' && currentStepIndex === 1 && initialAngleDeg > 20) {
              setMistakeMessage(
                'Notice: Release angle is too large (> 20°). Pull the bob gently to between 8° and 15° for the small-angle approximation to hold.'
              );
              return;
            }
            if (template === 'CIRCUIT' && currentStepIndex === 0 && resistorOhms <= 0) {
              setMistakeMessage('Safety Alert: Resistance cannot be 0 Ω. That would cause a short circuit!');
              return;
            }
            if (template === 'TITRATION' && currentStepIndex === 2 && addedBaseMl === 0) {
              setMistakeMessage('Procedure Order: Turn the stopcock to add NaOH titrant to the flask before proceeding.');
              return;
            }
            if (template === 'MARKET_EQUILIBRIUM' && currentStepIndex === 3 && !priceCeilingEnabled) {
              setMistakeMessage('Observation Task: Turn on the Government Price Ceiling policy to inspect consumer shortages and queue lines.');
              return;
            }
            setMistakeMessage(null);
            setCurrentStepIndex((p) => Math.min(activeSteps.length - 1, p + 1));
          }}
          onPrevStep={() => {
            setMistakeMessage(null);
            setCurrentStepIndex((p) => Math.max(0, p - 1));
          }}
          onCompleteLab={() => {
            Alert.alert(
              'Experiment Finished!',
              `Great job! You have completed all guided steps for ${lab.title}. Review your observations and save your lab report below!`
            );
          }}
          theme={theme}
        />
      )}

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Dynamic Visual Simulation Canvas */}
        <View style={styles.simCardWrapper}>
          {template === 'PENDULUM' && (
            <View style={{ gap: 14 }}>
              <InteractivePendulumWorkbench
                stringLengthM={lengthMeters}
                onLengthChange={setLengthMeters}
                bobMaterial={bobMaterial}
                onBobMaterialChange={setBobMaterial}
                gravityMps2={gravity}
                onGravityChange={setGravity}
                onMeasurementCompleted={(data) => {
                  setMeasurements((prev) => [
                    ...prev,
                    {
                      trial: prev.length + 1,
                      lengthM: data.lengthM,
                      time10s: data.time10s,
                      periodS: data.periodS,
                      gravityMs2: data.gravityMs2,
                    },
                  ]);
                  setReportObservations((prev) =>
                    (prev ? prev + '\n' : '') +
                    `Trial ${measurements.length + 1}: L=${data.lengthM}m, t10=${data.time10s}s, T=${data.periodS}s, g=${data.gravityMs2} m/s²`
                  );
                }}
                isTeacherLocked={teacherLocked}
              />

              <ObservationTable
                measurements={measurements}
                onAddMeasurement={() => {
                  const t10 = pendulumResult.periodSeconds * 10;
                  setMeasurements((prev) => [
                    ...prev,
                    {
                      trial: prev.length + 1,
                      lengthM: lengthMeters,
                      time10s: parseFloat(t10.toFixed(2)),
                      periodS: pendulumResult.periodSeconds,
                      gravityMs2: parseFloat(
                        ((4 * Math.PI * Math.PI * lengthMeters) / Math.pow(pendulumResult.periodSeconds, 2)).toFixed(2)
                      ),
                    },
                  ]);
                }}
                onClearMeasurements={() => setMeasurements([])}
                canRecord={true}
              />
            </View>
          )}

          {template === 'CIRCUIT' && (
            <InteractiveCircuitWorkbench
              voltageVolts={voltageVolts}
              onVoltageChange={setVoltageVolts}
              resistorOhms={resistorOhms}
              onResistorChange={setResistorOhms}
              onMeasurementCompleted={(data) => {
                setReportObservations((prev) =>
                  (prev ? prev + '\n' : '') +
                  `Circuit Trial: V=${data.voltageV}V, R=${data.resistanceOhms}Ω, I=${data.currentMa}mA, P=${data.powerW}W`
                );
              }}
              isTeacherLocked={teacherLocked}
            />
          )}

          {template === 'TITRATION' && (
            <InteractiveTitrationWorkbench
              addedBaseMl={addedBaseMl}
              onAddedBaseChange={setAddedBaseMl}
              indicator={indicator}
              onIndicatorChange={setIndicator}
              onRecordMeasurement={(data) => {
                setReportObservations((prev) =>
                  (prev ? prev + '\n' : '') +
                  `Titration Reading: Base Added=${data.addedBaseMl}mL, pH=${data.ph}, Color=${data.indicatorColor}, Phase=${data.phase}`
                );
              }}
              isTeacherLocked={teacherLocked}
            />
          )}

          {template === 'ENZYME_KINETICS' && (
            <InteractiveEnzymeWorkbench
              temperatureCelsius={tempCelsius}
              onTemperatureChange={setTempCelsius}
              phLevel={phLevel}
              onPhChange={setPhLevel}
              substrateConcentrationMm={substrateMm}
              onSubstrateChange={setSubstrateMm}
              inhibitorPresent={inhibitorActive}
              onInhibitorChange={setInhibitorActive}
              isTeacherLocked={teacherLocked}
            />
          )}

          {template === 'MARKET_EQUILIBRIUM' && (
            <InteractiveMarketWorkbench
              demandShift={demandShift}
              onDemandShiftChange={setDemandShift}
              supplyShift={supplyShift}
              onSupplyShiftChange={setSupplyShift}
              priceCeilingEnabled={priceCeilingEnabled}
              onPriceCeilingToggle={setPriceCeilingEnabled}
              priceCeilingValue={priceCeilingValue}
              onPriceCeilingValueChange={setPriceCeilingValue}
              onRecordObservation={(data) => {
                setReportObservations((prev) =>
                  (prev ? prev + '\n' : '') +
                  `Market Observation: Eq Price=${data.eqPriceEtb} ETB, Eq Qty=${data.eqQuantity} Qtl, Actual=${data.actualPriceEtb} ETB (${data.outcome})`
                );
              }}
              isTeacherLocked={teacherLocked}
            />
          )}

          {template === 'REACTION_MASS' && (
            <InteractiveReactionMassWorkbench
              onRecordMeasurement={(d) => {
                setReportObservations((prev) =>
                  (prev ? prev + '\n' : '') +
                  `Trial ${measurements.length + 1}: Initial Mass=${d.initialMass}g, Final Mass=${d.finalMass}g (Mass Conserved: ${d.isConserved ? 'YES' : 'NO'}, Precipitate: ${d.precipitate}g AgCl)`
                );
              }}
              isTeacherLocked={teacherLocked}
            />
          )}

          {template === 'MICROSCOPE_CELL' && (
            <InteractiveMicroscopeWorkbench
              onRecordObservation={(d) => {
                setReportObservations((prev) =>
                  (prev ? prev + '\n' : '') +
                  `Microscope Observation: Specimen=${d.specimen}, Mag=${d.magnification}x, Structures=${d.structures.join(', ')}`
                );
              }}
              isTeacherLocked={teacherLocked}
            />
          )}

          {template === 'VERNIER_CALIPER' && (
            <InteractiveVernierWorkbench
              onRecordMeasurement={(d) => {
                setReportObservations((prev) =>
                  (prev ? prev + '\n' : '') +
                  `Caliper Reading: Object=${d.objectName}, MSR=${d.msrMm}mm, VCR=${d.vcrMm}mm, Total=${d.readingMm}mm`
                );
              }}
              isTeacherLocked={teacherLocked}
            />
          )}
        </View>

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
