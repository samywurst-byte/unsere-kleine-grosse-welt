import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { PDFDocument } from 'pdf-lib';
import { COURSE_QUESTIONS, COURSE_STORY, COURSE_WEEKS } from '../src/data/syllableCourse';
import { COURSE2_WEEKS } from '../src/data/syllableCourse2';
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

describe('Silbenkurs Teil 2: alle Buchstaben', () => {
  it('führt jeden Buchstaben des Lesepfads genau einmal ein (außer Y)', async () => {
    const { LETTERS } = await import('../src/data/readingCurriculum');
    const all = knownUntil(19);
    expect(new Set(all).size).toBe(all.length);
    const missing = LETTERS.map((l) => l.upper).filter((u) => !all.includes(u));
    expect(missing).toEqual(['Y']);
    for (const l of all) expect(!!SOUND_ANIMALS[l] || ['ß', 'X', 'C'].includes(l), l).toBe(true);
  });

  it('nutzt in jeder Woche nur Laute, die schon eingeführt sind', () => {
    for (const wk of COURSE2_WEEKS) {
      const known = knownUntil(wk.n);
      expect(wk.days, `Woche ${wk.n}`).toHaveLength(5);
      for (const w of wk.words) expect(canRead(plain(w.w), known), `${w.w} in Woche ${wk.n}`).toBe(true);
      const p = planWeek(wk.n, 'Ta-ro');
      for (const s of p.carpet.flat()) expect(canRead(s, known), `${s} in Woche ${wk.n}`).toBe(true);
      for (const card of p.cards) expect(canRead(card.text, known), card.text).toBe(true);
      for (const f of p.path.filter((x) => !x.startsWith('#'))) expect(canRead(plain(f), known), f).toBe(true);
      for (const q of wk.questions ?? []) expect(sentenceReadable(q.q, known), q.q).toBe(true);
      for (const l of wk.story ? storyLines('Ta-ro', wk.n) : []) expect(sentenceReadable(l, known), l).toBe(true);
    }
  });

  it('baut Teil 2 als eigenes PDF', async () => {
    const pages = coursePages({ part: 2 });
    expect(pages.length).toBeGreaterThan(80);
    const f = (n: string) => readFileSync(`public/fonts/${n}`);
    const bytes = await renderSyllableCourse({ regular: f('andika-regular.ttf'), bold: f('andika-bold.ttf'), school: f('grundschrift.ttf') }, { name: 'Ta-ro', part: 2 });
    expect((await PDFDocument.load(bytes)).getPageCount()).toBe(pages.length);
  });
});
