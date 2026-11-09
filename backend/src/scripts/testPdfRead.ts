import fs from 'fs';
import path from 'path';

function getPdfPageCount(filePath: string): number {
  try {
    const buffer = fs.readFileSync(filePath);
    // Search for /Type /Pages /Count (\d+) or count occurrences of /Type\s*\/Page[^s]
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
  return 100; // fallback
}

const sample = 'content_sources/textbooks/Grade_09/physics_nc9_Compressed.pdf';
if (fs.existsSync(sample)) {
  const stat = fs.statSync(sample);
  console.log(`Sample: ${sample}`);
  console.log(`Size: ${(stat.size / 1024 / 1024).toFixed(2)} MB`);
  console.log(`Pages: ${getPdfPageCount(sample)}`);
} else {
  console.log('Sample not found at', sample);
}
