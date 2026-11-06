// Comprehensive Seed Script for Ethiopian Curriculum (Grades 9-12)
// Aligned with Eduvanta Charter §9.2 - §9.4 & University Entrance Preparation Requirements

import {
  PrismaClient,
  StreamType,
  DifficultyLevel,
  QuestionSourceType,
  ContentApprovalStatus,
  ExamType,
} from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting Eduvanta All-Subject Curriculum Seeding...');

  // 1. Clear existing curriculum & exam data in proper dependency order
  await prisma.virtualLab.deleteMany();
  await prisma.examAttemptAnswer.deleteMany();
  await prisma.examAttempt.deleteMany();
  await prisma.examQuestion.deleteMany();
  await prisma.exam.deleteMany();
  await prisma.savedQuestion.deleteMany();
  await prisma.assessmentAttempt.deleteMany();
  await prisma.questionOption.deleteMany();
  await prisma.question.deleteMany();
  await prisma.lessonProgress.deleteMany();
  await prisma.lesson.deleteMany();
  await prisma.topic.deleteMany();
  await prisma.chapter.deleteMany();
  await prisma.subject.deleteMany();
  await prisma.grade.deleteMany();

  console.log('🧹 Cleaned existing curriculum tables.');

  // 2. Seed Grades 9 to 12
  const gradesData = [
    { level: 9, name: 'Grade 9', description: 'Ethiopian General Secondary Education - Year 1' },
    { level: 10, name: 'Grade 10', description: 'Ethiopian General Secondary Education - Year 2' },
    { level: 11, name: 'Grade 11', description: 'Ethiopian Preparatory Secondary Education - Streams: Natural & Social Science' },
    { level: 12, name: 'Grade 12', description: 'Ethiopian Preparatory Secondary Education - University Entrance Prep' },
  ];

  const createdGrades: Record<number, string> = {};

  for (const g of gradesData) {
    const grade = await prisma.grade.create({ data: g });
    createdGrades[g.level] = grade.id;
    console.log(`✅ Created Grade: ${g.name}`);
  }

  // 3. Define Standard Subjects
  // Common subjects for Grade 9 & 10
  const generalSubjects = [
    { name: 'English', code: 'ENG', colorHex: '#06B6D4', orderIndex: 1 },
    { name: 'Mathematics', code: 'MATH', colorHex: '#F97316', orderIndex: 2 },
    { name: 'Physics', code: 'PHY', colorHex: '#6366F1', orderIndex: 3 },
    { name: 'Chemistry', code: 'CHEM', colorHex: '#EC4899', orderIndex: 4 },
    { name: 'Biology', code: 'BIO', colorHex: '#10B981', orderIndex: 5 },
    { name: 'Geography', code: 'GEO', colorHex: '#14B8A6', orderIndex: 6 },
    { name: 'History', code: 'HIST', colorHex: '#8B5CF6', orderIndex: 7 },
    { name: 'Economics', code: 'ECON', colorHex: '#EAB308', orderIndex: 8 },
  ];

  // Seed Grade 9 Subjects
  const g9Subjects: Record<string, string> = {};
  for (const s of generalSubjects) {
    const sub = await prisma.subject.create({
      data: { ...s, gradeId: createdGrades[9], stream: StreamType.GENERAL },
    });
    g9Subjects[s.code] = sub.id;
  }

  // Seed Grade 10 Subjects
  const g10Subjects: Record<string, string> = {};
  for (const s of generalSubjects) {
    const sub = await prisma.subject.create({
      data: { ...s, gradeId: createdGrades[10], stream: StreamType.GENERAL },
    });
    g10Subjects[s.code] = sub.id;
  }
  console.log('✅ Created General Subjects for Grades 9 & 10');

  // Seed Grade 11 & 12 Natural Science Subjects
  const grade11NatSubjects = [
    { name: 'English', code: 'ENG-NAT', colorHex: '#06B6D4', orderIndex: 1, stream: StreamType.NATURAL_SCIENCE },
    { name: 'Mathematics (Natural)', code: 'MATH-NAT', colorHex: '#F97316', orderIndex: 2, stream: StreamType.NATURAL_SCIENCE },
    { name: 'Physics', code: 'PHY-NAT', colorHex: '#6366F1', orderIndex: 3, stream: StreamType.NATURAL_SCIENCE },
    { name: 'Chemistry', code: 'CHEM-NAT', colorHex: '#EC4899', orderIndex: 4, stream: StreamType.NATURAL_SCIENCE },
    { name: 'Biology', code: 'BIO-NAT', colorHex: '#10B981', orderIndex: 5, stream: StreamType.NATURAL_SCIENCE },
  ];

  // Seed Grade 11 & 12 Social Science Subjects
  const grade11SocSubjects = [
    { name: 'English', code: 'ENG-SOC', colorHex: '#06B6D4', orderIndex: 1, stream: StreamType.SOCIAL_SCIENCE },
    { name: 'Mathematics (Social)', code: 'MATH-SOC', colorHex: '#F97316', orderIndex: 2, stream: StreamType.SOCIAL_SCIENCE },
    { name: 'Geography', code: 'GEO-SOC', colorHex: '#14B8A6', orderIndex: 3, stream: StreamType.SOCIAL_SCIENCE },
    { name: 'History', code: 'HIST-SOC', colorHex: '#8B5CF6', orderIndex: 4, stream: StreamType.SOCIAL_SCIENCE },
    { name: 'Economics', code: 'ECON-SOC', colorHex: '#EAB308', orderIndex: 5, stream: StreamType.SOCIAL_SCIENCE },
  ];

  for (const s of [...grade11NatSubjects, ...grade11SocSubjects]) {
    await prisma.subject.create({ data: { ...s, gradeId: createdGrades[11] } });
  }

  const g12Subjects: Record<string, string> = {};
  for (const s of [...grade11NatSubjects, ...grade11SocSubjects]) {
    const sub = await prisma.subject.create({ data: { ...s, gradeId: createdGrades[12] } });
    g12Subjects[s.code] = sub.id;
  }
  console.log('✅ Created Stream Subjects for Grades 11 & 12');

  // =========================================================================
  // 4. SEED DETAILED CURRICULUM: PHYSICS (Grades 9 & 12)
  // =========================================================================
  console.log('📚 Seeding Physics Curriculum & Questions...');
  const g9PhyChap3 = await prisma.chapter.create({
    data: {
      number: 3,
      title: 'Motion in a Straight Line',
      description: 'Kinematics: Position, displacement, velocity, and uniform acceleration.',
      subjectId: g9Subjects['PHY'],
    },
  });

  const g9PhyTopicUniformAcc = await prisma.topic.create({
    data: {
      number: 3,
      title: 'Uniform Acceleration',
      description: 'Equations of uniformly accelerated motion and free fall.',
      chapterId: g9PhyChap3.id,
      learningObjectives: [
        'Apply kinematic equations to solve one-dimensional motion problems',
        'Analyze velocity-time graphs for uniformly accelerated objects',
      ],
    },
  });

  // Grade 9 Physics Questions
  const g9PhyQ1 = await prisma.question.create({
    data: {
      topicId: g9PhyTopicUniformAcc.id,
      prompt: 'A runner accelerates uniformly from rest at 2 m/s² for 5 seconds. What is the runner\'s final velocity?',
      difficulty: DifficultyLevel.EASY,
      explanation: 'Using $v = u + at$: $u = 0, a = 2\\, m/s^2, t = 5\\, s$. Therefore, $v = 0 + (2)(5) = 10\\, m/s$.',
      sourceType: QuestionSourceType.TEXTBOOK_EXERCISE,
      approvalStatus: ContentApprovalStatus.VERIFIED_APPROVED,
      sourceDocument: 'Ethiopian Grade 9 Physics Textbook, Unit 3, Page 64',
    },
  });
  await prisma.questionOption.createMany({
    data: [
      { questionId: g9PhyQ1.id, label: 'A', text: '5 m/s', isCorrect: false },
      { questionId: g9PhyQ1.id, label: 'B', text: '10 m/s', isCorrect: true },
      { questionId: g9PhyQ1.id, label: 'C', text: '20 m/s', isCorrect: false },
      { questionId: g9PhyQ1.id, label: 'D', text: '25 m/s', isCorrect: false },
    ],
  });

  // Grade 12 Physics (Natural Science)
  const g12PhyChap1 = await prisma.chapter.create({
    data: {
      subjectId: g12Subjects['PHY-NAT'],
      number: 1,
      title: 'Thermodynamics & Heat Engines',
      description: 'First & Second Laws of Thermodynamics, Carnot efficiency, and thermal cycles.',
    },
  });

  const g12PhyTopicThermo = await prisma.topic.create({
    data: {
      chapterId: g12PhyChap1.id,
      number: 1,
      title: 'First Law of Thermodynamics & Carnot Cycles',
      description: 'Internal energy, isobaric, isochoric, adiabatic processes and efficiency.',
      prerequisiteTopicIds: [g9PhyTopicUniformAcc.id],
      learningObjectives: [
        'Apply First Law of Thermodynamics to heat engines',
        'Calculate Carnot thermodynamic cycle efficiency',
      ],
    },
  });

  const g12PhyQ1 = await prisma.question.create({
    data: {
      topicId: g12PhyTopicThermo.id,
      prompt: 'An ideal heat engine operates between temperatures of 600 K and 300 K. What is its maximum theoretical (Carnot) thermodynamic efficiency?',
      difficulty: DifficultyLevel.HARD,
      sourceType: QuestionSourceType.PAST_ENTRANCE_EXAM,
      approvalStatus: ContentApprovalStatus.VERIFIED_APPROVED,
      sourceDocument: '2016_EUEE_Physics.pdf, Page 12, Q18',
      sourceExplanationDoc: '2016_EUEE_Physics_Solutions.pdf, Page 4',
      verifiedBy: 'Ethiopian MoE Physics Assessment Committee',
      learningObjective: 'Analyze heat engine thermal efficiency using the Carnot cycle',
      prerequisiteTopicIds: [g9PhyTopicUniformAcc.id],
      explanation: 'Carnot efficiency is $\\eta = 1 - \\frac{T_C}{T_H} = 1 - \\frac{300}{600} = 1 - 0.5 = 0.5$ (50%).',
    },
  });
  await prisma.questionOption.createMany({
    data: [
      { questionId: g12PhyQ1.id, label: 'A', text: '25%', isCorrect: false },
      { questionId: g12PhyQ1.id, label: 'B', text: '50%', isCorrect: true },
      { questionId: g12PhyQ1.id, label: 'C', text: '75%', isCorrect: false },
      { questionId: g12PhyQ1.id, label: 'D', text: '100%', isCorrect: false },
    ],
  });

  // =========================================================================
  // 5. SEED DETAILED CURRICULUM: CHEMISTRY (Grades 9 & 12)
  // =========================================================================
  console.log('🧪 Seeding Chemistry Curriculum & Questions...');
  const g9ChemChap3 = await prisma.chapter.create({
    data: {
      number: 3,
      title: 'Chemical Bonding & Molecular Structure',
      description: 'Ionic, covalent, and metallic bonds, Lewis structures, and octet rule.',
      subjectId: g9Subjects['CHEM'],
    },
  });

  const g9ChemTopicBonding = await prisma.topic.create({
    data: {
      number: 1,
      title: 'Covalent and Ionic Bonding',
      description: 'Electron sharing vs electron transfer in molecule formation.',
      chapterId: g9ChemChap3.id,
      learningObjectives: [
        'Differentiate between ionic and covalent compounds based on properties',
        'Draw Lewis electron-dot representations for simple molecules',
      ],
    },
  });

  const g9ChemQ1 = await prisma.question.create({
    data: {
      topicId: g9ChemTopicBonding.id,
      prompt: 'Which pair of elements is most likely to form a predominantly ionic bond?',
      difficulty: DifficultyLevel.EASY,
      explanation: 'Ionic bonds form between a metal with low electronegativity (Sodium, $Na$) and a non-metal with high electronegativity (Chlorine, $Cl$), leading to complete electron transfer.',
      sourceType: QuestionSourceType.TEXTBOOK_EXERCISE,
      approvalStatus: ContentApprovalStatus.VERIFIED_APPROVED,
      sourceDocument: 'Ethiopian Grade 9 Chemistry Textbook, Unit 3, Page 88',
    },
  });
  await prisma.questionOption.createMany({
    data: [
      { questionId: g9ChemQ1.id, label: 'A', text: 'Carbon and Oxygen', isCorrect: false },
      { questionId: g9ChemQ1.id, label: 'B', text: 'Sodium and Chlorine', isCorrect: true },
      { questionId: g9ChemQ1.id, label: 'C', text: 'Nitrogen and Hydrogen', isCorrect: false },
      { questionId: g9ChemQ1.id, label: 'D', text: 'Hydrogen and Chlorine', isCorrect: false },
    ],
  });

  // Grade 12 Chemistry (Natural Science)
  const g12ChemChap2 = await prisma.chapter.create({
    data: {
      subjectId: g12Subjects['CHEM-NAT'],
      number: 2,
      title: 'Acid-Base Equilibria & Titrations',
      description: 'Arrhenius, Bronsted-Lowry, Lewis theories, buffer solutions, and volumetric neutralization.',
    },
  });

  const g12ChemTopicTitration = await prisma.topic.create({
    data: {
      chapterId: g12ChemChap2.id,
      number: 2,
      title: 'Acid-Base Neutralization & pH Curves',
      description: 'Titration curves, indicators, and equivalence point calculations.',
      prerequisiteTopicIds: [g9ChemTopicBonding.id],
      learningObjectives: [
        'Calculate hydronium ion concentration and pH of strong and weak acid solutions',
        'Interpret titration curves for strong acid-strong base neutralization',
      ],
    },
  });

  const g12ChemQ1 = await prisma.question.create({
    data: {
      topicId: g12ChemTopicTitration.id,
      prompt: 'What is the pH of a $0.001\\, M$ hydrochloric acid ($HCl$) aqueous solution at $25^\\circ C$?',
      difficulty: DifficultyLevel.MEDIUM,
      sourceType: QuestionSourceType.PAST_ENTRANCE_EXAM,
      approvalStatus: ContentApprovalStatus.VERIFIED_APPROVED,
      sourceDocument: '2016_EUEE_Chemistry.pdf, Page 8, Q14',
      sourceExplanationDoc: '2016_EUEE_Chemistry_Solutions.pdf, Page 3',
      verifiedBy: 'Ethiopian MoE Chemistry Assessment Committee',
      learningObjective: 'Calculate pH of strong monoprotic acid solutions',
      prerequisiteTopicIds: [g9ChemTopicBonding.id],
      explanation: '$HCl$ is a strong acid that dissociates completely: $[H_3O^+] = 0.001\\, M = 10^{-3}\\, M$. Therefore: $pH = -\\log_{10}[H_3O^+] = -\\log_{10}(10^{-3}) = 3$.',
    },
  });
  await prisma.questionOption.createMany({
    data: [
      { questionId: g12ChemQ1.id, label: 'A', text: 'pH = 1', isCorrect: false },
      { questionId: g12ChemQ1.id, label: 'B', text: 'pH = 3', isCorrect: true },
      { questionId: g12ChemQ1.id, label: 'C', text: 'pH = 7', isCorrect: false },
      { questionId: g12ChemQ1.id, label: 'D', text: 'pH = 11', isCorrect: false },
    ],
  });

  // =========================================================================
  // 6. SEED DETAILED CURRICULUM: BIOLOGY (Grades 9 & 12)
  // =========================================================================
  console.log('🧬 Seeding Biology Curriculum & Questions...');
  const g9BioChap2 = await prisma.chapter.create({
    data: {
      number: 2,
      title: 'Cell Biology & Cellular Organization',
      description: 'Microscopy, organelle functions, and fundamental differences between prokaryotes and eukaryotes.',
      subjectId: g9Subjects['BIO'],
    },
  });

  const g9BioTopicCells = await prisma.topic.create({
    data: {
      number: 1,
      title: 'Cell Structure and Organelles',
      description: 'Nucleus, mitochondria, chloroplasts, ribosomes, and cell membranes.',
      chapterId: g9BioChap2.id,
      learningObjectives: [
        'Identify eukaryotic organelles and state their physiological functions',
        'Distinguish between plant and animal cellular ultrastructures',
      ],
    },
  });

  const g9BioQ1 = await prisma.question.create({
    data: {
      topicId: g9BioTopicCells.id,
      prompt: 'Which organelle is the primary site of adenosine triphosphate (ATP) synthesis during aerobic respiration?',
      difficulty: DifficultyLevel.EASY,
      explanation: 'The mitochondrion is known as the "powerhouse of the cell" because it generates the majority of cellular ATP via the Krebs cycle and oxidative phosphorylation.',
      sourceType: QuestionSourceType.TEXTBOOK_EXERCISE,
      approvalStatus: ContentApprovalStatus.VERIFIED_APPROVED,
      sourceDocument: 'Ethiopian Grade 9 Biology Textbook, Unit 2, Page 42',
    },
  });
  await prisma.questionOption.createMany({
    data: [
      { questionId: g9BioQ1.id, label: 'A', text: 'Golgi apparatus', isCorrect: false },
      { questionId: g9BioQ1.id, label: 'B', text: 'Mitochondrion', isCorrect: true },
      { questionId: g9BioQ1.id, label: 'C', text: 'Endoplasmic reticulum', isCorrect: false },
      { questionId: g9BioQ1.id, label: 'D', text: 'Lysosome', isCorrect: false },
    ],
  });

  // Grade 12 Biology (Natural Science)
  const g12BioChap2 = await prisma.chapter.create({
    data: {
      subjectId: g12Subjects['BIO-NAT'],
      number: 2,
      title: 'Enzymes and Cellular Metabolism',
      description: 'Enzyme catalysis, activation energy, competitive/non-competitive inhibition, and metabolic pathways.',
    },
  });

  const g12BioTopicEnzymes = await prisma.topic.create({
    data: {
      chapterId: g12BioChap2.id,
      number: 1,
      title: 'Enzyme Kinetics & Catalytic Mechanisms',
      description: 'Effects of temperature, pH, substrate concentration on enzymatic velocity.',
      prerequisiteTopicIds: [g9BioTopicCells.id],
      learningObjectives: [
        'Explain how enzymes accelerate biochemical reactions by lowering activation energy',
        'Analyze temperature and pH denaturation curves in enzyme-catalyzed systems',
      ],
    },
  });

  const g12BioQ1 = await prisma.question.create({
    data: {
      topicId: g12BioTopicEnzymes.id,
      prompt: 'What happens to human enzymes when exposed to extreme temperatures above $60^\\circ C$?',
      difficulty: DifficultyLevel.MEDIUM,
      sourceType: QuestionSourceType.PAST_ENTRANCE_EXAM,
      approvalStatus: ContentApprovalStatus.VERIFIED_APPROVED,
      sourceDocument: '2016_EUEE_Biology.pdf, Page 11, Q25',
      sourceExplanationDoc: '2016_EUEE_Biology_Solutions.pdf, Page 4',
      verifiedBy: 'Ethiopian MoE Biology Assessment Committee',
      learningObjective: 'Analyze thermal denaturation of biological catalysts',
      prerequisiteTopicIds: [g9BioTopicCells.id],
      explanation: 'Extreme heat disrupts the non-covalent hydrogen and ionic bonds stabilizing tertiary protein structure, causing irreversible denaturation and loss of active site conformation.',
    },
  });
  await prisma.questionOption.createMany({
    data: [
      { questionId: g12BioQ1.id, label: 'A', text: 'Reaction rate increases indefinitely', isCorrect: false },
      { questionId: g12BioQ1.id, label: 'B', text: 'Active site denatures irreversibly', isCorrect: true },
      { questionId: g12BioQ1.id, label: 'C', text: 'Enzyme shifts from protein to lipid', isCorrect: false },
      { questionId: g12BioQ1.id, label: 'D', text: 'Activation energy barrier is raised', isCorrect: false },
    ],
  });

  // =========================================================================
  // 7. SEED DETAILED CURRICULUM: MATHEMATICS (Grades 9 & 12)
  // =========================================================================
  console.log('📐 Seeding Mathematics Curriculum & Questions...');
  const g9MathChap2 = await prisma.chapter.create({
    data: {
      number: 2,
      title: 'Equations and Inequalities',
      description: 'Linear equations, systems of linear equations, and introductory quadratic factoring.',
      subjectId: g9Subjects['MATH'],
    },
  });

  const g9MathTopicQuadratic = await prisma.topic.create({
    data: {
      number: 2,
      title: 'Quadratic Equations by Factoring',
      description: 'Factoring monic and non-monic quadratics and zero-product principle.',
      chapterId: g9MathChap2.id,
      learningObjectives: [
        'Solve second-degree algebraic equations by factoring',
        'Apply the zero-product property to determine solution sets',
      ],
    },
  });

  const g9MathQ1 = await prisma.question.create({
    data: {
      topicId: g9MathTopicQuadratic.id,
      prompt: 'What are the solutions to the equation $x^2 - 5x + 6 = 0$?',
      difficulty: DifficultyLevel.EASY,
      explanation: 'Factor as $(x - 2)(x - 3) = 0$. By the zero-product principle: $x = 2$ or $x = 3$.',
      sourceType: QuestionSourceType.TEXTBOOK_EXERCISE,
      approvalStatus: ContentApprovalStatus.VERIFIED_APPROVED,
      sourceDocument: 'Ethiopian Grade 9 Mathematics Textbook, Unit 2, Page 55',
    },
  });
  await prisma.questionOption.createMany({
    data: [
      { questionId: g9MathQ1.id, label: 'A', text: 'x = -2, x = -3', isCorrect: false },
      { questionId: g9MathQ1.id, label: 'B', text: 'x = 2, x = 3', isCorrect: true },
      { questionId: g9MathQ1.id, label: 'C', text: 'x = 1, x = 6', isCorrect: false },
      { questionId: g9MathQ1.id, label: 'D', text: 'x = -1, x = -6', isCorrect: false },
    ],
  });

  // Grade 12 Mathematics (Natural Science)
  const g12MathChap2 = await prisma.chapter.create({
    data: {
      subjectId: g12Subjects['MATH-NAT'],
      number: 2,
      title: 'Introduction to Differential Calculus',
      description: 'Limits of algebraic functions, continuity, derivatives, and rates of change.',
    },
  });

  const g12MathTopicLimits = await prisma.topic.create({
    data: {
      chapterId: g12MathChap2.id,
      number: 1,
      title: 'Limits of Functions and Continuity',
      description: 'Indeterminate forms 0/0, rationalization, and algebraic limit laws.',
      prerequisiteTopicIds: [g9MathTopicQuadratic.id],
      learningObjectives: [
        'Evaluate algebraic limits with indeterminate 0/0 expressions',
        'Determine one-sided limits and identify removable discontinuities',
      ],
    },
  });

  const g12MathQ1 = await prisma.question.create({
    data: {
      topicId: g12MathTopicLimits.id,
      prompt: 'Evaluate the limit: $\\lim_{x \\to 3} \\frac{x^2 - 9}{x - 3}$.',
      difficulty: DifficultyLevel.MEDIUM,
      sourceType: QuestionSourceType.PAST_ENTRANCE_EXAM,
      approvalStatus: ContentApprovalStatus.VERIFIED_APPROVED,
      sourceDocument: '2016_EUEE_Mathematics_Natural.pdf, Page 4, Q7',
      sourceExplanationDoc: '2016_EUEE_Mathematics_Solutions.pdf, Page 2',
      verifiedBy: 'Ethiopian MoE Mathematics Assessment Committee',
      learningObjective: 'Evaluate indeterminate limits using difference of squares factoring',
      prerequisiteTopicIds: [g9MathTopicQuadratic.id],
      explanation: 'Factoring numerator: $x^2 - 9 = (x - 3)(x + 3)$. For $x \\neq 3$: $\\frac{(x - 3)(x + 3)}{x - 3} = x + 3$. Evaluating: $\\lim_{x \\to 3} (x + 3) = 3 + 3 = 6$.',
    },
  });
  await prisma.questionOption.createMany({
    data: [
      { questionId: g12MathQ1.id, label: 'A', text: '0', isCorrect: false },
      { questionId: g12MathQ1.id, label: 'B', text: '3', isCorrect: false },
      { questionId: g12MathQ1.id, label: 'C', text: '6', isCorrect: true },
      { questionId: g12MathQ1.id, label: 'D', text: 'Undefined', isCorrect: false },
    ],
  });

  // =========================================================================
  // 8. SEED DETAILED CURRICULUM: HISTORY (Grades 9 & 12)
  // =========================================================================
  console.log('🏛️ Seeding History Curriculum & Questions...');
  const g9HistChap1 = await prisma.chapter.create({
    data: {
      number: 1,
      title: 'Ancient Civilizations of Ethiopia & the Horn',
      description: 'Pre-Aksumite states (Da\'amat, Punt), the Aksumite Kingdom, economy, and architecture.',
      subjectId: g9Subjects['HIST'],
    },
  });

  const g9HistTopicAksum = await prisma.topic.create({
    data: {
      number: 2,
      title: 'The Aksumite Empire',
      description: 'Territorial expansion, maritime trade via Adulis, coinage, and monuments.',
      chapterId: g9HistChap1.id,
      learningObjectives: [
        'Analyze economic and maritime factors in the rise of the Aksumite Empire',
        'Identify architectural and cultural contributions of ancient Ethiopian civilization',
      ],
    },
  });

  const g9HistQ1 = await prisma.question.create({
    data: {
      topicId: g9HistTopicAksum.id,
      prompt: 'Which historic Red Sea port served as the primary commercial hub for the ancient Aksumite Kingdom?',
      difficulty: DifficultyLevel.EASY,
      explanation: 'Adulis was the major port city on the Red Sea through which Aksum traded ivory, gold, emeralds, and spices with the Roman Empire, India, and Arabia.',
      sourceType: QuestionSourceType.TEXTBOOK_EXERCISE,
      approvalStatus: ContentApprovalStatus.VERIFIED_APPROVED,
      sourceDocument: 'Ethiopian Grade 9 History Textbook, Unit 1, Page 24',
    },
  });
  await prisma.questionOption.createMany({
    data: [
      { questionId: g9HistQ1.id, label: 'A', text: 'Zeila', isCorrect: false },
      { questionId: g9HistQ1.id, label: 'B', text: 'Adulis', isCorrect: true },
      { questionId: g9HistQ1.id, label: 'C', text: 'Massawa', isCorrect: false },
      { questionId: g9HistQ1.id, label: 'D', text: 'Berbera', isCorrect: false },
    ],
  });

  // Grade 12 History (Social Science)
  const g12HistChap1 = await prisma.chapter.create({
    data: {
      subjectId: g12Subjects['HIST-SOC'],
      number: 1,
      title: 'State Formation & Resistance to Colonialism',
      description: 'Emperor Tewodros II, Yohannes IV, Menelik II, the Treaty of Wuchale, and the Battle of Adwa.',
    },
  });

  const g12HistTopicAdwa = await prisma.topic.create({
    data: {
      chapterId: g12HistChap1.id,
      number: 1,
      title: 'The Battle of Adwa & Anti-Colonial Victory',
      description: 'Strategic military mobilization, diplomatic maneuvers, and global anti-colonial significance.',
      prerequisiteTopicIds: [g9HistTopicAksum.id],
      learningObjectives: [
        'Examine tactical and leadership factors resulting in Ethiopian victory at Adwa in 1896',
        'Evaluate international diplomatic repercussions of the Treaty of Addis Ababa (1896)',
      ],
    },
  });

  const g12HistQ1 = await prisma.question.create({
    data: {
      topicId: g12HistTopicAdwa.id,
      prompt: 'The dispute between Ethiopia and Italy that precipitated the Battle of Adwa (1896) centered on Article XVII of which agreement?',
      difficulty: DifficultyLevel.MEDIUM,
      sourceType: QuestionSourceType.PAST_ENTRANCE_EXAM,
      approvalStatus: ContentApprovalStatus.VERIFIED_APPROVED,
      sourceDocument: '2016_EUEE_History.pdf, Page 6, Q12',
      sourceExplanationDoc: '2016_EUEE_History_Solutions.pdf, Page 3',
      verifiedBy: 'Ethiopian MoE History Assessment Committee',
      learningObjective: 'Analyze diplomatic disputes leading to the Battle of Adwa',
      prerequisiteTopicIds: [g9HistTopicAksum.id],
      explanation: 'The Treaty of Wuchale (May 1889) contained a fraudulent difference in Article XVII: the Amharic version stated Ethiopia "may" use Italian good offices, while the Italian version made Ethiopia an Italian protectorate.',
    },
  });
  await prisma.questionOption.createMany({
    data: [
      { questionId: g12HistQ1.id, label: 'A', text: 'The Treaty of Hewett', isCorrect: false },
      { questionId: g12HistQ1.id, label: 'B', text: 'The Treaty of Wuchale', isCorrect: true },
      { questionId: g12HistQ1.id, label: 'C', text: 'The Tripartite Treaty', isCorrect: false },
      { questionId: g12HistQ1.id, label: 'D', text: 'The Treaty of Paris', isCorrect: false },
    ],
  });

  // =========================================================================
  // 9. SEED DETAILED CURRICULUM: GEOGRAPHY (Grades 9 & 12)
  // =========================================================================
  console.log('🌍 Seeding Geography Curriculum & Questions...');
  const g9GeoChap1 = await prisma.chapter.create({
    data: {
      number: 1,
      title: 'Geological Structure & Physical Relief of Ethiopia',
      description: 'Tectonic history, formation of the Ethiopian Rift Valley, highlands, and lowlands.',
      subjectId: g9Subjects['GEO'],
    },
  });

  const g9GeoTopicRift = await prisma.topic.create({
    data: {
      number: 2,
      title: 'The Great East African Rift Valley in Ethiopia',
      description: 'Afar Triangle, Main Ethiopian Rift, volcanic landforms, and lake basins.',
      chapterId: g9GeoChap1.id,
      learningObjectives: [
        'Describe the tectonic processes responsible for the East African Rift System',
        'Identify major physiographic divisions of the Ethiopian plateau and rift depression',
      ],
    },
  });

  const g9GeoQ1 = await prisma.question.create({
    data: {
      topicId: g9GeoTopicRift.id,
      prompt: 'Which physiographic sub-region of Ethiopia contains the lowest elevation point below sea level at the Danakil Depression?',
      difficulty: DifficultyLevel.EASY,
      explanation: 'The Afar Depression (containing the Danakil Depression and Lake Asale) sits at approximately 125 meters below sea level, formed by the triple junction of diverging tectonic plates.',
      sourceType: QuestionSourceType.TEXTBOOK_EXERCISE,
      approvalStatus: ContentApprovalStatus.VERIFIED_APPROVED,
      sourceDocument: 'Ethiopian Grade 9 Geography Textbook, Unit 1, Page 31',
    },
  });
  await prisma.questionOption.createMany({
    data: [
      { questionId: g9GeoQ1.id, label: 'A', text: 'Bale Mountain Highlands', isCorrect: false },
      { questionId: g9GeoQ1.id, label: 'B', text: 'Afar Triangle (Danakil Depression)', isCorrect: true },
      { questionId: g9GeoQ1.id, label: 'C', text: 'Gambella Lowlands', isCorrect: false },
      { questionId: g9GeoQ1.id, label: 'D', text: 'Ogaden Plains', isCorrect: false },
    ],
  });

  // Grade 12 Geography (Social Science)
  const g12GeoChap2 = await prisma.chapter.create({
    data: {
      subjectId: g12Subjects['GEO-SOC'],
      number: 2,
      title: 'Drainage Systems & Water Resources of Ethiopia',
      description: 'Major river basins (Abay, Awash, Omo-Gibe, Baro), transboundary hydrology, and dam projects.',
    },
  });

  const g12GeoTopicDrainage = await prisma.topic.create({
    data: {
      chapterId: g12GeoChap2.id,
      number: 1,
      title: 'Drainage Basins & Transboundary Hydrology',
      description: 'The Mediterranean, Indian Ocean, and Inland drainage systems.',
      prerequisiteTopicIds: [g9GeoTopicRift.id],
      learningObjectives: [
        'Categorize Ethiopian river basins into their respective marine and endorheic outlets',
        'Assess the economic and geopolitical significance of transboundary river systems',
      ],
    },
  });

  const g12GeoQ1 = await prisma.question.create({
    data: {
      topicId: g12GeoTopicDrainage.id,
      prompt: 'Which Ethiopian river terminates in Lake Turkana without flowing into an open ocean?',
      difficulty: DifficultyLevel.MEDIUM,
      sourceType: QuestionSourceType.PAST_ENTRANCE_EXAM,
      approvalStatus: ContentApprovalStatus.VERIFIED_APPROVED,
      sourceDocument: '2016_EUEE_Geography.pdf, Page 9, Q19',
      sourceExplanationDoc: '2016_EUEE_Geography_Solutions.pdf, Page 4',
      verifiedBy: 'Ethiopian MoE Geography Assessment Committee',
      learningObjective: 'Distinguish endorheic inland drainage river systems',
      prerequisiteTopicIds: [g9GeoTopicRift.id],
      explanation: 'The Omo-Gibe river basin flows southward into the endorheic (closed) Lake Turkana on the Ethiopia-Kenya border, making it part of the Rift Valley Inland Drainage System.',
    },
  });
  await prisma.questionOption.createMany({
    data: [
      { questionId: g12GeoQ1.id, label: 'A', text: 'Abay River', isCorrect: false },
      { questionId: g12GeoQ1.id, label: 'B', text: 'Omo-Gibe River', isCorrect: true },
      { questionId: g12GeoQ1.id, label: 'C', text: 'Baro-Akobo River', isCorrect: false },
      { questionId: g12GeoQ1.id, label: 'D', text: 'Tekeze River', isCorrect: false },
    ],
  });

  // =========================================================================
  // 10. SEED DETAILED CURRICULUM: ECONOMICS (Grades 9 & 12)
  // =========================================================================
  console.log('📈 Seeding Economics Curriculum & Questions...');
  const g9EconChap2 = await prisma.chapter.create({
    data: {
      number: 2,
      title: 'Basic Concepts of Microeconomics',
      description: 'Laws of demand and supply, market equilibrium price, and elasticity of demand.',
      subjectId: g9Subjects['ECON'],
    },
  });

  const g9EconTopicEquilibrium = await prisma.topic.create({
    data: {
      number: 2,
      title: 'Market Equilibrium: Supply & Demand',
      description: 'Equilibrium price, market shortages, and surpluses.',
      chapterId: g9EconChap2.id,
      learningObjectives: [
        'Explain how equilibrium price is determined at the intersection of supply and demand',
        'Analyze market outcomes when government imposes price ceilings or price floors',
      ],
    },
  });

  const g9EconQ1 = await prisma.question.create({
    data: {
      topicId: g9EconTopicEquilibrium.id,
      prompt: 'What occurs in a free competitive market when the current price is set below the equilibrium price level?',
      difficulty: DifficultyLevel.EASY,
      explanation: 'When price is below equilibrium, quantity demanded exceeds quantity supplied ($Q_d > Q_s$), creating an excess demand or market shortage.',
      sourceType: QuestionSourceType.TEXTBOOK_EXERCISE,
      approvalStatus: ContentApprovalStatus.VERIFIED_APPROVED,
      sourceDocument: 'Ethiopian Grade 9 Economics Textbook, Unit 2, Page 48',
    },
  });
  await prisma.questionOption.createMany({
    data: [
      { questionId: g9EconQ1.id, label: 'A', text: 'Market Surplus', isCorrect: false },
      { questionId: g9EconQ1.id, label: 'B', text: 'Market Shortage (Excess Demand)', isCorrect: true },
      { questionId: g9EconQ1.id, label: 'C', text: 'Supply curve shifts left', isCorrect: false },
      { questionId: g9EconQ1.id, label: 'D', text: 'Equilibrium remains unaffected', isCorrect: false },
    ],
  });

  // Grade 12 Economics (Social Science)
  const g12EconChap1 = await prisma.chapter.create({
    data: {
      subjectId: g12Subjects['ECON-SOC'],
      number: 1,
      title: 'National Income Accounting & Macroeconomics',
      description: 'Gross Domestic Product (GDP), Gross National Product (GNP), expenditure, income, and output approaches.',
    },
  });

  const g12EconTopicNationalIncome = await prisma.topic.create({
    data: {
      chapterId: g12EconChap1.id,
      number: 1,
      title: 'Gross Domestic Product & National Output Measures',
      description: 'Nominal vs Real GDP, GDP deflator, and circular flow of macroeconomic income.',
      prerequisiteTopicIds: [g9EconTopicEquilibrium.id],
      learningObjectives: [
        'Calculate GDP using expenditure and income accounting methods',
        'Distinguish between nominal GDP and inflation-adjusted real GDP',
      ],
    },
  });

  const g12EconQ1 = await prisma.question.create({
    data: {
      topicId: g12EconTopicNationalIncome.id,
      prompt: 'Under the expenditure approach, how is Gross Domestic Product ($GDP$) calculated in an open economy?',
      difficulty: DifficultyLevel.MEDIUM,
      sourceType: QuestionSourceType.PAST_ENTRANCE_EXAM,
      approvalStatus: ContentApprovalStatus.VERIFIED_APPROVED,
      sourceDocument: '2016_EUEE_Economics.pdf, Page 5, Q11',
      sourceExplanationDoc: '2016_EUEE_Economics_Solutions.pdf, Page 2',
      verifiedBy: 'Ethiopian MoE Economics Assessment Committee',
      learningObjective: 'State the macroeconomic expenditure GDP identity equation',
      prerequisiteTopicIds: [g9EconTopicEquilibrium.id],
      explanation: 'In macroeconomic accounting: $GDP = C + I + G + (X - M)$, where $C$ is private consumption, $I$ is gross investment, $G$ is government spending, and $(X - M)$ represents net exports.',
    },
  });
  await prisma.questionOption.createMany({
    data: [
      { questionId: g12EconQ1.id, label: 'A', text: 'GDP = C + I + G + T', isCorrect: false },
      { questionId: g12EconQ1.id, label: 'B', text: 'GDP = C + I + G + (X - M)', isCorrect: true },
      { questionId: g12EconQ1.id, label: 'C', text: 'GDP = C + S + T', isCorrect: false },
      { questionId: g12EconQ1.id, label: 'D', text: 'GDP = C + I + S + M', isCorrect: false },
    ],
  });

  // =========================================================================
  // 11. SEED DETAILED CURRICULUM: ENGLISH (Grades 9 & 12)
  // =========================================================================
  console.log('📖 Seeding English Curriculum & Questions...');
  const g9EngChap2 = await prisma.chapter.create({
    data: {
      number: 2,
      title: 'English Grammar in Context',
      description: 'Tense sequences, auxiliary verbs, active and passive transformations.',
      subjectId: g9Subjects['ENG'],
    },
  });

  const g9EngTopicTenses = await prisma.topic.create({
    data: {
      number: 1,
      title: 'Tense Aspects & Subject-Verb Agreement',
      description: 'Present perfect vs simple past, singular/plural agreement with indefinite pronouns.',
      chapterId: g9EngChap2.id,
      learningObjectives: [
        'Apply correct subject-verb agreement with compound subjects and indefinite pronouns',
        'Choose appropriate verb tense markers in narrative and analytical sentences',
      ],
    },
  });

  const g9EngQ1 = await prisma.question.create({
    data: {
      topicId: g9EngTopicTenses.id,
      prompt: 'Neither the teacher nor the students ______ present in the auditorium when the announcement was made.',
      difficulty: DifficultyLevel.EASY,
      explanation: 'In correlative conjunctions ("neither... nor"), the verb agrees with the closer subject. Here "students" is plural, requiring the plural past verb "were".',
      sourceType: QuestionSourceType.TEXTBOOK_EXERCISE,
      approvalStatus: ContentApprovalStatus.VERIFIED_APPROVED,
      sourceDocument: 'Ethiopian Grade 9 English Textbook, Unit 2, Page 35',
    },
  });
  await prisma.questionOption.createMany({
    data: [
      { questionId: g9EngQ1.id, label: 'A', text: 'was', isCorrect: false },
      { questionId: g9EngQ1.id, label: 'B', text: 'were', isCorrect: true },
      { questionId: g9EngQ1.id, label: 'C', text: 'is', isCorrect: false },
      { questionId: g9EngQ1.id, label: 'D', text: 'are', isCorrect: false },
    ],
  });

  // Grade 12 English
  const g12EngChap1 = await prisma.chapter.create({
    data: {
      subjectId: g12Subjects['ENG-NAT'],
      number: 1,
      title: 'Advanced Syntax & Conditionals',
      description: 'Conditional clauses (Type 1, 2, 3), inverted conditionals, and academic discourse markers.',
    },
  });

  const g12EngTopicConditionals = await prisma.topic.create({
    data: {
      chapterId: g12EngChap1.id,
      number: 1,
      title: 'Conditional Sentences (Types II & III)',
      description: 'Unreal present and hypothetical past situations.',
      prerequisiteTopicIds: [g9EngTopicTenses.id],
      learningObjectives: [
        'Formulate hypothetical past conditions using third conditional clauses (had + would have + V3)',
        'Recognize inverted conditional sentence constructions in formal academic texts',
      ],
    },
  });

  const g12EngQ1 = await prisma.question.create({
    data: {
      topicId: g12EngTopicConditionals.id,
      prompt: 'If she ______ the national scholarship criteria earlier, she would have applied for the university grant.',
      difficulty: DifficultyLevel.MEDIUM,
      sourceType: QuestionSourceType.PAST_ENTRANCE_EXAM,
      approvalStatus: ContentApprovalStatus.VERIFIED_APPROVED,
      sourceDocument: '2016_EUEE_English.pdf, Page 7, Q21',
      sourceExplanationDoc: '2016_EUEE_English_Solutions.pdf, Page 3',
      verifiedBy: 'Ethiopian MoE English Assessment Committee',
      learningObjective: 'Apply Third Conditional structure for past unreal hypotheticals',
      prerequisiteTopicIds: [g9EngTopicTenses.id],
      explanation: 'The main clause contains "would have applied" (third conditional result). The conditional "if" clause must use past perfect: "had known".',
    },
  });
  await prisma.questionOption.createMany({
    data: [
      { questionId: g12EngQ1.id, label: 'A', text: 'knows', isCorrect: false },
      { questionId: g12EngQ1.id, label: 'B', text: 'had known', isCorrect: true },
      { questionId: g12EngQ1.id, label: 'C', text: 'knew', isCorrect: false },
      { questionId: g12EngQ1.id, label: 'D', text: 'has known', isCorrect: false },
    ],
  });

  // =========================================================================
  // 12. SEED VALIDATED VIRTUAL LABORATORIES ACROSS DISCIPLINES (STEP 6 FOUNDATION)
  // =========================================================================
  console.log('🔬 Seeding Multi-Disciplinary Validated Virtual Laboratories...');

  // Lab 1: Physics (Pendulum)
  await prisma.virtualLab.create({
    data: {
      title: 'Simple Harmonic Motion: Interactive Pendulum Simulation',
      subjectId: g9Subjects['PHY'],
      topicId: g9PhyTopicUniformAcc.id,
      templateType: 'PENDULUM',
      description: 'Investigate how pendulum length, bob mass, and planetary gravitational acceleration govern the period of oscillation $T = 2\\pi\\sqrt{L/g}$.',
      learningObjectives: 'Confirm the independence of period from mass and establish the square root relationship between period and string length.',
      parametersConfig: {
        lengthMeters: { default: 1.0, min: 0.1, max: 2.5, step: 0.1, unit: 'm' },
        massKg: { default: 0.5, min: 0.1, max: 3.0, step: 0.1, unit: 'kg' },
        gravity: { default: 9.8, options: [{ name: 'Earth', g: 9.8 }, { name: 'Moon', g: 1.62 }, { name: 'Jupiter', g: 24.79 }] },
        initialAngleDeg: { default: 15, min: 5, max: 30, step: 1, unit: '°' },
      },
      isVerified: true,
    },
  });

  // Lab 2: Physics (Circuit)
  await prisma.virtualLab.create({
    data: {
      title: 'Ohm\'s Law & DC Resistor Circuit Lab',
      subjectId: g10Subjects['PHY'],
      templateType: 'CIRCUIT',
      description: 'Construct a closed direct-current circuit to verify the fundamental relationship between voltage, current, and electrical resistance $V = IR$.',
      learningObjectives: 'Measure potential difference and current to compute unknown resistance and analyze power dissipation $P = I^2R$.',
      parametersConfig: {
        voltageVolts: { default: 9.0, min: 1.0, max: 24.0, step: 0.5, unit: 'V' },
        resistorOhms: { default: 100, min: 10, max: 1000, step: 10, unit: 'Ω' },
        temperatureKelvin: { default: 293, min: 250, max: 373, step: 5, unit: 'K' },
      },
      isVerified: true,
    },
  });

  // Lab 3: Chemistry (Titration)
  await prisma.virtualLab.create({
    data: {
      title: 'Acid-Base Neutralization Titration & pH Curve',
      subjectId: g12Subjects['CHEM-NAT'],
      topicId: g12ChemTopicTitration.id,
      templateType: 'TITRATION',
      description: 'Titrate $0.1\\, M\\, HCl$ against $NaOH$ to generate the full sigmoidal pH titration curve and observe indicator color transition at equivalence.',
      learningObjectives: 'Determine analyte concentration from titrant volume and analyze the steep equivalence point buffering inflection.',
      parametersConfig: {
        acidVolumeMl: { default: 25.0, min: 10.0, max: 50.0, step: 1.0, unit: 'mL' },
        acidMolarity: { default: 0.1, min: 0.01, max: 1.0, step: 0.01, unit: 'M' },
        baseMolarity: { default: 0.1, min: 0.01, max: 1.0, step: 0.01, unit: 'M' },
        indicator: { default: 'Phenolphthalein', options: [{ name: 'Phenolphthalein', pKa: 9.3 }, { name: 'Methyl Orange', pKa: 3.7 }, { name: 'Bromothymol Blue', pKa: 7.0 }] },
      },
      isVerified: true,
    },
  });

  // Lab 4: Biology (Enzyme Kinetics)
  await prisma.virtualLab.create({
    data: {
      title: 'Enzyme Catalysis & Reaction Kinetics Lab',
      subjectId: g12Subjects['BIO-NAT'],
      topicId: g12BioTopicEnzymes.id,
      templateType: 'ENZYME_KINETICS',
      description: 'Simulate catalase breakdown of hydrogen peroxide ($H_2O_2$) under varying temperatures, pH environments, and substrate concentrations.',
      learningObjectives: 'Model the optimum temperature of human enzymes ($37^\\circ C$), observe thermal denaturation, and verify Michaelis-Menten saturation.',
      parametersConfig: {
        temperatureCelsius: { default: 37, min: 0, max: 80, step: 1, unit: '°C' },
        pHLevel: { default: 7.0, min: 2.0, max: 12.0, step: 0.5, unit: 'pH' },
        substrateConcentrationMm: { default: 10, min: 1, max: 50, step: 2, unit: 'mM' },
        inhibitorPresent: { default: false, type: 'boolean' },
      },
      isVerified: true,
    },
  });

  // Lab 5: Economics (Supply & Demand Market Equilibrium)
  await prisma.virtualLab.create({
    data: {
      title: 'Market Equilibrium & Price Elasticity Simulator',
      subjectId: g9Subjects['ECON'],
      topicId: g9EconTopicEquilibrium.id,
      templateType: 'MARKET_EQUILIBRIUM',
      description: 'Manipulate market supply, consumer income, and production costs to visualize dynamic price adjustments, shortages, and consumer surplus.',
      learningObjectives: 'Understand market clearing price formation and the distortionary consequences of binding price ceilings and price floors.',
      parametersConfig: {
        demandShift: { default: 0, min: -50, max: 50, step: 5, unit: '%' },
        supplyShift: { default: 0, min: -50, max: 50, step: 5, unit: '%' },
        priceCeilingEnabled: { default: false, type: 'boolean' },
        priceCeilingValue: { default: 15, min: 5, max: 40, step: 1, unit: 'ETB' },
      },
      isVerified: true,
    },
  });

  console.log('✅ Seeded 5 Validated Multi-Disciplinary Virtual Laboratories (Physics, Chemistry, Biology, Economics).');

  // =========================================================================
  // 13. SEED SAMPLE NATIONAL ENTRANCE EXAM BOOKLETS
  // =========================================================================
  console.log('🏛️ Seeding National Exam Booklets & Linking Questions...');
  const eueePhysics2016 = await prisma.exam.create({
    data: {
      title: 'Ethiopian University Entrance Examination (EUEE) — Physics 2016',
      code: 'EUEE-PHY-2016',
      subjectId: g12Subjects['PHY-NAT'],
      year: 2016,
      examType: ExamType.PAST_NATIONAL_EXAM,
      stream: StreamType.NATURAL_SCIENCE,
      durationMinutes: 60,
      totalMarks: 50,
      passMarks: 25,
      isNationalExam: true,
      originalPdfUrl: 'content_sources/entrance_exams/Natural_Science/Grade-12-Physics_2016-EC_Entrance-Exam_Question-Paper.pdf',
      answerPdfUrl: 'content_sources/entrance_exams/Natural_Science/Grade-12-Physics_2016-EC_Entrance-Exam_Answer-Key.pdf',
      instructions: 'Answer all questions. Each carries equal weight. Calculators allowed per MoE rules.',
    },
  });

  await prisma.examQuestion.create({
    data: { examId: eueePhysics2016.id, questionId: g12PhyQ1.id, orderIndex: 1, marks: 10 },
  });

  // Social Science National Exam
  const eueeHistory2016 = await prisma.exam.create({
    data: {
      title: 'Ethiopian University Entrance Examination (EUEE) — History 2016',
      code: 'EUEE-HIST-2016',
      subjectId: g12Subjects['HIST-SOC'],
      year: 2016,
      examType: ExamType.PAST_NATIONAL_EXAM,
      stream: StreamType.SOCIAL_SCIENCE,
      durationMinutes: 60,
      totalMarks: 50,
      passMarks: 25,
      isNationalExam: true,
      originalPdfUrl: 'content_sources/entrance_exams/Social_Science/Grade-12-History_2016-EC_Entrance-Exam_Question-Paper.pdf',
      answerPdfUrl: 'content_sources/entrance_exams/Social_Science/Grade-12-History_2016-EC_Entrance-Exam_Answer-Key.pdf',
      instructions: 'Social Science National Examination. Answer all historical analysis items.',
    },
  });

  await prisma.examQuestion.create({
    data: { examId: eueeHistory2016.id, questionId: g12HistQ1.id, orderIndex: 1, marks: 10 },
  });

  console.log('🎉 Seeding successfully completed for ALL SUBJECTS across Natural & Social Sciences!');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
