import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { PDFDocument } from 'pdf-lib';
import { PLAN_WEEKS, readingFor } from '../src/data/schoolStartPlan';
import { planPages, renderPlan } from '../src/services/schoolStartPdf';

describe('Schulstart-Plan 2027', () => {
  it('hat 25 Lernwochen an Montagen, ohne Lücken und ohne Doppel', () => {
    const learn = PLAN_WEEKS.filter((w) => w.kind === 'learn');
    expect(learn.map((w) => w.learn)).toEqual(Array.from({ length: 25 }, (_, i) => i + 1));
    expect(new Set(PLAN_WEEKS.map((w) => w.monday)).size).toBe(PLAN_WEEKS.length);
    for (const w of PLAN_WEEKS) expect(new Date(`${w.monday}T12:00:00`).getDay(), w.monday).toBe(1);
    // Wochen lückenlos von Januar bis September
    for (let i = 1; i < PLAN_WEEKS.length; i++) {
      const gap = (Date.parse(PLAN_WEEKS[i].monday) - Date.parse(PLAN_WEEKS[i - 1].monday)) / 86400000;
      expect(gap, PLAN_WEEKS[i].monday).toBe(7);
    }
  });

  it('ordnet die Lesepakete richtig zu', () => {
    expect(readingFor(1)).toEqual({ pack: 'Silbenkurs Teil 1', week: 1 });
    expect(readingFor(8)).toEqual({ pack: 'Silbenkurs Teil 2', week: 7 });
    expect(readingFor(20)).toEqual({ pack: 'Silbenkurs Teil 2', week: 19 });
    expect(readingFor(25)).toEqual({ pack: 'Silbenkurs Teil 3', week: 24 });
  });

  it('baut das Elternheft', async () => {
    const f = (n: string) => readFileSync(`public/fonts/${n}`);
    const bytes = await renderPlan({ regular: f('andika-regular.ttf'), bold: f('andika-bold.ttf'), school: f('grundschrift.ttf') });
    expect((await PDFDocument.load(bytes)).getPageCount()).toBe(planPages().length);
  });
});
