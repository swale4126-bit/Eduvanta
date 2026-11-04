// AI Gateway Service — Gemini Integration & Fallback Engine
// Module 16: AI Gateway and Provider Integration

import { GoogleGenAI } from '@google/genai';
import { env } from '../../config/env.js';
import { buildSystemPrompt, LearningContext } from './ai.prompts.js';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export class AiService {
  private genAiClient: GoogleGenAI | null = null;

  constructor() {
    if (env.GEMINI_API_KEY && env.GEMINI_API_KEY.trim() !== '') {
      try {
        this.genAiClient = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
      } catch (err) {
        console.warn('⚠️ Unable to initialize GoogleGenAI client:', err);
      }
    }
  }

  /**
   * Generates a conversational response from Gemini or curriculum fallback engine
   */
  async generateChatResponse(
    messages: ChatMessage[],
    context?: LearningContext
  ): Promise<{ role: 'assistant'; content: string; model: string }> {
    const latestMessage = messages[messages.length - 1];
    const userQuery = latestMessage?.content || '';

    // If Gemini API Key is configured, execute live LLM call
    if (this.genAiClient && env.GEMINI_API_KEY && env.GEMINI_API_KEY.trim() !== '') {
      try {
        const systemInstruction = buildSystemPrompt(context);

        // Map conversation history
        const contents = messages.map((m) => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content }],
        }));

        const response = await this.genAiClient.models.generateContent({
          model: 'gemini-2.5-flash',
          contents,
          config: {
            systemInstruction,
            temperature: 0.7,
            maxOutputTokens: 1024,
          },
        });

        const reply = response.text || '';
        if (reply.trim().length > 0) {
          return {
            role: 'assistant',
            content: reply,
            model: 'gemini-2.5-flash',
          };
        }
      } catch (error: any) {
        console.warn('⚠️ Gemini API error, falling back to curriculum engine:', error?.message || error);
      }
    }

    // Curriculum Socratic Fallback Engine
    const fallbackResponse = this.generateCurriculumFallback(userQuery, context);
    return {
      role: 'assistant',
      content: fallbackResponse,
      model: 'eduvanta-curriculum-engine',
    };
  }

  /**
   * High-quality curriculum-grounded fallback responses
   */
  private generateCurriculumFallback(query: string, context?: LearningContext): string {
    const lower = query.toLowerCase();

    // 1. Practice Mistake Diagnostic context
    if (context?.questionPrompt) {
      return (
        `Hello! I see you're reviewing this practice question:\n\n` +
        `**Question:** *"${context.questionPrompt}"*\n\n` +
        `### Why the Correct Answer is **${context.correctAnswer || 'valid'}**\n` +
        (context.explanation || 'Refer to the curriculum derivation.') +
        `\n\n` +
        `### Key Takeaway for Examinations\n` +
        `Always identify your known variables first ($u, v, a, t, s$) before picking the appropriate kinematic formula. Keep practicing — you're making steady progress!`
      );
    }

    // 2. Physics: Newton's Laws
    if (lower.includes('newton') || lower.includes('second law')) {
      return (
        `### Newton's Second Law of Motion\n\n` +
        `Newton's Second Law states that the acceleration of an object is directly proportional to the net force acting upon it and inversely proportional to its mass.\n\n` +
        `$$\\vec{F}_{net} = m\\vec{a}$$\n\n` +
        `**Where:**\n` +
        `- **$F$**: Net resultant force, measured in Newtons ($N = kg\\cdot m/s^2$)\n` +
        `- **$m$**: Inertial mass of the body ($kg$)\n` +
        `- **$a$**: Acceleration produced ($m/s^2$)\n\n` +
        `**Worked Example:**\n` +
        `If a net force of $20\\, N$ acts on an Ethiopian postal cart of mass $5\\, kg$, what is its acceleration?\n\n` +
        `$$a = \\frac{F}{m} = \\frac{20\\, N}{5\\, kg} = 4\\, m/s^2$$\n\n` +
        `Would you like to try a practice problem on this?`
      );
    }

    // 3. Chemistry: Covalent Bonds
    if (lower.includes('covalent') || lower.includes('bond')) {
      return (
        `### Covalent Chemical Bonding\n\n` +
        `In chemistry, a **covalent bond** is formed when two non-metal atoms **share one or more pairs of valence electrons** to achieve a stable octet electron configuration (noble gas structure).\n\n` +
        `**Key Characteristics:**\n` +
        `1. **Single Bond ($H-H$):** Sharing of one electron pair.\n` +
        `2. **Double Bond ($O=O$):** Sharing of two electron pairs.\n` +
        `3. **Triple Bond ($N\\equiv N$):** Sharing of three electron pairs.\n\n` +
        `**Example (Water molecule, $H_2O$):**\n` +
        `Oxygen has 6 valence electrons and needs 2 more. Each Hydrogen atom shares 1 electron with Oxygen, creating two single covalent bonds.\n\n` +
        `Do you want to see the difference between polar and non-polar covalent bonds?`
      );
    }

    // 4. Mathematics: Quadratic Equations
    if (lower.includes('quadratic') || lower.includes('solve') || lower.includes('f(x) = 2x')) {
      return (
        `### Quadratic Functions and Solutions\n\n` +
        `A standard quadratic equation is expressed in the form:\n\n` +
        `$$ax^2 + bx + c = 0\\quad (a \\neq 0)$$\n\n` +
        `**The Quadratic Formula:**\n` +
        `$$x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$$\n\n` +
        `**Evaluating $f(x) = 2x^2 + 3x - 5$ at $x = 4$:**\n` +
        `$$f(4) = 2(4)^2 + 3(4) - 5$$\n` +
        `$$f(4) = 2(16) + 12 - 5$$\n` +
        `$$f(4) = 32 + 12 - 5 = 39$$\n\n` +
        `Therefore, $f(4) = 39$. Would you like to practice finding its roots?`
      );
    }

    // 5. History: 1974 Ethiopian Revolution
    if (lower.includes('revolution') || lower.includes('1974') || lower.includes('ethiopia')) {
      return (
        `### The 1974 Ethiopian Revolution\n\n` +
        `The Ethiopian Revolution of February 1974 was a major political turning point that ended centuries of imperial monarchy in Ethiopia.\n\n` +
        `**Key Causes According to Curriculum History:**\n` +
        `1. **The Wollo Famine (1973):** Severe drought and government suppression of famine reports ignited widespread outrage.\n` +
        `2. **Economic Hardship:** Rapid fuel price increases and inflation following the 1973 global oil shock.\n` +
        `3. **The Land Tenure System:** Heavy tenant exploitation under the slogan *"Land to the Tiller"*.\n` +
        `4. **Military Discontent:** Soldiers in Negele Boran, Asmara, and Debre Zeyit mutinied over poor rations and conditions.\n\n` +
        `This culminated in the establishment of the **Derg** and the deposition of Emperor Haile Selassie in September 1974.`
      );
    }

    // 6. General Curriculum Response
    return (
      `Hello! I am your **Eduvanta AI Tutor** for Ethiopian Secondary Education.\n\n` +
      `I can help you with:\n` +
      `- **Physics & Chemistry:** Step-by-step formula derivations, units, and experiments.\n` +
      `- **Mathematics:** Algebra, Calculus, Trigonometry, and Vectors.\n` +
      `- **Biology:** Cellular processes, Genetics, and Human Physiology.\n` +
      `- **National Exam Prep:** Clarifying tricky questions and understanding exam concepts.\n\n` +
      `*What concept or question would you like to explore today?*`
    );
  }
}

export const aiService = new AiService();
