import { readFileSync } from 'node:fs';
import { PDFDocument } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import { LOWER, UPPER } from '../src/data/letterStrokes';
import { renderWritingBook, writingLetters, writingPages } from '../src/services/writingBookPdf';

describe('Schreiben ohne Nachspuren', () => {
  const letters = writingLetters();

  it('covers every single letter of the course once, in course order', () => {
    const lowers = letters.map((l) => l.lower);
    expect(new Set(lowers).size).toBe(lowers.length);
    expect(lowers.slice(0, 5)).toEqual(['m', 'a', 'o', 'l', 'i']);
    for (const c of 'abcdefghijklmnopqrstuvwxzäöüß') expect(lowers).toContain(c);
    expect(letters.map((l) => l.week)).toEqual([...letters.map((l) => l.week)].sort((a, b) => a - b));
  });

  it('has stroke paths for every letter and a word that contains it', () => {
    for (const l of letters) {
      expect(LOWER[l.lower]?.length, l.lower).toBeGreaterThan(0);
      if (l.upper) expect(UPPER[l.upper]?.length, l.upper).toBeGreaterThan(0);
      expect(l.word, l.lower).toBeTruthy();
      expect(l.word!.replace(/-/g, '').toLowerCase()).toContain(l.lower);
    }
  });

  it('keeps every stroke point on the four-line grid', () => {
    for (const s of [...Object.values(UPPER), ...Object.values(LOWER)].flat().flat()) {
      expect(s[1]).toBeGreaterThanOrEqual(-20);
      expect(s[1]).toBeLessThanOrEqual(150);
    }
  });

  it('renders one page per letter plus six front pages', async () => {
    const f = (n: string) => readFileSync(`public/fonts/${n}`);
    const bytes = await renderWritingBook({ regular: f('andika-regular.ttf'), bold: f('andika-bold.ttf'), school: f('grundschrift.ttf') }, { name: 'Ti-na' });
    const doc = await PDFDocument.load(bytes);
    expect(doc.getPageCount()).toBe(writingPages().length);
    expect(doc.getPageCount()).toBe(letters.length + 6);
  });
});
