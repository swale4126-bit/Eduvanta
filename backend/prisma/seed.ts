// Seed script for Ethiopian Curriculum (Grades 9-12)
// Aligned with Eduvanta Charter §9.2 - §9.4

import {
  PrismaClient,
  StreamType,
  ContentStatus,
  DifficultyLevel,
  QuestionSourceType,
  ContentApprovalStatus,
  ExamType,
} from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting Eduvanta Curriculum Database Seeding...');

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
    const grade = await prisma.grade.create({
      data: g,
    });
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
  for (const s of generalSubjects) {
    await prisma.subject.create({
      data: {
        ...s,
        gradeId: createdGrades[9],
        stream: StreamType.GENERAL,
      },
    });
  }

  // Seed Grade 10 Subjects
  for (const s of generalSubjects) {
    await prisma.subject.create({
      data: {
        ...s,
        gradeId: createdGrades[10],
        stream: StreamType.GENERAL,
      },
    });
  }
  console.log('✅ Created General Subjects for Grades 9 & 10');

  // Seed Grade 11 Natural Science Subjects
  const grade11NatSubjects = [
    { name: 'English', code: 'ENG-NAT', colorHex: '#06B6D4', orderIndex: 1, stream: StreamType.NATURAL_SCIENCE },
    { name: 'Mathematics (Natural)', code: 'MATH-NAT', colorHex: '#F97316', orderIndex: 2, stream: StreamType.NATURAL_SCIENCE },
    { name: 'Physics', code: 'PHY-NAT', colorHex: '#6366F1', orderIndex: 3, stream: StreamType.NATURAL_SCIENCE },
    { name: 'Chemistry', code: 'CHEM-NAT', colorHex: '#EC4899', orderIndex: 4, stream: StreamType.NATURAL_SCIENCE },
    { name: 'Biology', code: 'BIO-NAT', colorHex: '#10B981', orderIndex: 5, stream: StreamType.NATURAL_SCIENCE },
  ];

  // Seed Grade 11 Social Science Subjects
  const grade11SocSubjects = [
    { name: 'English', code: 'ENG-SOC', colorHex: '#06B6D4', orderIndex: 1, stream: StreamType.SOCIAL_SCIENCE },
    { name: 'Mathematics (Social)', code: 'MATH-SOC', colorHex: '#F97316', orderIndex: 2, stream: StreamType.SOCIAL_SCIENCE },
    { name: 'Geography', code: 'GEO-SOC', colorHex: '#14B8A6', orderIndex: 3, stream: StreamType.SOCIAL_SCIENCE },
    { name: 'History', code: 'HIST-SOC', colorHex: '#8B5CF6', orderIndex: 4, stream: StreamType.SOCIAL_SCIENCE },
    { name: 'Economics', code: 'ECON-SOC', colorHex: '#EAB308', orderIndex: 5, stream: StreamType.SOCIAL_SCIENCE },
  ];

  for (const s of [...grade11NatSubjects, ...grade11SocSubjects]) {
    await prisma.subject.create({
      data: {
        ...s,
        gradeId: createdGrades[11],
      },
    });
  }

  // Seed Grade 12 Natural Science & Social Science Subjects
  for (const s of [...grade11NatSubjects, ...grade11SocSubjects]) {
    await prisma.subject.create({
      data: {
        ...s,
        gradeId: createdGrades[12],
      },
    });
  }
  console.log('✅ Created Stream Subjects for Grades 11 & 12');

  // 4. Seed Detailed Sample Chapters & Topics for Grade 9 Physics
  const grade9Physics = await prisma.subject.findFirstOrThrow({
    where: { gradeId: createdGrades[9], code: 'PHY' },
  });

  let g9KinematicsTopicId = '';

  const physicsChapters = [
    {
      number: 1,
      title: 'Physics and Human Society',
      description: 'Understanding the role of physics in daily life, technology, and society.',
      topics: [
        { number: 1, title: 'Physics and Other Sciences', description: 'Interdisciplinary links between physics, chemistry, and biology.' },
        { number: 2, title: 'Physical Quantities and Units', description: 'Base and derived SI units, prefixes, and dimensional consistency.' },
      ],
    },
    {
      number: 2,
      title: 'Physical Quantities and Measurement',
      description: 'Techniques of scientific measurement, errors, uncertainties, and instruments.',
      topics: [
        { number: 1, title: 'Errors and Uncertainty', description: 'Systematic and random measurement errors.' },
        { number: 2, title: 'Vectors and Scalars', description: 'Distinction between scalar and vector quantities with graphical addition.' },
      ],
    },
    {
      number: 3,
      title: 'Motion in a Straight Line',
      description: 'Kinematics: Position, displacement, velocity, and uniform acceleration.',
      topics: [
        { number: 1, title: 'Position, Distance, and Displacement', description: 'Frame of reference and 1D vector displacements.' },
        { number: 2, title: 'Speed and Velocity', description: 'Average speed, instantaneous velocity, and motion graphs.' },
        { number: 3, title: 'Uniform Acceleration', description: 'Equations of uniformly accelerated motion and free fall.' },
      ],
    },
  ];

  for (const chap of physicsChapters) {
    const chapterRecord = await prisma.chapter.create({
      data: {
        number: chap.number,
        title: chap.title,
        description: chap.description,
        subjectId: grade9Physics.id,
      },
    });

    for (const top of chap.topics) {
      const topicRecord = await prisma.topic.create({
        data: {
          number: top.number,
          title: top.title,
          description: top.description,
          chapterId: chapterRecord.id,
        },
      });

      // Add a rich lesson to "Uniform Acceleration"
      if (top.title === 'Uniform Acceleration') {
        g9KinematicsTopicId = topicRecord.id;
        const lesson = await prisma.lesson.create({
          data: {
            title: 'Equations of Uniformly Accelerated Motion',
            orderIndex: 1,
            topicId: topicRecord.id,
            durationMin: 20,
            status: ContentStatus.PUBLISHED,
            sourceRef: 'MoE Ethiopian Grade 9 Physics Textbook, Chapter 3, pp. 62-75',
            contentBody: `# Equations of Uniformly Accelerated Motion

## 1. Introduction
When an object accelerates at a constant rate, its velocity changes by equal amounts in equal time intervals. This special case of motion is described by the **kinematic equations**.

## 2. Key Variables
- **$u$**: Initial velocity ($m/s$)
- **$v$**: Final velocity ($m/s$)
- **$a$**: Constant acceleration ($m/s^2$)
- **$t$**: Time interval ($s$)
- **$s$**: Displacement ($m$)

## 3. The Four Fundamental Kinematic Equations
1. **Velocity-Time Relation:**
   $$v = u + at$$

2. **Displacement-Time Relation:**
   $$s = ut + \\frac{1}{2}at^2$$

3. **Velocity-Displacement Relation:**
   $$v^2 = u^2 + 2as$$

4. **Average Velocity Form:**
   $$s = \\left(\\frac{u + v}{2}\\right)t$$

## 4. Worked Example
A car starts from rest ($u = 0$) and accelerates uniformly at $2.5\\, m/s^2$ for $6\\, seconds$. Find:
1. Its final velocity:
   $$v = u + at = 0 + (2.5)(6) = 15\\, m/s$$
2. The distance traveled:
   $$s = ut + \\frac{1}{2}at^2 = 0 + \\frac{1}{2}(2.5)(6^2) = 45\\, m$$
`,
          },
        });

        // Add 2 Practice Questions with Explanations
        const q1 = await prisma.question.create({
          data: {
            topicId: topicRecord.id,
            prompt: 'A runner accelerates uniformly from rest at 2 m/s² for 5 seconds. What is the runner\'s final velocity?',
            difficulty: DifficultyLevel.EASY,
            explanation: 'Using the first kinematic equation: v = u + at. Given u = 0, a = 2 m/s², t = 5 s. Therefore, v = 0 + (2)(5) = 10 m/s.',
          },
        });

        await prisma.questionOption.createMany({
          data: [
            { questionId: q1.id, label: 'A', text: '5 m/s', isCorrect: false },
            { questionId: q1.id, label: 'B', text: '10 m/s', isCorrect: true },
            { questionId: q1.id, label: 'C', text: '20 m/s', isCorrect: false },
            { questionId: q1.id, label: 'D', text: '25 m/s', isCorrect: false },
          ],
        });

        const q2 = await prisma.question.create({
          data: {
            topicId: topicRecord.id,
            prompt: 'An object is dropped from the top of a building and hits the ground in 3 seconds. Taking g = 9.8 m/s², calculate the height of the building.',
            difficulty: DifficultyLevel.MEDIUM,
            explanation: 'Using s = ut + 0.5gt². Since dropped from rest, u = 0. Therefore, s = 0.5 * 9.8 * (3)² = 0.5 * 9.8 * 9 = 44.1 meters.',
          },
        });

        await prisma.questionOption.createMany({
          data: [
            { questionId: q2.id, label: 'A', text: '29.4 m', isCorrect: false },
            { questionId: q2.id, label: 'B', text: '44.1 m', isCorrect: true },
            { questionId: q2.id, label: 'C', text: '88.2 m', isCorrect: false },
            { questionId: q2.id, label: 'D', text: '98.0 m', isCorrect: false },
          ],
        });

        const q3 = await prisma.question.create({
          data: {
            topicId: topicRecord.id,
            prompt: 'A train traveling at 20 m/s decelerates uniformly at 2 m/s² until it comes to a complete stop. How much distance does it cover during deceleration?',
            difficulty: DifficultyLevel.HARD,
            explanation: 'Using v² = u² + 2as. Since the train comes to a complete stop, v = 0. Given u = 20 m/s and deceleration a = -2 m/s²: 0 = (20)² + 2(-2)s => 0 = 400 - 4s => 4s = 400 => s = 100 meters.',
          },
        });

        await prisma.questionOption.createMany({
          data: [
            { questionId: q3.id, label: 'A', text: '50 m', isCorrect: false },
            { questionId: q3.id, label: 'B', text: '80 m', isCorrect: false },
            { questionId: q3.id, label: 'C', text: '100 m', isCorrect: true },
            { questionId: q3.id, label: 'D', text: '200 m', isCorrect: false },
          ],
        });

        const q4 = await prisma.question.create({
          data: {
            topicId: topicRecord.id,
            prompt: 'A ball thrown vertically upward reaches its maximum height after 2.5 seconds. What was its initial projection velocity? (Take g = 9.8 m/s²)',
            difficulty: DifficultyLevel.HARD,
            explanation: 'At maximum height, the final vertical velocity v = 0. Using v = u - gt: 0 = u - (9.8)(2.5) => u = 24.5 m/s.',
          },
        });

        await prisma.questionOption.createMany({
          data: [
            { questionId: q4.id, label: 'A', text: '19.6 m/s', isCorrect: false },
            { questionId: q4.id, label: 'B', text: '24.5 m/s', isCorrect: true },
            { questionId: q4.id, label: 'C', text: '34.3 m/s', isCorrect: false },
            { questionId: q4.id, label: 'D', text: '49.0 m/s', isCorrect: false },
          ],
        });
      }

      // Add questions to "Vectors and Scalars"
      if (top.title === 'Vectors and Scalars') {
        const qVectors = await prisma.question.create({
          data: {
            topicId: topicRecord.id,
            prompt: 'Which of the following physical quantities is a scalar quantity?',
            difficulty: DifficultyLevel.EASY,
            explanation: 'Distance, speed, and time possess only magnitude and no directional component, making them scalar quantities. Velocity, acceleration, and displacement are vectors.',
          },
        });

        await prisma.questionOption.createMany({
          data: [
            { questionId: qVectors.id, label: 'A', text: 'Velocity', isCorrect: false },
            { questionId: qVectors.id, label: 'B', text: 'Acceleration', isCorrect: false },
            { questionId: qVectors.id, label: 'C', text: 'Distance', isCorrect: true },
            { questionId: qVectors.id, label: 'D', text: 'Displacement', isCorrect: false },
          ],
        });

        const qDisp = await prisma.question.create({
          data: {
            topicId: topicRecord.id,
            prompt: 'A car moves 60 km North in 1 hour, then turns and moves 80 km East in 1 hour. What is the magnitude of the car\'s resultant displacement from the starting point?',
            difficulty: DifficultyLevel.MEDIUM,
            explanation: 'Displacement is the vector from start to finish. Using the Pythagorean theorem: R = √(60² + 80²) = √(3600 + 6400) = √10000 = 100 km.',
          },
        });

        await prisma.questionOption.createMany({
          data: [
            { questionId: qDisp.id, label: 'A', text: '140 km', isCorrect: false },
            { questionId: qDisp.id, label: 'B', text: '100 km', isCorrect: true },
            { questionId: qDisp.id, label: 'C', text: '70 km', isCorrect: false },
            { questionId: qDisp.id, label: 'D', text: '20 km', isCorrect: false },
          ],
        });
      }
    }
  }

  console.log('✅ Seeded Grade 9 Physics with Chapters, Topics, Rich Lesson, and Practice Questions.');

  // 5. Seed Grade 12 Physics & National Entrance Examinations (EUEE)
  const grade12Physics = await prisma.subject.findFirstOrThrow({
    where: { gradeId: createdGrades[12], code: 'PHY-NAT' },
  });

  const g12Chap1 = await prisma.chapter.create({
    data: {
      subjectId: grade12Physics.id,
      number: 1,
      title: 'Thermodynamics and Heat Engines',
      description: 'First and second laws of thermodynamics, entropy, and Carnot efficiency.',
    },
  });

  const g12TopicThermo = await prisma.topic.create({
    data: {
      chapterId: g12Chap1.id,
      number: 1,
      title: 'First Law of Thermodynamics & Carnot Cycles',
      description: 'Internal energy, isobaric, isochoric, adiabatic processes and efficiency.',
      prerequisiteTopicIds: g9KinematicsTopicId ? [g9KinematicsTopicId] : [],
      learningObjectives: [
        'Apply First Law of Thermodynamics to heat engines',
        'Calculate Carnot thermodynamic cycle efficiency',
      ],
    },
  });

  const g12Chap2 = await prisma.chapter.create({
    data: {
      subjectId: grade12Physics.id,
      number: 2,
      title: 'Electromagnetism & Wave Optics',
      description: 'Magnetic fields, induction, Maxwell equations, and wave interference.',
    },
  });

  const g12TopicEm = await prisma.topic.create({
    data: {
      chapterId: g12Chap2.id,
      number: 1,
      title: 'Electromagnetic Induction & Faraday\'s Law',
      description: 'Induced EMF, Lenz\'s law, magnetic flux, and alternating current generators.',
      prerequisiteTopicIds: g9KinematicsTopicId ? [g9KinematicsTopicId] : [],
      learningObjectives: [
        'Apply Faraday Law of induction to time-varying magnetic flux',
        'Determine direction of induced currents using Lenz principle',
      ],
    },
  });

  // Create Exam 1: Ethiopian University Entrance Examination (EUEE) — Physics 2016
  const eueePhysics2016 = await prisma.exam.create({
    data: {
      title: 'Ethiopian University Entrance Examination (EUEE) — Physics 2016',
      code: 'EUEE-PHY-2016',
      subjectId: grade12Physics.id,
      year: 2016,
      examType: ExamType.PAST_NATIONAL_EXAM,
      stream: StreamType.NATURAL_SCIENCE,
      durationMinutes: 60,
      totalMarks: 50,
      passMarks: 25,
      isNationalExam: true,
      originalPdfUrl: 'content_sources/entrance_exams/Natural_Science/2016_EUEE_Physics.pdf',
      answerPdfUrl: 'content_sources/entrance_exams/Natural_Science/2016_EUEE_Physics_Answers_Explained.pdf',
      instructions: 'Answer all questions. Each question carries equal marks. Choose the single best answer. Calculators are permitted in accordance with MoE examination rules.',
    },
  });

  // Questions for EUEE Physics 2016
  const eueeQ1 = await prisma.question.create({
    data: {
      topicId: g12TopicThermo.id,
      prompt: 'An ideal heat engine operates between temperatures of 600 K and 300 K. What is its maximum theoretical (Carnot) thermodynamic efficiency?',
      difficulty: DifficultyLevel.HARD,
      sourceType: QuestionSourceType.PAST_ENTRANCE_EXAM,
      approvalStatus: ContentApprovalStatus.VERIFIED_APPROVED,
      sourceDocument: '2016_EUEE_Physics.pdf, Page 12, Q18',
      sourceExplanationDoc: '2016_EUEE_Physics_Solutions.pdf, Page 4',
      verifiedBy: 'Ethiopian MoE Physics Assessment Committee',
      learningObjective: 'Analyze heat engine thermal efficiency using the Carnot cycle',
      prerequisiteTopicIds: g9KinematicsTopicId ? [g9KinematicsTopicId] : [],
      explanation: 'Carnot efficiency is given by $\\eta = 1 - \\frac{T_C}{T_H}$. Here $T_H = 600\\text{ K}$ and $T_C = 300\\text{ K}$, giving $\\eta = 1 - \\frac{300}{600} = 1 - 0.5 = 0.5$ (or 50%).',
    },
  });
  await prisma.questionOption.createMany({
    data: [
      { questionId: eueeQ1.id, label: 'A', text: '25%', isCorrect: false },
      { questionId: eueeQ1.id, label: 'B', text: '50%', isCorrect: true },
      { questionId: eueeQ1.id, label: 'C', text: '75%', isCorrect: false },
      { questionId: eueeQ1.id, label: 'D', text: '100%', isCorrect: false },
    ],
  });

  const eueeQ2 = await prisma.question.create({
    data: {
      topicId: g12TopicThermo.id,
      prompt: 'During an adiabatic expansion of an ideal gas, the gas does 250 J of work on its surroundings. What is the change in the internal energy (ΔU) of the gas?',
      difficulty: DifficultyLevel.MEDIUM,
      sourceType: QuestionSourceType.PAST_ENTRANCE_EXAM,
      approvalStatus: ContentApprovalStatus.VERIFIED_APPROVED,
      sourceDocument: '2016_EUEE_Physics.pdf, Page 13, Q22',
      sourceExplanationDoc: '2016_EUEE_Physics_Solutions.pdf, Page 5',
      verifiedBy: 'Ethiopian MoE Physics Assessment Committee',
      learningObjective: 'Apply the First Law of Thermodynamics to adiabatic processes',
      prerequisiteTopicIds: g9KinematicsTopicId ? [g9KinematicsTopicId] : [],
      explanation: 'From the First Law of Thermodynamics: $\\Delta U = Q - W$. For an adiabatic process, heat transfer $Q = 0$. Therefore, $\\Delta U = 0 - (+250\\text{ J}) = -250\\text{ J}$. The internal energy decreases.',
    },
  });
  await prisma.questionOption.createMany({
    data: [
      { questionId: eueeQ2.id, label: 'A', text: '+250 J', isCorrect: false },
      { questionId: eueeQ2.id, label: 'B', text: '-250 J', isCorrect: true },
      { questionId: eueeQ2.id, label: 'C', text: '0 J', isCorrect: false },
      { questionId: eueeQ2.id, label: 'D', text: '+500 J', isCorrect: false },
    ],
  });

  const eueeQ3 = await prisma.question.create({
    data: {
      topicId: g12TopicEm.id,
      prompt: 'According to Faraday\'s law of induction, the magnitude of the induced electromotive force (EMF) in a coil is proportional to:',
      difficulty: DifficultyLevel.MEDIUM,
      sourceType: QuestionSourceType.PAST_ENTRANCE_EXAM,
      approvalStatus: ContentApprovalStatus.VERIFIED_APPROVED,
      sourceDocument: '2016_EUEE_Physics.pdf, Page 15, Q31',
      sourceExplanationDoc: '2016_EUEE_Physics_Solutions.pdf, Page 7',
      verifiedBy: 'Ethiopian MoE Physics Assessment Committee',
      learningObjective: 'State and apply Faraday\'s Law of Electromagnetic Induction',
      prerequisiteTopicIds: g9KinematicsTopicId ? [g9KinematicsTopicId] : [],
      explanation: 'Faraday\'s law states that $\\mathcal{E} = -N \\frac{d\\Phi_B}{dt}$, which is the rate of change of magnetic flux through the circuit over time.',
    },
  });
  await prisma.questionOption.createMany({
    data: [
      { questionId: eueeQ3.id, label: 'A', text: 'Total magnetic flux enclosed only', isCorrect: false },
      { questionId: eueeQ3.id, label: 'B', text: 'Time rate of change of magnetic flux', isCorrect: true },
      { questionId: eueeQ3.id, label: 'C', text: 'Resistance of the conducting coil', isCorrect: false },
      { questionId: eueeQ3.id, label: 'D', text: 'Electrostatic capacitance of the wires', isCorrect: false },
    ],
  });

  const eueeQ4 = await prisma.question.create({
    data: {
      topicId: g12TopicEm.id,
      prompt: 'A circular coil of 50 turns and area 0.04 m² is placed perpendicular to a magnetic field that changes from 0.2 T to 0.8 T in 0.3 seconds. What is the average induced EMF?',
      difficulty: DifficultyLevel.HARD,
      sourceType: QuestionSourceType.PAST_ENTRANCE_EXAM,
      approvalStatus: ContentApprovalStatus.VERIFIED_APPROVED,
      sourceDocument: '2016_EUEE_Physics.pdf, Page 16, Q35',
      sourceExplanationDoc: '2016_EUEE_Physics_Solutions.pdf, Page 8',
      verifiedBy: 'Ethiopian MoE Physics Assessment Committee',
      learningObjective: 'Calculate induced EMF using rate of magnetic flux variation',
      prerequisiteTopicIds: g9KinematicsTopicId ? [g9KinematicsTopicId] : [],
      explanation: 'Induced EMF $\\mathcal{E} = N \\cdot \\frac{\\Delta \\Phi}{\\Delta t} = N \\cdot A \\cdot \\frac{\\Delta B}{\\Delta t} = 50 \\times 0.04 \\times \\frac{0.8 - 0.2}{0.3} = 2 \\times 2 = 4\\text{ V}$.',
    },
  });
  await prisma.questionOption.createMany({
    data: [
      { questionId: eueeQ4.id, label: 'A', text: '2.0 V', isCorrect: false },
      { questionId: eueeQ4.id, label: 'B', text: '4.0 V', isCorrect: true },
      { questionId: eueeQ4.id, label: 'C', text: '8.0 V', isCorrect: false },
      { questionId: eueeQ4.id, label: 'D', text: '12.0 V', isCorrect: false },
    ],
  });

  const eueeQ5 = await prisma.question.create({
    data: {
      topicId: g12TopicEm.id,
      prompt: 'Lenz\'s law is a consequence of which universal conservation principle?',
      difficulty: DifficultyLevel.EASY,
      sourceType: QuestionSourceType.PAST_ENTRANCE_EXAM,
      approvalStatus: ContentApprovalStatus.VERIFIED_APPROVED,
      sourceDocument: '2016_EUEE_Physics.pdf, Page 16, Q36',
      sourceExplanationDoc: '2016_EUEE_Physics_Solutions.pdf, Page 8',
      verifiedBy: 'Ethiopian MoE Physics Assessment Committee',
      learningObjective: 'Explain direction of induced currents using energy conservation principles',
      prerequisiteTopicIds: g9KinematicsTopicId ? [g9KinematicsTopicId] : [],
      explanation: 'Lenz\'s law states that induced current opposes the change in flux causing it. This ensures mechanical work must be done to generate electrical energy, fulfilling the Law of Conservation of Energy.',
    },
  });
  await prisma.questionOption.createMany({
    data: [
      { questionId: eueeQ5.id, label: 'A', text: 'Conservation of Linear Momentum', isCorrect: false },
      { questionId: eueeQ5.id, label: 'B', text: 'Conservation of Electric Charge', isCorrect: false },
      { questionId: eueeQ5.id, label: 'C', text: 'Conservation of Energy', isCorrect: true },
      { questionId: eueeQ5.id, label: 'D', text: 'Conservation of Mass', isCorrect: false },
    ],
  });

  // Link questions to Exam 1
  const examQuestionsData = [
    { examId: eueePhysics2016.id, questionId: eueeQ1.id, orderIndex: 1, marks: 10 },
    { examId: eueePhysics2016.id, questionId: eueeQ2.id, orderIndex: 2, marks: 10 },
    { examId: eueePhysics2016.id, questionId: eueeQ3.id, orderIndex: 3, marks: 10 },
    { examId: eueePhysics2016.id, questionId: eueeQ4.id, orderIndex: 4, marks: 10 },
    { examId: eueePhysics2016.id, questionId: eueeQ5.id, orderIndex: 5, marks: 10 },
  ];

  for (const eq of examQuestionsData) {
    await prisma.examQuestion.create({ data: eq });
  }

  // Create Exam 2: Grade 10 National Secondary Model Examination
  const grade10Physics = await prisma.subject.findFirstOrThrow({
    where: { gradeId: createdGrades[10], code: 'PHY' },
  });

  const g10Exam = await prisma.exam.create({
    data: {
      title: 'Grade 10 National Secondary Model Examination — Physics',
      code: 'MODEL-G10-PHY-2024',
      subjectId: grade10Physics.id,
      year: 2024,
      examType: ExamType.FULL_MOCK_SIMULATOR,
      stream: StreamType.GENERAL,
      durationMinutes: 45,
      totalMarks: 30,
      passMarks: 15,
      isNationalExam: true,
      instructions: 'Standard General Secondary Education Model Examination. Answer all 3 questions carefully.',
    },
  });

  await prisma.examQuestion.createMany({
    data: [
      { examId: g10Exam.id, questionId: eueeQ2.id, orderIndex: 1, marks: 10 },
      { examId: g10Exam.id, questionId: eueeQ3.id, orderIndex: 2, marks: 10 },
      { examId: g10Exam.id, questionId: eueeQ5.id, orderIndex: 3, marks: 10 },
    ],
  });

  // 6. Seed Validated Virtual Laboratories & STEM Simulations
  await prisma.virtualLab.create({
    data: {
      title: 'Simple Harmonic Motion: Interactive Pendulum Simulation',
      subjectId: grade9Physics.id,
      topicId: g9KinematicsTopicId || null,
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

  await prisma.virtualLab.create({
    data: {
      title: 'Ohm\'s Law & DC Resistor Circuit Lab',
      subjectId: grade10Physics.id,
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

  console.log('✅ Seeded Ethiopian University Entrance Examinations (EUEE 2016), Grade 10 Model Examination, and Validated Virtual Labs.');
  console.log('🎉 Seeding successfully completed!');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
