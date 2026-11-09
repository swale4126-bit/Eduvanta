import fs from 'fs';
import path from 'path';

interface ExamPair {
  stream: 'NATURAL_SCIENCE' | 'SOCIAL_SCIENCE';
  subjectName: string;
  year: number;
  round?: string;
  questionPaperPath: string;
  answerKeyPath?: string;
}

function scanEntranceExams() {
  const baseDir = 'content_sources/entrance_exams';
  const pairs: Map<string, ExamPair> = new Map();

  function scanFolder(streamDir: string, stream: 'NATURAL_SCIENCE' | 'SOCIAL_SCIENCE') {
    const fullDir = path.join(baseDir, streamDir);
    if (!fs.existsSync(fullDir)) return;

    const files = fs.readdirSync(fullDir).filter(f => f.endsWith('.pdf'));

    for (const f of files) {
      // Example filename: Grade-12-Biology_2014-EC-Round-1_Entrance-Exam_Question-Paper.pdf
      // or Grade-12-Biology_2014-EC-Round-1_Entrance-Exam_Answer-Key.pdf
      const isQuestion = f.includes('Question-Paper');
      const isAnswer = f.includes('Answer-Key');
      const relPath = path.join(baseDir, streamDir, f).replace(/\\/g, '/');

      // extract subject & year
      // Patterns: Grade-12-<Subject>_<Year>-EC[-Round-X]_Entrance-Exam_...
      const match = f.match(/Grade-12-([A-Za-z]+)_(\d{4})-EC(-Round-\d)?/i);
      if (match) {
        const subjectName = match[1];
        const year = parseInt(match[2], 10);
        const round = match[3] ? match[3].replace('-', '') : undefined;
        const key = `${stream}_${subjectName}_${year}_${round || 'R1'}`;

        if (!pairs.has(key)) {
          pairs.set(key, {
            stream,
            subjectName,
            year,
            round,
            questionPaperPath: isQuestion ? relPath : '',
            answerKeyPath: isAnswer ? relPath : undefined
          });
        } else {
          const p = pairs.get(key)!;
          if (isQuestion) p.questionPaperPath = relPath;
          if (isAnswer) p.answerKeyPath = relPath;
        }
      }
    }
  }

  scanFolder('Natural_Science', 'NATURAL_SCIENCE');
  scanFolder('Social_Science', 'SOCIAL_SCIENCE');

  console.log(`Matched ${pairs.size} unique Exam sets (Question Paper + Answer Key):`);
  for (const [key, pair] of pairs.entries()) {
    console.log(`- [${pair.stream}] ${pair.subjectName} (${pair.year} E.C.${pair.round ? ' ' + pair.round : ''}) | QP: ${pair.questionPaperPath ? 'OK' : 'MISSING'} | AK: ${pair.answerKeyPath ? 'OK' : 'MISSING'}`);
  }
}

scanEntranceExams();
