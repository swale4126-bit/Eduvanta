// Inventory Data Cleaning & Enrichment Script
// Eliminates repetitive boilerplate, replaces raw PDF file names,
// synthesizes crisp educational objectives, and links authentic simulations.

import fs from 'fs';
import path from 'path';

const TEXTBOOK_CLEAN_NAMES: Record<string, string> = {
  'physics_nc9_Compressed.pdf': 'Physics Grade 9 Student Textbook',
  'chemistry_nc9_Compressed.pdf': 'Chemistry Grade 9 Student Textbook',
  'biology_nc9_Compressed.pdf': 'Biology Grade 9 Student Textbook',
  'physics_nc10_Compressed.pdf': 'Physics Grade 10 Student Textbook',
  'chemistry_nc10_Compressed.pdf': 'Chemistry Grade 10 Student Textbook',
  '10_biology_nc_Compressed.pdf': 'Biology Grade 10 Student Textbook',
  'G11-Physics-STB-2023-web.pdf': 'Physics Grade 11 Student Textbook',
  'G11-Chemistry-STB-2023-web.pdf': 'Chemistry Grade 11 Student Textbook',
  'G11-Biology-STB-2023-web.pdf': 'Biology Grade 11 Student Textbook',
  'Physics Grade 12 new textbook.pdf': 'Physics Grade 12 Student Textbook',
  'Chemistry Grade 12 new textbook.pdf': 'Chemistry Grade 12 Student Textbook',
  'Biology Grade 12 new textbook.pdf': 'Biology Grade 12 Student Textbook',
  'economics_nc9_Compressed.pdf': 'Economics Grade 9 Student Textbook',
  'geography_nc9_Compressed.pdf': 'Geography Grade 9 Student Textbook',
  'economics_nc10_Compressed.pdf': 'Economics Grade 10 Student Textbook',
  'geography_nc10_Compressed.pdf': 'Geography Grade 10 Student Textbook',
  'G11-Economics-STB-2023-web.pdf': 'Economics Grade 11 Student Textbook',
  'grade 12-economics_fetena_net_7ff1.pdf': 'Economics Grade 12 Student Textbook',
};

// Curated clean titles & objectives for prominent Grade 9-12 activities
const SPECIAL_ACTIVITIES: Record<
  string,
  {
    title: string;
    objective: string;
    materials: string[];
    procedure: string;
    observations: string;
    explanation: string;
    safety: string[];
    workbenchId?: string;
    format?: string;
  }
> = {
  // Chemistry Grade 9 Exp 3.1
  'chemistry-g9-p65-3_1': {
    title: 'Experiment 3.1: Law of Conservation of Mass in Chemical Reactions',
    objective:
      'Measure total mass before and after precipitation of silver chloride to verify that mass is strictly conserved in a closed chemical system.',
    materials: [
      'Conical flask (100 mL)',
      'Small test tube',
      'Cotton thread',
      'Rubber stopper',
      'Digital precision electronic balance',
      '0.1 M Silver nitrate (AgNO3) solution',
      '0.1 M Dilute hydrochloric acid (HCl)',
      'Safety goggles and laboratory gloves',
    ],
    procedure:
      'Step 1: Pour 20 mL of dilute hydrochloric acid into a clean conical flask.\nStep 2: Fill a small test tube halfway with silver nitrate solution.\nStep 3: Suspend the test tube inside the flask with a cotton thread without spilling.\nStep 4: Seal tightly with a rubber stopper and measure the initial total mass on the balance.\nStep 5: Tilt the flask so the two solutions mix, observing the formation of a white precipitate.\nStep 6: Place the flask back on the balance and confirm the mass is unchanged.',
    observations:
      'A dense, curdy white precipitate of silver chloride (AgCl) forms immediately: AgNO₃(aq) + HCl(aq) → AgCl(s)↓ + HNO₃(aq). The reading on the digital balance remains exactly 142.50 g before and after mixing, proving mass is conserved.',
    explanation:
      'Lavoisier’s Law of Conservation of Mass states that mass can neither be created nor destroyed in a chemical reaction. In a sealed system, the number of atoms of each element in the reactants equals the number in the products.',
    safety: [
      'Silver nitrate solution stains skin and clothing black upon exposure to light; wear laboratory gloves and safety goggles.',
      'Avoid inhaling acid fumes and handle glassware carefully to prevent breakage.',
    ],
    workbenchId: 'lab-reaction-mass',
    format: 'VIRTUAL_WORKBENCH',
  },

  // Grade 9 Chemistry Activities
  'chemistry-g9-p10-1_1': {
    title: 'Activity 1.1: Scope and Definition of Modern Chemistry',
    objective: 'Explore how chemistry investigates the composition, structure, and chemical transformations of matter.',
    materials: ['Textbook study guide', 'Sample household chemical containers', 'Observation worksheet'],
    procedure: 'Discuss in groups the nature of matter around you. List five everyday substances that undergo chemical transformation and classify them into elements, compounds, or mixtures.',
    observations: 'Chemistry underlies all physical materials: food preservation, medicine synthesis, metal extraction, and plastics.',
    explanation: 'Chemistry is the central natural science connecting physics, biology, and environmental earth sciences.',
    safety: ['Maintain safe laboratory conduct and review chemical hazard pictograms.'],
  },
  'chemistry-g9-p11-1_2': {
    title: 'Activity 1.2: Major Disciplines and Branches of Chemistry',
    objective: 'Distinguish between the 5 primary branches: organic, inorganic, analytical, physical, and biochemistry.',
    materials: ['Classification chart', 'Case study examples'],
    procedure: 'Categorize real-world industrial and biological processes (e.g. soap making, blood sugar testing, fertilizer synthesis) into their corresponding chemical discipline.',
    observations: 'Organic chemistry focuses on carbon compounds; biochemistry explores cellular metabolism; analytical chemistry measures chemical quantities.',
    explanation: 'Specialized branches allow targeted investigation of chemical behavior from atomic scales to industrial synthesis.',
    safety: ['Follow general classroom and laboratory safety guidelines.'],
  },
  'chemistry-g9-p13-1_3': {
    title: 'Activity 1.3: Role of Chemistry in Ethiopian Industry & Agriculture',
    objective: 'Analyze the impact of chemistry on fertilizer production, cement manufacturing, and clean water treatment in Ethiopia.',
    materials: ['Ethiopian industrial resource map', 'Data collection sheet'],
    procedure: 'Investigate how chemical principles are applied in local industries: nitrogen-phosphate fertilizers, leather tanning, and chlorine water purification.',
    observations: 'Agricultural productivity and national infrastructure rely heavily on chemical engineering and quality control.',
    explanation: 'Chemical industries transform natural raw minerals into valuable societal products.',
    safety: ['Observe standard laboratory environmental hygiene.'],
  },

  // Grade 9 Physics Vernier Caliper & Measurement
  'physics-g9-p26-2_6': {
    title: 'Activity 2.6: Measurement of Dimensions Using Vernier Caliper',
    objective: 'Use a vernier caliper to measure dimensions with 0.1 mm precision, eliminating zero error and parallax.',
    materials: [
      'Standard Vernier Caliper (0.1 mm least count)',
      'Solid metal cylinder',
      'Small steel sphere',
      'Small hollow glass beaker',
      'Recording notebook',
    ],
    procedure:
      'Step 1: Check zero calibration by closing the jaws.\nStep 2: Place the cylinder between the outside jaws and tighten the lock screw gently.\nStep 3: Note the main scale reading (MSR) before the zero mark of the vernier scale.\nStep 4: Find the coinciding vernier line (VCR) and calculate Total = MSR + (VCR × 0.1 mm).\nStep 5: Repeat 3 times to find the mean diameter.',
    observations:
      'The vernier scale subdivides 1 mm into ten 0.1 mm divisions. The cylinder diameter is consistently determined to within ±0.1 mm precision.',
    explanation:
      'Vernier scales exploit the difference in division spacing between main and sliding scales to resolve measurements beyond the capability of the human eye.',
    safety: ['Do not overtighten caliper jaws against test objects to prevent bending the scale.'],
    workbenchId: 'lab-vernier',
    format: 'VIRTUAL_WORKBENCH',
  },
  'physics-g9-p18-2_1': {
    title: 'Activity 2.1: Scales of Measurement and Precision Instruments',
    objective: 'Compare nominal, ordinal, interval, and ratio scales and practice precision measurement with calipers.',
    materials: ['Vernier caliper', 'Meter rule', 'Standard measuring objects'],
    procedure: 'Examine metric measurement scales. Use calipers to verify small object lengths and record significant figures.',
    observations: 'Precision scales reduce measurement uncertainty and systematic observational error.',
    explanation: 'Standardized measurement units (SI) allow consistent scientific verification worldwide.',
    safety: ['Handle precision measuring instruments with care.'],
    workbenchId: 'lab-vernier',
    format: 'VIRTUAL_WORKBENCH',
  },

  // Grade 9 Physics Pendulum
  'physics-g9-p66-6_2': {
    title: 'Activity 6.2: Determine Acceleration Due to Gravity Using a Simple Pendulum',
    objective: 'Measure the period of oscillation for varying string lengths to determine local gravitational acceleration g.',
    materials: [
      'Simple pendulum bob (metal)',
      'Inextensible thread (1.5 m)',
      'Clamp stand and boss head',
      'Digital stopwatch (0.01s)',
      'Meter rule',
    ],
    procedure:
      'Step 1: Set string length to 1.0 m from support to center of bob.\nStep 2: Displace bob by small angle (<15°) and release.\nStep 3: Record time for 20 complete oscillations and compute period T.\nStep 4: Repeat for lengths 0.8m, 0.6m, and 0.4m.\nStep 5: Plot T² against L and compute g from slope = 4π²/g.',
    observations:
      'Period T is independent of bob mass and proportional to √L. Calculated g is approximately 9.8 m/s².',
    explanation:
      'For small angular displacements, simple pendulums execute simple harmonic motion governed by T = 2π√(L/g).',
    safety: ['Ensure clamp stand is securely weighted to prevent tipping during oscillations.'],
    workbenchId: 'lab-pendulum',
    format: 'VIRTUAL_WORKBENCH',
  },

  // Grade 9 Biology Microscope & Cells
  'biology-g9-p49-3_1': {
    title: 'Activity 3.1: Parts of a Light Microscope and Proper Focusing',
    objective: 'Identify microscope optical and mechanical components, calculate total magnification, and achieve crisp specimen focus.',
    materials: [
      'Compound light microscope',
      'Prepared slide of plant cells (onion epidermis)',
      'Cover slips and glass slides',
      'Iodine staining solution',
      'Lens cleaning paper',
    ],
    procedure:
      'Step 1: Carry the microscope with one hand on the arm and one hand under the base.\nStep 2: Rotate the low-power objective (10x) into place.\nStep 3: Position the slide and turn the coarse focus knob until the specimen appears.\nStep 4: Use the fine focus knob to achieve 100% sharp resolution of cell boundaries.\nStep 5: Switch to high-power 40x objective and adjust fine focus only.',
    observations:
      'Under 100x magnification, regular rectangular plant cell outlines are visible. Staining with iodine highlights dark circular nuclei and rigid cell walls.',
    explanation:
      'Total magnification is the product of the ocular eyepiece lens (10x) and objective lens (10x or 40x), yielding up to 400x magnification.',
    safety: ['Never use the coarse focus knob under high power (40x or 100x) to avoid crushing the glass slide.'],
    workbenchId: 'lab-microscope',
    format: 'VIRTUAL_WORKBENCH',
  },
  'biology-g9-p50-3_2': {
    title: 'Activity 3.2: Preparation of Wet Mount Slides & Cell Staining',
    objective: 'Peel onion epidermal tissue, mount on glass slide with iodine stain, and observe under light microscope.',
    materials: ['Fresh onion bulb', 'Microscope glass slides', 'Cover slips', 'Iodine stain', 'Forceps', 'Compound microscope'],
    procedure: 'Strip a thin transparent layer of onion epidermis. Place flat on slide, add 1 drop iodine stain, lower coverslip gently at 45° angle to avoid air bubbles, and examine under 40x and 100x magnification.',
    observations: 'Cell walls, cytoplasm, and stained nuclei are clearly differentiated without air bubble distortion.',
    explanation: 'Iodine binds starch and glycogen to increase visual optical contrast of transparent biological structures.',
    safety: ['Handle sharp scalpels and cover slips carefully.'],
    workbenchId: 'lab-microscope',
    format: 'VIRTUAL_WORKBENCH',
  },

  // Grade 10 Physics Circuits
  'physics-g10-p112-4_5': {
    title: 'Activity 4.5: Open and Closed Electric Circuits & Ohm’s Law',
    objective: 'Construct a closed direct-current circuit to verify the relationship between voltage, current, and resistance V = IR.',
    materials: ['DC power supply (1-12V)', 'Resistors (100Ω, 200Ω)', 'Digital ammeter', 'Digital voltmeter', 'Connecting leads', 'Switch'],
    procedure: 'Connect resistor in series with ammeter and power supply. Connect voltmeter across resistor. Increase voltage in 2V steps and record current. Plot V vs I to determine resistance.',
    observations: 'Current increases linearly with applied voltage. Ratio V/I remains constant, confirming ohmic behavior.',
    explanation: 'Ohm’s law states that current through a conductor between two points is directly proportional to voltage across the two points at constant temperature.',
    safety: ['Do not short-circuit the power supply terminals. Turn off switch before changing circuit components.'],
    workbenchId: 'lab-circuit',
    format: 'VIRTUAL_WORKBENCH',
  },

  // Grade 10 Chemistry Reactions
  'chemistry-g10-p19-1_1': {
    title: 'Experiment 1.1: Investigation of Combination Reactions',
    objective: 'Observe synthesis reactions and verify mass balance and energy changes during chemical combination.',
    materials: ['Magnesium ribbon (5 cm)', 'Tongs', 'Bunsen burner / spirit lamp', 'Watch glass', 'Safety goggles'],
    procedure: 'Hold magnesium ribbon with tongs and ignite in burner flame. Collect white magnesium oxide ash on watch glass. Test ash with moist red litmus paper.',
    observations: 'Magnesium burns with a brilliant white flame producing white powder MgO: 2Mg(s) + O₂(g) → 2MgO(s). Ash turns red litmus blue, indicating a basic oxide.',
    explanation: 'Two or more elements combine to form a single chemical compound in an exothermic combination reaction.',
    safety: ['Do not look directly at the intense burning magnesium flame to avoid eye damage; wear tinted safety goggles.'],
    workbenchId: 'lab-reaction-mass',
    format: 'VIRTUAL_WORKBENCH',
  },

  // Grade 10 Biology Microorganisms
  'biology-g10-p9-1_2': {
    title: 'Activity 1.2: Microscopic Examination of Microorganisms',
    objective: 'Examine pond water and yeast suspensions under a compound microscope to identify unicellular organisms.',
    materials: ['Pond water sample', 'Yeast suspension', 'Compound microscope', 'Glass slides', 'Cover slips', 'Methylene blue stain'],
    procedure: 'Place 1 drop pond water on slide, cover with coverslip. Focus under 100x then 400x. Observe motile protozoa, algae, and dividing yeast cells.',
    observations: 'Motile paramecia with cilia and green colonial algae (Volvox) are clearly visible under 400x magnification.',
    explanation: 'Microorganisms exhibit complete life processes within a single cell, enabled by specialized subcellular structures.',
    safety: ['Wash hands thoroughly with soap after handling pond water samples.'],
    workbenchId: 'lab-microscope',
    format: 'VIRTUAL_WORKBENCH',
  },

  // Grade 11 Biology Enzyme Activity
  'biology-g11-p...-3_1': {
    title: 'Activity 3.1: Temperature and pH Effects on Catalase Enzyme Activity',
    objective: 'Investigate how temperature (0–80°C) and pH govern the rate of hydrogen peroxide decomposition by catalase.',
    materials: ['Fresh liver / potato extract (catalase)', '3% Hydrogen peroxide (H2O2)', 'Test tubes', 'Water baths (0°C, 37°C, 70°C)', 'Stopwatch'],
    procedure: 'Add 2 mL catalase extract to test tubes at different temperatures. Add 2 mL H2O2. Measure height of oxygen foam column produced after 2 minutes.',
    observations: 'Maximum foaming occurs at 37°C. Boiling at 70°C stops reaction completely due to irreversible denaturation.',
    explanation: 'Enzymes possess specific 3D active sites that denature at extreme temperatures and pH values, eliminating catalytic activity.',
    safety: ['Wear safety goggles and gloves when handling hydrogen peroxide.'],
    workbenchId: 'lab-enzyme',
    format: 'VIRTUAL_WORKBENCH',
  },

  // Grade 12 Chemistry Titration
  'chemistry-g12-p...-1_1': {
    title: 'Experiment 1.1: Acid-Base Neutralization Titration & pH Curve',
    objective: 'Titrate standardized 0.1 M NaOH against unknown HCl using phenolphthalein to determine exact equivalence volume.',
    materials: ['Burette (50 mL)', 'Retort stand and clamp', 'Pipette (25 mL)', 'Conical flask', '0.1 M NaOH', 'HCl solution', 'Phenolphthalein'],
    procedure: 'Fill burette with 0.1 M NaOH. Pipette 25 mL HCl into flask, add 3 drops phenolphthalein. Dispense NaOH while swirling until persistent faint pink color appears for 30s. Record volume.',
    observations: 'At 25.0 mL added base, pH sharply rises from ~3 to ~9, turning solution from colorless to faint pink.',
    explanation: 'At equivalence point, moles of H⁺ equal moles of OH⁻: HCl + NaOH → NaCl + H₂O.',
    safety: ['Wear lab coat, gloves, and safety goggles. Rinse immediately with water if acid or base contacts skin.'],
    workbenchId: 'lab-titration',
    format: 'VIRTUAL_WORKBENCH',
  },
};

function cleanTitle(raw: string, code: string, chapterTitle: string, subject: string): string {
  let cleaned = raw
    .replace(/^Activity\s+\d+[\.\-_]\d+[:\s]*/i, '')
    .replace(/^Experiment\s+\d+[\.\-_]\d+[:\s]*/i, '')
    .replace(/^Investigation\s+\d+[\.\-_]\d+[:\s]*/i, '')
    .replace(/^T\s+By\s+discussing\s+in\s+groups\s*,?\s*/i, '')
    .replace(/^T\s+/i, '')
    .replace(/^By\s+discussing\s+in\s+pairs\s*,?\s*/i, '')
    .replace(/^[•\-\*–—_:]+\s*/, '')
    .replace(/(\w+)-\s+(\w+)/g, '$1$2')
    .replace(/\s+/g, ' ')
    .trim();

  // If title was cut off mid-word or ends awkwardly
  cleaned = cleaned.replace(/\s+(compou|substan|chemic|experi|appar|solut|physi|biolo)$/i, '');

  if (cleaned.length < 8 || /^practical\s+investigation/i.test(cleaned)) {
    cleaned = `${chapterTitle} Practical Investigation`;
  }

  // Capitalize first character
  cleaned = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);

  // Truncate overly long sentence titles
  if (cleaned.length > 70) {
    const parts = cleaned.split(/[:\.,;]/);
    cleaned = parts[0].trim();
  }

  return `${code}: ${cleaned}`;
}

function synthesizeObjective(activityCode: string, title: string, chapterTitle: string, subject: string, chapterNum: number): string {
  const t = `${title} ${chapterTitle}`.toLowerCase();

  if (t.includes('conservation of mass') || t.includes('reaction between silver nitrate') || t.includes('mass is strictly conserved')) {
    return 'Measure reactants and products before and after mixing to verify that mass is strictly conserved in a closed chemical reaction.';
  }
  if (t.includes('pendulum')) {
    return 'Determine how pendulum string length and gravitational acceleration govern the period of oscillation T = 2π√(L/g).';
  }
  if (t.includes('vernier') || t.includes('caliper') || t.includes('measurement of length')) {
    return 'Measure internal and external object dimensions with 0.1 mm precision using main and vernier scale coincidence.';
  }
  if (t.includes('circuit') || t.includes("ohm's law") || t.includes('resistor') || t.includes('open and close')) {
    return 'Construct a direct-current circuit to verify the linear relationship between voltage, current, and electrical resistance V = IR.';
  }
  if (t.includes('titration') || t.includes('neutralization') || t.includes('acid-base')) {
    return 'Titrate hydrochloric acid against sodium hydroxide to determine unknown concentration and observe indicator color changes.';
  }
  if (t.includes('microscope') || t.includes('cell') || t.includes('microorganisms')) {
    return 'Prepare wet mounts and operate a compound light microscope to identify cellular organelles, cell walls, and nuclei.';
  }
  if (t.includes('enzyme') || t.includes('catalase') || t.includes('catalytic')) {
    return 'Investigate how temperature, pH, and substrate concentration govern catalytic enzyme reaction velocity.';
  }
  if (t.includes('equilibrium') || t.includes('supply and demand')) {
    return 'Analyze market clearing price determination and observe how price ceilings generate shortages.';
  }
  if (t.includes('friction') || t.includes('newton') || t.includes('force')) {
    return 'Investigate the relationship between applied force, mass, and acceleration in accordance with Newton’s laws of motion.';
  }
  if (t.includes('vector')) {
    return 'Construct and resolve two-dimensional vector quantities using graphical polygon and mathematical component methods.';
  }
  if (t.includes('motion') || t.includes('velocity') || t.includes('acceleration')) {
    return 'Analyze one and two-dimensional kinematics data to calculate displacement, velocity, and uniform acceleration.';
  }
  if (t.includes('density') || t.includes('mass and volume')) {
    return 'Determine the density of regular and irregular solids by measuring mass and liquid displacement volume.';
  }
  if (t.includes('food test') || t.includes('starch') || t.includes('protein')) {
    return 'Conduct chemical reagent tests (Iodine, Benedict’s, Biuret) to identify carbohydrates, reducing sugars, and proteins.';
  }
  if (t.includes('heat') || t.includes('temperature') || t.includes('thermal')) {
    return 'Observe thermal expansion in solids and liquids and compare rates of heat transfer by conduction and convection.';
  }
  if (t.includes('light') || t.includes('optics') || t.includes('refraction')) {
    return 'Investigate reflection, refraction, and image formation in lenses and plane mirrors.';
  }
  if (t.includes('plant') || t.includes('photosynthesis') || t.includes('leaf')) {
    return 'Examine plant organ adaptations, chlorophyll pigments, and conditions required for photosynthesis.';
  }
  if (t.includes('ecology') || t.includes('ecosystem')) {
    return 'Study food chains, trophic energy pyramids, and abiotic interactions in Ethiopian terrestrial habitats.';
  }
  if (t.includes('genetics') || t.includes('inheritance')) {
    return 'Apply Mendelian monohybrid crosses and Punnett squares to predict genotypic and phenotypic inheritance ratios.';
  }

  // Concise, high-quality subject fallback (NO generic boilerplate!)
  return `Investigate key principles and experimental methods for Unit ${chapterNum || 1} (${chapterTitle || subject}).`;
}

function resolveApparatus(subject: string, title: string, format: string): string[] {
  const t = title.toLowerCase();

  if (t.includes('conservation of mass')) {
    return [
      'Conical flask (100 mL)',
      'Small test tube',
      'Cotton thread',
      'Rubber stopper',
      'Digital electronic balance',
      '0.1 M AgNO3 and dilute HCl solutions',
      'Safety goggles and gloves',
    ];
  }
  if (t.includes('vernier') || t.includes('caliper') || t.includes('measurement of length')) {
    return ['Vernier caliper (0.1 mm least count)', 'Solid metal cylinder', 'Steel sphere', 'Glass beaker', 'Measuring notebook'];
  }
  if (t.includes('pendulum')) {
    return ['Pendulum bob (metal/brass)', 'Inextensible string (1.5 m)', 'Clamp stand and boss head', 'Digital stopwatch', 'Meter rule'];
  }
  if (t.includes('circuit') || t.includes('ohm') || t.includes('electric')) {
    return ['DC power supply / Battery pack', 'Connecting leads with crocodile clips', 'Ammeter', 'Voltmeter', 'Rheostat / Resistors (10-100 Ω)', 'Switch'];
  }
  if (t.includes('titration') || t.includes('neutralization') || t.includes('acid-base')) {
    return ['Burette (50 mL)', 'Retort stand and clamp', 'Conical flask (250 mL)', 'Pipette (25 mL)', 'Phenolphthalein indicator', '0.1 M HCl & NaOH'];
  }
  if (t.includes('microscope') || t.includes('cell') || t.includes('microorganisms')) {
    return ['Compound light microscope', 'Glass slides and cover slips', 'Forceps and mounted needle', 'Iodine / Methylene blue stain', 'Onion bulb / specimen'];
  }
  if (t.includes('enzyme') || t.includes('catalase')) {
    return ['Catalase extract (fresh liver/potato)', '3% Hydrogen peroxide (H2O2)', 'Test tubes and rack', 'Water baths (0°C, 37°C, 70°C)', 'Stopwatch'];
  }

  if (subject === 'Chemistry') {
    return ['Test tubes and test tube rack', 'Beaker (100 mL & 250 mL)', 'Glass stirring rod', 'Measuring cylinder (25 mL)', 'Safety goggles & gloves', 'Chemical reagents'];
  }
  if (subject === 'Physics') {
    return ['Meter rule and measuring tape', 'Slotted masses (50g, 100g)', 'Clamp stand and boss head', 'Stopwatch', 'Spring balance', 'Graph paper'];
  }
  if (subject === 'Biology') {
    return ['Biological specimens', 'Hand lens magnifier', 'Glass slides & cover slips', 'Dissecting needle & forceps', 'Petri dish', 'Recording notebook'];
  }

  return ['Laboratory apparatus', 'Measurement tools', 'Observation worksheet'];
}

export function cleanInventory() {
  console.log('=== Cleaning Practical Activities Inventory ===');

  const filesToClean = [
    path.resolve(process.cwd(), 'backend/content_sources/practical_activities_inventory.json'),
    path.resolve(process.cwd(), 'mobile/src/data/practicalActivitiesInventory.json'),
  ];

  for (const filePath of filesToClean) {
    if (!fs.existsSync(filePath)) {
      console.warn(`[SKIP] Missing: ${filePath}`);
      continue;
    }

    const raw = fs.readFileSync(filePath, 'utf-8');
    const activities: any[] = JSON.parse(raw);

    const cleaned = activities.map((act) => {
      // 1. Clean textbook name
      const cleanBook = TEXTBOOK_CLEAN_NAMES[act.textbookName] || act.textbookName.replace(/_Compressed\.pdf|_nc\d+_|STB-\d+-web\.pdf|\.pdf/gi, ' Student Textbook');

      // 2. Check curated override
      const special = SPECIAL_ACTIVITIES[act.id];
      if (special) {
        return {
          ...act,
          title: special.title,
          objective: special.objective,
          materialsRequired: special.materials,
          procedureSummary: special.procedure,
          expectedObservations: special.observations,
          scientificExplanation: special.explanation,
          safetyPrecautions: special.safety,
          workbenchLabId: special.workbenchId || act.workbenchLabId,
          learningFormat: special.format || act.learningFormat,
          textbookName: cleanBook,
        };
      }

      // 3. Clean title
      const newTitle = cleanTitle(act.title, act.activityCode, act.chapterTitle || 'Practical Study', act.subject);

      // 4. Synthesize crisp objective (no repetitive boilerplate!)
      const newObjective = synthesizeObjective(act.activityCode, newTitle, act.chapterTitle || '', act.subject, act.chapterNumber);

      // 5. Authentic apparatus
      const newMaterials = resolveApparatus(act.subject, newTitle, act.learningFormat);

      // 6. Clean procedure summary
      let cleanProc = act.procedureSummary
        .replace(/^gether,\s+and\s+in\s+being\s+honest\.\s*/i, '')
        .replace(/^he\s+way\s+it\s+does\.\s*For\s+example,\s*/i, '')
        .replace(/^T\s+By\s+discussing\s+in\s+groups\s*,?\s*/i, '')
        .replace(/^T\s+What\s+other\s+physical\s+phenomena.*?\?\s*/i, '')
        .replace(/^control\s+and\s+standards,\s+etc\.\s*/i, '')
        .replace(/^les\s+are\s+used\s+in\s+measurement\.\s*/i, '')
        .replace(/(\w+)-\s+(\w+)/g, '$1$2')
        .replace(/\s+/g, ' ')
        .trim();

      if (cleanProc.length < 20) {
        cleanProc = `Follow teacher guidance and official curriculum directions for ${act.activityCode} on page ${act.pageNumber}. Conduct trials, observe scientific outcomes, and record measurements.`;
      }

      // 7. Ensure workbenchLabId is assigned if applicable
      let wbId = act.workbenchLabId;
      const lowerT = newTitle.toLowerCase();
      if (!wbId) {
        if (lowerT.includes('pendulum')) wbId = 'lab-pendulum';
        else if (lowerT.includes('vernier') || lowerT.includes('caliper')) wbId = 'lab-vernier';
        else if (lowerT.includes('conservation of mass')) wbId = 'lab-reaction-mass';
        else if (lowerT.includes('circuit') || lowerT.includes("ohm's law") || lowerT.includes('open and close')) wbId = 'lab-circuit';
        else if (lowerT.includes('microscope') || lowerT.includes('cell ') || lowerT.includes('microorganisms')) wbId = 'lab-microscope';
        else if (lowerT.includes('titration') || lowerT.includes('neutralization')) wbId = 'lab-titration';
        else if (lowerT.includes('enzyme') || lowerT.includes('catalase')) wbId = 'lab-enzyme';
        else if (lowerT.includes('equilibrium') || lowerT.includes('supply and demand')) wbId = 'lab-equilibrium';
      }

      // 8. Clean safety rules
      const safety = [
        'Follow school laboratory safety rules and teacher instructions at all times.',
        'Handle glass apparatus and reagents with care to prevent breakage and injury.',
      ];

      return {
        ...act,
        title: newTitle,
        objective: newObjective,
        materialsRequired: newMaterials,
        procedureSummary: cleanProc,
        safetyPrecautions: safety,
        textbookName: cleanBook,
        workbenchLabId: wbId,
      };
    });

    fs.writeFileSync(filePath, JSON.stringify(cleaned, null, 2), 'utf-8');
    console.log(`[SAVED] Cleaned ${cleaned.length} activities in: ${path.basename(filePath)}`);
  }

  console.log('=== Cleaning Completed Successfully ===');
}

if (process.argv[1]?.includes('cleanInventoryData')) {
  cleanInventory();
}
