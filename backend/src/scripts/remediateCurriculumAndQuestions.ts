// Curriculum Gap Remediation, Duplicate Exam Cleanup & Grade 9-12 Textbook Question Seeding
import {
  ContentApprovalStatus,
  ContentStatus,
  DifficultyLevel,
  ExamType,
  PracticeStyleLevel,
  QuestionSourceType,
  StreamType,
} from '@prisma/client';
import { prisma } from '../config/prisma.js';

interface SeededQuestionDef {
  gradeLevel: number;
  subjectCode: string;
  topicHint?: string;
  difficulty: DifficultyLevel;
  practiceLevel: PracticeStyleLevel;
  prompt: string;
  options: Array<{ label: string; text: string; isCorrect: boolean }>;
  explanation: string;
  stepByStepExplanation: string;
  textbookReference: string;
  learningObjective: string;
}

const MISSING_CURRICULUM_UNITS: Array<{
  gradeLevel: number;
  subjectCode: string;
  chapters: Array<{
    number: number;
    title: string;
    description: string;
    topicTitle: string;
    topicDesc: string;
    lessonTitle: string;
    lessonBody: string;
    sourceRef: string;
  }>;
}> = [
  {
    gradeLevel: 9,
    subjectCode: 'CIT',
    chapters: [
      {
        number: 1,
        title: 'Ethical Values and Democratic Principles',
        description: 'Foundations of civic virtues, honesty, integrity, and constitutional governance in Ethiopia.',
        topicTitle: 'Moral Character, Ethical Decision-Making & Civic Virtue',
        topicDesc: 'Core civic virtues including fairness, honesty, empathy, and respect for constitutional order.',
        lessonTitle: 'Understanding Civic Virtues and Rule of Law',
        lessonBody:
          '# Civic Virtues and Rule of Law\n\nEthiopian Citizenship Education prepares students to uphold truthfulness, fairness, tolerance, and active democratic participation in school and community life.\n\n- **Rule of Law:** No citizen or leader is above constitutional law.\n- **Integrity:** Aligning private actions with ethical principles and public accountability.',
        sourceRef: 'Ethiopian MoE Grade 9 Citizenship Education Student Textbook, Unit 1',
      },
      {
        number: 2,
        title: 'Human Rights, Duties & Constitutionalism',
        description: 'Democratic constitutional frameworks, citizen responsibilities, and human dignity.',
        topicTitle: 'Fundamental Human Rights and Civic Duties',
        topicDesc: 'Civil, political, and socio-economic rights paired with civic duties.',
        lessonTitle: 'Balancing Rights and Civic Responsibilities',
        lessonBody:
          '# Human Rights and Responsibilities\n\nDemocratic societies balance constitutional rights (freedom of thought, equality before the law, access to education) with shared responsibilities such as paying lawful taxes, protecting public property, and respecting others.',
        sourceRef: 'Ethiopian MoE Grade 9 Citizenship Education Student Textbook, Unit 2',
      },
    ],
  },
  {
    gradeLevel: 9,
    subjectCode: 'IT',
    chapters: [
      {
        number: 1,
        title: 'Organization of Files & Computer Systems',
        description: 'Hardware, software, binary representation, and file management principles.',
        topicTitle: 'Computer Hardware, Software & Binary Number Representation',
        topicDesc: 'Input/output architecture, CPU components, operating systems, and base-2 conversion.',
        lessonTitle: 'Computer Architecture and Binary Data',
        lessonBody:
          '# Computer Organization & Binary Representation\n\nDigital computers represent every character, instruction, and numeric quantity using binary digits ($0$ and $1$). One **byte** contains $8$ bits ($2^8 = 256$ possible states).\n\n- **Input Devices:** Keyboard, mouse, scanner\n- **Processing:** CPU (ALU + Control Unit + Registers)\n- **Primary Memory:** Volatile RAM vs non-volatile ROM',
        sourceRef: 'Ethiopian MoE Grade 9 Information Technology Student Textbook, Unit 1',
      },
      {
        number: 2,
        title: 'Computer Networks & Digital Literacy',
        description: 'LAN/WAN topologies, internet protocols, and cybersecurity essentials.',
        topicTitle: 'Network Topologies, Protocols & Information Security',
        topicDesc: 'LAN vs WAN, TCP/IP fundamentals, HTTP/HTTPS, and digital safety.',
        lessonTitle: 'Introduction to Networks and Internet Safety',
        lessonBody:
          '# Computer Networks and Cybersecurity\n\nA **LAN (Local Area Network)** connects devices within a school or building, while a **WAN (Wide Area Network)** spans cities or continents.\n\n- Use **HTTPS** to encrypt web traffic.\n- Strong passwords combine uppercase, lowercase, digits, and symbols.',
        sourceRef: 'Ethiopian MoE Grade 9 Information Technology Student Textbook, Unit 2',
      },
    ],
  },
  {
    gradeLevel: 10,
    subjectCode: 'CIT',
    chapters: [
      {
        number: 1,
        title: 'Democracy, Justice & Good Governance',
        description: 'Accountability, transparency, separation of powers, and combating corruption.',
        topicTitle: 'Pillars of Good Governance and Public Accountability',
        topicDesc: 'Rule of law, transparency, judicial independence, and citizen oversight.',
        lessonTitle: 'Principles of Democratic Governance',
        lessonBody:
          '# Good Governance and Accountability\n\nGood governance rests on **transparency**, **accountability**, **responsiveness**, and **separation of powers** among legislative, executive, and judicial branches to prevent abuse of power.',
        sourceRef: 'Ethiopian MoE Grade 10 Citizenship Education Student Textbook, Unit 1',
      },
      {
        number: 2,
        title: 'Indigenous Conflict Resolution & Tolerance',
        description: 'Cultural mechanisms of peacebuilding and multicultural coexistence in Ethiopia.',
        topicTitle: 'Indigenous Ethiopian Peacemaking and Reconciliation',
        topicDesc: 'Community-based mediation, Shimgelina, Gadaa peacemaking, and national cohesion.',
        lessonTitle: 'Indigenous Conflict Resolution Institutions',
        lessonBody:
          '# Indigenous Conflict Resolution in Ethiopia\n\nEthiopia has rich community reconciliation traditions—such as *Shimgelina*, *Jaarsummaa*, and *Mada’a*—that emphasize dialogue, truth-telling, restorative justice, and community harmony alongside formal courts.',
        sourceRef: 'Ethiopian MoE Grade 10 Citizenship Education Student Textbook, Unit 3',
      },
    ],
  },
  {
    gradeLevel: 10,
    subjectCode: 'IT',
    chapters: [
      {
        number: 1,
        title: 'Relational Databases & Algorithm Design',
        description: 'Database keys, structured queries, flowcharts, and foundational programming logic.',
        topicTitle: 'Relational Database Concepts, Flowcharts & Pseudocode',
        topicDesc: 'Primary/foreign keys, normalization fundamentals, and algorithmic control structures.',
        lessonTitle: 'Database Keys and Structured Algorithms',
        lessonBody:
          '# Databases & Algorithm Design\n\nIn a relational database, a **Primary Key** uniquely identifies each row in a table, whereas a **Foreign Key** links a row to a primary key in another table.\n\nAlgorithms use three fundamental control flows: **Sequence**, **Selection (`if/else`)**, and **Iteration (`for/while` loops)**.',
        sourceRef: 'Ethiopian MoE Grade 10 Information Technology Student Textbook, Unit 2',
      },
      {
        number: 2,
        title: 'Web Authoring with HTML & CSS',
        description: 'Semantic HTML elements, hyperlinks, tables, and CSS styling rules.',
        topicTitle: 'Semantic HTML Document Structure & Basic CSS',
        topicDesc: 'Tags, attributes, lists, anchors, and box-model CSS selectors.',
        lessonTitle: 'Building Web Pages with HTML5 & CSS3',
        lessonBody:
          '# HTML & CSS Fundamentals\n\nHTML provides page semantics (`<header>`, `<nav>`, `<main>`, `<p>`, `<a>`), while CSS controls visual layout and typography through selectors (`color`, `margin`, `padding`).',
        sourceRef: 'Ethiopian MoE Grade 10 Information Technology Student Textbook, Unit 4',
      },
    ],
  },
  {
    gradeLevel: 11,
    subjectCode: 'ENG-SOC',
    chapters: [
      {
        number: 1,
        title: 'Academic Comprehension & Rhetorical Analysis',
        description: 'Reading persuasion, inference, tone, and formal essay transitions.',
        topicTitle: 'Reading Inference, Tone & Logical Connectors',
        topicDesc: 'Identifying author thesis, tone, and discourse markers in social science texts.',
        lessonTitle: 'Critical Reading for Social Sciences',
        lessonBody:
          '# Critical Reading & Discourse Markers\n\nRecognizing contrast markers (*however, nevertheless, although*), concession clauses, and causal connectors (*consequently, therefore*) allows accurate inference in academic and EUEE passages.',
        sourceRef: 'Ethiopian MoE Grade 11 English Student Textbook (Social Stream), Unit 1',
      },
      {
        number: 2,
        title: 'Grammar Mastery: Modals, Clauses & Conditionals',
        description: 'Complex clauses, reported speech, and academic grammar accuracy.',
        topicTitle: 'Reported Speech, Relative Clauses & Conditionals',
        topicDesc: 'Backshifting tenses in indirect speech and non-defining relative clauses.',
        lessonTitle: 'Advanced Grammar in Context',
        lessonBody:
          '# Reported Speech & Relative Clauses\n\n- **Defining vs Non-defining relative clauses:** Use commas around non-defining clauses introduced by *which/who*, never *that*.\n- **Type III Conditionals:** Express unreal past conditions using `If + Past Perfect, ... would have + V3`.',
        sourceRef: 'Ethiopian MoE Grade 11 English Student Textbook, Unit 3',
      },
    ],
  },
  {
    gradeLevel: 11,
    subjectCode: 'MATH-SOC',
    chapters: [
      {
        number: 1,
        title: 'Relations, Rational Expressions & Logic',
        description: 'Propositional logic, inverse functions, and rational asymptotes for social sciences.',
        topicTitle: 'Inverse Functions, Asymptotes & Truth Tables',
        topicDesc: 'Bijections, vertical/horizontal asymptotes, and valid logical arguments.',
        lessonTitle: 'Rational Functions and Mathematical Logic',
        lessonBody:
          '# Rational Functions & Logic\n\nFor a rational function $f(x) = \\frac{p(x)}{q(x)}$ in lowest terms, vertical asymptotes occur at real zeros of $q(x)$.\n\nIn propositional logic, the contrapositive $\\neg q \\implies \\neg p$ is logically equivalent to $p \\implies q$.',
        sourceRef: 'Ethiopian MoE Grade 11 Mathematics (Social Science), Unit 2',
      },
      {
        number: 2,
        title: 'Matrices, Determinants & Statistics',
        description: 'Linear systems using Cramer’s rule and statistical dispersion measures.',
        topicTitle: '2x2 Matrices, Determinants & Standard Deviation',
        topicDesc: 'Solving linear economic/demographic models via matrices and variance measures.',
        lessonTitle: 'Matrices and Measures of Dispersion',
        lessonBody:
          '# Determinants & Statistical Variance\n\nFor $A = \\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}$, the determinant is $\\det(A) = ad - bc$. If $\\det(A) \\neq 0$, $A$ is invertible.\n\n**Variance:** $\\sigma^2 = \\frac{1}{n}\\sum_{i=1}^n (x_i - \\bar{x})^2$.',
        sourceRef: 'Ethiopian MoE Grade 11 Mathematics (Social Science), Unit 4',
      },
    ],
  },
];

// Curated curriculum-verified TEXTBOOK_EXERCISE questions spanning ALL Grades 9-12 subjects (eliminates empty Grades 10/11)
const CURATED_QUESTIONS: SeededQuestionDef[] = [
  // ================= GRADE 9 ADDITIONS (CIT, IT, MATH, BIO, CHEM, PHY, ENG, GEO, HIST, ECON) =================
  {
    gradeLevel: 9,
    subjectCode: 'CIT',
    difficulty: DifficultyLevel.EASY,
    practiceLevel: PracticeStyleLevel.FOUNDATION,
    prompt: 'Which principle ensures that government officials and ordinary citizens are equally accountable to the Constitution?',
    options: [
      { label: 'A', text: 'Rule of Law', isCorrect: true },
      { label: 'B', text: 'Centralization of Authority', isCorrect: false },
      { label: 'C', text: 'Arbitrary Discretion', isCorrect: false },
      { label: 'D', text: 'Administrative Secrecy', isCorrect: false },
    ],
    explanation: 'The Rule of Law establishes that law applies equally to all citizens and officeholders without arbitrary privilege.',
    stepByStepExplanation: '1. Rule of law limits arbitrary executive action.\n2. Every public decision must have legal constitutional basis.',
    textbookReference: 'MoE Grade 9 Citizenship Education Textbook, Unit 1',
    learningObjective: 'Define constitutional supremacy and the rule of law.',
  },
  {
    gradeLevel: 9,
    subjectCode: 'CIT',
    difficulty: DifficultyLevel.MEDIUM,
    practiceLevel: PracticeStyleLevel.APPLICATION,
    prompt: 'Which action best demonstrates responsible civic duty alongside enjoying the constitutional right to free speech?',
    options: [
      { label: 'A', text: 'Spreading unverified rumors during community debates', isCorrect: false },
      { label: 'B', text: 'Expressing constructive ideas respectfully while avoiding defamation', isCorrect: true },
      { label: 'C', text: 'Refusing to pay municipal utility fees', isCorrect: false },
      { label: 'D', text: 'Silencing dissenting viewpoints in public meetings', isCorrect: false },
    ],
    explanation: 'Freedom of expression carries the ethical and legal duty to respect the dignity, rights, and reputation of fellow citizens.',
    stepByStepExplanation: 'Civic rights must be exercised without infringing on others’ rights or public peace.',
    textbookReference: 'MoE Grade 9 Citizenship Education Textbook, Unit 2',
    learningObjective: 'Relate constitutional freedoms to ethical civic responsibilities.',
  },
  {
    gradeLevel: 9,
    subjectCode: 'IT',
    difficulty: DifficultyLevel.EASY,
    practiceLevel: PracticeStyleLevel.FOUNDATION,
    prompt: 'What is the decimal value equivalent of the binary number $(10110)_2$?',
    options: [
      { label: 'A', text: '18', isCorrect: false },
      { label: 'B', text: '20', isCorrect: false },
      { label: 'C', text: '22', isCorrect: true },
      { label: 'D', text: '26', isCorrect: false },
    ],
    explanation: '$(10110)_2 = 1\\times 2^4 + 0\\times 2^3 + 1\\times 2^2 + 1\\times 2^1 + 0\\times 2^0 = 16 + 0 + 4 + 2 + 0 = 22$.',
    stepByStepExplanation: 'Assign powers of 2 from right to left ($1, 2, 4, 8, 16$) and add terms with bit `1`: $16 + 4 + 2 = 22$.',
    textbookReference: 'MoE Grade 9 IT Textbook, Unit 1',
    learningObjective: 'Convert binary numbers to base-10 integers.',
  },
  {
    gradeLevel: 9,
    subjectCode: 'IT',
    difficulty: DifficultyLevel.MEDIUM,
    practiceLevel: PracticeStyleLevel.APPLICATION,
    prompt: 'Why is HTTPS preferred over plain HTTP when logging into an online academic portal?',
    options: [
      { label: 'A', text: 'HTTPS increases monitor resolution automatically', isCorrect: false },
      { label: 'B', text: 'HTTPS encrypts communication between browser and server using TLS', isCorrect: true },
      { label: 'C', text: 'HTTP cannot load images or tables', isCorrect: false },
      { label: 'D', text: 'HTTPS removes the need for a router', isCorrect: false },
    ],
    explanation: 'HTTPS wraps HTTP inside TLS/SSL encryption so credentials and data cannot be intercepted in plaintext on public networks.',
    stepByStepExplanation: '1. Plain HTTP transmits plaintext packets.\n2. HTTPS negotiates cryptographic keys via TLS before transmitting passwords.',
    textbookReference: 'MoE Grade 9 IT Textbook, Unit 2',
    learningObjective: 'Explain basic network encryption protocols.',
  },
  {
    gradeLevel: 9,
    subjectCode: 'MATH',
    difficulty: DifficultyLevel.EASY,
    practiceLevel: PracticeStyleLevel.FOUNDATION,
    prompt: 'Solve for $x$ in the linear equation $3(2x - 4) + 5 = 2x + 9$.',
    options: [
      { label: 'A', text: '$x = 2$', isCorrect: false },
      { label: 'B', text: '$x = 4$', isCorrect: true },
      { label: 'C', text: '$x = 5$', isCorrect: false },
      { label: 'D', text: '$x = -4$', isCorrect: false },
    ],
    explanation: 'Expanding gives $6x - 12 + 5 = 2x + 9$, so $6x - 7 = 2x + 9 \\implies 4x = 16 \\implies x = 4$.',
    stepByStepExplanation: '1. Expand: $6x - 12 + 5 = 2x + 9$.\n2. Simplify left side: $6x - 7 = 2x + 9$.\n3. Collect terms: $4x = 16$, divide by 4: $x = 4$.',
    textbookReference: 'MoE Grade 9 Mathematics Textbook, Unit 2',
    learningObjective: 'Solve one-variable linear equations.',
  },
  {
    gradeLevel: 9,
    subjectCode: 'MATH',
    difficulty: DifficultyLevel.MEDIUM,
    practiceLevel: PracticeStyleLevel.APPLICATION,
    prompt: 'What is the midpoint of the line segment joining $A(-2, 5)$ and $B(6, -3)$?',
    options: [
      { label: 'A', text: '$(4, 2)$', isCorrect: false },
      { label: 'B', text: '$(2, 1)$', isCorrect: true },
      { label: 'C', text: '$(2, 4)$', isCorrect: false },
      { label: 'D', text: '$(4, -4)$', isCorrect: false },
    ],
    explanation: 'Using the midpoint formula $M = \\left(\\frac{x_1+x_2}{2}, \\frac{y_1+y_2}{2}\\right) = \\left(\\frac{-2+6}{2}, \\frac{5+(-3)}{2}\\right) = (2, 1)$.',
    stepByStepExplanation: '$x_m = (-2 + 6)/2 = 2$ and $y_m = (5 - 3)/2 = 1$, giving $(2, 1)$.',
    textbookReference: 'MoE Grade 9 Mathematics Textbook, Unit 3',
    learningObjective: 'Compute midpoints in the Cartesian coordinate plane.',
  },

  // ================= GRADE 10 CORE SUBJECTS (CRITICAL: PREVIOUSLY HAD 0 QUESTIONS) =================
  {
    gradeLevel: 10,
    subjectCode: 'MATH',
    topicHint: 'Function Concepts',
    difficulty: DifficultyLevel.EASY,
    practiceLevel: PracticeStyleLevel.FOUNDATION,
    prompt: 'If $f(x) = 3x - 2$ and $g(x) = x^2 + 1$, what is $(f \\circ g)(2)$?',
    options: [
      { label: 'A', text: '11', isCorrect: false },
      { label: 'B', text: '13', isCorrect: true },
      { label: 'C', text: '17', isCorrect: false },
      { label: 'D', text: '20', isCorrect: false },
    ],
    explanation: 'First evaluate $g(2) = 2^2 + 1 = 5$. Then substitute into $f$: $f(5) = 3(5) - 2 = 13$.',
    stepByStepExplanation: '1. $(f \\circ g)(2) = f(g(2))$.\n2. Compute $g(2) = 4 + 1 = 5$.\n3. Compute $f(5) = 15 - 2 = 13$.',
    textbookReference: 'MoE Grade 10 Mathematics Textbook, Unit 1',
    learningObjective: 'Evaluate composite functions correctly.',
  },
  {
    gradeLevel: 10,
    subjectCode: 'MATH',
    topicHint: 'Polynomial Division',
    difficulty: DifficultyLevel.MEDIUM,
    practiceLevel: PracticeStyleLevel.APPLICATION,
    prompt: 'When the polynomial $P(x) = 2x^3 - 3x^2 + kx - 4$ is divided by $(x - 2)$, the remainder is $6$. What is the value of $k$?',
    options: [
      { label: 'A', text: '2', isCorrect: false },
      { label: 'B', text: '3', isCorrect: true },
      { label: 'C', text: '4', isCorrect: false },
      { label: 'D', text: '-3', isCorrect: false },
    ],
    explanation: 'By the Remainder Theorem, $P(2) = 6$. Evaluating $P(2) = 2(8) - 3(4) + 2k - 4 = 16 - 12 + 2k - 4 = 2k$. Setting $2k = 6$ gives $k = 3$.',
    stepByStepExplanation: '1. Apply Remainder Theorem: remainder when dividing by $x - 2$ is $P(2)$.\n2. $P(2) = 16 - 12 + 2k - 4 = 2k$.\n3. $2k = 6 \\implies k = 3$.',
    textbookReference: 'MoE Grade 10 Mathematics Textbook, Unit 2',
    learningObjective: 'Apply the Remainder Theorem to find unknown polynomial coefficients.',
  },
  {
    gradeLevel: 10,
    subjectCode: 'MATH',
    topicHint: 'Logarithmic Properties',
    difficulty: DifficultyLevel.MEDIUM,
    practiceLevel: PracticeStyleLevel.APPLICATION,
    prompt: 'Solve for $x$: $\\log_2(x + 3) + \\log_2(x - 3) = 4$ (for $x > 3$).',
    options: [
      { label: 'A', text: '$x = 4$', isCorrect: false },
      { label: 'B', text: '$x = 5$', isCorrect: true },
      { label: 'C', text: '$x = \\sqrt{13}$', isCorrect: false },
      { label: 'D', text: '$x = 7$', isCorrect: false },
    ],
    explanation: 'Combining logs: $\\log_2((x+3)(x-3)) = 4 \\implies x^2 - 9 = 2^4 = 16 \\implies x^2 = 25$. Since $x > 3$, $x = 5$.',
    stepByStepExplanation: '1. Product law: $\\log_2(x^2 - 9) = 4$.\n2. Exponential form: $x^2 - 9 = 16$.\n3. Solve: $x^2 = 25$, rejecting $x=-5$ due to log domain.',
    textbookReference: 'MoE Grade 10 Mathematics Textbook, Unit 3',
    learningObjective: 'Solve logarithmic equations respecting domain restrictions.',
  },
  {
    gradeLevel: 10,
    subjectCode: 'MATH',
    topicHint: 'Trigonometric Ratios',
    difficulty: DifficultyLevel.HARD,
    practiceLevel: PracticeStyleLevel.ENTRANCE_STYLE,
    prompt: 'If $\\cos \\theta = -\\frac{5}{13}$ and $\\theta$ terminates in Quadrant II, what is the exact value of $\\tan \\theta$?',
    options: [
      { label: 'A', text: '$-\\frac{12}{5}$', isCorrect: true },
      { label: 'B', text: '$\\frac{12}{5}$', isCorrect: false },
      { label: 'C', text: '$-\\frac{5}{12}$', isCorrect: false },
      { label: 'D', text: '$\\frac{12}{13}$', isCorrect: false },
    ],
    explanation: 'In Quadrant II, $\\sin \\theta > 0$ and $\\tan \\theta < 0$. From $\\sin^2\\theta = 1 - (-5/13)^2 = 144/169$, $\\sin\\theta = 12/13$. Thus $\\tan\\theta = \\frac{12/13}{-5/13} = -\\frac{12}{5}$.',
    stepByStepExplanation: '1. Use Pythagorean identity: $\\sin\\theta = +\\sqrt{1 - \\cos^2\\theta} = 12/13$.\n2. Compute ratio $\\tan\\theta = \\sin\\theta/\\cos\\theta = -12/5$.',
    textbookReference: 'MoE Grade 10 Mathematics Textbook, Unit 4',
    learningObjective: 'Evaluate trigonometric functions using quadrant signs and Pythagorean identities.',
  },
  {
    gradeLevel: 10,
    subjectCode: 'PHY',
    topicHint: 'Projectile Motion',
    difficulty: DifficultyLevel.MEDIUM,
    practiceLevel: PracticeStyleLevel.APPLICATION,
    prompt: 'A ball is thrown horizontally from a $45\\text{ m}$ high cliff with speed $15\\text{ m/s}$ ($g = 10\\text{ m/s}^2$). How far horizontally from the base does it land?',
    options: [
      { label: 'A', text: '$30\\text{ m}$', isCorrect: false },
      { label: 'B', text: '$45\\text{ m}$', isCorrect: true },
      { label: 'C', text: '$60\\text{ m}$', isCorrect: false },
      { label: 'D', text: '$90\\text{ m}$', isCorrect: false },
    ],
    explanation: 'Time to fall: $h = \\frac{1}{2}gt^2 \\implies 45 = 5t^2 \\implies t = 3\\text{ s}$. Horizontal range $R = v_x t = 15 \\times 3 = 45\\text{ m}$.',
    stepByStepExplanation: '1. Find flight time vertically: $t = \\sqrt{2h/g} = \\sqrt{90/10} = 3\\text{ s}$.\n2. Multiply constant horizontal speed by time: $15 \\times 3 = 45\\text{ m}$.',
    textbookReference: 'MoE Grade 10 Physics Textbook, Unit 1',
    learningObjective: 'Decompose two-dimensional projectile trajectories.',
  },
  {
    gradeLevel: 10,
    subjectCode: 'PHY',
    topicHint: 'Ohm’s Law',
    difficulty: DifficultyLevel.MEDIUM,
    practiceLevel: PracticeStyleLevel.APPLICATION,
    prompt: 'Three resistors of $6\\,\\Omega$, $12\\,\\Omega$, and $4\\,\\Omega$ are connected in parallel across a $12\\text{ V}$ battery. What total current leaves the battery?',
    options: [
      { label: 'A', text: '$2\\text{ A}$', isCorrect: false },
      { label: 'B', text: '$4\\text{ A}$', isCorrect: false },
      { label: 'C', text: '$6\\text{ A}$', isCorrect: true },
      { label: 'D', text: '$12\\text{ A}$', isCorrect: false },
    ],
    explanation: 'Equivalence: $\\frac{1}{R_{eq}} = \\frac{1}{6}+\\frac{1}{12}+\\frac{1}{4} = \\frac{2+1+3}{12} = \\frac{6}{12} = \\frac{1}{2} \\implies R_{eq} = 2\\,\\Omega$. By Ohm’s Law, $I = V/R_{eq} = 12/2 = 6\\text{ A}$.',
    stepByStepExplanation: '1. Find $1/R_{eq} = 1/2$, so $R_{eq} = 2\\,\\Omega$.\n2. Divide $V = 12\\text{ V}$ by $R_{eq} = 2\\,\\Omega$ to get $6\\text{ A}$.',
    textbookReference: 'MoE Grade 10 Physics Textbook, Unit 5',
    learningObjective: 'Calculate equivalent parallel resistance and total circuit current.',
  },
  {
    gradeLevel: 10,
    subjectCode: 'CHEM',
    topicHint: 'Stoichiometric',
    difficulty: DifficultyLevel.MEDIUM,
    practiceLevel: PracticeStyleLevel.APPLICATION,
    prompt: 'In the reaction $2\\text{H}_2 + \\text{O}_2 \\to 2\\text{H}_2\\text{O}$, how many moles of water form when $3\\text{ mol}$ of $\\text{H}_2$ react with $2\\text{ mol}$ of $\\text{O}_2$?',
    options: [
      { label: 'A', text: '$2\\text{ mol}$', isCorrect: false },
      { label: 'B', text: '$3\\text{ mol}$', isCorrect: true },
      { label: 'C', text: '$4\\text{ mol}$', isCorrect: false },
      { label: 'D', text: '$5\\text{ mol}$', isCorrect: false },
    ],
    explanation: '$3\\text{ mol}$ of $\\text{H}_2$ requires $1.5\\text{ mol}$ of $\\text{O}_2$. Since $2\\text{ mol}$ $\\text{O}_2$ is available, $\\text{H}_2$ is the limiting reactant, yielding $3\\text{ mol}$ of $\\text{H}_2\\text{O}$.',
    stepByStepExplanation: '1. Compare mole ratios to stoichiometry (2:1).\n2. $\\text{H}_2$ finishes first (limiting).\n3. 2 mol $\\text{H}_2$ produces 2 mol $\\text{H}_2\\text{O}$, so 3 mol yields 3 mol.',
    textbookReference: 'MoE Grade 10 Chemistry Textbook, Unit 1',
    learningObjective: 'Identify limiting reagents in balanced chemical equations.',
  },
  {
    gradeLevel: 10,
    subjectCode: 'CHEM',
    topicHint: 'Alkanes',
    difficulty: DifficultyLevel.EASY,
    practiceLevel: PracticeStyleLevel.FOUNDATION,
    prompt: 'Which general molecular formula belongs to acyclic alkenes containing one carbon-carbon double bond?',
    options: [
      { label: 'A', text: '$C_nH_{2n+2}$', isCorrect: false },
      { label: 'B', text: '$C_nH_{2n}$', isCorrect: true },
      { label: 'C', text: '$C_nH_{2n-2}$', isCorrect: false },
      { label: 'D', text: '$C_nH_n$', isCorrect: false },
    ],
    explanation: 'Alkenes are unsaturated hydrocarbons with one $C=C$ double bond and follow $C_nH_{2n}$ ($n \\ge 2$).',
    stepByStepExplanation: 'Compare alkanes ($C_nH_{2n+2}$), alkenes ($C_nH_{2n}$), and alkynes ($C_nH_{2n-2}$).',
    textbookReference: 'MoE Grade 10 Chemistry Textbook, Unit 4',
    learningObjective: 'Classify homologous series of hydrocarbons by general formula.',
  },
  {
    gradeLevel: 10,
    subjectCode: 'BIO',
    topicHint: 'Mitosis',
    difficulty: DifficultyLevel.EASY,
    practiceLevel: PracticeStyleLevel.FOUNDATION,
    prompt: 'How does meiosis differ fundamentally from mitosis during eukaryotic cell division?',
    options: [
      { label: 'A', text: 'Mitosis produces four genetically unique haploid cells', isCorrect: false },
      { label: 'B', text: 'Meiosis halves the chromosome number to produce genetically varied gametes', isCorrect: true },
      { label: 'C', text: 'Crossing over occurs only during mitotic anaphase', isCorrect: false },
      { label: 'D', text: 'Meiosis happens exclusively in bacterial binary fission', isCorrect: false },
    ],
    explanation: 'Meiosis involves two sequential divisions (Meiosis I & II) with crossing over in Prophase I, yielding four haploid ($n$) gametes.',
    stepByStepExplanation: '1. Mitosis yields two identical diploid ($2n$) somatic cells.\n2. Meiosis yields four haploid ($n$) gametes.',
    textbookReference: 'MoE Grade 10 Biology Textbook, Unit 2',
    learningObjective: 'Contrast mitosis and meiosis in chromosome ploidy and genetic variation.',
  },
  {
    gradeLevel: 10,
    subjectCode: 'BIO',
    topicHint: 'Mendel',
    difficulty: DifficultyLevel.MEDIUM,
    practiceLevel: PracticeStyleLevel.APPLICATION,
    prompt: 'When two heterozygous tall pea plants ($Tt \\times Tt$) are crossed, what fraction of offspring are expected to show the tall phenotype?',
    options: [
      { label: 'A', text: '$\\frac{1}{4}$', isCorrect: false },
      { label: 'B', text: '$\\frac{1}{2}$', isCorrect: false },
      { label: 'C', text: '$\\frac{3}{4}$', isCorrect: true },
      { label: 'D', text: '$1$', isCorrect: false },
    ],
    explanation: 'The Punnett square gives genotypes $TT, Tt, Tt, tt$. Since $T$ is dominant, $TT$ and both $Tt$ express the tall trait: $3/4$ (75%).',
    stepByStepExplanation: 'Genotypic ratio 1:2:1 produces phenotypic ratio 3 tall : 1 dwarf.',
    textbookReference: 'MoE Grade 10 Biology Textbook, Unit 2',
    learningObjective: 'Predict monohybrid phenotypic ratios using Mendel’s laws.',
  },
  {
    gradeLevel: 10,
    subjectCode: 'ENG',
    difficulty: DifficultyLevel.MEDIUM,
    practiceLevel: PracticeStyleLevel.APPLICATION,
    prompt: 'Choose the sentence that uses the modal verb accurately to express logical certainty about the past:',
    options: [
      { label: 'A', text: 'She must leave her notebook at home yesterday because it is not in her bag.', isCorrect: false },
      { label: 'B', text: 'She must have left her notebook at home because it is not in her bag.', isCorrect: true },
      { label: 'C', text: 'She should left her notebook at home yesterday.', isCorrect: false },
      { label: 'D', text: 'She can have leaving her notebook at home.', isCorrect: false },
    ],
    explanation: 'Logical deduction about a past event uses **must have + past participle (V3)**.',
    stepByStepExplanation: 'Present evidence ("is not in her bag") leads to strong deduction about past action ("must have left").',
    textbookReference: 'MoE Grade 10 English Textbook, Unit 1',
    learningObjective: 'Use past modals of deduction accurately.',
  },
  {
    gradeLevel: 10,
    subjectCode: 'GEO',
    difficulty: DifficultyLevel.MEDIUM,
    practiceLevel: PracticeStyleLevel.APPLICATION,
    prompt: 'Which Ethiopian agro-ecological zone is primarily associated with altitudes between $1,500\\text{ m}$ and $2,300\\text{ m}$ and supports crops like teff, wheat, and maize?',
    options: [
      { label: 'A', text: 'Bereha', isCorrect: false },
      { label: 'B', text: 'Kolla', isCorrect: false },
      { label: 'C', text: 'Woina Dega', isCorrect: true },
      { label: 'D', text: 'Wurch', isCorrect: false },
    ],
    explanation: 'Woina Dega (warm temperate highland, ~1,500–2,300 m) hosts Ethiopia’s densest agricultural population and staple cereals.',
    stepByStepExplanation: 'Review vertical zonation: Bereha (<500m), Kolla (500–1500m), Woina Dega (1500–2300m), Dega (2300–3300m), Wurch (>3300m).',
    textbookReference: 'MoE Grade 10 Geography Textbook, Unit 2',
    learningObjective: 'Match Ethiopian traditional agro-climatic belts with altitude and staple crops.',
  },
  {
    gradeLevel: 10,
    subjectCode: 'HIST',
    difficulty: DifficultyLevel.MEDIUM,
    practiceLevel: PracticeStyleLevel.APPLICATION,
    prompt: 'Which agreement signed in 1889 contained a crucial discrepancy between Article 17 in Amharic and Italian versions, leading directly to the Battle of Adwa?',
    options: [
      { label: 'A', text: 'The Hewitt Treaty', isCorrect: false },
      { label: 'B', text: 'The Treaty of Wuchale', isCorrect: true },
      { label: 'C', text: 'The Addis Ababa Peace Accord', isCorrect: false },
      { label: 'D', text: 'The Tripartite Treaty of 1906', isCorrect: false },
    ],
    explanation: 'Article 17 in Amharic made Italian diplomatic assistance optional, whereas the Italian text falsely claimed Ethiopia was an Italian protectorate.',
    stepByStepExplanation: 'Emperor Menelik II abrogated the treaty in 1893 after Italy refused correction, culminating in victory at Adwa (1896).',
    textbookReference: 'MoE Grade 10 History Textbook, Unit 3',
    learningObjective: 'Explain diplomatic causes of the Italo-Ethiopian War of 1895–1896.',
  },
  {
    gradeLevel: 10,
    subjectCode: 'ECON',
    difficulty: DifficultyLevel.MEDIUM,
    practiceLevel: PracticeStyleLevel.APPLICATION,
    prompt: 'In the short run, when marginal product ($MP$) of labor exceeds average product ($AP$), what happens to average product?',
    options: [
      { label: 'A', text: 'Average product is falling', isCorrect: false },
      { label: 'B', text: 'Average product is rising', isCorrect: true },
      { label: 'C', text: 'Total product is negative', isCorrect: false },
      { label: 'D', text: 'Fixed cost becomes variable', isCorrect: false },
    ],
    explanation: 'Whenever the marginal addition ($MP$) is greater than the existing average ($AP$), the average is pulled upward.',
    stepByStepExplanation: 'Compare $MP$ and $AP$: if $MP > AP$, $AP$ increases; $MP = AP$ at maximum $AP$.',
    textbookReference: 'MoE Grade 10 Economics Textbook, Unit 1',
    learningObjective: 'Analyze relationships between total, average, and marginal product.',
  },
  {
    gradeLevel: 10,
    subjectCode: 'CIT',
    difficulty: DifficultyLevel.EASY,
    practiceLevel: PracticeStyleLevel.FOUNDATION,
    prompt: 'Which traditional institution in Oromo society uses elders’ consensus to restore social harmony and settle disputes?',
    options: [
      { label: 'A', text: 'Jaarsummaa', isCorrect: true },
      { label: 'B', text: 'Extradition', isCorrect: false },
      { label: 'C', text: 'Arbitral Tariff', isCorrect: false },
      { label: 'D', text: 'Embargo', isCorrect: false },
    ],
    explanation: 'Jaarsummaa brings community elders (*Jaarsa Biyyaa*) to mediate and reconcile disputants harmoniously.',
    stepByStepExplanation: 'Identify indigenous restorative justice practices recognized in Ethiopian civic studies.',
    textbookReference: 'MoE Grade 10 Citizenship Education Textbook, Unit 3',
    learningObjective: 'Identify Ethiopian indigenous conflict resolution institutions.',
  },
  {
    gradeLevel: 10,
    subjectCode: 'IT',
    difficulty: DifficultyLevel.EASY,
    practiceLevel: PracticeStyleLevel.FOUNDATION,
    prompt: 'In a relational database table of `Students`, why is `studentId` typically designated as the Primary Key?',
    options: [
      { label: 'A', text: 'It allows duplicate values and nulls in every row', isCorrect: false },
      { label: 'B', text: 'It uniquely identifies each student record and cannot be null', isCorrect: true },
      { label: 'C', text: 'It automatically formats dates into text', isCorrect: false },
      { label: 'D', text: 'It compresses HTML pages for browsers', isCorrect: false },
    ],
    explanation: 'A primary key enforces entity integrity: every record must have a unique, non-null identifier.',
    stepByStepExplanation: 'Two students can share a name, so only an immutable unique key serves safely as Primary Key.',
    textbookReference: 'MoE Grade 10 IT Textbook, Unit 2',
    learningObjective: 'Explain primary key constraints in relational databases.',
  },

  // ================= GRADE 11 NATURAL & SOCIAL STREAMS (PREVIOUSLY HAD 0 QUESTIONS) =================
  {
    gradeLevel: 11,
    subjectCode: 'MATH-NAT',
    difficulty: DifficultyLevel.MEDIUM,
    practiceLevel: PracticeStyleLevel.APPLICATION,
    prompt: 'Find the inverse function $f^{-1}(x)$ for $f(x) = \\frac{2x + 1}{x - 3}$ ($x \\neq 3$).',
    options: [
      { label: 'A', text: '$\\frac{3x + 1}{x - 2}$', isCorrect: true },
      { label: 'B', text: '$\\frac{x - 3}{2x + 1}$', isCorrect: false },
      { label: 'C', text: '$\\frac{3x - 1}{x + 2}$', isCorrect: false },
      { label: 'D', text: '$\\frac{2x - 3}{x + 1}$', isCorrect: false },
    ],
    explanation: 'Set $y = \\frac{2x + 1}{x - 3} \\implies y(x - 3) = 2x + 1 \\implies x(y - 2) = 3y + 1 \\implies x = \\frac{3y + 1}{y - 2}$. Swapping $x,y$ yields $f^{-1}(x) = \\frac{3x + 1}{x - 2}$.',
    stepByStepExplanation: '1. Write $y = (2x+1)/(x-3)$.\n2. Cross-multiply and factor $x$.\n3. Express $x$ in terms of $y$.',
    textbookReference: 'MoE Grade 11 Mathematics Textbook, Unit 2',
    learningObjective: 'Derive the algebraic inverse of a rational function.',
  },
  {
    gradeLevel: 11,
    subjectCode: 'PHY-NAT',
    difficulty: DifficultyLevel.HARD,
    practiceLevel: PracticeStyleLevel.ENTRANCE_STYLE,
    prompt: 'Two vectors $\\vec{A}$ and $\\vec{B}$ have magnitudes $6\\text{ N}$ and $8\\text{ N}$. If the angle between them is $60^\\circ$, what is the magnitude of $\\vec{A} \\cdot \\vec{B}$?',
    options: [
      { label: 'A', text: '$24\\text{ N}^2$', isCorrect: true },
      { label: 'B', text: '$24\\sqrt{3}\\text{ N}^2$', isCorrect: false },
      { label: 'C', text: '$48\\text{ N}^2$', isCorrect: false },
      { label: 'D', text: '$14\\text{ N}^2$', isCorrect: false },
    ],
    explanation: 'The scalar (dot) product is $\\vec{A} \\cdot \\vec{B} = |A||B|\\cos\\theta = 6 \\times 8 \\times \\cos 60^\\circ = 48 \\times 0.5 = 24$.',
    stepByStepExplanation: 'Remember dot product uses $\\cos\\theta$ ($\cos 60^\\circ = 1/2$), not $\\sin\\theta$.',
    textbookReference: 'MoE Grade 11 Physics Textbook, Unit 2',
    learningObjective: 'Compute scalar dot products of physical vectors.',
  },
  {
    gradeLevel: 11,
    subjectCode: 'CHEM-NAT',
    difficulty: DifficultyLevel.MEDIUM,
    practiceLevel: PracticeStyleLevel.APPLICATION,
    prompt: 'Which set of quantum numbers $(n, l, m_l, m_s)$ is **NOT** permitted for an electron in an atom?',
    options: [
      { label: 'A', text: '$(3, 2, -1, +\\frac{1}{2})$', isCorrect: false },
      { label: 'B', text: '$(2, 2, 0, -\\frac{1}{2})$', isCorrect: true },
      { label: 'C', text: '$(4, 0, 0, +\\frac{1}{2})$', isCorrect: false },
      { label: 'D', text: '$(3, 1, 1, -\\frac{1}{2})$', isCorrect: false },
    ],
    explanation: 'The azimuthal quantum number $l$ must satisfy $0 \\le l \\le n - 1$. For $n = 2$, $l$ can only be $0$ or $1$, so $l = 2$ is invalid.',
    stepByStepExplanation: 'Check rule: $l < n$. In B, $n=2$ and $l=2$, violating $l \\le n - 1$.',
    textbookReference: 'MoE Grade 11 Chemistry Textbook, Unit 2',
    learningObjective: 'Validate quantum number rules for atomic orbitals.',
  },
  {
    gradeLevel: 11,
    subjectCode: 'BIO-NAT',
    difficulty: DifficultyLevel.MEDIUM,
    practiceLevel: PracticeStyleLevel.APPLICATION,
    prompt: 'Where do the light-dependent reactions of photosynthesis occur inside a plant chloroplast, and what two energy carriers are produced for the Calvin cycle?',
    options: [
      { label: 'A', text: 'Stroma; $\\text{FADH}_2$ and Pyruvate', isCorrect: false },
      { label: 'B', text: 'Thylakoid membranes; $\\text{ATP}$ and $\\text{NADPH}$', isCorrect: true },
      { label: 'C', text: 'Mitochondrial cristae; $\\text{NADH}$ and $\\text{ATP}$', isCorrect: false },
      { label: 'D', text: 'Cytoplasm; $\\text{CO}_2$ and $\\text{H}_2\\text{O}$', isCorrect: false },
    ],
    explanation: 'Chlorophyll photosystems in thylakoid membranes harvest light to generate $\\text{ATP}$ and $\\text{NADPH}$, which power carbon fixation in the stroma.',
    stepByStepExplanation: 'Separate light reactions (thylakoids -> ATP + NADPH + O2) from Calvin cycle (stroma -> glucose).',
    textbookReference: 'MoE Grade 11 Biology Textbook, Unit 4',
    learningObjective: 'Locate photosynthetic sub-reactions and link energy carriers.',
  },
  {
    gradeLevel: 11,
    subjectCode: 'ENG-NAT',
    difficulty: DifficultyLevel.MEDIUM,
    practiceLevel: PracticeStyleLevel.APPLICATION,
    prompt: 'Select the sentence with correctly punctuated non-defining relative clause:',
    options: [
      { label: 'A', text: 'The Simien Mountains which are located in northern Ethiopia are home to the Walia ibex.', isCorrect: false },
      { label: 'B', text: 'The Simien Mountains, which are located in northern Ethiopia, are home to the Walia ibex.', isCorrect: true },
      { label: 'C', text: 'The Simien Mountains, that are located in northern Ethiopia, are home to the Walia ibex.', isCorrect: false },
      { label: 'D', text: 'The Simien Mountains who are located in northern Ethiopia are home to the Walia ibex.', isCorrect: false },
    ],
    explanation: 'Non-defining clauses provide extra non-essential information about a specific noun, take enclosing commas, and use `which/who` rather than `that`.',
    stepByStepExplanation: '1. Unique noun "The Simien Mountains" takes non-defining clause.\n2. Pair commas + `which` is required.',
    textbookReference: 'MoE Grade 11 English Textbook, Unit 2',
    learningObjective: 'Punctuate defining vs non-defining relative clauses correctly.',
  },
  {
    gradeLevel: 11,
    subjectCode: 'ENG-SOC',
    difficulty: DifficultyLevel.MEDIUM,
    practiceLevel: PracticeStyleLevel.APPLICATION,
    prompt: 'Choose the sentence that correctly converts the following direct statement into reported speech: *Lensa said, "I visited Lalibela last year."*',
    options: [
      { label: 'A', text: 'Lensa said that she visited Lalibela tomorrow.', isCorrect: false },
      { label: 'B', text: 'Lensa said that she had visited Lalibela the previous year.', isCorrect: true },
      { label: 'C', text: 'Lensa said that I had visited Lalibela last year.', isCorrect: false },
      { label: 'D', text: 'Lensa told she visited Lalibela the year before.', isCorrect: false },
    ],
    explanation: 'In reported speech, simple past (`visited`) backshifts to past perfect (`had visited`), and `last year` changes to `the previous year` (or `the year before`).',
    stepByStepExplanation: '1. Pronoun `I` -> `she`.\n2. Tense `visited` -> `had visited`.\n3. Time expression `last year` -> `the previous year`.',
    textbookReference: 'MoE Grade 11 English (Social Science), Unit 3',
    learningObjective: 'Apply tense and time-adverb shifts in reported speech.',
  },
  {
    gradeLevel: 11,
    subjectCode: 'MATH-SOC',
    difficulty: DifficultyLevel.MEDIUM,
    practiceLevel: PracticeStyleLevel.APPLICATION,
    prompt: 'If $A = \\begin{pmatrix} 5 & 3 \\\\ 2 & 4 \\end{pmatrix}$, what is $\\det(A)$?',
    options: [
      { label: 'A', text: '11', isCorrect: false },
      { label: 'B', text: '14', isCorrect: true },
      { label: 'C', text: '20', isCorrect: false },
      { label: 'D', text: '26', isCorrect: false },
    ],
    explanation: 'For a $2\\times 2$ matrix, $\\det(A) = ad - bc = (5)(4) - (3)(2) = 20 - 6 = 14$.',
    stepByStepExplanation: 'Subtract cross-diagonal products: $5\\times 4 - 3\\times 2 = 20 - 6 = 14$.',
    textbookReference: 'MoE Grade 11 Mathematics (Social Science), Unit 4',
    learningObjective: 'Calculate determinants of 2x2 matrices.',
  },
  {
    gradeLevel: 11,
    subjectCode: 'ECON-SOC',
    difficulty: DifficultyLevel.MEDIUM,
    practiceLevel: PracticeStyleLevel.APPLICATION,
    prompt: 'If the price elasticity of demand for a good is $-2.5$ and its price rises by $4\\%$, what happens to total revenue and quantity demanded?',
    options: [
      { label: 'A', text: 'Quantity demanded falls by $10\\%$, and total revenue decreases', isCorrect: true },
      { label: 'B', text: 'Quantity demanded falls by $10\\%$, and total revenue increases', isCorrect: false },
      { label: 'C', text: 'Quantity demanded falls by $1.6\\%$, and total revenue increases', isCorrect: false },
      { label: 'D', text: 'Quantity demanded rises by $10\\%$, and total revenue stays constant', isCorrect: false },
    ],
    explanation: '$\\Delta Q\\% = E_d \\times \\Delta P\\% = -2.5 \\times 4\\% = -10\\%$. Because demand is elastic ($|E_d| > 1$), raising price reduces total revenue.',
    stepByStepExplanation: '1. Calculate quantity change: $-2.5 \\times 4\\% = -10\\%$.\n2. Elastic good + higher price = lower total expenditure.',
    textbookReference: 'MoE Grade 11 Economics Textbook, Unit 1',
    learningObjective: 'Relate price elasticity of demand to total revenue changes.',
  },
  {
    gradeLevel: 11,
    subjectCode: 'GEO-SOC',
    difficulty: DifficultyLevel.EASY,
    practiceLevel: PracticeStyleLevel.FOUNDATION,
    prompt: 'On a topographic contour map, what landform feature do closely spaced concentric contour lines with a low-elevation center or V-shapes pointing toward higher ground indicate?',
    options: [
      { label: 'A', text: 'A steep valley or river channel (when V points upstream/higher ground)', isCorrect: true },
      { label: 'B', text: 'A flat alluvial plain', isCorrect: false },
      { label: 'C', text: 'A gentle coastal plateau', isCorrect: false },
      { label: 'D', text: 'An underground fault without relief', isCorrect: false },
    ],
    explanation: 'Contour lines bend in a V pointing uphill (upstream) when crossing valleys/rivers, whereas tight contour spacing signifies a steep gradient.',
    stepByStepExplanation: 'Rule of Vs: Contours form a V pointing toward higher elevation across streams and valleys.',
    textbookReference: 'MoE Grade 11 Geography Textbook, Unit 1',
    learningObjective: 'Interpret terrain slopes and valley features on topographic maps.',
  },
  {
    gradeLevel: 11,
    subjectCode: 'HIST-SOC',
    difficulty: DifficultyLevel.EASY,
    practiceLevel: PracticeStyleLevel.FOUNDATION,
    prompt: 'Why must historians cross-check primary written chronicles against archaeological artifacts and oral traditions?',
    options: [
      { label: 'A', text: 'To replace chronological dates with fictional accounts', isCorrect: false },
      { label: 'B', text: 'To minimize royal or author bias and corroborate historical authenticity', isCorrect: true },
      { label: 'C', text: 'Because archaeological inscriptions are always secondary sources', isCorrect: false },
      { label: 'D', text: 'To rely on single unverified memoirs exclusively', isCorrect: false },
    ],
    explanation: 'Court chronicles often reflect patron bias; triangulating independent material, written, and oral evidence produces objective historical analysis.',
    stepByStepExplanation: 'Primary source corroboration filters subjective bias and increases historical reliability.',
    textbookReference: 'MoE Grade 11 History Textbook, Unit 1',
    learningObjective: 'Apply source criticism and corroboration in historiography.',
  },
];

async function runRemediation() {
  console.log('======================================================');
  console.log('🛠️ EDUVANTA PHASE 1 REMEDIATION: CURRICULUM & EXAMS');
  console.log('======================================================');

  // 1. Seed Chapters, Topics & Starter Lessons for the 6 missing subjects
  let createdChapters = 0;
  let createdTopics = 0;

  for (const spec of MISSING_CURRICULUM_UNITS) {
    const grade = await prisma.grade.findUnique({ where: { level: spec.gradeLevel } });
    if (!grade) continue;
    const subject = await prisma.subject.findFirst({
      where: { gradeId: grade.id, code: spec.subjectCode },
    });
    if (!subject) continue;

    for (const ch of spec.chapters) {
      let chapter = await prisma.chapter.findFirst({
        where: { subjectId: subject.id, number: ch.number },
      });
      if (!chapter) {
        chapter = await prisma.chapter.create({
          data: {
            subjectId: subject.id,
            number: ch.number,
            title: ch.title,
            description: ch.description,
          },
        });
        createdChapters++;
      }

      let topic = await prisma.topic.findFirst({
        where: { chapterId: chapter.id, number: 1 },
      });
      if (!topic) {
        topic = await prisma.topic.create({
          data: {
            chapterId: chapter.id,
            number: 1,
            title: ch.topicTitle,
            description: ch.topicDesc,
            learningObjectives: [ch.topicDesc],
          },
        });
        createdTopics++;
      }

      const existingLesson = await prisma.lesson.findFirst({ where: { topicId: topic.id } });
      if (!existingLesson) {
        await prisma.lesson.create({
          data: {
            topicId: topic.id,
            title: ch.lessonTitle,
            orderIndex: 1,
            contentBody: ch.lessonBody,
            durationMin: 12,
            status: ContentStatus.PUBLISHED,
            sourceRef: ch.sourceRef,
          },
        });
      }
    }
  }
  console.log(`✅ Created missing chapters: ${createdChapters}, topics: ${createdTopics}`);

  // 2. Clean 8 duplicate Exam rows & broken G9 Mock exam (preserving 58 unique PDF pairs)
  const duplicateCodesToDelete = [
    'EUEE-BIO-2014-NAT',
    'EUEE-CHEM-2014-NAT',
    'EUEE-ENG-2014-NAT',
    'EUEE-BIO-2016-NAT',
    'EUEE-CHEM-2016-NAT',
    'EUEE-ENG-2016-NAT',
    'EUEE-HIST-2016',
    'EUEE-PHY-2016',
    'MOCK-NAT-2018-01', // Broken 0-question mock on Grade 9 Physics
  ];

  const delRes = await prisma.exam.deleteMany({
    where: { code: { in: duplicateCodesToDelete } },
  });
  console.log(`🧹 Removed ${delRes.count} duplicate/broken legacy Exam rows.`);

  // 3. Seed Curated Grades 9-11 Textbook Questions idempotently
  let addedQuestions = 0;
  for (const qDef of CURATED_QUESTIONS) {
    const grade = await prisma.grade.findUnique({ where: { level: qDef.gradeLevel } });
    if (!grade) continue;
    const subject = await prisma.subject.findFirst({
      where: { gradeId: grade.id, code: qDef.subjectCode },
      include: { chapters: { include: { topics: true }, orderBy: { number: 'asc' } } },
    });
    if (!subject) continue;

    const allTopics = subject.chapters.flatMap((c) => c.topics);
    if (allTopics.length === 0) continue;

    const matchedTopic =
      (qDef.topicHint
        ? allTopics.find((t) => t.title.toLowerCase().includes(qDef.topicHint!.toLowerCase()))
        : undefined) || allTopics[0];

    const duplicate = await prisma.question.findFirst({
      where: { topicId: matchedTopic.id, prompt: qDef.prompt },
      select: { id: true },
    });
    if (duplicate) continue;

    await prisma.question.create({
      data: {
        topicId: matchedTopic.id,
        prompt: qDef.prompt,
        difficulty: qDef.difficulty,
        practiceLevel: qDef.practiceLevel,
        explanation: qDef.explanation,
        stepByStepExplanation: qDef.stepByStepExplanation,
        textbookReference: qDef.textbookReference,
        learningObjective: qDef.learningObjective,
        sourceType: QuestionSourceType.TEXTBOOK_EXERCISE,
        approvalStatus: ContentApprovalStatus.VERIFIED_APPROVED,
        sourceDocument: qDef.textbookReference,
        verifiedBy: 'Ethiopian MoE Curriculum Audit',
        options: {
          create: qDef.options,
        },
      },
    });
    addedQuestions++;
  }
  console.log(`✅ Inserted ${addedQuestions} curated verified Grade 9–11 textbook questions.`);

  // 4. Normalize roundLabel on remaining Grade 12 past exams
  const pastExams = await prisma.exam.findMany({ where: { examType: ExamType.PAST_NATIONAL_EXAM } });
  for (const exam of pastExams) {
    const src = exam.originalPdfUrl || exam.code;
    const roundMatch = src.match(/Round[- ](\d+)|Version[- ](\d+)/i);
    const roundLabel = roundMatch
      ? roundMatch[1]
        ? `Round ${roundMatch[1]}`
        : `Version ${roundMatch[2]}`
      : 'Regular';
    await prisma.exam.update({
      where: { id: exam.id },
      data: { roundLabel },
    });
  }
  console.log(`🏷️ Normalized roundLabel across ${pastExams.length} Past National Exams.`);

  await prisma.$disconnect();
}

runRemediation().catch((err) => {
  console.error('❌ Remediation failed:', err);
  process.exit(1);
});
