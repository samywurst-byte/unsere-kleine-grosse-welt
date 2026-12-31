import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { PDFDocument } from 'pdf-lib';
import { MATH_WEEKS } from '../src/data/mathCourse';
import { mathCoursePages, renderMathCourse } from '../src/services/mathCoursePdf';

describe('Rechenkurs bis zum Schulstart', () => {
  it('hat 25 Lernwochen mit je drei Rechenzeiten und mindestens einem Blatt', () => {
    expect(MATH_WEEKS.map((w) => w.n)).toEqual(Array.from({ length: 25 }, (_, i) => i + 1));
    for (const wk of MATH_WEEKS) {
      expect(wk.sessions).toHaveLength(3);
      expect(wk.sheets.length, `Woche ${wk.n}`).toBeGreaterThan(0);
      expect(wk.goals.length).toBeGreaterThan(0);
    }
  });

  it('baut das ganze Paket und einzelne Wochen', async () => {
    const pages = mathCoursePages({ name: 'Kind' });
    expect(pages.length).toBeGreaterThan(60);
    expect(mathCoursePages({ weeks: [5] })).toHaveLength(2);
    const f = (n: string) => readFileSync(`public/fonts/${n}`);
    const bytes = await renderMathCourse({ regular: f('andika-regular.ttf'), bold: f('andika-bold.ttf'), school: f('grundschrift.ttf') });
    expect((await PDFDocument.load(bytes)).getPageCount()).toBe(mathCoursePages().length);
  });
});
