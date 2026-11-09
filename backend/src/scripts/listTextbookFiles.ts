import fs from 'fs';
import path from 'path';

function walk(dir: string): string[] {
  let results: string[] = [];
  const list = fs.readdirSync(dir);
  for (const item of list) {
    const full = path.join(dir, item);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      results = results.concat(walk(full));
    } else if (item.endsWith('.pdf')) {
      results.push(full);
    }
  }
  return results;
}

const files = walk('content_sources/textbooks');
console.log(`Total textbook PDFs found: ${files.length}\n`);
for (const f of files) {
  const norm = f.replace(/\\/g, '/');
  const sizeMb = (fs.statSync(f).size / (1024 * 1024)).toFixed(1);
  console.log(`• ${norm} (${sizeMb} MB)`);
}
