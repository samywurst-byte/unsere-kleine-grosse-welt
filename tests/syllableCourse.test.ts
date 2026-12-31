import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { PDFDocument } from 'pdf-lib';
import { COURSE_QUESTIONS, COURSE_STORY, COURSE_WEEKS } from '../src/data/syllableCourse';
import { SOUND_ANIMALS } from '../src/data/syllableMethod';
import { canRead } from '../src/services/projects';
import { plain } from '../src/services/reading';
import { knownUntil, planWeek, sentenceReadable, storyHero, storyLines } from '../src/services/syllableCourse';
import { coursePages, renderSyllableCourse } from '../src/services/syllableCoursePdf';

describe('Silbenkurs in 30 Tagen', () => {
  it('hat 6 Wochen mit je 5 Tagen und Lauttieren für jeden neuen Laut', () => {
    expect(COURSE_WEEKS).toHaveLength(6);
    for (const wk of COURSE_WEEKS) {
      expect(wk.days, `Woche ${wk.n}`).toHaveLength(5);
      for (const l of wk.letters) expect(SOUND_ANIMALS[l], l).toBeDefined();
    }
  });

  it('nutzt in jeder Woche nur Laute, die schon eingeführt sind', () => {
    for (const wk of COURSE_WEEKS) {
      const known = knownUntil(wk.n);
      for (const w of wk.words) expect(canRead(plain(w.w), known), `${w.w} in Woche ${wk.n}`).toBe(true);
      const p = planWeek(wk.n);
      for (const s of p.carpet.flat()) expect(canRead(s, known), s).toBe(true);
      for (const card of p.cards) expect(canRead(card.text, known), card.text).toBe(true);
      for (const f of p.path.filter((x) => !x.startsWith('#'))) expect(canRead(plain(f), known), f).toBe(true);
      expect(p.bingo[0]).toHaveLength(9);
    }
  });

  it('hat lesbare Fragen und eine lesbare Geschichte (außer dem Hilfswort „ein“)', () => {
    const all = knownUntil(6);
    for (const q of COURSE_QUESTIONS) expect(sentenceReadable(q.q, all), q.q).toBe(true);
    for (const l of storyLines()) expect(sentenceReadable(l, all), l).toBe(true);
    expect(COURSE_STORY.lines.every((l) => !l.includes('{held}') || storyLines('Ta-ro').some((x) => x.includes('Ta-ro')))).toBe(true);
  });

  it('nimmt den Namen nur, wenn er mit den Kurslauten lesbar ist', () => {
    expect(storyHero('Ta-ro')).toBe('Ta-ro');
    expect(storyHero('Ta-a-vi')).toBe('Ti-mo');
    expect(storyHero(undefined)).toBe('Ti-mo');
    // Der Name kommt in der Woche dazu, in der er lesbar wird (T und R in Woche 5)
    expect(planWeek(5, 'Ta-ro').readWords.some((w) => w.w === 'Ta-ro')).toBe(true);
    expect(planWeek(4, 'Ta-ro').readWords.some((w) => w.w === 'Ta-ro')).toBe(false);
  });

  it('baut das ganze Paket als PDF mit 43 Seiten, einzelne Wochen ohne Vorspann', async () => {
    expect(coursePages()).toHaveLength(43);
    expect(coursePages({ weeks: [2] })).toHaveLength(6);
    const f = (n: string) => readFileSync(`public/fonts/${n}`);
    const bytes = await renderSyllableCourse({ regular: f('andika-regular.ttf'), bold: f('andika-bold.ttf'), school: f('grundschrift.ttf') }, { name: 'Ta-ro' });
    const doc = await PDFDocument.load(bytes);
    expect(doc.getPageCount()).toBe(43);
  });
});
