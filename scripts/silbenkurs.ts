// Druckpaket „Silben lesen lernen in 30 Tagen“: npx tsx scripts/silbenkurs.ts <out.pdf> [Name mit Silbenstrich, z. B. Ma-ja] [Wochen, z. B. 1,2]
import { readFileSync, writeFileSync } from 'node:fs';
import { renderSyllableCourse } from '../src/services/syllableCoursePdf';

const out = process.argv[2] ?? 'silbenkurs.pdf';
const name = process.argv[3] || undefined;
const weeks = process.argv[4]?.split(',').map(Number);
const f = (n: string) => readFileSync(`public/fonts/${n}`);
const bytes = await renderSyllableCourse({ regular: f('andika-regular.ttf'), bold: f('andika-bold.ttf'), school: f('grundschrift.ttf') }, { name, weeks });
writeFileSync(out, bytes);
console.log(out, bytes.length, 'bytes');
