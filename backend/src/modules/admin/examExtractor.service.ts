// Hybrid Entrance Exam PDF Extractor, Ligature Restorer, Alignment Engine & Crop Renderer (§4)
// Preserves all original source PDFs intact, never fabricates answers, and flags uncertain items.

import fs from 'fs';
import path from 'path';
import {
  ContentApprovalStatus,
  DifficultyLevel,
  ExamType,
  PracticeStyleLevel,
  QuestionSourceType,
} from '@prisma/client';
import { prisma } from '../../config/prisma.js';
import { pdfRendererService, PdfPageExtraction, PdfTextItem } from './pdfRenderer.service.js';

export interface DiagramAsset {
  role: 'question_sheet' | 'solution_sheet' | 'diagram';
  url: string;
  pageNumber: number;
  caption: string;
}

interface PdfLine {
  pageNumber: number;
  pageWidth: number;
  pageHeight: number;
  y: number;
  minX: number;
  maxX: number;
  text: string;
  items: PdfTextItem[];
  hasInlineSubLines: boolean;
}

export interface ParsedPdfQuestion {
  questionNumber: number;
  pageNumber: number;
  endPageNumber: number;
  yTop: number;
  yBottom: number;
  sectionTitle?: string;
  passageText?: string;
  prompt: string;
  options: Array<{ label: 'A' | 'B' | 'C' | 'D'; text: string; checked?: boolean }>;
  explicitAnswer?: 'A' | 'B' | 'C' | 'D';
  checkedAnswer?: 'A' | 'B' | 'C' | 'D';
  explanation?: string;
  textbookReference?: string;
  hasBrokenDiagramPlaceholder: boolean;
  needsVisualCrop: boolean;
  akNeedsVisualCrop: boolean;
  uncertainLigature: boolean;
  marks: number;
  rawLineCount: number;
}

interface ExamSideExtract {
  declaredTimeMinutes?: number;
  declaredQuestionCount?: number;
  declaredTotalMarks?: number;
  questions: ParsedPdfQuestion[];
}

// Prefix/suffix patterns observed in Temari.et PDF font encoding where ligatures drop to \u0000
const LIGATURE_RULES: Array<[RegExp, string | ((full: string, pre: string, suf: string) => string)]> = [
  [/\b([Aa]ff|[Aa])\0(ect|ord|ect)/g, '$1ff$2'],
  [/\b(e|E)\0(ect|ort|icien|ectiv)/g, '$1ff$2'],
  [/\b(di|Di)\0(er)/g, '$1ff$2'],
  [/\b(su|Su)\0(er|icien)/g, '$1ff$2'],
  [/\b(o|O)\0(er|ic|spring)/g, '$1ff$2'],
  [/\b(co|Co)\0(ee)/g, '$1ff$2'],
  [/\b(be|Be|le|Le|ma|Ma|ba|Ba|se|Se|li|Li|pa|Pa)\0(er|le|l|ern)/g, '$1tt$2'],
  [/\b(a|A)\0(empt|ack|ract|ach|end|ribut)/g, '$1tt$2'],
  [/\b([Oo])\0(oman)/g, '$1tt$2'],
  [/\b([Hh]ewe)\0\b/g, '$1tt'],
  [/\b(submi|admi|permi|transmi|commi|wri|si|se|hi|cu|pu|ge|le|fi)\0(ing|ed|ee|en)/g, '$1tt$2'],
  [/\b(sta|bu|o)\0\b/g, '$1ff'],
  [/\b(con|in|de|re|af|ef)\0(ict|uenc|ux|ect)/g, '$1fl$2'],
  [/\b\0(ow|ux|ight|accid|ower|uid|oor|ame|oat|ood|exib|at|esh|y|ying|uor)/gi, 'fl$1'],
  [/\b\0(eld|elds|ve|nal|nanc|nd|ne|re|rm|rst|sh|t|x|xed|ber|gure|ll|lm|nger|nish)/gi, 'fi$1'],
  [/\b(signi|magni|puri|scienti|speci|identi|classi|modi|verif|unif|glorif|certi|arti|satis|ampli|emulsi|electri|solidi|noti|justi|simpli|quali|quantif|signif|bene|pro|re|de|con|arti)\0(cant|cance|cation|cat|c|ed|es|er|y|ing|n|ned|ne|t|ts|cial|te|l|s)/gi, '$1fi$2'],
  [/\b([Ii]n|[Uu]n|[Dd]e|[Cc]on|[Dd]is)\0(uenc|ict|ame|it|rm)/g, '$1fl$2'],
  [/([A-Za-z]+)\0(ing|ed|es|er|ers|tion|tions|ment|ness|ally|ly|ive|ity|ance|ence)\b/g, (full: string, pre: string, suf: string) => {
    const p = pre.toLowerCase();
    if (/(di|ef|af|of|co|su|ba|ca|pu|st|bu|sc|mu|fl|cu)$/.test(p)) return `${pre}ff${suf}`;
    if (/(submi|admi|permi|transmi|commi|o|be|le|pa|ba|ma|se|wa|he|ge|cu|fi|pi|si)$/.test(p)) return `${pre}tt${suf}`;
    if (/(con|re|in|de|ef|af)$/.test(p) && /^(ing|ed|ion)/.test(suf)) return `${pre}fl${suf}`;
    return `${pre}fi${suf}`;
  }],
];

export function repairLigatures(input: string): { text: string; uncertain: boolean } {
  if (!input.includes('\u0000')) {
    return { text: input, uncertain: false };
  }

  // Only convert standalone \0 surrounded by spaces into arrow "→" when flanked by full chemical/chain nodes
  let text = input.replace(/\b([A-Za-z0-9]{3,})\s+\u0000\s+([A-Z][a-z0-9]{2,}|\d+)/g, '$1 → $2');
  // Remove kerning spaces that pdf.js inserts around missing ligature glyphs inside words
  text = text.replace(/([A-Za-z]{1,12})\s+\u0000\s+([a-z]{1,12})/g, '$1\u0000$2');
  text = text.replace(/\s+\u0000([a-z]{2,12})/g, ' \u0000$1');

  for (const [pattern, replacement] of LIGATURE_RULES) {
    text = text.replace(pattern, replacement as any);
  }

  let uncertain = false;
  if (text.includes('\u0000')) {
    // Secondary contextual fallback for leftover ligatures inside prose words
    text = text.replace(/([A-Za-z]*)\u0000([A-Za-z]*)/g, (_m, pre: string, suf: string) => {
      uncertain = true;
      const lowerSuf = suf.toLowerCase();
      if (!pre) {
        if (/^(ow|ux|ight|accid|ower|uid|oor|ame|oat|ood)/.test(lowerSuf)) return `fl${suf}`;
        return `fi${suf}`;
      }
      if (/^(e|o|u|a)/.test(lowerSuf) && pre.length <= 3) return `${pre}ff${suf}`;
      if (/^(c|t|s|x|n|r|g|v|z)/.test(lowerSuf)) return `${pre}fi${suf}`;
      return `${pre}ff${suf}`;
    });
    text = text.replace(/\u0000/g, '');
  }

  return { text, uncertain };
}

function diceSimilarity(a: string, b: string): number {
  const tok = (s: string) =>
    new Set(
      s
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .split(/\s+/)
        .filter((w) => w.length >= 2)
    );
  const sa = tok(a);
  const sb = tok(b);
  if (sa.size === 0 || sb.size === 0) return 0;
  let intersect = 0;
  for (const w of sa) {
    if (sb.has(w)) intersect++;
  }
  return (2 * intersect) / (sa.size + sb.size);
}

function buildLinesFromPage(page: PdfPageExtraction): PdfLine[] {
  if (!page.items || page.items.length === 0) return [];
  const sorted = [...page.items].sort((a, b) => {
    if (Math.abs(b.y - a.y) > 4.2) return b.y - a.y;
    return a.x - b.x;
  });

  const lines: PdfLine[] = [];
  let cluster: PdfTextItem[] = [];
  let clusterTopY = sorted[0].y;

  const flushCluster = () => {
    if (cluster.length === 0) return;
    const ys = cluster.map((c) => c.y);
    const ySpan = Math.max(...ys) - Math.min(...ys);
    const hasInlineSubLines = ySpan >= 2.2;
    const minX = Math.min(...cluster.map((c) => c.x));
    const maxX = Math.max(...cluster.map((c) => c.x + (c.width || 0)));
    const ordered = [...cluster].sort((a, b) => a.x - b.x || b.y - a.y);

    let joined = '';
    let prevRight = ordered[0].x;
    for (const it of ordered) {
      const gap = it.x - prevRight;
      if (joined.length > 0 && gap > 2.0 && !joined.endsWith(' ') && !it.str.startsWith(' ')) {
        joined += ' ';
      }
      joined += it.str;
      prevRight = Math.max(prevRight, it.x + (it.width || 0));
    }

    lines.push({
      pageNumber: page.pageNumber,
      pageWidth: page.width,
      pageHeight: page.height,
      y: cluster[0].y,
      minX,
      maxX,
      text: joined.replace(/\s+/g, ' ').trim(),
      items: ordered,
      hasInlineSubLines,
    });
    cluster = [];
  };

  for (const it of sorted) {
    if (!it.str && it.width === 0) continue;
    // Use 4.2pt tolerance; superscript/subscript math glyphs within ~6pt belong to same visual formula row
    if (Math.abs(it.y - clusterTopY) > 6.5) {
      flushCluster();
      clusterTopY = it.y;
    }
    cluster.push(it);
  }
  flushCluster();
  return lines;
}

function parseOptionColumns(
  line: PdfLine
): Array<{ label: 'A' | 'B' | 'C' | 'D'; text: string; checked: boolean; startX: number }> | null {
  // Check whether any item on the line starts an option token ("A.", "B.", "C.", "D.")
  // In Temari.et PDFs, side-by-side options appear with left column x ~ 53 and right column x ~ 290+
  const items = line.items;
  const markers: Array<{ idx: number; label: 'A' | 'B' | 'C' | 'D'; x: number; restFirst: string; checked: boolean }> = [];

  for (let i = 0; i < items.length; i++) {
    const t = items[i].str.trim();
    const m = t.match(/^([A-D])\.\s*(.*)$/);
    if (m && (items[i].x <= 75 || items[i].x >= line.pageWidth * 0.42)) {
      let rest = m[2] || '';
      let checked = false;
      if (rest.includes('✓')) {
        checked = true;
        rest = rest.replace(/✓/g, '').trim();
      }
      markers.push({
        idx: i,
        label: m[1] as 'A' | 'B' | 'C' | 'D',
        x: items[i].x,
        restFirst: rest,
        checked,
      });
    }
  }

  if (markers.length === 0) return null;

  const parsed: Array<{ label: 'A' | 'B' | 'C' | 'D'; text: string; checked: boolean; startX: number }> = [];
  for (let mIdx = 0; mIdx < markers.length; mIdx++) {
    const cur = markers[mIdx];
    const nextStart = mIdx + 1 < markers.length ? markers[mIdx + 1].idx : items.length;
    let buf = cur.restFirst;
    let checked = cur.checked;

    for (let j = cur.idx + 1; j < nextStart; j++) {
      let s = items[j].str;
      if (s.includes('✓')) {
        checked = true;
        s = s.replace(/✓/g, '');
      }
      if (s.trim() === '✓') {
        checked = true;
        continue;
      }
      if (s.length > 0) {
        buf += (buf && !buf.endsWith(' ') && !s.startsWith(' ') ? ' ' : '') + s;
      }
    }

    parsed.push({
      label: cur.label,
      text: buf.replace(/\s+/g, ' ').trim(),
      checked,
      startX: cur.x,
    });
  }
  return parsed;
}

const DIAGRAM_PHRASE_RE =
  /\b(question diagram|following figure|following diagram|following table|table below|above diagram|above figure|above table|graph below|given figure|given diagram|pyramid of biomass)\b/i;

function extractSide(pages: PdfPageExtraction[], isAnswerKey: boolean): ExamSideExtract {
  let declaredTimeMinutes: number | undefined;
  let declaredQuestionCount: number | undefined;
  let declaredTotalMarks: number | undefined;

  const questions: ParsedPdfQuestion[] = [];
  let currentQ: ParsedPdfQuestion | null = null;
  let currentSectionTitle: string | undefined;
  let currentPassageLines: string[] = [];
  let inPassage = false;
  let inExplanation = false;
  let explanationLines: string[] = [];
  let currentOptionLabels: Array<'A' | 'B' | 'C' | 'D'> = [];
  let inOptions = false;
  let uncertainFlag = false;

  const finalizeCurrentQuestion = () => {
    if (!currentQ) return;
    if (explanationLines.length > 0) {
      const joinedExp = explanationLines.join('\n').trim();
      const rep = repairLigatures(joinedExp);
      if (rep.uncertain) uncertainFlag = true;
      currentQ.explanation = rep.text;
    }
    const promptRep = repairLigatures(currentQ.prompt.replace(/\s+/g, ' ').trim());
    if (promptRep.uncertain) uncertainFlag = true;
    currentQ.prompt = promptRep.text;

    for (const opt of currentQ.options) {
      const oRep = repairLigatures(opt.text.replace(/\s+/g, ' ').trim());
      if (oRep.uncertain) uncertainFlag = true;
      opt.text = oRep.text;
    }

    if (DIAGRAM_PHRASE_RE.test(currentQ.prompt)) {
      currentQ.needsVisualCrop = true;
    }
    if (currentQ.prompt.toLowerCase().includes('question diagram')) {
      currentQ.hasBrokenDiagramPlaceholder = true;
    }
    // Clean placeholder text from prompt if other stem exists
    currentQ.prompt = currentQ.prompt.replace(/\bQuestion Diagram\b/g, '[Diagram]').trim();

    if (uncertainFlag) currentQ.uncertainLigature = true;
    questions.push(currentQ);

    currentQ = null;
    inOptions = false;
    inExplanation = false;
    explanationLines = [];
    currentOptionLabels = [];
    uncertainFlag = false;
  };

  for (const page of pages) {
    const lines = buildLinesFromPage(page);

    for (const line of lines) {
      const rawText = line.text;
      if (!rawText) continue;

      // Capture page 1 header declarations
      if (page.pageNumber === 1 && line.y > 625) {
        const metaMatch = rawText.match(
          /Time allowed:\s*(\d+)\s*minutes\s+Questions:\s*(\d+)\s+Total marks:\s*(\d+)/i
        );
        if (metaMatch) {
          declaredTimeMinutes = parseInt(metaMatch[1], 10);
          declaredQuestionCount = parseInt(metaMatch[2], 10);
          declaredTotalMarks = parseInt(metaMatch[3], 10);
        }
        continue;
      }

      // Skip page footers
      if (line.y <= 48 && /^(Page\s+\d+|\d+)$/i.test(rawText)) continue;

      // Check for Passage / Section start BEFORE a question (left margin x <= 60)
      if (
        line.minX <= 65 &&
        /^(SECTION|PASSAGE|PART)\s+[A-Z0-9IVX]+/i.test(rawText) &&
        !inExplanation
      ) {
        finalizeCurrentQuestion();
        currentSectionTitle = repairLigatures(rawText).text;
        inPassage = rawText.toLowerCase().includes('passage') || rawText.toLowerCase().includes('reading');
        if (inPassage) currentPassageLines = [];
        continue;
      }

      if (
        line.minX <= 65 &&
        /^(Directions|Read the following passage)/i.test(rawText) &&
        !inExplanation
      ) {
        if (rawText.toLowerCase().includes('passage')) {
          finalizeCurrentQuestion();
          inPassage = true;
          currentPassageLines = [repairLigatures(rawText).text];
          continue;
        }
      }

      // Check for new Question start strictly near left margin (x <= 50 in PDF coordinates)
      const qStartMatch =
        line.minX <= 50 ? rawText.match(/^(\d{1,3})\.\s+(.*)$/) : null;
      if (qStartMatch) {
        const qNum = parseInt(qStartMatch[1], 10);
        // Guard against stray numbered bullet list items >= 250 inside explanations
        const plausibleQ = !currentQ || qNum === currentQ.questionNumber + 1 || qNum <= 250;
        if (plausibleQ && qNum >= 1) {
          finalizeCurrentQuestion();
          inPassage = false;

          let stemInitial = qStartMatch[2] || '';
          let marks = 1;
          const marksMatch = stemInitial.match(/\s+\((\d+)\)\s*$/);
          if (marksMatch) {
            marks = parseInt(marksMatch[1], 10);
            stemInitial = stemInitial.slice(0, stemInitial.length - marksMatch[0].length).trim();
          }

          currentQ = {
            questionNumber: qNum,
            pageNumber: page.pageNumber,
            endPageNumber: page.pageNumber,
            yTop: Math.min(page.height - 20, line.y + 15),
            yBottom: Math.max(30, line.y - 12),
            sectionTitle: currentSectionTitle,
            passageText: currentPassageLines.length > 0 ? currentPassageLines.join('\n') : undefined,
            prompt: stemInitial,
            options: [],
            hasBrokenDiagramPlaceholder: false,
            needsVisualCrop: line.hasInlineSubLines || page.imageCount > 0,
            akNeedsVisualCrop: false,
            uncertainLigature: false,
            marks,
            rawLineCount: 1,
          };
          continue;
        }
      }

      if (inPassage && !currentQ) {
        currentPassageLines.push(repairLigatures(rawText).text);
        continue;
      }

      if (!currentQ) continue;

      currentQ.rawLineCount++;
      if (page.pageNumber === currentQ.pageNumber) {
        currentQ.yBottom = Math.min(currentQ.yBottom, Math.max(25, line.y - 10));
      }
      currentQ.endPageNumber = page.pageNumber;

      // Answer Key: Textbook citation line
      if (isAnswerKey && /^Textbook:\s*/i.test(rawText)) {
        const cit = rawText.replace(/^Textbook:\s*/i, '').trim();
        currentQ.textbookReference = repairLigatures(cit).text;
        inExplanation = false;
        continue;
      }

      // Answer Key: Explicit "Answer: B" line
      if (isAnswerKey && !inExplanation) {
        const ansMatch = rawText.match(/^Answer:\s*([A-D])\b/i);
        if (ansMatch) {
          currentQ.explicitAnswer = ansMatch[1].toUpperCase() as 'A' | 'B' | 'C' | 'D';
          inExplanation = true;
          inOptions = false;
          explanationLines = [];
          continue;
        }
      }

      if (inExplanation) {
        if (line.hasInlineSubLines) {
          currentQ.akNeedsVisualCrop = true;
        }
        explanationLines.push(rawText);
        continue;
      }

      // Options detection (supports side-by-side "A. ... B. ...")
      const optCols = parseOptionColumns(line);
      if (optCols && optCols.length > 0) {
        inOptions = true;
        currentOptionLabels = [];
        if (line.hasInlineSubLines) {
          currentQ.needsVisualCrop = true;
        }
        for (const col of optCols) {
          if (col.checked) currentQ.checkedAnswer = col.label;
          let existing = currentQ.options.find((o) => o.label === col.label);
          if (!existing) {
            existing = { label: col.label, text: col.text, checked: col.checked };
            currentQ.options.push(existing);
          } else if (col.text) {
            existing.text = `${existing.text} ${col.text}`.trim();
          }
          currentOptionLabels.push(col.label);
        }
        continue;
      }

      // Continuation line: append either to active option(s) or stem prompt
      if (inOptions && currentOptionLabels.length > 0) {
        if (line.hasInlineSubLines) currentQ.needsVisualCrop = true;
        if (currentOptionLabels.length === 1) {
          const opt = currentQ.options.find((o) => o.label === currentOptionLabels[0]);
          if (opt) opt.text = `${opt.text} ${rawText}`.trim();
        } else {
          // Two-column wrapped options: route items by x midpoint
          const midX = line.pageWidth * 0.45;
          const leftTxt = line.items
            .filter((it) => it.x < midX)
            .map((it) => it.str)
            .join(' ')
            .trim();
          const rightTxt = line.items
            .filter((it) => it.x >= midX)
            .map((it) => it.str)
            .join(' ')
            .trim();
          const leftOpt = currentQ.options.find((o) => o.label === currentOptionLabels[0]);
          const rightOpt = currentQ.options.find((o) => o.label === currentOptionLabels[1]);
          if (leftOpt && leftTxt) leftOpt.text = `${leftOpt.text} ${leftTxt}`.trim();
          if (rightOpt && rightTxt) rightOpt.text = `${rightOpt.text} ${rightTxt}`.trim();
        }
      } else {
        if (line.hasInlineSubLines) currentQ.needsVisualCrop = true;
        // Strip inline "(1)" mark badge if stem wrapped onto line 1 without initial match
        let cleanedLine = rawText;
        const m = cleanedLine.match(/\s+\((\d+)\)\s*$/);
        if (m && currentQ.rawLineCount <= 3) {
          currentQ.marks = parseInt(m[1], 10);
          cleanedLine = cleanedLine.slice(0, cleanedLine.length - m[0].length).trim();
        }
        currentQ.prompt = `${currentQ.prompt} ${cleanedLine}`.trim();
      }
    }
  }

  finalizeCurrentQuestion();

  // Deduplicate accidental same-number splits keeping richest entry, preserving order
  const seen = new Map<number, ParsedPdfQuestion>();
  const ordered: ParsedPdfQuestion[] = [];
  for (const q of questions) {
    const prev = seen.get(q.questionNumber);
    if (!prev) {
      seen.set(q.questionNumber, q);
      ordered.push(q);
    } else if (q.options.length > prev.options.length || q.prompt.length > prev.prompt.length) {
      const idx = ordered.indexOf(prev);
      if (idx >= 0) ordered[idx] = q;
      seen.set(q.questionNumber, q);
    }
  }

  return {
    declaredTimeMinutes,
    declaredQuestionCount,
    declaredTotalMarks,
    questions: ordered,
  };
}

function resolveBestTopicId(
  prompt: string,
  textbookRef: string | undefined,
  topics: Array<{ id: string; title: string; description: string | null; chapterTitle: string }>
): string {
  if (topics.length === 0) return '';
  if (topics.length === 1) return topics[0].id;

  const haystack = `${prompt} ${textbookRef || ''}`.toLowerCase();
  let bestId = topics[0].id;
  let bestScore = -1;

  for (const t of topics) {
    const keywords = `${t.title} ${t.chapterTitle} ${t.description || ''}`
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 4);

    let score = 0;
    for (const kw of keywords) {
      if (haystack.includes(kw)) score++;
    }
    if (textbookRef && t.chapterTitle && textbookRef.toLowerCase().includes(t.chapterTitle.toLowerCase())) {
      score += 5;
    }
    if (score > bestScore) {
      bestScore = score;
      bestId = t.id;
    }
  }
  return bestId;
}

export interface ExamExtractionReport {
  examId: string;
  code: string;
  title: string;
  declaredQuestions: number;
  extractedQpCount: number;
  extractedAkCount: number;
  savedCount: number;
  verifiedCount: number;
  flaggedCount: number;
  visualCropsGenerated: number;
  extractionStatus: string;
  errors: string[];
}

export class ExamExtractorService {
  /**
   * Resolves relative or absolute exam PDF path inside backend directory.
   */
  private resolvePdfPath(rawPath: string | null): string | null {
    if (!rawPath) return null;
    if (fs.existsSync(rawPath)) return path.resolve(rawPath);
    const rel = path.resolve(process.cwd(), rawPath);
    if (fs.existsSync(rel)) return rel;
    const alt = path.resolve(process.cwd(), 'backend', rawPath);
    if (fs.existsSync(alt)) return alt;
    return null;
  }

  /**
   * Safely remove legacy seeded exam placeholder questions ONLY if unreferenced by student telemetry/bookmarks.
   */
  private async clearUnreferencedExamLinks(examId: string): Promise<void> {
    const oldLinks = await prisma.examQuestion.findMany({
      where: { examId },
      select: { id: true, questionId: true },
    });

    await prisma.examQuestion.deleteMany({ where: { examId } });

    const candidateIds = oldLinks.map((l) => l.questionId);
    if (candidateIds.length === 0) return;

    const orphaned = await prisma.question.findMany({
      where: {
        id: { in: candidateIds },
        sourceType: QuestionSourceType.PAST_ENTRANCE_EXAM,
        examQuestions: { none: {} },
        assessmentAnswers: { none: {} },
        examAnswers: { none: {} },
        savedBy: { none: {} },
      },
      select: { id: true },
    });

    if (orphaned.length > 0) {
      await prisma.question.deleteMany({
        where: { id: { in: orphaned.map((o) => o.id) } },
      });
    }
  }

  /**
   * Extract, align, crop visual equations/diagrams, and persist one Past National Exam into DB.
   */
  async extractAndAlignExam(examIdOrCode: string): Promise<ExamExtractionReport> {
    const exam = await prisma.exam.findFirst({
      where: { OR: [{ id: examIdOrCode }, { code: examIdOrCode }] },
      include: {
        subject: {
          include: {
            grade: true,
            chapters: {
              orderBy: { number: 'asc' },
              include: { topics: { orderBy: { number: 'asc' } } },
            },
          },
        },
      },
    });

    if (!exam) {
      throw new Error(`Exam '${examIdOrCode}' not found in database.`);
    }
    if (exam.examType !== ExamType.PAST_NATIONAL_EXAM) {
      throw new Error(`Exam '${exam.code}' is not a PAST_NATIONAL_EXAM.`);
    }

    const qpPath = this.resolvePdfPath(exam.originalPdfUrl);
    const akPath = this.resolvePdfPath(exam.answerPdfUrl);
    if (!qpPath) {
      throw new Error(`Question Paper PDF missing on disk for ${exam.code}: ${exam.originalPdfUrl}`);
    }

    const qpDoc = await pdfRendererService.extractPdfDocument(qpPath);
    const qpExtract = extractSide(qpDoc.pages, false);

    let akExtract: ExamSideExtract = { questions: [] };
    if (akPath) {
      const akDoc = await pdfRendererService.extractPdfDocument(akPath);
      akExtract = extractSide(akDoc.pages, true);
    }

    const topicCandidates = exam.subject.chapters.flatMap((c) =>
      c.topics.map((t) => ({
        id: t.id,
        title: t.title,
        description: t.description,
        chapterTitle: c.title,
      }))
    );

    if (topicCandidates.length === 0) {
      throw new Error(`No curriculum topics exist for subject ${exam.subject.name} (${exam.subject.code}).`);
    }

    // Match QP <-> AK without assuming 1..N index equality
    const usedAkIndices = new Set<number>();
    const alignedItems: Array<{
      qp: ParsedPdfQuestion;
      ak: ParsedPdfQuestion | null;
      matchNote?: string;
    }> = [];

    for (const qp of qpExtract.questions) {
      let matchedIdx = -1;
      let matchNote: string | undefined;

      // Primary match: exact questionNumber + reasonable stem overlap
      const exactIdx = akExtract.questions.findIndex(
        (ak, i) => !usedAkIndices.has(i) && ak.questionNumber === qp.questionNumber
      );

      if (exactIdx >= 0) {
        const ak = akExtract.questions[exactIdx];
        const sim = diceSimilarity(qp.prompt, ak.prompt);
        if (sim >= 0.42 || qp.prompt.length < 15) {
          matchedIdx = exactIdx;
        } else {
          // Search across all unmatched AK questions in case numbering shifted
          let bestIdx = -1;
          let bestSim = 0;
          for (let i = 0; i < akExtract.questions.length; i++) {
            if (usedAkIndices.has(i)) continue;
            const s = diceSimilarity(qp.prompt, akExtract.questions[i].prompt);
            if (s > bestSim) {
              bestSim = s;
              bestIdx = i;
            }
          }
          if (bestIdx >= 0 && bestSim >= 0.68) {
            matchedIdx = bestIdx;
            matchNote = `Aligned non-matching question numbers (QP Q${qp.questionNumber} ↔ AK Q${akExtract.questions[bestIdx].questionNumber}, similarity=${Math.round(bestSim * 100)}%)`;
          } else {
            // Fall back to exact index only with low-confidence review flag
            matchedIdx = exactIdx;
            matchNote = `Low prompt similarity (${Math.round(sim * 100)}%) between QP Q${qp.questionNumber} and AK Q${ak.questionNumber}`;
          }
        }
      } else if (akExtract.questions.length > 0) {
        // Fallback match strictly by content similarity >= 0.68
        let bestIdx = -1;
        let bestSim = 0;
        for (let i = 0; i < akExtract.questions.length; i++) {
          if (usedAkIndices.has(i)) continue;
          const s = diceSimilarity(qp.prompt, akExtract.questions[i].prompt);
          if (s > bestSim) {
            bestSim = s;
            bestIdx = i;
          }
        }
        if (bestIdx >= 0 && bestSim >= 0.68) {
          matchedIdx = bestIdx;
          matchNote = `Aligned by text similarity (QP Q${qp.questionNumber} ↔ AK Q${akExtract.questions[bestIdx].questionNumber})`;
        }
      }

      const ak = matchedIdx >= 0 ? akExtract.questions[matchedIdx] : null;
      if (matchedIdx >= 0) usedAkIndices.add(matchedIdx);
      alignedItems.push({ qp, ak, matchNote });
    }

    // Prepare visual strip crops for equations, tables, and diagrams
    const assetRelDir = path.join('exam_assets', exam.code.replace(/[^a-zA-Z0-9_-]/g, '_'));
    const staticBaseCandidates = [
      path.resolve(process.cwd(), 'public'),
      path.resolve(process.cwd(), 'backend/public'),
    ];
    const staticBaseDir =
      staticBaseCandidates.find((d) => fs.existsSync(d)) || staticBaseCandidates[0];
    const assetAbsDir = path.join(staticBaseDir, assetRelDir);

    const qpCropJobs: Array<{
      itemIndex: number;
      pageNumber: number;
      yTopPdf: number;
      yBottomPdf: number;
      outputPath: string;
      publicUrl: string;
    }> = [];

    const akCropJobs: Array<{
      itemIndex: number;
      pageNumber: number;
      yTopPdf: number;
      yBottomPdf: number;
      outputPath: string;
      publicUrl: string;
    }> = [];

    for (let i = 0; i < alignedItems.length; i++) {
      const { qp, ak } = alignedItems[i];
      // Same-page clean crop when visual math, diagram, or fragmented short option tokens exist
      const hasShortOptionArtifact = qp.options.some((o) => o.text.trim().length <= 1);
      if (
        (qp.needsVisualCrop || hasShortOptionArtifact) &&
        qp.pageNumber === qp.endPageNumber &&
        qp.yTop > qp.yBottom + 16
      ) {
        const filename = `qp_q${qp.questionNumber}.png`;
        qpCropJobs.push({
          itemIndex: i,
          pageNumber: qp.pageNumber,
          yTopPdf: qp.yTop,
          yBottomPdf: qp.yBottom,
          outputPath: path.join(assetAbsDir, filename),
          publicUrl: `/api/v1/static/${assetRelDir.replace(/\\/g, '/')}/${filename}`,
        });
      }

      if (
        ak &&
        ak.akNeedsVisualCrop &&
        ak.pageNumber === ak.endPageNumber &&
        ak.yTop > ak.yBottom + 20
      ) {
        const filename = `ak_q${qp.questionNumber}.png`;
        akCropJobs.push({
          itemIndex: i,
          pageNumber: ak.pageNumber,
          yTopPdf: ak.yTop,
          yBottomPdf: ak.yBottom,
          outputPath: path.join(assetAbsDir, filename),
          publicUrl: `/api/v1/static/${assetRelDir.replace(/\\/g, '/')}/${filename}`,
        });
      }
    }

    const qpAssetsByIdx = new Map<number, DiagramAsset[]>();
    if (qpCropJobs.length > 0) {
      await pdfRendererService.cropPdfRegions(
        qpPath,
        qpCropJobs.map((j) => ({
          pageNumber: j.pageNumber,
          yTopPdf: j.yTopPdf,
          yBottomPdf: j.yBottomPdf,
          scale: 2.0,
          outputPath: j.outputPath,
        }))
      );
      for (const j of qpCropJobs) {
        const list = qpAssetsByIdx.get(j.itemIndex) || [];
        list.push({
          role: 'question_sheet',
          url: j.publicUrl,
          pageNumber: j.pageNumber,
          caption: `Original Exam Paper · Page ${j.pageNumber}, Q${alignedItems[j.itemIndex].qp.questionNumber}`,
        });
        qpAssetsByIdx.set(j.itemIndex, list);
      }
    }

    if (akPath && akCropJobs.length > 0) {
      await pdfRendererService.cropPdfRegions(
        akPath,
        akCropJobs.map((j) => ({
          pageNumber: j.pageNumber,
          yTopPdf: j.yTopPdf,
          yBottomPdf: j.yBottomPdf,
          scale: 2.0,
          outputPath: j.outputPath,
        }))
      );
      for (const j of akCropJobs) {
        const list = qpAssetsByIdx.get(j.itemIndex) || [];
        list.push({
          role: 'solution_sheet',
          url: j.publicUrl,
          pageNumber: j.pageNumber,
          caption: `Verified Solution & Formula Derivation · Page ${j.pageNumber}`,
        });
        qpAssetsByIdx.set(j.itemIndex, list);
      }
    }

    // Build validated DB payloads and detect review flags (NEVER invent an answer!)
    await this.clearUnreferencedExamLinks(exam.id);

    let verifiedCount = 0;
    let flaggedCount = 0;
    const qpFilename = path.basename(qpPath);
    const akFilename = akPath ? path.basename(akPath) : null;

    await prisma.$transaction(
      async (tx) => {
      for (let i = 0; i < alignedItems.length; i++) {
        const { qp, ak, matchNote } = alignedItems[i];
        const flagReasons: string[] = [];

        // Prefer QP options; fallback to AK options if QP cut an option line
        const baseOptions =
          qp.options.length >= 4
            ? qp.options
            : ak && ak.options.length >= 4
            ? ak.options
            : qp.options.length >= (ak?.options.length || 0)
            ? qp.options
            : ak!.options;

        if (baseOptions.length < 4) {
          flagReasons.push(`Incomplete options extracted (${baseOptions.length}/4)`);
        }

        // Determine verified correct answer from Answer Key ONLY (never guess!)
        let verifiedAnswer: 'A' | 'B' | 'C' | 'D' | undefined;
        if (!ak) {
          flagReasons.push('No matching item found in Answer Key PDF');
        } else {
          if (ak.explicitAnswer && ak.checkedAnswer && ak.explicitAnswer !== ak.checkedAnswer) {
            flagReasons.push(
              `Answer Key mismatch: checkmark on ${ak.checkedAnswer} vs Answer line ${ak.explicitAnswer}`
            );
          }
          verifiedAnswer = ak.explicitAnswer || ak.checkedAnswer;
          if (!verifiedAnswer) {
            flagReasons.push('Answer Key match missing explicit answer or checkmark');
          }
        }

        if (qp.hasBrokenDiagramPlaceholder) {
          flagReasons.push('Source PDF has missing diagram placeholder ("Question Diagram")');
        }
        if (qp.uncertainLigature || ak?.uncertainLigature) {
          flagReasons.push('Uncertain PDF font ligature character reconstructed');
        }
        if (matchNote) {
          flagReasons.push(matchNote);
        }

        // Ensure critical uncertainty keeps approvalStatus PENDING_REVIEW
        const isCriticallyUncertain =
          !verifiedAnswer ||
          baseOptions.length < 2 ||
          qp.hasBrokenDiagramPlaceholder ||
          Boolean(ak?.explicitAnswer && ak?.checkedAnswer && ak.explicitAnswer !== ak.checkedAnswer);

        const approvalStatus = isCriticallyUncertain
          ? ContentApprovalStatus.PENDING_REVIEW
          : ContentApprovalStatus.VERIFIED_APPROVED;

        if (approvalStatus === ContentApprovalStatus.PENDING_REVIEW) {
          flaggedCount++;
        } else {
          verifiedCount++;
        }

        // Do not attach redundant whole-question paper crops or solution sheets to digital questions
        const assets = (qpAssetsByIdx.get(i) || []).filter(
          (a) => a.role !== 'question_sheet' && a.role !== 'solution_sheet'
        );
        const promptText =
          qp.prompt.length >= 5
            ? qp.prompt
            : ak?.prompt && ak.prompt.length >= 5
            ? ak.prompt
            : `Question ${qp.questionNumber} (See attached paper extract)`;

        const normalizedOptions = (['A', 'B', 'C', 'D'] as const)
          .map((lbl) => {
            const found = baseOptions.find((o) => o.label === lbl);
            if (!found && baseOptions.length < 4) return null;
            const optText = found?.text?.trim() || `(See option ${lbl} on attached formula sheet)`;
            return {
              label: lbl,
              text: optText,
              isCorrect: verifiedAnswer ? verifiedAnswer === lbl : false,
            };
          })
          .filter((o): o is { label: 'A' | 'B' | 'C' | 'D'; text: string; isCorrect: boolean } => o !== null);

        // If fewer than 2 options were parsed cleanly, preserve what was parsed cleanly with option A fallback
        const safeOptions =
          normalizedOptions.length >= 2
            ? normalizedOptions
            : ['A', 'B', 'C', 'D'].map((lbl) => ({
                label: lbl,
                text: `(See option ${lbl} on original booklet page ${qp.pageNumber})`,
                isCorrect: verifiedAnswer === lbl,
              }));

        const topicId = resolveBestTopicId(promptText, ak?.textbookReference, topicCandidates);
        const explanationText =
          ak?.explanation?.trim() ||
          (verifiedAnswer
            ? `Verified official Answer Key choice: ${verifiedAnswer}.`
            : 'Pending human verification against the official marking booklet.');

        const createdQuestion = await tx.question.create({
          data: {
            topicId,
            prompt: promptText,
            questionNumber: qp.questionNumber,
            sectionTitle: qp.sectionTitle || null,
            passageText: qp.passageText || null,
            imageUrl: null,
            diagramAssetsJson: assets.length > 0 ? (assets as any) : undefined,
            difficulty: DifficultyLevel.MEDIUM,
            practiceLevel: PracticeStyleLevel.ENTRANCE_STYLE,
            explanation: explanationText,
            stepByStepExplanation: ak?.explanation?.trim() || null,
            sourceType: QuestionSourceType.PAST_ENTRANCE_EXAM,
            approvalStatus,
            reviewFlagReason: flagReasons.length > 0 ? flagReasons.join(' | ') : null,
            sourceDocument: `${qpFilename}, Page ${qp.pageNumber}, Q${qp.questionNumber}`,
            sourceExplanationDoc: ak && akFilename
              ? `${akFilename}, Page ${ak.pageNumber}, Q${ak.questionNumber}`
              : null,
            examYear: exam.year,
            examRound: exam.roundLabel || null,
            sourcePageNumber: qp.pageNumber,
            explanationPageNumber: ak?.pageNumber || null,
            textbookReference: ak?.textbookReference || null,
            verifiedBy:
              approvalStatus === ContentApprovalStatus.VERIFIED_APPROVED
                ? 'Hybrid PDF Extractor + Official Answer Key Match'
                : null,
            options: {
              create: safeOptions,
            },
          },
        });

        await tx.examQuestion.create({
          data: {
            examId: exam.id,
            questionId: createdQuestion.id,
            orderIndex: i + 1,
            marks: qp.marks || 1,
          },
        });
      }

      const totalOriginalQuestions = qpExtract.declaredQuestionCount || alignedItems.length;
      const totalMarks = qpExtract.declaredTotalMarks || alignedItems.reduce((s, x) => s + (x.qp.marks || 1), 0);
      const extractionStatus =
        alignedItems.length === 0
          ? 'NEEDS_REVIEW'
          : flaggedCount > 0
          ? 'COMPLETED_WITH_FLAGS'
          : 'COMPLETED';

      await tx.exam.update({
        where: { id: exam.id },
        data: {
          durationMinutes: qpExtract.declaredTimeMinutes || exam.durationMinutes,
          totalMarks,
          passMarks: Math.ceil(totalMarks * 0.5),
          totalOriginalQuestions,
          verifiedCount,
          flaggedCount,
          extractionStatus,
          packVersion: { increment: 1 },
        },
      });
    }, { timeout: 60000, maxWait: 15000 });

    const extractionStatus =
      alignedItems.length === 0
        ? 'NEEDS_REVIEW'
        : flaggedCount > 0
        ? 'COMPLETED_WITH_FLAGS'
        : 'COMPLETED';

    return {
      examId: exam.id,
      code: exam.code,
      title: exam.title,
      declaredQuestions: qpExtract.declaredQuestionCount || alignedItems.length,
      extractedQpCount: qpExtract.questions.length,
      extractedAkCount: akExtract.questions.length,
      savedCount: alignedItems.length,
      verifiedCount,
      flaggedCount,
      visualCropsGenerated: qpCropJobs.length + akCropJobs.length,
      extractionStatus,
      errors: [],
    };
  }
}

export const examExtractorService = new ExamExtractorService();
