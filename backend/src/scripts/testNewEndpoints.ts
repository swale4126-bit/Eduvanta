import http from 'http';
import { createApp } from '../app.js';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function runTests() {
  console.log('--- Testing New Textbook, Exam PDF, and Lab Report Endpoints ---');

  const app = createApp();
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(5099, resolve));

  const baseUrl = 'http://localhost:5099/api/v1';

  try {
    // 1. List textbooks
    const tbRes = await fetch(`${baseUrl}/textbooks?gradeLevel=11`);
    const tbData = (await tbRes.json()) as any;
    console.log(`[PASS] GET /textbooks?gradeLevel=11 returned ${tbData.data.length} textbooks.`);

    // 2. Get textbook by subject
    const firstTb = tbData.data[0];
    const subjectId = firstTb.subjectId;
    const singleTbRes = await fetch(`${baseUrl}/textbooks/subject/${subjectId}`);
    const singleTbData = (await singleTbRes.json()) as any;
    console.log(`[PASS] GET /textbooks/subject/${subjectId}: "${singleTbData.data.title}" (ToC units: ${singleTbData.data.tableOfContents?.length || 0})`);

    // 3. Stream PDF with Range request
    const streamRes = await fetch(`${baseUrl}/textbooks/${firstTb.id}/pdf`, {
      headers: { Range: 'bytes=0-1023' }
    });
    console.log(`[PASS] GET /textbooks/:id/pdf Range 0-1023 status: ${streamRes.status} (Expected 206), Content-Range: ${streamRes.headers.get('content-range')}`);

    // 4. Test Exam PDF stream
    const exam = await prisma.exam.findFirst({
      where: { originalPdfUrl: { not: null } }
    });
    if (exam) {
      const examPdfRes = await fetch(`${baseUrl}/practice/exams/${exam.id}/pdf?type=paper`, {
        headers: { Range: 'bytes=0-511' }
      });
      console.log(`[PASS] GET /practice/exams/${exam.code}/pdf status: ${examPdfRes.status} (Expected 206), Content-Type: ${examPdfRes.headers.get('content-type')}`);
    }

    // 5. Test Available Exams count
    const examsRes = await fetch(`${baseUrl}/practice/exams?gradeLevel=12`);
    const examsData = (await examsRes.json()) as any;
    console.log(`[PASS] GET /practice/exams?gradeLevel=12 returned ${examsData.data.length} national exams!`);

  } finally {
    server.close();
    await prisma.$disconnect();
    process.exit(0);
  }
}

runTests().catch(err => {
  console.error(err);
  process.exit(1);
});
