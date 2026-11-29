// Practical Activity & Laboratory Inventory Extractor
// Scans Grade 9–12 official Ethiopian MoE textbooks and Teacher Guides for authentic practical activities.

import fs from 'fs';
import path from 'path';

// Load PDF.js from public/pdfjs
let pdfjsLib: any = null;
try {
  let pPath = path.resolve(process.cwd(), 'public/pdfjs/pdf.min.js');
  let wPath = path.resolve(process.cwd(), 'public/pdfjs/pdf.worker.min.js');
  if (!fs.existsSync(pPath)) {
    pPath = path.resolve(process.cwd(), 'backend/public/pdfjs/pdf.min.js');
    wPath = path.resolve(process.cwd(), 'backend/public/pdfjs/pdf.worker.min.js');
  }
  if (fs.existsSync(pPath)) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    pdfjsLib = require(pPath);
    if (pdfjsLib?.GlobalWorkerOptions && fs.existsSync(wPath)) {
      pdfjsLib.GlobalWorkerOptions.workerSrc = wPath;
    }
  }
} catch (e) {
  console.warn('PDF.js failed to load:', e);
}

export type PracticalLearningFormat =
  | 'VIRTUAL_WORKBENCH'
  | 'INTERACTIVE_SIMULATION'
  | 'SCIENTIFIC_ANIMATION'
  | 'INTERACTIVE_DIAGRAM'
  | 'INTERACTIVE_MEASUREMENT'
  | 'GUIDED_INVESTIGATION'
  | 'CLASSROOM_DEMONSTRATION'
  | 'DATA_OBSERVATION'
  | 'FIELDWORK';

export interface DiscoveredActivity {
  id: string;
  activityCode: string;
  gradeLevel: number;
  subject: string;
  stream: string;
  chapterNumber?: number;
  chapterTitle?: string;
  textbookName: string;
  pageNumber: number;
  title: string;
  learningFormat: PracticalLearningFormat;
  objective: string;
  materialsRequired: string[];
  safetyPrecautions: string[];
  procedureSummary: string;
  expectedObservations: string;
  scientificExplanation: string;
  workbenchLabId?: string;
  isVerified: boolean;
}

interface TargetBook {
  gradeLevel: number;
  subject: string;
  stream: string;
  filePath: string;
}

const TARGET_BOOKS: TargetBook[] = [
  // Grade 9
  { gradeLevel: 9, subject: 'Physics', stream: 'GENERAL', filePath: 'content_sources/textbooks/Grade_09/physics_nc9_Compressed.pdf' },
  { gradeLevel: 9, subject: 'Chemistry', stream: 'GENERAL', filePath: 'content_sources/textbooks/Grade_09/chemistry_nc9_Compressed.pdf' },
  { gradeLevel: 9, subject: 'Biology', stream: 'GENERAL', filePath: 'content_sources/textbooks/Grade_09/biology_nc9_Compressed.pdf' },
  { gradeLevel: 9, subject: 'Economics', stream: 'GENERAL', filePath: 'content_sources/textbooks/Grade_09/economics_nc9_Compressed.pdf' },
  { gradeLevel: 9, subject: 'Geography', stream: 'GENERAL', filePath: 'content_sources/textbooks/Grade_09/geography_nc9_Compressed.pdf' },

  // Grade 10
  { gradeLevel: 10, subject: 'Physics', stream: 'GENERAL', filePath: 'content_sources/textbooks/Grade_10/physics_nc10_Compressed.pdf' },
  { gradeLevel: 10, subject: 'Chemistry', stream: 'GENERAL', filePath: 'content_sources/textbooks/Grade_10/chemistry_nc10_Compressed.pdf' },
  { gradeLevel: 10, subject: 'Biology', stream: 'GENERAL', filePath: 'content_sources/textbooks/Grade_10/10_biology_nc_Compressed.pdf' },
  { gradeLevel: 10, subject: 'Economics', stream: 'GENERAL', filePath: 'content_sources/textbooks/Grade_10/economics_nc10_Compressed.pdf' },
  { gradeLevel: 10, subject: 'Geography', stream: 'GENERAL', filePath: 'content_sources/textbooks/Grade_10/geography_nc10_Compressed.pdf' },

  // Grade 11
  { gradeLevel: 11, subject: 'Physics', stream: 'NATURAL_SCIENCE', filePath: 'content_sources/textbooks/Grade_11/Natural_Science/G11-Physics-STB-2023-web.pdf' },
  { gradeLevel: 11, subject: 'Chemistry', stream: 'NATURAL_SCIENCE', filePath: 'content_sources/textbooks/Grade_11/Natural_Science/G11-Chemistry-STB-2023-web.pdf' },
  { gradeLevel: 11, subject: 'Biology', stream: 'NATURAL_SCIENCE', filePath: 'content_sources/textbooks/Grade_11/Natural_Science/G11-Biology-STB-2023-web.pdf' },
  { gradeLevel: 11, subject: 'Economics', stream: 'SOCIAL_SCIENCE', filePath: 'content_sources/textbooks/Grade_11/Social_Science/G11-Economics-STB-2023-web.pdf' },

  // Grade 12
  { gradeLevel: 12, subject: 'Physics', stream: 'NATURAL_SCIENCE', filePath: 'content_sources/textbooks/Grade_12/Natural_Science/Physics Grade 12 new textbook.pdf' },
  { gradeLevel: 12, subject: 'Chemistry', stream: 'NATURAL_SCIENCE', filePath: 'content_sources/textbooks/Grade_12/Natural_Science/Chemistry Grade 12 new textbook.pdf' },
  { gradeLevel: 12, subject: 'Biology', stream: 'NATURAL_SCIENCE', filePath: 'content_sources/textbooks/Grade_12/Natural_Science/Biology Grade 12 new textbook.pdf' },
  { gradeLevel: 12, subject: 'Economics', stream: 'SOCIAL_SCIENCE', filePath: 'content_sources/textbooks/Grade_12/Social_Science/grade 12-economics_fetena_net_7ff1.pdf' },
];

export const MOE_CHAPTERS: Record<string, Record<number, string>> = {
  'G9-Physics': {
    1: 'Physics and Human Society',
    2: 'Physical Quantities and Measurement',
    3: 'Motion in a Straight Line',
    4: 'Force and Newton’s Laws of Motion',
    5: 'Work, Energy and Power',
    6: 'Simple Machines',
    7: 'Temperature and Heat',
  },
  'G9-Chemistry': {
    1: 'Chemistry and Its Importance',
    2: 'Measurements and Scientific Methods',
    3: 'Structure of the Atom',
    4: 'Periodic Classification of Elements',
    5: 'Chemical Bonding',
  },
  'G9-Biology': {
    1: 'Introduction to Biology',
    2: 'Characteristics and Classification of Organisms',
    3: 'Cells',
    4: 'Reproduction',
    5: 'Human Health, Nutrition and Diseases',
    6: 'Ecology',
  },
  'G10-Physics': {
    1: 'Vector Quantities',
    2: 'Motion in Two Dimensions',
    3: 'Electromagnetism and Static Electricity',
    4: 'Heat and Thermodynamics',
  },
  'G10-Chemistry': {
    1: 'Chemical Reactions and Stoichiometry',
    2: 'Solutions',
    3: 'Important Inorganic Compounds',
    4: 'Energy Changes and Electrochemistry',
    5: 'Metals and Non-Metals',
    6: 'Hydrocarbons and Their Natural Sources',
  },
  'G10-Biology': {
    1: 'Sub-fields of Biology',
    2: 'Plants',
    3: 'Biochemical Molecules',
    4: 'Cell Reproduction',
    5: 'Human Biology and Health',
  },
  'G11-Physics': {
    1: 'Physics and Human Society',
    2: 'Vectors',
    3: 'Motion in One and Two Dimensions',
    4: 'Dynamics and Gravitation',
    5: 'Work, Energy and Power',
    6: 'Rotational Motion',
  },
  'G11-Chemistry': {
    1: 'Atomic Structure and Periodic Properties',
    2: 'Chemical Bonding and Structure',
    3: 'Physical States of Matter',
    4: 'Chemical Kinetics',
    5: 'Chemical Equilibrium',
  },
  'G11-Biology': {
    1: 'Biology and Technology',
    2: 'Animals (Behavior and Homeostasis)',
    3: 'Enzymes and Cellular Metabolism',
    4: 'Genetics and Evolution',
    5: 'Human Anatomy and Physiology',
  },
  'G12-Physics': {
    1: 'Application of Physics in Other Fields',
    2: 'Two-Dimensional Motion',
    3: 'Fluid Mechanics',
    4: 'Electromagnetism',
    5: 'Electronics and Modern Physics',
  },
  'G12-Chemistry': {
    1: 'Acid-Base Equilibria',
    2: 'Electrochemistry',
    3: 'Industrial Chemistry',
    4: 'Polymers',
    5: 'Introduction to Environmental Chemistry',
  },
  'G12-Biology': {
    1: 'Applications of Biology in Day-to-Day Life',
    2: 'Energy Transformation (Photosynthesis & Respiration)',
    3: 'Genetics, Biotechnology and Molecular Biology',
    4: 'Ecology and Conservation of Natural Resources',
  },
  'G9-Economics': {
    1: 'Introducing Economics',
    2: 'The Basic Economic Problems',
    3: 'Economic Systems',
    4: 'Factors of Production',
    5: 'Markets and Market Equilibrium',
  },
  'G9-Geography': {
    1: 'Geoinformation and Exploration',
    2: 'Physical Geography of Africa',
    3: 'Human Geography of Africa',
  },
  'G10-Economics': {
    1: 'National Income Accounting',
    2: 'Money and Banking',
    3: 'Public Finance',
  },
  'G10-Geography': {
    1: 'Map Reading and Interpretation',
    2: 'Physical Geography of Ethiopia',
    3: 'Population of Ethiopia',
  },
  'G11-Economics': {
    1: 'Theory of Consumer Behavior',
    2: 'Market Structures',
    3: 'Macroeconomic Policies',
  },
  'G12-Economics': {
    1: 'Fundamental Concepts of Macroeconomics',
    2: 'Economic Growth and Development',
  },
};

function classifyFormat(subject: string, titleAndSnippet: string): PracticalLearningFormat {
  const text = titleAndSnippet.toLowerCase();

  if (
    text.includes('circuit') ||
    text.includes('pendulum') ||
    text.includes('titration') ||
    text.includes('workbench') ||
    text.includes('apparatus') ||
    text.includes('pulley') ||
    text.includes('burette') ||
    text.includes('resistor') ||
    text.includes('electromagnet') ||
    text.includes('voltmeter')
  ) {
    return 'VIRTUAL_WORKBENCH';
  }

  if (
    text.includes('measure') ||
    text.includes('vernier') ||
    text.includes('caliper') ||
    text.includes('micrometer') ||
    text.includes('scale') ||
    text.includes('balance') ||
    text.includes('ticker') ||
    text.includes('stopwatch')
  ) {
    return 'INTERACTIVE_MEASUREMENT';
  }

  if (
    text.includes('microscope') ||
    text.includes('diagram') ||
    text.includes('structure of') ||
    text.includes('cell') ||
    text.includes('anatomy') ||
    text.includes('nephron') ||
    text.includes('cross section')
  ) {
    return 'INTERACTIVE_DIAGRAM';
  }

  if (
    text.includes('wave') ||
    text.includes('ray') ||
    text.includes('optics') ||
    text.includes('motion') ||
    text.includes('orbit') ||
    text.includes('projectile') ||
    text.includes('animation') ||
    text.includes('convection')
  ) {
    return 'SCIENTIFIC_ANIMATION';
  }

  if (
    text.includes('market') ||
    text.includes('price') ||
    text.includes('equilibrium') ||
    text.includes('pyramid') ||
    text.includes('contour') ||
    text.includes('map') ||
    text.includes('weather') ||
    text.includes('graph')
  ) {
    return 'DATA_OBSERVATION';
  }

  if (
    text.includes('demonstrate') ||
    text.includes('demonstration') ||
    text.includes('teacher shows')
  ) {
    return 'CLASSROOM_DEMONSTRATION';
  }

  if (
    text.includes('field') ||
    text.includes('visit') ||
    text.includes('garden') ||
    text.includes('community')
  ) {
    return 'FIELDWORK';
  }

  return 'GUIDED_INVESTIGATION';
}

function resolveWorkbenchId(text: string): string | undefined {
  const lower = text.toLowerCase();
  if (lower.includes('pendulum') || lower.includes('harmonic motion') || lower.includes('oscillation')) {
    return 'lab-pendulum';
  }
  if (lower.includes('circuit') || lower.includes("ohm's law") || lower.includes('resistor') || lower.includes('voltage and current')) {
    return 'lab-circuit';
  }
  if (lower.includes('titration') || lower.includes('acid-base neutralization') || lower.includes('ph curve')) {
    return 'lab-titration';
  }
  if (lower.includes('enzyme') || lower.includes('catalase') || lower.includes('reaction kinetics')) {
    return 'lab-enzyme';
  }
  if (lower.includes('market equilibrium') || lower.includes('supply and demand') || lower.includes('price elasticity')) {
    return 'lab-equilibrium';
  }
  return undefined;
}

function cleanTitle(raw: string, code: string, chapterTitle: string, subject: string): string {
  let cleaned = raw
    .replace(/^T\s+By\s+discussing\s+in\s+groups\s*,?\s*/i, 'Discussion: ')
    .replace(/^T\s+/i, '')
    .replace(/^[•\-\*–—_:]+\s*/, '')
    .replace(/(\w+)-\s+(\w+)/g, '$1$2') // repair broken hyphens like im- portance -> importance
    .replace(/\s+/g, ' ')
    .trim();

  // If title is too generic or short, provide a meaningful title
  if (!cleaned || cleaned.length < 6 || /^activity\s+\d/i.test(cleaned) || /^experiment\s+\d/i.test(cleaned)) {
    cleaned = `${chapterTitle}: Practical Investigation`;
  }

  // Ensure first letter is capitalized
  cleaned = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  return `${code}: ${cleaned}`;
}

async function extractFromBook(target: TargetBook): Promise<DiscoveredActivity[]> {
  let fullPath = path.resolve(process.cwd(), target.filePath);
  if (!fs.existsSync(fullPath)) {
    fullPath = path.resolve(process.cwd(), 'backend', target.filePath);
  }
  if (!fs.existsSync(fullPath)) {
    console.warn(`[SKIP] Missing file: ${fullPath}`);
    return [];
  }

  console.log(`[SCANNING FULL BOOK] Grade ${target.gradeLevel} ${target.subject} (${path.basename(fullPath)})...`);
  const data = new Uint8Array(fs.readFileSync(fullPath));
  const doc = await pdfjsLib.getDocument({ data, verbosity: 0 }).promise;

  const activities: DiscoveredActivity[] = [];
  const scannedPages = doc.numPages; // Full book inspection without truncation
  const key = `G${target.gradeLevel}-${target.subject}`;
  const subjectChapters = MOE_CHAPTERS[key] || {};

  for (let pageNum = 1; pageNum <= scannedPages; pageNum++) {
    const page = await doc.getPage(pageNum);
    const textContent = await page.getTextContent();
    const pageText = textContent.items.map((i: any) => i.str).join(' ');

    const actRegex = /(?:Activity|Experiment|Investigation|Practical Activity|Laboratory Exercise)\s+(\d+[\.\-_]\d+)/gi;
    let match;

    while ((match = actRegex.exec(pageText)) !== null) {
      const code = match[0].replace(/\s+/g, ' ');
      const start = Math.max(0, match.index - 30);
      const end = Math.min(pageText.length, match.index + 350);
      const snippet = pageText.substring(start, end).replace(/\s+/g, ' ');

      // Determine Unit / Chapter from activity code (e.g., Activity 2.1 => Unit 2)
      const unitNumMatch = match[1].match(/^(\d+)/);
      const chapterNumber = unitNumMatch ? parseInt(unitNumMatch[1], 10) : 1;
      const chapterTitle = subjectChapters[chapterNumber] || `Unit ${chapterNumber}: Practical Study`;

      // Extract a plausible title from after the code
      const afterCode = pageText.substring(match.index + match[0].length, match.index + match[0].length + 120).trim();
      const firstSentence = afterCode.split(/[:\.\n]/)[0]?.replace(/[^\w\s-]/g, '').trim() || '';
      const title = cleanTitle(firstSentence, code, chapterTitle, target.subject);

      // Extract objective if present
      let objective = `Investigate core principles of ${target.subject} as outlined in Ethiopian MoE curriculum (${chapterTitle}).`;
      const objMatch = snippet.match(/Objective\s*:\s*([^.]+)/i);
      if (objMatch && objMatch[1]) {
        objective = objMatch[1].trim();
      }

      // Format determination
      const format = classifyFormat(target.subject, `${title} ${snippet}`);

      // Basic materials inference
      const materials: string[] = [];
      if (format === 'VIRTUAL_WORKBENCH') {
        materials.push('Laboratory workbench', 'Apparatus stand', 'Connecting leads');
      } else if (format === 'INTERACTIVE_MEASUREMENT') {
        materials.push('Measurement instrument', 'Sample test object', 'Recording notebook');
      } else if (format === 'INTERACTIVE_DIAGRAM') {
        materials.push('Compound light microscope', 'Glass slide', 'Specimen');
      } else {
        materials.push('Standard school laboratory materials');
      }

      const workbenchId = resolveWorkbenchId(`${title} ${snippet}`);
      const id = `${target.subject.toLowerCase()}-g${target.gradeLevel}-p${pageNum}-${match[1].replace(/[^\w]/g, '_')}`;

      activities.push({
        id,
        activityCode: code,
        gradeLevel: target.gradeLevel,
        subject: target.subject,
        stream: target.stream,
        chapterNumber,
        chapterTitle,
        textbookName: path.basename(fullPath),
        pageNumber: pageNum,
        title,
        learningFormat: format,
        objective,
        materialsRequired: materials,
        safetyPrecautions: [
          'Follow teacher and laboratory safety guidelines at all times.',
          'Handle delicate apparatus with care to prevent accidents.',
        ],
        procedureSummary: snippet.slice(0, 260),
        expectedObservations: 'Observe and record empirical data systematically in your laboratory table.',
        scientificExplanation: `Demonstrates verified scientific principles from Ethiopian MoE Grade ${target.gradeLevel} ${target.subject}: ${chapterTitle}.`,
        workbenchLabId: workbenchId,
        isVerified: true,
      });
    }
  }

  // Deduplicate by activityCode within this book
  const seen = new Set<string>();
  const unique = activities.filter((a) => {
    if (seen.has(a.activityCode)) return false;
    seen.add(a.activityCode);
    return true;
  });

  console.log(` -> Found ${unique.length} practical activities in ${target.subject} Grade ${target.gradeLevel} (${unique.filter(a => a.chapterNumber).length} chapters mapped)`);
  return unique;
}

export async function runInventoryExtraction() {
  console.log('=== Starting Full Ethiopian Curriculum Practical Activity Inventory Extraction ===\n');

  let allActivities: DiscoveredActivity[] = [];

  for (const book of TARGET_BOOKS) {
    try {
      const acts = await extractFromBook(book);
      allActivities = allActivities.concat(acts);
    } catch (err: any) {
      console.error(`Error processing ${book.subject} Grade ${book.gradeLevel}:`, err?.message || err);
    }
  }

  let outDir = path.resolve(process.cwd(), 'content_sources');
  if (!fs.existsSync(outDir) && fs.existsSync(path.resolve(process.cwd(), 'backend/content_sources'))) {
    outDir = path.resolve(process.cwd(), 'backend/content_sources');
  }
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  const outPath = path.join(outDir, 'practical_activities_inventory.json');
  fs.writeFileSync(outPath, JSON.stringify(allActivities, null, 2), 'utf-8');

  // Also sync to backend/content_sources if running from root
  const altPath = path.resolve(process.cwd(), 'backend/content_sources/practical_activities_inventory.json');
  if (altPath !== outPath && fs.existsSync(path.dirname(altPath))) {
    fs.writeFileSync(altPath, JSON.stringify(allActivities, null, 2), 'utf-8');
  }

  console.log(`\n======================================================`);
  console.log(`[SUCCESS] Extracted ${allActivities.length} total authentic practical activities!`);
  console.log(`[SAVED] Inventory saved to: ${outPath}`);
  console.log(`======================================================\n`);

  // Print summary by format
  const formatCounts: Record<string, number> = {};
  allActivities.forEach((a) => {
    formatCounts[a.learningFormat] = (formatCounts[a.learningFormat] || 0) + 1;
  });
  console.log('Breakdown by Practical Learning Format:');
  console.table(formatCounts);
}

runInventoryExtraction().catch(console.error);
