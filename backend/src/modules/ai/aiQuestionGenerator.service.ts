// AI Question Generator Service — Curriculum & Historical Entrance Exam Grounded Question Synthesis
// Module: AI Question Generation & Review Pipeline (Requirement §5)

import { GoogleGenAI } from '@google/genai';
import { env } from '../../config/env.js';
import { prisma } from '../../config/prisma.js';
import {
  DifficultyLevel,
  PracticeStyleLevel,
  QuestionSourceType,
  ContentApprovalStatus,
  StreamType,
} from '@prisma/client';

export interface GenerateQuestionsRequest {
  topicId: string;
  count?: number;
  difficulty?: DifficultyLevel;
  practiceLevel?: PracticeStyleLevel;
  autoApprove?: boolean;
  reviewerName?: string;
}

export interface GeneratedQuestionItem {
  prompt: string;
  difficulty: DifficultyLevel;
  practiceLevel?: PracticeStyleLevel;
  learningObjective: string;
  sourceReference: string;
  explanation: string;
  stepByStepExplanation?: string;
  textbookReference?: string;
  options: {
    label: string;
    text: string;
    isCorrect: boolean;
  }[];
  prerequisiteTopicIds?: string[];
}

export class AiQuestionGeneratorService {
  private genAiClient: GoogleGenAI | null = null;

  constructor() {
    if (env.GEMINI_API_KEY && env.GEMINI_API_KEY.trim() !== '') {
      try {
        this.genAiClient = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
      } catch (err) {
        console.warn('⚠️ Unable to initialize GoogleGenAI client in AiQuestionGeneratorService:', err);
      }
    }
  }

  /**
   * Generates curriculum-grounded, novel questions for a given topic
   * using both textbook competencies and historical entrance exam patterns.
   */
  async generateQuestionsForTopic(req: GenerateQuestionsRequest) {
    const { topicId, count = 3, difficulty, practiceLevel, autoApprove = false, reviewerName } = req;

    // 1. Fetch comprehensive curriculum context
    const topic = await prisma.topic.findUnique({
      where: { id: topicId },
      include: {
        chapter: {
          include: {
            subject: {
              include: {
                grade: true,
              },
            },
          },
        },
      },
    });

    if (!topic) {
      throw new Error(`Topic with ID ${topicId} not found.`);
    }

    const chapter = topic.chapter;
    const subject = chapter.subject;
    const grade = subject.grade;

    // 2. Sample historical entrance exam questions from same subject/topic to capture cognitive patterns
    const historicalSampleQuestions = await prisma.question.findMany({
      where: {
        topicId: topic.id,
        sourceType: QuestionSourceType.PAST_ENTRANCE_EXAM,
      },
      take: 2,
      include: {
        options: true,
      },
    });

    // 3. Generate raw questions (via Gemini or curriculum fallback)
    let generatedItems: GeneratedQuestionItem[] = [];

    if (this.genAiClient && env.GEMINI_API_KEY && env.GEMINI_API_KEY.trim() !== '') {
      try {
        generatedItems = await this.generateWithGemini({
          gradeLevel: grade.level,
          subjectName: subject.name,
          subjectCode: subject.code,
          stream: subject.stream,
          chapterTitle: chapter.title,
          topicTitle: topic.title,
          learningObjectives: topic.learningObjectives || [],
          prerequisiteTopicIds: topic.prerequisiteTopicIds || [],
          historicalSamples: historicalSampleQuestions,
          count,
          targetDifficulty: difficulty,
        });
      } catch (err: any) {
        console.warn('⚠️ Gemini generation error, using curriculum fallback generator:', err?.message || err);
        generatedItems = this.generateFallbackQuestions({
          gradeLevel: grade.level,
          subjectName: subject.name,
          chapterTitle: chapter.title,
          topicTitle: topic.title,
          count,
          targetDifficulty: difficulty,
        });
      }
    } else {
      generatedItems = this.generateFallbackQuestions({
        gradeLevel: grade.level,
        subjectName: subject.name,
        chapterTitle: chapter.title,
        topicTitle: topic.title,
        count,
        targetDifficulty: difficulty,
      });
    }

    // 4. Persist to Database with Governance Status
    // Strict requirement: Questions enter as PENDING_REVIEW unless explicitly auto-approved by owner
    const approvalStatus = autoApprove
      ? ContentApprovalStatus.VERIFIED_APPROVED
      : ContentApprovalStatus.PENDING_REVIEW;

    const savedQuestions = [];

    for (const item of generatedItems) {
      const resolvedPracticeLevel =
        practiceLevel ||
        item.practiceLevel ||
        (item.difficulty === DifficultyLevel.EASY
          ? PracticeStyleLevel.FOUNDATION
          : item.difficulty === DifficultyLevel.HARD
          ? PracticeStyleLevel.ENTRANCE_STYLE
          : PracticeStyleLevel.APPLICATION);

      const created = await prisma.question.create({
        data: {
          topicId: topic.id,
          prompt: item.prompt,
          difficulty: item.difficulty,
          practiceLevel: resolvedPracticeLevel,
          explanation: item.explanation,
          stepByStepExplanation: item.stepByStepExplanation || item.explanation,
          textbookReference:
            item.textbookReference ||
            `Ethiopian MoE Grade ${grade.level} ${subject.name} • ${chapter.title}`,
          learningObjective: item.learningObjective,
          sourceType: QuestionSourceType.AI_GENERATED,
          approvalStatus,
          sourceDocument: item.sourceReference,
          verifiedBy: autoApprove ? (reviewerName || 'Owner Pre-Approved') : null,
          prerequisiteTopicIds: item.prerequisiteTopicIds || topic.prerequisiteTopicIds || [],
          options: {
            create: item.options.map((opt) => ({
              label: opt.label,
              text: opt.text,
              isCorrect: opt.isCorrect,
            })),
          },
        },
        include: {
          options: {
            orderBy: { label: 'asc' },
          },
        },
      });

      savedQuestions.push(created);
    }

    return {
      topic: {
        id: topic.id,
        title: topic.title,
        chapter: chapter.title,
        subject: subject.name,
        grade: grade.level,
        stream: subject.stream,
      },
      countGenerated: savedQuestions.length,
      approvalStatus,
      isLiveForStudents: approvalStatus === ContentApprovalStatus.VERIFIED_APPROVED,
      questions: savedQuestions,
    };
  }

  /**
   * Gemini 2.5 Flash LLM Question Generator
   */
  private async generateWithGemini(ctx: {
    gradeLevel: number;
    subjectName: string;
    subjectCode: string;
    stream: StreamType;
    chapterTitle: string;
    topicTitle: string;
    learningObjectives: string[];
    prerequisiteTopicIds: string[];
    historicalSamples: any[];
    count: number;
    targetDifficulty?: DifficultyLevel;
  }): Promise<GeneratedQuestionItem[]> {
    if (!this.genAiClient) throw new Error('Gemini client not initialized');

    const sampleText = ctx.historicalSamples.length > 0
      ? ctx.historicalSamples
          .map(
            (q, i) =>
              `Sample Historical Exam Question ${i + 1}:\n` +
              `Prompt: ${q.prompt}\n` +
              `Choices: ${q.options.map((o: any) => `${o.label}: ${o.text}`).join(' | ')}\n` +
              `Explanation: ${q.explanation}\n`
          )
          .join('\n\n')
      : 'No prior sample questions available. Follow standard Ethiopian National Entrance Examination format.';

    const systemInstruction = `You are a Senior Ethiopian Curriculum Specialist and University Entrance Examination (EUEE / ESLCE) Item Writer.
Your task is to generate original, high-quality multiple-choice questions grounded in the official Ethiopian secondary school curriculum textbooks and matching the cognitive difficulty and question styles of historical national entrance examination papers.

CRITICAL RULES:
1. NO DUPLICATION: Do NOT merely copy or quote existing entrance examination or textbook questions with minor cosmetic changes. Formulate entirely NOVEL, ORIGINAL scenarios, numerical parameters, and conceptual applications.
2. ACCURACY: Ensure the single designated correct answer is mathematically, scientifically, or historically indisputable.
3. DISTRACTORS: Craft 3 realistic, plausible distractors reflecting common student misconceptions or calculation traps.
4. EXPLANATION: Provide step-by-step pedagogical derivations using KaTeX notation for all formulas ($...$ inline or $$...$$ display).
5. LEARNING OBJECTIVE: State the explicit curriculum competency assessed.
6. SOURCE CITATION: Format sourceReference as "AI-Generated: Grounded in Ethiopian Grade ${ctx.gradeLevel} ${ctx.subjectName} Textbook Unit '${ctx.chapterTitle}' & EUEE Cognitive Pattern".
7. OUTPUT FORMAT: Respond ONLY with a valid, parseable JSON array of objects. Do not include markdown code block backticks like \`\`\`json or explanatory chat text.`;

    const userPrompt = `Generate exactly ${ctx.count} original multiple-choice questions for:
- Grade: Grade ${ctx.gradeLevel}
- Subject: ${ctx.subjectName} (${ctx.stream})
- Chapter: ${ctx.chapterTitle}
- Topic: ${ctx.topicTitle}
${ctx.learningObjectives.length > 0 ? `- Target Learning Objectives: ${ctx.learningObjectives.join(', ')}` : ''}
${ctx.targetDifficulty ? `- Desired Difficulty: ${ctx.targetDifficulty}` : '- Mix of EASY, MEDIUM, and HARD difficulties'}

Reference historical pattern from Ethiopian entrance exams:
${sampleText}

Return a JSON array of objects with the exact schema:
[
  {
    "prompt": "Question text with KaTeX formulas where appropriate",
    "difficulty": "EASY" | "MEDIUM" | "HARD",
    "learningObjective": "Specific curriculum competency",
    "sourceReference": "AI-Generated: Grounded in Grade ${ctx.gradeLevel} ${ctx.subjectName}...",
    "explanation": "Comprehensive step-by-step solution and explanation of why distractor options are incorrect",
    "options": [
      { "label": "A", "text": "Option text", "isCorrect": boolean },
      { "label": "B", "text": "Option text", "isCorrect": boolean },
      { "label": "C", "text": "Option text", "isCorrect": boolean },
      { "label": "D", "text": "Option text", "isCorrect": boolean }
    ]
  }
]`;

    const response = await this.genAiClient.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
      config: {
        systemInstruction,
        temperature: 0.4,
        maxOutputTokens: 3000,
      },
    });

    const rawText = response.text || '';
    const cleaned = rawText
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();

    const parsed = JSON.parse(cleaned);
    if (!Array.isArray(parsed)) {
      throw new Error('Gemini did not return an array of questions');
    }

    return parsed.map((item) => ({
      prompt: item.prompt,
      difficulty: (item.difficulty as DifficultyLevel) || ctx.targetDifficulty || DifficultyLevel.MEDIUM,
      learningObjective: item.learningObjective || `Evaluate understanding of ${ctx.topicTitle}`,
      sourceReference:
        item.sourceReference ||
        `AI-Generated: Grounded in Ethiopian Grade ${ctx.gradeLevel} ${ctx.subjectName} Textbook & EUEE Patterns`,
      explanation: item.explanation,
      options: item.options.map((o: any) => ({
        label: String(o.label).toUpperCase(),
        text: String(o.text),
        isCorrect: Boolean(o.isCorrect),
      })),
      prerequisiteTopicIds: ctx.prerequisiteTopicIds,
    }));
  }

  /**
   * Deterministic Curriculum Fallback Generator for offline/sandbox environments
   * Generates authentic, syllabus-aligned questions across Ethiopian high school disciplines.
   */
  private generateFallbackQuestions(ctx: {
    gradeLevel: number;
    subjectName: string;
    chapterTitle: string;
    topicTitle: string;
    count: number;
    targetDifficulty?: DifficultyLevel;
  }): GeneratedQuestionItem[] {
    const subject = ctx.subjectName.toLowerCase();
    const questions: GeneratedQuestionItem[] = [];

    if (subject.includes('physic')) {
      // Physics Fallback Questions
      questions.push(
        {
          prompt: `A projectile is launched from the ground at an angle of $30^\\circ$ above the horizontal with an initial velocity of $40\\, m/s$. Assuming air resistance is negligible and $g = 10\\, m/s^2$, what is the maximum vertical height reached by the projectile?`,
          difficulty: DifficultyLevel.MEDIUM,
          learningObjective: 'Calculate the maximum height in two-dimensional projectile motion using kinematic equations.',
          sourceReference: `AI-Generated: Grounded in Ethiopian Grade ${ctx.gradeLevel} Physics Textbook Unit '${ctx.chapterTitle}' & EUEE Motion in 2D Patterns`,
          explanation: `To find maximum height $H_{max}$:\n\n1. Initial vertical velocity component: $$v_{0y} = v_0 \\sin(30^\\circ) = 40 \\times 0.5 = 20\\, m/s$$\n2. At maximum height, the vertical velocity $v_y = 0\\, m/s$.\n3. Using kinematics: $$v_y^2 = v_{0y}^2 - 2g H_{max} \\implies 0 = (20)^2 - 2(10)H_{max}$$\n$$20 H_{max} = 400 \\implies H_{max} = \\frac{400}{20} = 20\\, m$$\n\nTherefore, the maximum height is $20\\, m$.`,
          options: [
            { label: 'A', text: '10 m', isCorrect: false },
            { label: 'B', text: '20 m', isCorrect: true },
            { label: 'C', text: '40 m', isCorrect: false },
            { label: 'D', text: '80 m', isCorrect: false },
          ],
        },
        {
          prompt: `A block of mass $m = 4\\, kg$ is pulled along a frictionless horizontal surface by a constant horizontal force of $12\\, N$. If the block starts from rest, what is its kinetic energy after traveling a distance of $6\\, m$?`,
          difficulty: DifficultyLevel.EASY,
          learningObjective: 'Apply the Work-Energy Theorem to determine kinetic energy of a body under constant force.',
          sourceReference: `AI-Generated: Grounded in Ethiopian Grade ${ctx.gradeLevel} Physics Textbook Unit '${ctx.chapterTitle}' & EUEE Dynamics Patterns`,
          explanation: `According to the Work-Energy Theorem:\n\n$$W_{net} = \\Delta KE = KE_f - KE_i$$\n\nSince the object starts from rest, $KE_i = 0$.\n\nThe work done by the net force is:\n$$W_{net} = F \\cdot s = 12\\, N \\times 6\\, m = 72\\, J$$\n\nTherefore, $$KE_f = 72\\, J$$.`,
          options: [
            { label: 'A', text: '36 J', isCorrect: false },
            { label: 'B', text: '48 J', isCorrect: false },
            { label: 'C', text: '72 J', isCorrect: true },
            { label: 'D', text: '144 J', isCorrect: false },
          ],
        },
        {
          prompt: `A uniform electric field of magnitude $E = 500\\, N/C$ points in the positive x-direction. How much work is done by the electric field in moving a positive charge $q = +2\\, \\mu C$ from $x = 0.1\\, m$ to $x = 0.5\\, m$?`,
          difficulty: DifficultyLevel.HARD,
          learningObjective: 'Compute work done by uniform electrostatic fields on point charges.',
          sourceReference: `AI-Generated: Grounded in Ethiopian Grade ${ctx.gradeLevel} Physics Textbook Unit '${ctx.chapterTitle}' & EUEE Electrostatics Patterns`,
          explanation: `The electrostatic force on the charge is: $$F_e = qE$$\n\nWork done by the conservative electric field along displacement $\\Delta x$:\n$$W = qE \\Delta x = (2 \\times 10^{-6}\\, C)(500\\, N/C)(0.5\\, m - 0.1\\, m)$$\n$$W = (10^{-3}\\, N)(0.4\\, m) = 4 \\times 10^{-4}\\, J = 0.4\\, mJ$$\n\nHence, the field performs $+4 \\times 10^{-4}\\, J$ of positive work.`,
          options: [
            { label: 'A', text: '4 × 10⁻⁴ J', isCorrect: true },
            { label: 'B', text: '2 × 10⁻⁴ J', isCorrect: false },
            { label: 'C', text: '8 × 10⁻⁴ J', isCorrect: false },
            { label: 'D', text: '-4 × 10⁻⁴ J', isCorrect: false },
          ],
        }
      );
    } else if (subject.includes('chem')) {
      // Chemistry Fallback Questions
      questions.push(
        {
          prompt: `Which of the following compounds exhibits predominantly covalent bonding with a tetrahedral molecular geometry?`,
          difficulty: DifficultyLevel.MEDIUM,
          learningObjective: 'Identify chemical bonding types and molecular shapes using VSEPR theory.',
          sourceReference: `AI-Generated: Grounded in Ethiopian Grade ${ctx.gradeLevel} Chemistry Textbook Unit '${ctx.chapterTitle}' & EUEE Chemical Bonding Patterns`,
          explanation: `Methane ($CH_4$) has a central carbon atom with 4 bonding pairs of electrons and 0 lone pairs. According to VSEPR theory, these 4 electron pairs minimize repulsion by adopting a tetrahedral geometry with bond angles of $109.5^\\circ$. The carbon-hydrogen bonds are polar covalent, but due to symmetrical tetrahedral cancellation, the molecule is non-polar.`,
          options: [
            { label: 'A', text: 'NaCl', isCorrect: false },
            { label: 'B', text: 'CH₄', isCorrect: true },
            { label: 'C', text: 'H₂O', isCorrect: false },
            { label: 'D', text: 'NH₃', isCorrect: false },
          ],
        },
        {
          prompt: `In an electrochemical galvanic cell, at which electrode does reduction take place, and what is its polarity in standard convention?`,
          difficulty: DifficultyLevel.EASY,
          learningObjective: 'Demonstrate comprehension of half-cell processes and electrode polarities in galvanic cells.',
          sourceReference: `AI-Generated: Grounded in Ethiopian Grade ${ctx.gradeLevel} Chemistry Textbook Unit '${ctx.chapterTitle}' & EUEE Electrochemistry Patterns`,
          explanation: `In all electrochemical cells (galvanic and electrolytic), **reduction always occurs at the cathode** (mnemonic: "Red Cat"). In a galvanic (voltaic) cell, the cathode is the positive terminal because electrons flow toward it from the anode (negative terminal) through the external circuit.`,
          options: [
            { label: 'A', text: 'Anode (Negative)', isCorrect: false },
            { label: 'B', text: 'Cathode (Positive)', isCorrect: true },
            { label: 'C', text: 'Cathode (Negative)', isCorrect: false },
            { label: 'D', text: 'Anode (Positive)', isCorrect: false },
          ],
        }
      );
    } else if (subject.includes('math')) {
      // Mathematics Fallback Questions
      questions.push(
        {
          prompt: `What are the roots of the quadratic equation $2x^2 - 7x + 3 = 0$?`,
          difficulty: DifficultyLevel.MEDIUM,
          learningObjective: 'Solve quadratic equations by factoring or the quadratic formula.',
          sourceReference: `AI-Generated: Grounded in Ethiopian Grade ${ctx.gradeLevel} Mathematics Textbook Unit '${ctx.chapterTitle}' & EUEE Algebra Patterns`,
          explanation: `We can factor $2x^2 - 7x + 3 = 0$:\n\nFind two numbers that multiply to $a \\cdot c = 2 \\times 3 = 6$ and add to $b = -7$. These are $-6$ and $-1$.\n\n$$2x^2 - 6x - x + 3 = 0$$\n$$2x(x - 3) - 1(x - 3) = 0$$\n$$(2x - 1)(x - 3) = 0$$\n\nSetting each factor to zero:\n$$2x - 1 = 0 \\implies x = \\frac{1}{2}$$\n$$x - 3 = 0 \\implies x = 3$$\n\nThus, the roots are $x = \\frac{1}{2}$ and $x = 3$.`,
          options: [
            { label: 'A', text: 'x = 1/2, x = 3', isCorrect: true },
            { label: 'B', text: 'x = -1/2, x = -3', isCorrect: false },
            { label: 'C', text: 'x = 1, x = 6', isCorrect: false },
            { label: 'D', text: 'x = 2, x = 3/2', isCorrect: false },
          ],
        },
        {
          prompt: `If $\\lim_{x \\to 2} \\frac{x^2 - 4}{x - 2}$ is evaluated, what is the resulting limit?`,
          difficulty: DifficultyLevel.MEDIUM,
          learningObjective: 'Evaluate indeterminate limits using algebraic factoring techniques.',
          sourceReference: `AI-Generated: Grounded in Ethiopian Grade ${ctx.gradeLevel} Mathematics Textbook Unit '${ctx.chapterTitle}' & EUEE Calculus Patterns`,
          explanation: `Direct substitution of $x = 2$ gives the indeterminate form $\\frac{0}{0}$. Factoring the numerator as difference of squares:\n\n$$x^2 - 4 = (x - 2)(x + 2)$$\n\n$$\\lim_{x \\to 2} \\frac{(x - 2)(x + 2)}{x - 2} = \\lim_{x \\to 2} (x + 2) = 2 + 2 = 4$$\n\nTherefore, the limit equals $4$.`,
          options: [
            { label: 'A', text: '0', isCorrect: false },
            { label: 'B', text: '2', isCorrect: false },
            { label: 'C', text: '4', isCorrect: true },
            { label: 'D', text: 'Undefined', isCorrect: false },
          ],
        }
      );
    } else {
      // General / Social Science / Biology Fallback Questions
      questions.push(
        {
          prompt: `Which major historical event in February 1974 marked the popular upheaval leading to the deposition of Emperor Haile Selassie I in Ethiopia?`,
          difficulty: DifficultyLevel.EASY,
          learningObjective: 'Understand the key milestones and social unrest of the 1974 Ethiopian Revolution.',
          sourceReference: `AI-Generated: Grounded in Ethiopian Grade ${ctx.gradeLevel} History Textbook Unit '${ctx.chapterTitle}' & EUEE Historical Analysis`,
          explanation: `The February 1974 Ethiopian popular revolution was triggered by widespread strikes among taxi drivers, teachers, military mutinies over living conditions, and the severe famine in Wollo. This culminated in September 1974 with the deposition of Emperor Haile Selassie I and the establishment of the Provisional Military Administrative Council (Derg).`,
          options: [
            { label: 'A', text: 'The Battle of Adwa', isCorrect: false },
            { label: 'B', text: 'The 1974 Popular Revolution', isCorrect: true },
            { label: 'C', text: 'The Zemene Mesafint', isCorrect: false },
            { label: 'D', text: 'The 1960 Coup Attempt', isCorrect: false },
          ],
        },
        {
          prompt: `During aerobic cellular respiration in eukaryotic cells, in which cellular compartment does the Krebs (citric acid) cycle occur?`,
          difficulty: DifficultyLevel.MEDIUM,
          learningObjective: 'Identify the specific stages and sub-cellular sites of aerobic respiration.',
          sourceReference: `AI-Generated: Grounded in Ethiopian Grade ${ctx.gradeLevel} Biology Textbook Unit '${ctx.chapterTitle}' & EUEE Cellular Respiration Patterns`,
          explanation: `In eukaryotic organisms, while glycolysis occurs in the cytoplasm, the Krebs cycle (citric acid cycle) takes place specifically in the **mitochondrial matrix**. The subsequent electron transport chain and oxidative phosphorylation occur across the inner mitochondrial membrane (cristae).`,
          options: [
            { label: 'A', text: 'Cytoplasm', isCorrect: false },
            { label: 'B', text: 'Mitochondrial Matrix', isCorrect: true },
            { label: 'C', text: 'Inner Mitochondrial Membrane', isCorrect: false },
            { label: 'D', text: 'Chloroplast Stroma', isCorrect: false },
          ],
        }
      );
    }

    // Limit or filter count
    const selected = questions.slice(0, ctx.count);
    return selected;
  }

  /**
   * Batch approve verified AI-generated questions
   */
  async batchApproveQuestions(questionIds: string[], reviewerName: string, notes?: string) {
    const result = await prisma.question.updateMany({
      where: {
        id: { in: questionIds },
        sourceType: QuestionSourceType.AI_GENERATED,
      },
      data: {
        approvalStatus: ContentApprovalStatus.VERIFIED_APPROVED,
        verifiedBy: reviewerName,
      },
    });

    return {
      approvedCount: result.count,
      reviewerName,
      notes,
    };
  }

  /**
   * Batch reject defective AI-generated questions
   */
  async batchRejectQuestions(questionIds: string[], reviewerName: string, reason?: string) {
    const result = await prisma.question.updateMany({
      where: {
        id: { in: questionIds },
        sourceType: QuestionSourceType.AI_GENERATED,
      },
      data: {
        approvalStatus: ContentApprovalStatus.REJECTED,
        verifiedBy: `${reviewerName}: ${reason || 'Substandard quality'}`,
      },
    });

    return {
      rejectedCount: result.count,
      reviewerName,
      reason,
    };
  }
}

export const aiQuestionGeneratorService = new AiQuestionGeneratorService();
