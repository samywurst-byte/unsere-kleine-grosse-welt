// Druckpaket „Rechnen bis zum Schulstart“: npx tsx scripts/rechenkurs.ts <out.pdf> [Name] [Wochen, z. B. 1,2]
import { readFileSync, writeFileSync } from 'node:fs';
import { renderMathCourse } from '../src/services/mathCoursePdf';

const out = process.argv[2] ?? 'rechenkurs.pdf';
const name = process.argv[3] || undefined;
const weeks = process.argv[4] ? process.argv[4].split(',').map(Number) : undefined;
const f = (n: string) => readFileSync(`public/fonts/${n}`);
const bytes = await renderMathCourse({ regular: f('andika-regular.ttf'), bold: f('andika-bold.ttf'), school: f('grundschrift.ttf') }, { name, weeks });
writeFileSync(out, bytes);
console.log(out, bytes.length, 'bytes');
