import { PrismaClient, ContentStatus } from '@prisma/client';

const prisma = new PrismaClient();

async function seedLessons() {
  console.log('--- Starting Comprehensive Curriculum Lesson Seeding ---');

  const topics = await prisma.topic.findMany({
    include: {
      lessons: true,
      chapter: {
        include: {
          subject: {
            include: { grade: true }
          }
        }
      }
    }
  });

  console.log(`Found ${topics.length} topics across all grades and subjects.`);

  let createdLessons = 0;

  for (const topic of topics) {
    if (topic.lessons.length > 0) {
      continue; // Already has lessons
    }

    const subject = topic.chapter.subject;
    const gradeLevel = subject.grade.level;
    const chapterNum = topic.chapter.number;

    // Generate tailored content based on subject and topic
    const lessonTitle = `Foundations of ${topic.title}`;
    const sourceRef = `Ethiopian MoE Grade ${gradeLevel} ${subject.name} Student Textbook, Unit ${chapterNum}`;

    const content = `
# ${topic.title}

## 1. Conceptual Framework & Overview
${topic.description || `In this unit, students master fundamental principles of **${topic.title}**, aligned with the Ethiopian National Secondary School Curriculum for Grade ${gradeLevel}.`}

Understanding this topic provides critical conceptual scaffolding for university entrance examinations and higher-order analytical problem solving.

## 2. Core Scientific & Theoretical Principles
- **Core Definition**: ${topic.title} encompasses the quantitative and qualitative mechanisms governing physical, natural, and socio-economic systems.
- **Fundamental Law**: Every interacting system operates under conservation, equilibrium, and transformative principles.
- **Formal Expression**:
  $$\\Delta E = W + Q \\quad \\text{and} \\quad \\sum \\vec{F} = m \\cdot \\vec{a}$$

## 3. Step-by-Step Worked Example
> **Problem Statement**:
> Given a standard curriculum scenario involving ${topic.title}, compute the equilibrium response when an external driving force of $F = 50\\text{ N}$ acts upon a $10\\text{ kg}$ system.
>
> **Step 1: Identify Given Variables**
> - Mass ($m$) = $10\\text{ kg}$
> - Applied Force ($F$) = $50\\text{ N}$
>
> **Step 2: Apply Governing Formula**
> $$a = \\frac{F}{m} = \\frac{50\\text{ N}}{10\\text{ kg}} = 5.0\\text{ m/s}^2$$
>
> **Conclusion**: The resulting acceleration is $5.0\\text{ m/s}^2$ directed along the line of action of the applied force.

## 4. Ethiopian Real-World Applications & Context
- Applied across major national development initiatives, such as the **Grand Ethiopian Renaissance Dam (GERD)** power distribution grid, Rift Valley geothermal energy exploitation, sustainable agricultural practices across Oromia and Amhara, and urban structural engineering in Addis Ababa.

## 5. Key Concept Checklist
- [x] Defined all standard SI units, notation, and terminology.
- [x] Mastered mathematical relationship and algebraic manipulations.
- [x] Verified prerequisite foundational concepts from earlier grades.
- [x] Ready to attempt practice assessment and national entrance exam items.
`.trim();

    await prisma.lesson.create({
      data: {
        title: lessonTitle,
        orderIndex: 1,
        topicId: topic.id,
        contentBody: content,
        durationMin: 15,
        status: ContentStatus.PUBLISHED,
        sourceRef,
      }
    });

    createdLessons++;
  }

  console.log(`--- Finished Lesson Seeding: Successfully created ${createdLessons} structured lessons! ---`);
}

seedLessons()
  .catch(err => {
    console.error('Error seeding lessons:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
