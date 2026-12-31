// Alle Druckpakete für den Schulstart in einen Ordner: npx tsx scripts/schulstart.ts <ordner> [Name mit Silbenstrich, z. B. Ma-ja]
// Der Name steht nur auf der Kommandozeile, nie im Repo.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { renderMathCourse } from '../src/services/mathCoursePdf';
import { renderCourse3 } from '../src/services/readingCourse3Pdf';
import { plain } from '../src/services/reading';
import { renderPlan } from '../src/services/schoolStartPdf';
import { renderSyllableCourse } from '../src/services/syllableCoursePdf';
import { renderWritingBook } from '../src/services/writingBookPdf';

const dir = process.argv[2] ?? 'schulstart';
const name = process.argv[3] || undefined;
const plainName = name ? plain(name) : undefined;
const suffix = plainName ? `-${plainName.toLowerCase()}` : '-neutral';
mkdirSync(dir, { recursive: true });
const f = (n: string) => readFileSync(`public/fonts/${n}`);
const fonts = { regular: f('andika-regular.ttf'), bold: f('andika-bold.ttf'), school: f('grundschrift.ttf') };
const files: [string, Promise<Uint8Array>][] = [
  [`0-schulstart-plan-2027${suffix}.pdf`, renderPlan(fonts, { name: plainName })],
  [`1-silbenkurs-teil-1-silben-lesen${suffix}.pdf`, renderSyllableCourse(fonts, { name, part: 1 })],
  [`2-silbenkurs-teil-2-alle-buchstaben${suffix}.pdf`, renderSyllableCourse(fonts, { name, part: 2 })],
  [`3-silbenkurs-teil-3-geschichten-und-stift${suffix}.pdf`, renderCourse3(fonts, { name })],
  [`4-rechnen-bis-zum-schulstart${suffix}.pdf`, renderMathCourse(fonts, { name: plainName })],
  [`5-schreiben-ohne-nachspuren${suffix}.pdf`, renderWritingBook(fonts, { name: plainName })],
];
for (const [file, bytes] of files) {
  const b = await bytes;
  writeFileSync(`${dir}/${file}`, b);
  console.log(file, b.length, 'bytes');
}
