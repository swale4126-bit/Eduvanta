import fs from 'fs';
import path from 'path';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

let pdfjsLib: any = null;
try {
  const pPath = path.resolve(process.cwd(), 'public/pdfjs/pdf.min.js');
  const wPath = path.resolve(process.cwd(), 'public/pdfjs/pdf.worker.min.js');
  if (fs.existsSync(pPath)) {
    pdfjsLib = require(pPath);
    if (pdfjsLib?.GlobalWorkerOptions && fs.existsSync(wPath)) {
      pdfjsLib.GlobalWorkerOptions.workerSrc = wPath;
    }
  }
} catch {
  pdfjsLib = null;
}

async function getPdfPageCount(filePath: string): Promise<number> {
  if (pdfjsLib) {
    try {
      const data = new Uint8Array(fs.readFileSync(filePath));
      const doc = await pdfjsLib.getDocument({ data, verbosity: 0 }).promise;
      if (doc?.numPages && doc.numPages > 0) {
        return doc.numPages;
      }
    } catch {
      // fallback to buffer parse
    }
  }
  try {
    const buffer = fs.readFileSync(filePath);
    const content = buffer.toString('latin1');
    const matches = content.match(/\/Type\s*\/Page[^s]/g);
    if (matches && matches.length > 0) {
      return matches.length;
    }
    const countMatch = content.match(/\/Count\s+(\d+)/);
    if (countMatch && countMatch[1]) {
      return parseInt(countMatch[1], 10);
    }
  } catch (err) {
    console.error(`Error reading ${filePath}:`, err);
  }
  return 150;
}

interface TextbookMapping {
  gradeLevel: number;
  subjectCode: string;
  subjectName: string;
  stream: 'GENERAL' | 'NATURAL_SCIENCE' | 'SOCIAL_SCIENCE';
  relPath: string;
}

const TEXTBOOK_MAPPINGS: TextbookMapping[] = [
  // Grade 9
  { gradeLevel: 9, subjectCode: 'BIO', subjectName: 'Biology', stream: 'GENERAL', relPath: 'content_sources/textbooks/Grade_09/biology_nc9_Compressed.pdf' },
  { gradeLevel: 9, subjectCode: 'CHEM', subjectName: 'Chemistry', stream: 'GENERAL', relPath: 'content_sources/textbooks/Grade_09/chemistry_nc9_Compressed.pdf' },
  { gradeLevel: 9, subjectCode: 'PHY', subjectName: 'Physics', stream: 'GENERAL', relPath: 'content_sources/textbooks/Grade_09/physics_nc9_Compressed.pdf' },
  { gradeLevel: 9, subjectCode: 'MATH', subjectName: 'Mathematics', stream: 'GENERAL', relPath: 'content_sources/textbooks/Grade_09/maths_nc9_Compressed.pdf' },
  { gradeLevel: 9, subjectCode: 'ENG', subjectName: 'English', stream: 'GENERAL', relPath: 'content_sources/textbooks/Grade_09/english_nc9_Compressed.pdf' },
  { gradeLevel: 9, subjectCode: 'GEO', subjectName: 'Geography', stream: 'GENERAL', relPath: 'content_sources/textbooks/Grade_09/geography_nc9_Compressed.pdf' },
  { gradeLevel: 9, subjectCode: 'HIST', subjectName: 'History', stream: 'GENERAL', relPath: 'content_sources/textbooks/Grade_09/history_nc9_Compressed.pdf' },
  { gradeLevel: 9, subjectCode: 'ECON', subjectName: 'Economics', stream: 'GENERAL', relPath: 'content_sources/textbooks/Grade_09/economics_nc9_Compressed.pdf' },
  { gradeLevel: 9, subjectCode: 'CIT', subjectName: 'Citizenship', stream: 'GENERAL', relPath: 'content_sources/textbooks/Grade_09/citizenship_nc9_Compressed.pdf' },
  { gradeLevel: 9, subjectCode: 'IT', subjectName: 'Information Technology', stream: 'GENERAL', relPath: 'content_sources/textbooks/Grade_09/it_nc9_Compressed.pdf' },

  // Grade 10
  { gradeLevel: 10, subjectCode: 'BIO', subjectName: 'Biology', stream: 'GENERAL', relPath: 'content_sources/textbooks/Grade_10/10_biology_nc_Compressed.pdf' },
  { gradeLevel: 10, subjectCode: 'CHEM', subjectName: 'Chemistry', stream: 'GENERAL', relPath: 'content_sources/textbooks/Grade_10/chemistry_nc10_Compressed.pdf' },
  { gradeLevel: 10, subjectCode: 'PHY', subjectName: 'Physics', stream: 'GENERAL', relPath: 'content_sources/textbooks/Grade_10/physics_nc10_Compressed.pdf' },
  { gradeLevel: 10, subjectCode: 'MATH', subjectName: 'Mathematics', stream: 'GENERAL', relPath: 'content_sources/textbooks/Grade_10/maths_nc10_Compressed.pdf' },
  { gradeLevel: 10, subjectCode: 'ENG', subjectName: 'English', stream: 'GENERAL', relPath: 'content_sources/textbooks/Grade_10/english_nc10_Compressed.pdf' },
  { gradeLevel: 10, subjectCode: 'GEO', subjectName: 'Geography', stream: 'GENERAL', relPath: 'content_sources/textbooks/Grade_10/geography_nc10_Compressed.pdf' },
  { gradeLevel: 10, subjectCode: 'HIST', subjectName: 'History', stream: 'GENERAL', relPath: 'content_sources/textbooks/Grade_10/history_nc10_Compressed.pdf' },
  { gradeLevel: 10, subjectCode: 'ECON', subjectName: 'Economics', stream: 'GENERAL', relPath: 'content_sources/textbooks/Grade_10/economics_nc10_Compressed.pdf' },
  { gradeLevel: 10, subjectCode: 'CIT', subjectName: 'Citizenship', stream: 'GENERAL', relPath: 'content_sources/textbooks/Grade_10/citizenship_nc10_Compressed.pdf' },
  { gradeLevel: 10, subjectCode: 'IT', subjectName: 'Information Technology', stream: 'GENERAL', relPath: 'content_sources/textbooks/Grade_10/ict_nc10_Compressed.pdf' },

  // Grade 11 Natural Science
  { gradeLevel: 11, subjectCode: 'BIO-NAT', subjectName: 'Biology', stream: 'NATURAL_SCIENCE', relPath: 'content_sources/textbooks/Grade_11/Natural_Science/G11-Biology-STB-2023-web.pdf' },
  { gradeLevel: 11, subjectCode: 'CHEM-NAT', subjectName: 'Chemistry', stream: 'NATURAL_SCIENCE', relPath: 'content_sources/textbooks/Grade_11/Natural_Science/G11-Chemistry-STB-2023-web.pdf' },
  { gradeLevel: 11, subjectCode: 'PHY-NAT', subjectName: 'Physics', stream: 'NATURAL_SCIENCE', relPath: 'content_sources/textbooks/Grade_11/Natural_Science/G11-Physics-STB-2023-web.pdf' },
  { gradeLevel: 11, subjectCode: 'MATH-NAT', subjectName: 'Mathematics (Natural)', stream: 'NATURAL_SCIENCE', relPath: 'content_sources/textbooks/Grade_11/Natural_Science/G11-Mathematics-STB-2023-web.pdf' },
  { gradeLevel: 11, subjectCode: 'ENG-NAT', subjectName: 'English', stream: 'NATURAL_SCIENCE', relPath: 'content_sources/textbooks/Grade_11/Natural_Science/G11-English-STB-2023-web.pdf' },

  // Grade 11 Social Science
  { gradeLevel: 11, subjectCode: 'ECON-SOC', subjectName: 'Economics', stream: 'SOCIAL_SCIENCE', relPath: 'content_sources/textbooks/Grade_11/Social_Science/G11-Economics-STB-2023-web.pdf' },
  { gradeLevel: 11, subjectCode: 'GEO-SOC', subjectName: 'Geography', stream: 'SOCIAL_SCIENCE', relPath: 'content_sources/textbooks/Grade_11/Social_Science/G11-Geography-STB-2023-web.pdf' },
  { gradeLevel: 11, subjectCode: 'HIST-SOC', subjectName: 'History', stream: 'SOCIAL_SCIENCE', relPath: 'content_sources/textbooks/Grade_11/Social_Science/G11-History-STB-2023-web.pdf' },
  { gradeLevel: 11, subjectCode: 'MATH-SOC', subjectName: 'Mathematics (Social)', stream: 'SOCIAL_SCIENCE', relPath: 'content_sources/textbooks/Grade_11/Social_Science/G11-Mathematics-STB-2023-web.pdf' },
  { gradeLevel: 11, subjectCode: 'ENG-SOC', subjectName: 'English', stream: 'SOCIAL_SCIENCE', relPath: 'content_sources/textbooks/Grade_11/Social_Science/G11-English-STB-2023-web.pdf' },

  // Grade 12 Natural Science
  { gradeLevel: 12, subjectCode: 'BIO-NAT', subjectName: 'Biology', stream: 'NATURAL_SCIENCE', relPath: 'content_sources/textbooks/Grade_12/Natural_Science/Biology Grade 12 new textbook.pdf' },
  { gradeLevel: 12, subjectCode: 'CHEM-NAT', subjectName: 'Chemistry', stream: 'NATURAL_SCIENCE', relPath: 'content_sources/textbooks/Grade_12/Natural_Science/Chemistry Grade 12 new textbook.pdf' },
  { gradeLevel: 12, subjectCode: 'PHY-NAT', subjectName: 'Physics', stream: 'NATURAL_SCIENCE', relPath: 'content_sources/textbooks/Grade_12/Natural_Science/Physics Grade 12 new textbook.pdf' },
  { gradeLevel: 12, subjectCode: 'MATH-NAT', subjectName: 'Mathematics (Natural)', stream: 'NATURAL_SCIENCE', relPath: 'content_sources/textbooks/Grade_12/Natural_Science/G12-Mathematics-STB-2023-web.pdf' },
  { gradeLevel: 12, subjectCode: 'ENG-NAT', subjectName: 'English', stream: 'NATURAL_SCIENCE', relPath: 'content_sources/textbooks/Grade_12/Natural_Science/G12-English-STB-2023-web.pdf' },

  // Grade 12 Social Science
  { gradeLevel: 12, subjectCode: 'GEO-SOC', subjectName: 'Geography', stream: 'SOCIAL_SCIENCE', relPath: 'content_sources/textbooks/Grade_12/Social_Science/G12-Geography-STB-2023-web.pdf' },
  { gradeLevel: 12, subjectCode: 'HIST-SOC', subjectName: 'History', stream: 'SOCIAL_SCIENCE', relPath: 'content_sources/textbooks/Grade_12/Social_Science/G12-History-STB-2023-web.pdf' },
  { gradeLevel: 12, subjectCode: 'MATH-SOC', subjectName: 'Mathematics (Social)', stream: 'SOCIAL_SCIENCE', relPath: 'content_sources/textbooks/Grade_12/Social_Science/G12-Mathematics-STB-2023-web.pdf' },
  { gradeLevel: 12, subjectCode: 'ENG-SOC', subjectName: 'English', stream: 'SOCIAL_SCIENCE', relPath: 'content_sources/textbooks/Grade_12/Social_Science/G12-English-STB-2023-web.pdf' },
  { gradeLevel: 12, subjectCode: 'ECON-SOC', subjectName: 'Economics', stream: 'SOCIAL_SCIENCE', relPath: 'content_sources/textbooks/Grade_12/Social_Science/grade 12-economics_fetena_net_7ff1.pdf' },
];

async function ingestAllTextbooks() {
  console.log('--- Starting Textbook Ingestion Process ---');

  // Cache grades
  const grades = await prisma.grade.findMany();
  const gradeMap = new Map(grades.map(g => [g.level, g]));

  let ingestedCount = 0;

  for (const mapping of TEXTBOOK_MAPPINGS) {
    const fullDiskPath = path.resolve(mapping.relPath);
    if (!fs.existsSync(fullDiskPath)) {
      console.warn(`[WARN] File not found on disk: ${fullDiskPath}`);
      continue;
    }

    const grade = gradeMap.get(mapping.gradeLevel);
    if (!grade) {
      console.warn(`[WARN] Grade level ${mapping.gradeLevel} not found in DB!`);
      continue;
    }

    // Find or create subject
    let subject = await prisma.subject.findFirst({
      where: {
        gradeId: grade.id,
        code: mapping.subjectCode,
      },
      include: {
        chapters: {
          orderBy: { number: 'asc' },
          include: { topics: true }
        }
      }
    });

    if (!subject) {
      console.log(`[INFO] Creating missing subject: ${mapping.subjectName} (${mapping.subjectCode}) Grade ${mapping.gradeLevel}`);
      subject = await prisma.subject.create({
        data: {
          name: mapping.subjectName,
          code: mapping.subjectCode,
          gradeId: grade.id,
          stream: mapping.stream,
          colorHex: '#3B82F6',
          orderIndex: mapping.gradeLevel * 10,
        },
        include: {
          chapters: {
            orderBy: { number: 'asc' },
            include: { topics: true }
          }
        }
      });
    }

    const stat = fs.statSync(fullDiskPath);
    const totalPages = await getPdfPageCount(fullDiskPath);

    // Build Table of Contents from chapters or fallback units
    let toc: any[] = [];
    if (subject.chapters && subject.chapters.length > 0) {
      const pageInterval = Math.max(1, Math.floor((totalPages - 10) / subject.chapters.length));
      toc = subject.chapters.map((ch, idx) => ({
        unitNumber: ch.number,
        title: ch.title,
        startPage: Math.min(totalPages, 5 + idx * pageInterval),
        topics: ch.topics.map((t, tIdx) => ({
          title: t.title,
          page: Math.min(totalPages, 5 + idx * pageInterval + (tIdx * 4))
        }))
      }));
    } else {
      // Default placeholder units
      const numUnits = 5;
      const interval = Math.floor(totalPages / numUnits);
      toc = Array.from({ length: numUnits }, (_, i) => ({
        unitNumber: i + 1,
        title: `Unit ${i + 1}: Core Concepts`,
        startPage: Math.min(totalPages, 1 + i * interval),
        topics: []
      }));
    }

    const title = `${subject.name} Grade ${mapping.gradeLevel} Student's Textbook`;

    // Upsert into Textbook model
    await prisma.textbook.upsert({
      where: { subjectId: subject.id },
      create: {
        subjectId: subject.id,
        title,
        gradeLevel: mapping.gradeLevel,
        filePath: mapping.relPath.replace(/\\/g, '/'),
        totalPages,
        fileSizeBytes: stat.size,
        editionYear: '2023 New Curriculum',
        tableOfContents: toc,
      },
      update: {
        title,
        filePath: mapping.relPath.replace(/\\/g, '/'),
        totalPages,
        fileSizeBytes: stat.size,
        editionYear: '2023 New Curriculum',
        tableOfContents: toc,
      }
    });

    console.log(`[SUCCESS] Ingested: ${title} (${totalPages} pages, ${(stat.size / 1024 / 1024).toFixed(1)} MB)`);
    ingestedCount++;
  }

  console.log(`--- Finished Textbook Ingestion: ${ingestedCount} textbooks linked successfully ---`);
}

ingestAllTextbooks()
  .catch(err => {
    console.error('Textbook ingestion error:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
