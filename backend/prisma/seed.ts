// Seed script for Ethiopian Curriculum (Grades 9-12)
// Aligned with Eduvanta Charter §9.2 - §9.4

import { PrismaClient, StreamType, ContentStatus, DifficultyLevel } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting Eduvanta Curriculum Database Seeding...');

  // 1. Clear existing curriculum data in proper dependency order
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
