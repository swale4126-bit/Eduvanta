// Validated Scientific Simulation Engines
// Requirement §6: Deterministic, scientifically validated laboratory models across STEM and Social Sciences

export interface PendulumParams {
  lengthMeters: number; // e.g. 0.1 to 2.5 m
  gravity: number; // e.g. 9.8 (Earth), 1.62 (Moon), 24.79 (Jupiter), 3.7 (Mars)
  massKg: number; // 0.1 to 3.0 kg
  initialAngleDeg: number; // 5 to 30 deg
}

export interface PendulumResult {
  periodSeconds: number;
  frequencyHz: number;
  maxVelocityMs: number;
  maxKineticEnergyJoules: number;
  formulaCitation: string;
  scientificInsight: string;
}

export function computePendulum(params: PendulumParams): PendulumResult {
  const { lengthMeters, gravity, massKg, initialAngleDeg } = params;
  const angleRad = (initialAngleDeg * Math.PI) / 180;

  // Small-angle period with 1st-order correction: T ≈ 2π√(L/g) * (1 + θ²/16)
  const baseT = 2 * Math.PI * Math.sqrt(lengthMeters / gravity);
  const correctedT = baseT * (1 + Math.pow(angleRad, 2) / 16);
  const frequency = 1 / correctedT;

  // Conservation of energy: PE_max = m * g * L * (1 - cos θ) = KE_max
  const height = lengthMeters * (1 - Math.cos(angleRad));
  const maxVelocity = Math.sqrt(2 * gravity * height);
  const maxKineticEnergy = 0.5 * massKg * Math.pow(maxVelocity, 2);

  return {
    periodSeconds: parseFloat(correctedT.toFixed(3)),
    frequencyHz: parseFloat(frequency.toFixed(3)),
    maxVelocityMs: parseFloat(maxVelocity.toFixed(2)),
    maxKineticEnergyJoules: parseFloat(maxKineticEnergy.toFixed(3)),
    formulaCitation: 'T = 2\\pi \\sqrt{\\frac{L}{g}}\\left(1 + \\frac{\\theta^2}{16}\\right)',
    scientificInsight:
      'Notice that the period of oscillation depends exclusively on string length and gravitational acceleration — changing the bob mass has zero effect on the period.',
  };
}

export interface CircuitParams {
  voltageVolts: number; // 1.0 to 24.0 V
  resistorOhms: number; // 10 to 1000 Ω
  temperatureKelvin: number; // 250 to 373 K
}

export interface CircuitResult {
  currentAmps: number;
  currentMilliamps: number;
  effectiveResistanceOhms: number;
  powerWatts: number;
  jouleHeatingRate: string;
  formulaCitation: string;
  scientificInsight: string;
}

export function computeCircuit(params: CircuitParams): CircuitResult {
  const { voltageVolts, resistorOhms, temperatureKelvin } = params;

  // Temperature effect on copper/metallic resistor: R(T) = R_0 * [1 + α * (T - 293)]
  const alphaCopper = 0.00393;
  const effectiveResistance = resistorOhms * (1 + alphaCopper * (temperatureKelvin - 293));

  const currentAmps = voltageVolts / effectiveResistance;
  const currentMilliamps = currentAmps * 1000;
  const powerWatts = voltageVolts * currentAmps;

  return {
    currentAmps: parseFloat(currentAmps.toFixed(4)),
    currentMilliamps: parseFloat(currentMilliamps.toFixed(2)),
    effectiveResistanceOhms: parseFloat(effectiveResistance.toFixed(1)),
    powerWatts: parseFloat(powerWatts.toFixed(3)),
    jouleHeatingRate: `${powerWatts.toFixed(2)} J/s`,
    formulaCitation: 'I = \\frac{V}{R(T)}, \\quad P = V \\cdot I = I^2 R',
    scientificInsight:
      'As voltage increases, current scales in strict linear proportion (Ohmic behavior). Elevated resistor temperature increases lattice vibrations, slightly raising resistance.',
  };
}

export interface TitrationParams {
  acidVolumeMl: number; // e.g. 25 mL
  acidMolarity: number; // e.g. 0.1 M
  baseMolarity: number; // e.g. 0.1 M
  addedBaseMl: number; // e.g. 0 to 50 mL
  indicator: string; // Phenolphthalein, Methyl Orange, Bromothymol Blue
}

export interface TitrationResult {
  currentPh: number;
  equivalencePointMl: number;
  reactionPhase: 'Excess Acid (Pre-Equivalence)' | 'Neutral Equivalence Point' | 'Excess Base (Post-Equivalence)';
  indicatorColor: string;
  indicatorHex: string;
  formulaCitation: string;
  scientificInsight: string;
}

export function computeTitration(params: TitrationParams): TitrationResult {
  const { acidVolumeMl, acidMolarity, baseMolarity, addedBaseMl, indicator } = params;

  const totalVolL = (acidVolumeMl + addedBaseMl) / 1000;
  const molesAcid = (acidMolarity * acidVolumeMl) / 1000;
  const molesBase = (baseMolarity * addedBaseMl) / 1000;

  const equivalencePointMl = (acidMolarity * acidVolumeMl) / baseMolarity;

  let currentPh = 7.0;
  let reactionPhase: 'Excess Acid (Pre-Equivalence)' | 'Neutral Equivalence Point' | 'Excess Base (Post-Equivalence)' =
    'Neutral Equivalence Point';

  const tolerance = 0.05; // mL around equivalence

  if (addedBaseMl < equivalencePointMl - tolerance) {
    reactionPhase = 'Excess Acid (Pre-Equivalence)';
    const remainingH = (molesAcid - molesBase) / totalVolL;
    currentPh = -Math.log10(Math.max(remainingH, 1e-7));
  } else if (addedBaseMl > equivalencePointMl + tolerance) {
    reactionPhase = 'Excess Base (Post-Equivalence)';
    const excessOH = (molesBase - molesAcid) / totalVolL;
    const pOH = -Math.log10(Math.max(excessOH, 1e-7));
    currentPh = 14.0 - pOH;
  } else {
    reactionPhase = 'Neutral Equivalence Point';
    currentPh = 7.0;
  }

  // Indicator color resolution
  let indicatorColor = 'Colorless';
  let indicatorHex = '#E2E8F0';

  if (indicator.includes('Phenolphthalein')) {
    if (currentPh < 8.2) {
      indicatorColor = 'Colorless (Acidic)';
      indicatorHex = '#F1F5F9';
    } else {
      indicatorColor = 'Vivid Pink (Alkaline)';
      indicatorHex = '#EC4899';
    }
  } else if (indicator.includes('Methyl Orange')) {
    if (currentPh < 3.1) {
      indicatorColor = 'Red (Strong Acid)';
      indicatorHex = '#EF4444';
    } else if (currentPh < 4.4) {
      indicatorColor = 'Orange (Transition)';
      indicatorHex = '#F97316';
    } else {
      indicatorColor = 'Yellow (Alkaline/Neutral)';
      indicatorHex = '#EAB308';
    }
  } else {
    // Bromothymol Blue
    if (currentPh < 6.0) {
      indicatorColor = 'Yellow (Acidic)';
      indicatorHex = '#FACC15';
    } else if (currentPh < 7.6) {
      indicatorColor = 'Green (Neutral Buffer)';
      indicatorHex = '#10B981';
    } else {
      indicatorColor = 'Deep Blue (Basic)';
      indicatorHex = '#3B82F6';
    }
  }

  return {
    currentPh: parseFloat(Math.min(14, Math.max(0, currentPh)).toFixed(2)),
    equivalencePointMl: parseFloat(equivalencePointMl.toFixed(1)),
    reactionPhase,
    indicatorColor,
    indicatorHex,
    formulaCitation: 'pH = -\\log_{10}[H_3O^+], \\quad M_a V_a = M_b V_b',
    scientificInsight:
      'Notice the steep sigmoidal vertical inflection between pH 4 and 10 near the equivalence point (25 mL). Even a single drop of base triggers a dramatic color transition.',
  };
}

export interface EnzymeParams {
  temperatureCelsius: number; // 0 to 80 °C
  pHLevel: number; // 2.0 to 12.0
  substrateConcentrationMm: number; // 1 to 50 mM
  inhibitorPresent: boolean;
}

export interface EnzymeResult {
  reactionRateUmolPerMin: number;
  relativeActivityPercent: number;
  denaturationState: 'Normal Active Conformation' | 'Thermal Denaturation' | 'pH Denaturation';
  isOptimal: boolean;
  formulaCitation: string;
  scientificInsight: string;
}

export function computeEnzymeKinetics(params: EnzymeParams): EnzymeResult {
  const { temperatureCelsius, pHLevel, substrateConcentrationMm, inhibitorPresent } = params;

  // Human Enzyme optimum: T_opt = 37 °C, pH_opt = 7.0
  // Temperature factor: Arrhenius increase up to 37°C, steep loss above 45°C
  let tempFactor = 0;
  let isDenatured = false;

  if (temperatureCelsius <= 37) {
    tempFactor = Math.pow(2, (temperatureCelsius - 10) / 10) / Math.pow(2, 2.7);
  } else if (temperatureCelsius <= 55) {
    tempFactor = 1.0 - Math.pow((temperatureCelsius - 37) / 18, 1.5) * 0.7;
  } else {
    tempFactor = Math.max(0, 0.3 - (temperatureCelsius - 55) * 0.05);
    isDenatured = true;
  }

  // pH factor: Bell curve centered at pH 7.0
  const phFactor = Math.max(0, 1 - Math.pow((pHLevel - 7.0) / 3.0, 2));

  // Michaelis-Menten: v = (V_max * [S]) / (K_m * (1 + I/Ki) + [S])
  const vMax = 120.0;
  const km = inhibitorPresent ? 25.0 : 8.0; // Competitive inhibitor increases apparent Km
  const substrateFactor = (vMax * substrateConcentrationMm) / (km + substrateConcentrationMm);

  const rawRate = substrateFactor * Math.max(0, tempFactor) * phFactor;
  const maxPossibleRate = vMax;
  const activityPercent = Math.min(100, Math.max(0, (rawRate / maxPossibleRate) * 100));

  let denaturationState: 'Normal Active Conformation' | 'Thermal Denaturation' | 'pH Denaturation' =
    'Normal Active Conformation';
  if (isDenatured) denaturationState = 'Thermal Denaturation';
  else if (phFactor < 0.2) denaturationState = 'pH Denaturation';

  return {
    reactionRateUmolPerMin: parseFloat(rawRate.toFixed(1)),
    relativeActivityPercent: parseFloat(activityPercent.toFixed(1)),
    denaturationState,
    isOptimal: Math.abs(temperatureCelsius - 37) <= 2 && Math.abs(pHLevel - 7.0) <= 0.5,
    formulaCitation: 'v = \\frac{V_{max}[S]}{K_m + [S]} \\cdot f(T) \\cdot f(pH)',
    scientificInsight:
      'Human enzymes reach maximum catalytic efficiency at physiological temperature (37°C). Excessive heat causes thermal denaturation, permanently unfurling the active site.',
  };
}

export interface MarketEquilibriumParams {
  demandShift: number; // -50 to +50 %
  supplyShift: number; // -50 to +50 %
  priceCeilingEnabled: boolean;
  priceCeilingValue: number; // e.g. 15 ETB
}

export interface MarketEquilibriumResult {
  equilibriumPriceEtb: number;
  equilibriumQuantityUnits: number;
  actualMarketPriceEtb: number;
  marketOutcome: 'Stable Clearing Equilibrium' | 'Shortage (Excess Demand)' | 'Surplus (Excess Supply)';
  shortageOrSurplusUnits: number;
  consumerSurplusIndex: number;
  formulaCitation: string;
  scientificInsight: string;
}

export function computeMarketEquilibrium(params: MarketEquilibriumParams): MarketEquilibriumResult {
  const { demandShift, supplyShift, priceCeilingEnabled, priceCeilingValue } = params;

  // Base Demand: Qd = 100 * (1 + demandShift/100) - 2 * P
  // Base Supply: Qs = 20 * (1 + supplyShift/100) + 2 * P
  const baseDemandIntercept = 100 * (1 + demandShift / 100);
  const baseSupplyIntercept = 20 * (1 + supplyShift / 100);

  // Equilibrium: Qd = Qs => Intercept_d - 2P = Intercept_s + 2P => 4P = Intercept_d - Intercept_s
  const eqPrice = (baseDemandIntercept - baseSupplyIntercept) / 4;
  const eqQuantity = baseDemandIntercept - 2 * eqPrice;

  let actualPrice = eqPrice;
  let marketOutcome: 'Stable Clearing Equilibrium' | 'Shortage (Excess Demand)' | 'Surplus (Excess Supply)' =
    'Stable Clearing Equilibrium';
  let shortageOrSurplus = 0;

  if (priceCeilingEnabled && priceCeilingValue < eqPrice) {
    actualPrice = priceCeilingValue;
    const qDemandedAtCeiling = baseDemandIntercept - 2 * priceCeilingValue;
    const qSuppliedAtCeiling = baseSupplyIntercept + 2 * priceCeilingValue;
    shortageOrSurplus = qDemandedAtCeiling - qSuppliedAtCeiling;
    marketOutcome = 'Shortage (Excess Demand)';
  }

  const consumerSurplus = 0.5 * (baseDemandIntercept / 2 - actualPrice) * eqQuantity;

  return {
    equilibriumPriceEtb: parseFloat(Math.max(1, eqPrice).toFixed(1)),
    equilibriumQuantityUnits: parseFloat(Math.max(0, eqQuantity).toFixed(1)),
    actualMarketPriceEtb: parseFloat(actualPrice.toFixed(1)),
    marketOutcome,
    shortageOrSurplusUnits: parseFloat(Math.max(0, shortageOrSurplus).toFixed(1)),
    consumerSurplusIndex: parseFloat(Math.max(0, consumerSurplus).toFixed(1)),
    formulaCitation: 'Q_d(P) = Q_s(P) \\implies P^* = \\text{Equilibrium Price}',
    scientificInsight:
      'Imposing a binding price ceiling below market equilibrium prevents price from rationing scarce goods, creating an unavoidable market shortage where quantity demanded exceeds supply.',
  };
}

// ==========================================
// 6. Conservation of Mass & Precipitation Engine (Chemistry Grade 9/10)
// ==========================================

export interface ReactionMassParams {
  hclVolumeMl: number; // e.g. 20 mL
  agNo3VolumeMl: number; // e.g. 10 mL
  isStoppered: boolean; // Closed vs Open system
  hasMixed: boolean;
}

export interface ReactionMassResult {
  initialMassGrams: number;
  finalMassGrams: number;
  precipitateGrams: number;
  precipitateColor: string;
  isPrecipitateFormed: boolean;
  isMassConserved: boolean;
  chemicalEquation: string;
  formulaCitation: string;
  scientificInsight: string;
}

export function computeReactionMass(params: ReactionMassParams): ReactionMassResult {
  const { hclVolumeMl, agNo3VolumeMl, isStoppered, hasMixed } = params;

  // Base equipment mass: Flask (100.00g) + Stopper (2.50g) + Chemicals (1.02-1.05 g/mL)
  const flaskMass = 120.0;
  const stopperMass = isStoppered ? 2.5 : 0.0;
  const hclMass = hclVolumeMl * 1.02;
  const agNo3Mass = agNo3VolumeMl * 1.05;
  const initialMass = flaskMass + stopperMass + hclMass + agNo3Mass;

  // Stoichiometry: AgNO3 + HCl -> AgCl(s) + HNO3
  const molesAgNo3 = 0.1 * (agNo3VolumeMl / 1000);
  const molesHcl = 0.1 * (hclVolumeMl / 1000);
  const limitingMoles = Math.min(molesAgNo3, molesHcl);
  const molarMassAgCl = 143.32; // g/mol
  const precipitateGrams = hasMixed ? limitingMoles * molarMassAgCl : 0;

  // Mass conservation: strictly equal in closed system; unsealed may experience slight evaporation loss
  const finalMass = hasMixed
    ? isStoppered
      ? initialMass
      : initialMass - 0.04
    : initialMass;

  return {
    initialMassGrams: parseFloat(initialMass.toFixed(2)),
    finalMassGrams: parseFloat(finalMass.toFixed(2)),
    precipitateGrams: parseFloat(precipitateGrams.toFixed(3)),
    precipitateColor: '#FFFFFF',
    isPrecipitateFormed: hasMixed,
    isMassConserved: Math.abs(finalMass - initialMass) < 0.01,
    chemicalEquation: 'AgNO₃(aq) + HCl(aq) → AgCl(s)↓ + HNO₃(aq)',
    formulaCitation: '\\sum m_{\\text{reactants}} = \\sum m_{\\text{products}}',
    scientificInsight:
      'In a closed system with a tight stopper, no matter can enter or escape. The mass before and after mixing remains exactly identical (142.50 g), experimentally verifying Lavoisier’s Law of Conservation of Mass.',
  };
}

// ==========================================
// 7. Compound Light Microscope & Cell Biology Engine (Biology Grade 9/10)
// ==========================================

export interface MicroscopeParams {
  specimen: 'ONION_EPIDERMIS' | 'HUMAN_CHEEK' | 'AMOEBA_PROTEUS' | 'LEAF_STOMA';
  objectiveMagnification: 4 | 10 | 40 | 100;
  focusLevel: number; // 0 to 100 (50 is optimum focus)
  stain: 'NONE' | 'IODINE' | 'METHYLENE_BLUE';
}

export interface MicroscopeResult {
  totalMagnification: number;
  fieldOfViewMm: number;
  imageSharpnessPercent: number;
  visibleStructures: string[];
  contrastRating: 'Poor (Add Stain)' | 'Optimal Contrast' | 'Overstained';
  specimenDescription: string;
  scientificInsight: string;
}

export function computeMicroscopeView(params: MicroscopeParams): MicroscopeResult {
  const { specimen, objectiveMagnification, focusLevel, stain } = params;

  const eyepieceMag = 10;
  const totalMagnification = eyepieceMag * objectiveMagnification;
  const fieldOfViewMm = parseFloat((18 / totalMagnification).toFixed(3));

  const focusDelta = Math.abs(focusLevel - 50);
  const sharpness = Math.max(5, Math.round(100 - focusDelta * 2.5));

  let visibleStructures: string[] = [];
  let contrastRating: 'Poor (Add Stain)' | 'Optimal Contrast' | 'Overstained' = 'Optimal Contrast';

  if (specimen === 'ONION_EPIDERMIS') {
    visibleStructures =
      stain === 'NONE'
        ? ['Faint cell outline', 'Cell wall']
        : ['Rigid cellulose cell wall', 'Stained nucleus', 'Large central vacuole', 'Cytoplasm'];
    if (stain === 'NONE') contrastRating = 'Poor (Add Stain)';
  } else if (specimen === 'HUMAN_CHEEK') {
    visibleStructures =
      stain === 'NONE'
        ? ['Faint plasma membrane']
        : ['Flexible plasma membrane', 'Prominent dark nucleus', 'Granular cytoplasm'];
    if (stain === 'NONE') contrastRating = 'Poor (Add Stain)';
  } else if (specimen === 'LEAF_STOMA') {
    visibleStructures = ['Paired guard cells', 'Stomatal pore', 'Epidermal cells', 'Chloroplasts'];
  } else {
    visibleStructures = ['Pseudopodia (False feet)', 'Contractile vacuole', 'Food vacuole', 'Nucleus'];
  }

  return {
    totalMagnification,
    fieldOfViewMm,
    imageSharpnessPercent: sharpness,
    visibleStructures,
    contrastRating,
    specimenDescription:
      specimen === 'ONION_EPIDERMIS'
        ? 'Plant cell tissue: Rectangular cells packed in regular brick-like patterns with distinct cell walls.'
        : specimen === 'HUMAN_CHEEK'
        ? 'Animal cell tissue: Irregularly shaped, rounded squamous epithelial cells lacking cell walls.'
        : specimen === 'LEAF_STOMA'
        ? 'Plant leaf epidermis: Kidney-shaped guard cells regulating gas exchange through stomata pores.'
        : 'Single-celled eukaryotic amoeba showing dynamic pseudopodia locomotion.',
    scientificInsight:
      'Plant cells feature a rigid cellulose cell wall and large central vacuole, whereas animal cells possess only a thin, flexible plasma membrane. Applying iodine or methylene blue stain enhances the contrast of the cell nucleus.',
  };
}

// ==========================================
// 8. Vernier Caliper & Precision Measurement Engine (Physics Grade 9)
// ==========================================

export interface VernierParams {
  targetObject: 'CYLINDER_DIAMETER' | 'STEEL_SPHERE' | 'INTERNAL_TUBE' | 'BEAKER_DEPTH';
  measuredValueMm: number; // 0 to 150 mm
}

export interface VernierResult {
  mainScaleMm: number;
  vernierCoincidenceIndex: number;
  vernierReadingMm: number;
  totalReadingMm: number;
  leastCountMm: number;
  formulaCitation: string;
  scientificInsight: string;
}

export function computeVernierCaliper(params: VernierParams): VernierResult {
  const { measuredValueMm } = params;
  const leastCountMm = 0.1; // Standard school caliper: 0.1 mm precision

  const mainScaleMm = Math.floor(measuredValueMm);
  const fractional = measuredValueMm - mainScaleMm;
  const vernierCoincidenceIndex = Math.round(fractional / leastCountMm);
  const vernierReadingMm = vernierCoincidenceIndex * leastCountMm;
  const totalReadingMm = mainScaleMm + vernierReadingMm;

  return {
    mainScaleMm,
    vernierCoincidenceIndex,
    vernierReadingMm: parseFloat(vernierReadingMm.toFixed(2)),
    totalReadingMm: parseFloat(totalReadingMm.toFixed(2)),
    leastCountMm,
    formulaCitation: '\\text{Total Reading} = \\text{MSR} + (\\text{VCR} \\times \\text{Least Count})',
    scientificInsight:
      'A Vernier Caliper combines a fixed main scale with a sliding vernier scale to subdivide 1 mm increments into 0.1 mm precision, eliminating human parallax estimation errors.',
  };
}
