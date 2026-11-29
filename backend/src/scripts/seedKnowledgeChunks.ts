// Seed Initial Verified Ethiopian MoE Knowledge Chunks for RAG Grounding
import { prisma } from '../config/prisma.js';
import { StreamType } from '@prisma/client';

async function seedChunks() {
  console.log('🌱 Seeding initial Ethiopian MoE Knowledge Chunks for RAG...');

  const initialChunks = [
    {
      gradeLevel: 11,
      stream: StreamType.NATURAL_SCIENCE,
      subjectName: 'Physics',
      chapterTitle: 'Two-Dimensional Motion & Vectors',
      topicTitle: 'Vectors and Resolution into Components',
      sourceTextbook: 'Ethiopian MoE Grade 11 Physics Student Textbook',
      unitNumber: 2,
      startPage: 34,
      endPage: 48,
      content:
        'A vector quantity is defined by both magnitude and direction. In a Cartesian coordinate system, a vector A at an angle θ with the horizontal is resolved into orthogonal components: Ax = A cos(θ) and Ay = A sin(θ). The magnitude is |A| = √(Ax² + Ay²), and the angle is θ = arctan(Ay / Ax). When adding vectors analytically, add individual x-components and y-components respectively.',
      keywords: ['vector', 'components', 'magnitude', 'direction', 'scalar', 'cartesian', 'resultant', 'angle'],
      isApproved: true,
    },
    {
      gradeLevel: 11,
      stream: StreamType.NATURAL_SCIENCE,
      subjectName: 'Physics',
      chapterTitle: 'Dynamics and Newton\'s Laws of Motion',
      topicTitle: 'Newton\'s Second Law & Friction',
      sourceTextbook: 'Ethiopian MoE Grade 11 Physics Student Textbook',
      unitNumber: 3,
      startPage: 68,
      endPage: 85,
      content:
        'Newton\'s second law states that the net force acting upon an object is directly proportional to the rate of change of its linear momentum: F_net = m * a. Friction opposes relative motion between contacting surfaces. Static friction satisfies fs ≤ μs * N, while kinetic friction is fk = μk * N, where N is the normal contact force and μ is the coefficient of friction.',
      keywords: ['newton', 'second law', 'force', 'mass', 'acceleration', 'friction', 'static', 'kinetic', 'normal force'],
      isApproved: true,
    },
    {
      gradeLevel: 12,
      stream: StreamType.NATURAL_SCIENCE,
      subjectName: 'Physics',
      chapterTitle: 'Electromagnetism',
      topicTitle: 'Ohm\'s Law and DC Circuits',
      sourceTextbook: 'Ethiopian MoE Grade 12 Physics Student Textbook',
      unitNumber: 2,
      startPage: 52,
      endPage: 70,
      content:
        'Ohm\'s Law states that at constant temperature, the current (I) flowing through a conductor between two points is directly proportional to the potential difference (V) across the two points: V = I * R. For resistors connected in series: R_total = R1 + R2 + ... + Rn. For resistors in parallel: 1 / R_total = 1/R1 + 1/R2 + ... + 1/Rn. Electrical power dissipated is P = V * I = I² * R = V² / R.',
      keywords: ['ohm', 'current', 'voltage', 'resistance', 'resistor', 'circuit', 'series', 'parallel', 'power'],
      isApproved: true,
    },
    {
      gradeLevel: 11,
      stream: StreamType.NATURAL_SCIENCE,
      subjectName: 'Chemistry',
      chapterTitle: 'Chemical Bonding & Structure',
      topicTitle: 'Covalent and Ionic Bonds',
      sourceTextbook: 'Ethiopian MoE Grade 11 Chemistry Student Textbook',
      unitNumber: 3,
      startPage: 90,
      endPage: 115,
      content:
        'Chemical bonds form to achieve a stable octet electron configuration. Ionic bonding involves complete electron transfer between elements with large electronegativity difference (typically metal and non-metal), creating electrostatic attraction between cations and anions. Covalent bonding involves the sharing of valence electron pairs between non-metal atoms with similar electronegativities.',
      keywords: ['chemical bond', 'covalent', 'ionic', 'electrons', 'octet rule', 'electronegativity', 'valence'],
      isApproved: true,
    },
    {
      gradeLevel: 12,
      stream: StreamType.NATURAL_SCIENCE,
      subjectName: 'Chemistry',
      chapterTitle: 'Acid-Base Equilibria',
      topicTitle: 'Acid-Base Titration & pH Calculations',
      sourceTextbook: 'Ethiopian MoE Grade 12 Chemistry Student Textbook',
      unitNumber: 2,
      startPage: 45,
      endPage: 72,
      content:
        'Titration is an analytical technique to determine the unknown concentration of an identified analyte. The equivalence point occurs when moles of standard acid equal moles of base according to stoichiometric ratio: Ma * Va = Mb * Vb (for monoprotic acids). pH is defined as -log10[H3O+]. At 25°C, pure water has Kw = [H3O+][OH-] = 1.0 × 10^-14, and pH + pOH = 14.',
      keywords: ['acid', 'base', 'titration', 'ph', 'poh', 'equivalence point', 'indicator', 'molarity', 'buffer'],
      isApproved: true,
    },
    {
      gradeLevel: 12,
      stream: StreamType.NATURAL_SCIENCE,
      subjectName: 'Biology',
      chapterTitle: 'Enzymes & Cellular Metabolism',
      topicTitle: 'Enzyme Action & Reaction Kinetics',
      sourceTextbook: 'Ethiopian MoE Grade 12 Biology Student Textbook',
      unitNumber: 1,
      startPage: 12,
      endPage: 35,
      content:
        'Enzymes are biological catalysts that increase the rate of chemical reactions by lowering the activation energy barrier. Substrates bind specifically to the enzyme active site (induced-fit model). Reaction rates increase with temperature until the optimum temperature is reached (~37°C in humans), beyond which thermal denaturation occurs due to disruption of hydrogen and disulfide bonds.',
      keywords: ['enzyme', 'catalyst', 'active site', 'substrate', 'activation energy', 'denaturation', 'kinetics', 'optimum'],
      isApproved: true,
    },
    {
      gradeLevel: 11,
      stream: StreamType.SOCIAL_SCIENCE,
      subjectName: 'Economics',
      chapterTitle: 'Market Structures and Price Determination',
      topicTitle: 'Supply, Demand and Equilibrium',
      sourceTextbook: 'Ethiopian MoE Grade 11 Economics Student Textbook',
      unitNumber: 3,
      startPage: 55,
      endPage: 78,
      content:
        'Market equilibrium occurs at the price level where quantity demanded by consumers equals quantity supplied by producers (Qd = Qs). An increase in demand shifts the demand curve rightward, raising both equilibrium price and quantity. A price ceiling set below equilibrium creates an excess demand (shortage), while a price floor set above equilibrium creates an excess supply (surplus).',
      keywords: ['market', 'equilibrium', 'supply', 'demand', 'price ceiling', 'price floor', 'shortage', 'surplus', 'elasticity'],
      isApproved: true,
    },
  ];

  for (const chunk of initialChunks) {
    const existing = await prisma.knowledgeChunk.findFirst({
      where: {
        subjectName: chunk.subjectName,
        chapterTitle: chunk.chapterTitle,
        topicTitle: chunk.topicTitle,
      },
    });

    if (!existing) {
      await prisma.knowledgeChunk.create({ data: chunk });
      console.log(`  ✓ Inserted chunk: Grade ${chunk.gradeLevel} ${chunk.subjectName} — ${chunk.topicTitle}`);
    } else {
      console.log(`  • Chunk already present: Grade ${chunk.gradeLevel} ${chunk.subjectName} — ${chunk.topicTitle}`);
    }
  }

  console.log('✅ Knowledge Chunks seeded successfully.');
  process.exit(0);
}

seedChunks().catch((err) => {
  console.error('Failed to seed knowledge chunks:', err);
  process.exit(1);
});
