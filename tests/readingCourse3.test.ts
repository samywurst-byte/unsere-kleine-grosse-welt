import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { PDFDocument } from 'pdf-lib';
import { COURSE3_SIGHT_WORDS, COURSE3_WEEKS } from '../src/data/readingCourse3';
import { canRead } from '../src/services/projects';
import { plain } from '../src/services/reading';
import { knownUntil, sentenceReadable } from '../src/services/syllableCourse';
import { course3Pages, fill, renderCourse3 } from '../src/services/readingCourse3Pdf';

const all = knownUntil(19);

describe('Silbenkurs Teil 3', () => {
  it('hat 5 Wochen mit je 4 Blitzwörtern und 3 Fragen mit richtiger Antwort', () => {
    expect(COURSE3_WEEKS).toHaveLength(5);
    expect(new Set(COURSE3_SIGHT_WORDS).size).toBe(20);
    for (const wk of COURSE3_WEEKS) {
      expect(wk.sightWords).toHaveLength(4);
      expect(wk.questions).toHaveLength(3);
      for (const q of wk.questions) expect(q.options[q.answer]).toBeDefined();
    }
  });

  it('nutzt nur Buchstaben aus dem Kurs und setzt Silbenstriche in mehrsilbigen Wörtern', () => {
    for (const wk of COURSE3_WEEKS) {
      const texts = [...wk.story, ...wk.questions.flatMap((q) => [q.q, ...q.options])].map((t) => fill(t, 'Ta-ro'));
      for (const t of texts) expect(sentenceReadable(t, all), t).toBe(true);
      for (const s of wk.sightWords) expect(canRead(plain(s), all), s).toBe(true);
      // Kein Wort mit mehr als einem Silbenmacher-Block ohne Strich (grobe Prüfung auf vergessene Silbenstriche)
      for (const t of texts) for (const word of t.split(/\s+/)) {
        const core = word.replace(/[^\p{L}-]/gu, '');
        if (core.includes('-')) continue;
        const blocks = core.toLowerCase().replace(/(ei|au|eu|ie|äu)/g, 'a').match(/[aeiouäöü]+/g) ?? [];
        expect(blocks.length, `${core} in „${t}“`).toBeLessThanOrEqual(1);
      }
    }
  });

  it('baut das PDF', async () => {
    const f = (n: string) => readFileSync(`public/fonts/${n}`);
    const bytes = await renderCourse3({ regular: f('andika-regular.ttf'), bold: f('andika-bold.ttf'), school: f('grundschrift.ttf') }, { name: 'Ta-ro' });
    expect((await PDFDocument.load(bytes)).getPageCount()).toBe(course3Pages().length);
  });
});
