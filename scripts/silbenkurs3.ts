// Silbenkurs Teil 3 „Sätze, Geschichten und der Stift“: npx tsx scripts/silbenkurs3.ts <out.pdf> [Name mit Silbenstrich] [Wochen]
import { readFileSync, writeFileSync } from 'node:fs';
import { renderCourse3 } from '../src/services/readingCourse3Pdf';

const out = process.argv[2] ?? 'silbenkurs-teil3.pdf';
const name = process.argv[3] || undefined;
const weeks = process.argv[4] ? process.argv[4].split(',').map(Number) : undefined;
const f = (n: string) => readFileSync(`public/fonts/${n}`);
const bytes = await renderCourse3({ regular: f('andika-regular.ttf'), bold: f('andika-bold.ttf'), school: f('grundschrift.ttf') }, { name, weeks });
writeFileSync(out, bytes);
console.log(out, bytes.length, 'bytes');
