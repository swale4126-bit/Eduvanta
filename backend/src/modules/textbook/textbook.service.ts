import { PrismaClient, StreamType } from '@prisma/client';
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';

const prisma = new PrismaClient();

// Verified front-matter page counts (pages before printed Book Page 1) for PDFs whose
// early pages use vector-outlined text or irregular layouts, keyed by lowercase filename.
const KNOWN_FRONT_MATTER_PAGES: Record<string, number> = {
  // Grade 9
  'biology_nc9_compressed.pdf': 5,
  'chemistry_nc9_compressed.pdf': 7,
  'physics_nc9_compressed.pdf': 6,
  'maths_nc9_compressed.pdf': 9,
  'english_nc9_compressed.pdf': 12,
  'english_nc9_compressed..pdf': 12,
  'geography_nc9_compressed.pdf': 8,
  'history_nc9_compressed.pdf': 7,
  'economics_nc9_compressed.pdf': 4,
  'citizenship_nc9_compressed.pdf': 9,
  'it_nc9_compressed.pdf': 7,

  // Grade 10
  '10_biology_nc_compressed.pdf': 6,
  'chemistry_nc10_compressed.pdf': 6,
  'physics_nc10_compressed.pdf': 6,
  'maths_nc10_compressed.pdf': 10,
  'english_nc10_compressed.pdf': 8,
  'geography_nc10_compressed.pdf': 8,
  'history_nc10_compressed.pdf': 7,
  'economics_nc10_compressed.pdf': 7,
  'citizenship_nc10_compressed.pdf': 10,
  'ict_nc10_compressed.pdf': 8,
  'amharic_nc10_compressed.pdf': 5,
  'z_it_tg10_compressed.pdf': 9,

  // Grade 11
  'g11-biology-stb-2023-web.pdf': 10,
  'g11-chemistry-stb-2023-web.pdf': 10,
  'g11-economics-stb-2023-web.pdf': 11,
  'g11-english-stb-2023-web.pdf': 6,
  'g11-geography-stb-2023-web.pdf': 8,
  'g11-history-stb-2023-web.pdf': 7,
  'g11-mathematics-stb-2023-web.pdf': 12,
  'g11-physics-stb-2023-web.pdf': 6,

  // Grade 12
  'biology grade 12 new textbook.pdf': 7,
  'chemistry grade 12 new textbook.pdf': 5,
  'g12-english-stb-2023-web.pdf': 6,
  'g12-geography-stb-2023-web.pdf': 9,
  'g12-history-stb-2023-web.pdf': 7,
  'g12-mathematics-stb-2023-web.pdf': 10,
  'physics grade 12 new textbook.pdf': 3,
  'grade 12-economics_fetena_net_7ff1.pdf': 10,
};

const detectedOffsetCache = new Map<string, number>();

function resolveExistingPdfPath(filePath: string): string | null {
  const possiblePaths = [
    path.resolve(filePath),
    path.resolve(process.cwd(), filePath),
    path.resolve(process.cwd(), 'backend', filePath),
    path.resolve('c:/Users/hp/Documents/Main_PROJECTS/Eduvanta/backend', filePath),
  ];
  for (const p of possiblePaths) {
    if (fs.existsSync(p)) {
      return p;
    }
  }
  return null;
}

function loadPdfJs(): any | null {
  const candidates = [
    path.resolve(process.cwd(), 'public/pdfjs/pdf.min.js'),
    path.resolve(process.cwd(), 'backend/public/pdfjs/pdf.min.js'),
    path.resolve('c:/Users/hp/Documents/Main_PROJECTS/Eduvanta/backend/public/pdfjs/pdf.min.js'),
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const lib = require(c);
      const workerPath = path.join(path.dirname(c), 'pdf.worker.min.js');
      if (fs.existsSync(workerPath) && lib?.GlobalWorkerOptions) {
        lib.GlobalWorkerOptions.workerSrc = workerPath;
      }
      return lib;
    }
  }
  return null;
}

async function detectFrontMatterOffsetFromPdf(fullPath: string): Promise<number> {
  let mtimeMs = 0;
  try {
    mtimeMs = fs.statSync(fullPath).mtimeMs;
  } catch {
    return 0;
  }
  const cacheKey = `${fullPath}:${mtimeMs}`;
  const cached = detectedOffsetCache.get(cacheKey);
  if (cached !== undefined) {
    return cached;
  }

  let detected = 0;
  try {
    const pdfjsLib = loadPdfJs();
    if (!pdfjsLib) return 0;
    const doc = await pdfjsLib.getDocument({
      url: pathToFileURL(fullPath).href,
      verbosity: 0,
      disableAutoFetch: true,
    }).promise;

    try {
      const labels: string[] | null = await doc.getPageLabels().catch(() => null);
      if (Array.isArray(labels)) {
        const idx = labels.findIndex((lbl) => lbl === '1');
        if (idx > 0 && idx < doc.numPages) {
          detectedOffsetCache.set(cacheKey, idx);
          return idx;
        }
      }

      const maxScan = Math.min(25, doc.numPages);
      const pageNums: Array<{ isToc: boolean; nums: Set<number> }> = [];
      for (let i = 1; i <= maxScan; i++) {
        const page = await doc.getPage(i);
        const tc = await page.getTextContent();
        const items: string[] = (tc.items || []).map((it: any) => String(it.str || '').trim()).filter(Boolean);
        const joined = items.join(' ');
        const isToc = /\btable of contents\b|\bcontents\b/i.test(joined) || /\.{4,}\s*\d/.test(joined);
        const nums = new Set<number>();
        for (const s of items) {
          if (/^\d{1,2}$/.test(s)) {
            const n = parseInt(s, 10);
            if (n >= 1 && n <= 20) nums.add(n);
          }
        }
        pageNums.push({ isToc, nums });
      }

      // Match 3 consecutive non-ToC pages showing sequential printed numbers n, n+1, n+2.
      for (let idx = 2; idx + 2 < pageNums.length; idx++) {
        const pdfPage = idx + 1;
        if (pageNums[idx].isToc || pageNums[idx + 1].isToc || pageNums[idx + 2].isToc) continue;
        for (let bookPage = 1; bookPage <= 8; bookPage++) {
          if (
            pageNums[idx].nums.has(bookPage) &&
            pageNums[idx + 1].nums.has(bookPage + 1) &&
            pageNums[idx + 2].nums.has(bookPage + 2)
          ) {
            const candidate = pdfPage - bookPage;
            if (candidate >= 0 && candidate < 25) {
              detected = candidate;
              break;
            }
          }
        }
        if (detected > 0) break;
      }
    } finally {
      await doc.destroy().catch(() => undefined);
    }
  } catch {
    detected = 0;
  }

  detectedOffsetCache.set(cacheKey, detected);
  return detected;
}

async function resolveFrontMatterPages(filePath: string): Promise<number> {
  const key = path.basename(filePath).toLowerCase();
  if (Object.prototype.hasOwnProperty.call(KNOWN_FRONT_MATTER_PAGES, key)) {
    return KNOWN_FRONT_MATTER_PAGES[key];
  }
  const fullPath = resolveExistingPdfPath(filePath);
  if (!fullPath) return 0;
  return await detectFrontMatterOffsetFromPdf(fullPath);
}

export class TextbookService {
  async listTextbooks(gradeLevel?: number, stream?: StreamType) {
    const whereClause: any = {};
    if (gradeLevel) whereClause.gradeLevel = gradeLevel;
    if (stream && stream !== 'GENERAL') {
      whereClause.subject = {
        stream: { in: [stream, 'GENERAL'] }
      };
    }

    return await prisma.textbook.findMany({
      where: whereClause,
      include: {
        subject: {
          select: {
            id: true,
            name: true,
            code: true,
            colorHex: true,
            stream: true,
            grade: { select: { level: true, name: true } }
          }
        }
      },
      orderBy: [
        { gradeLevel: 'asc' },
        { title: 'asc' }
      ]
    });
  }

  async getTextbookBySubject(subjectId: string, userId?: string) {
    const cleanId = subjectId.replace(/^tb-offline-/, '').trim();
    const includeClause = {
      subject: {
        select: {
          id: true,
          name: true,
          code: true,
          colorHex: true,
          stream: true,
          grade: { select: { level: true, name: true } }
        }
      },
      readingProgress: userId ? { where: { userId } } : false,
      bookmarks: userId ? { where: { userId }, orderBy: { pageNumber: 'asc' as const } } : false,
      highlights: userId ? { where: { userId }, orderBy: { pageNumber: 'asc' as const } } : false,
    };

    let textbook = await prisma.textbook.findUnique({
      where: { subjectId: cleanId },
      include: includeClause,
    });

    if (!textbook) {
      textbook = await prisma.textbook.findFirst({
        where: {
          OR: [
            { id: cleanId },
            { subject: { code: { equals: cleanId, mode: 'insensitive' } } },
            { subject: { name: { contains: cleanId, mode: 'insensitive' } } },
          ]
        },
        include: includeClause,
        orderBy: { gradeLevel: 'asc' },
      });
    }

    if (!textbook) {
      throw new Error(`No student textbook registered for subject ID ${subjectId}`);
    }

    const frontMatterPages = await resolveFrontMatterPages(textbook.filePath);

    return {
      ...textbook,
      frontMatterPages,
      userProgress: textbook.readingProgress?.[0] || null,
      bookmarks: textbook.bookmarks || [],
      highlights: textbook.highlights || []
    };
  }

  async getTextbookById(textbookId: string, userId?: string) {
    const textbook = await prisma.textbook.findUnique({
      where: { id: textbookId },
      include: {
        subject: {
          select: {
            id: true,
            name: true,
            code: true,
            colorHex: true,
            stream: true,
            grade: { select: { level: true, name: true } }
          }
        },
        readingProgress: userId ? { where: { userId } } : false,
        bookmarks: userId ? { where: { userId }, orderBy: { pageNumber: 'asc' } } : false,
        highlights: userId ? { where: { userId }, orderBy: { pageNumber: 'asc' } } : false,
      }
    });

    if (!textbook) {
      throw new Error(`Textbook not found with ID ${textbookId}`);
    }

    const frontMatterPages = await resolveFrontMatterPages(textbook.filePath);

    return {
      ...textbook,
      frontMatterPages,
      userProgress: textbook.readingProgress?.[0] || null,
      bookmarks: textbook.bookmarks || [],
      highlights: textbook.highlights || []
    };
  }

  private async findTextbookRecord(textbookIdOrSubjectId: string) {
    const cleanId = textbookIdOrSubjectId.replace(/^tb-offline-/, '').trim();
    const textbook = await prisma.textbook.findFirst({
      where: {
        OR: [
          { id: cleanId },
          { subjectId: cleanId },
          { subject: { code: { equals: cleanId, mode: 'insensitive' } } },
          { subject: { name: { contains: cleanId, mode: 'insensitive' } } },
          { title: { contains: cleanId, mode: 'insensitive' } },
        ]
      }
    });

    if (!textbook) {
      throw new Error(`Textbook not found for identifier: ${textbookIdOrSubjectId}`);
    }
    return textbook;
  }

  /**
   * Returns PDF file size and front-matter offset for the HTML viewer in a single DB lookup.
   */
  async getViewerMetadata(textbookIdOrSubjectId: string): Promise<{
    fileSizeBytes: number;
    frontMatterPages: number;
  }> {
    try {
      const textbook = await this.findTextbookRecord(textbookIdOrSubjectId);
      const resolved = resolveExistingPdfPath(textbook.filePath);
      const fileSizeBytes = resolved ? fs.statSync(resolved).size : 0;
      const frontMatterPages = await resolveFrontMatterPages(textbook.filePath);
      return { fileSizeBytes, frontMatterPages };
    } catch {
      return { fileSizeBytes: 0, frontMatterPages: 0 };
    }
  }

  async getFrontMatterPages(textbookIdOrSubjectId: string): Promise<number> {
    const meta = await this.getViewerMetadata(textbookIdOrSubjectId);
    return meta.frontMatterPages;
  }

  async getPdfPath(textbookIdOrSubjectId: string): Promise<string> {
    const textbook = await this.findTextbookRecord(textbookIdOrSubjectId);
    const resolved = resolveExistingPdfPath(textbook.filePath);
    if (resolved) {
      return resolved;
    }

    throw new Error(`Textbook PDF file not found at ${textbook.filePath}`);
  }

  async saveProgress(userId: string, textbookId: string, data: {
    lastReadPage: number;
    preferredTheme?: string;
    zoomLevel?: number;
  }) {
    const textbook = await prisma.textbook.findUnique({
      where: { id: textbookId }
    });

    if (!textbook) {
      throw new Error(`Textbook not found: ${textbookId}`);
    }

    const totalPages = textbook.totalPages || 1;
    const clampedPage = Math.max(1, Math.min(data.lastReadPage, totalPages));
    const percentComplete = Math.min(100, Math.round((clampedPage / totalPages) * 100 * 10) / 10);

    return await prisma.textbookReadingProgress.upsert({
      where: {
        userId_textbookId: {
          userId,
          textbookId
        }
      },
      create: {
        userId,
        textbookId,
        lastReadPage: clampedPage,
        totalPages,
        percentComplete,
        preferredTheme: data.preferredTheme || 'original',
        zoomLevel: data.zoomLevel || 1.0,
      },
      update: {
        lastReadPage: clampedPage,
        totalPages,
        percentComplete,
        preferredTheme: data.preferredTheme,
        zoomLevel: data.zoomLevel,
      }
    });
  }

  async addBookmark(userId: string, textbookId: string, pageNumber: number, title?: string) {
    return await prisma.textbookBookmark.create({
      data: {
        userId,
        textbookId,
        pageNumber,
        title: title || `Page ${pageNumber}`
      }
    });
  }

  async getBookmarks(userId: string, textbookId: string) {
    return await prisma.textbookBookmark.findMany({
      where: { userId, textbookId },
      orderBy: { pageNumber: 'asc' }
    });
  }

  async deleteBookmark(userId: string, bookmarkId: string) {
    return await prisma.textbookBookmark.deleteMany({
      where: { id: bookmarkId, userId }
    });
  }

  async addHighlight(userId: string, textbookId: string, data: {
    pageNumber: number;
    colorHex?: string;
    selectedText?: string;
    noteText?: string;
  }) {
    return await prisma.textbookHighlight.create({
      data: {
        userId,
        textbookId,
        pageNumber: data.pageNumber,
        colorHex: data.colorHex || '#FDE047',
        selectedText: data.selectedText,
        noteText: data.noteText
      }
    });
  }

  async getHighlights(userId: string, textbookId: string) {
    return await prisma.textbookHighlight.findMany({
      where: { userId, textbookId },
      orderBy: { pageNumber: 'asc' }
    });
  }

  async deleteHighlight(userId: string, highlightId: string) {
    return await prisma.textbookHighlight.deleteMany({
      where: { id: highlightId, userId }
    });
  }
}

export const textbookService = new TextbookService();
