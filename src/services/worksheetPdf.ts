import fontkit from '@pdf-lib/fontkit';
import { getISOWeek } from 'date-fns';
import {
  PDFDocument, popGraphicsState, pushGraphicsState, rgb, setLineWidth, setStrokingRgbColor, setTextRenderingMode,
  LineCapStyle, TextRenderingMode, type PDFFont, type PDFPage, type RGB,
} from 'pdf-lib';
import { ILLUSTRATIONS } from '../data/illustrations';
import type { LetterInfo } from '../data/readingCurriculum';
import { fromDateKey } from '../utils/dates';
import type { PackPlan, PageSpec, PlannedPage } from './learningPack';
import type { MathSpec, TaskPart } from './mathSheets';
import { plain, type ReadingSpec } from './reading';
import { PATTERN_NAME, SWING_INSTRUCTION, SWING_VARIANTS, type SwingRow } from '../data/swingExercises';
import { strokesUpTo, strokeToPath, swingStrokes, type Stroke } from './swing';
import type { Drawing } from '../data/drawKit';

/**
 * Echte A4-PDFs für die Lernpakete: Vektorgrafik und eingebettete Schriften, druckerfreundliches Schwarzweiß.
 * Schulschrift: Playwrite DE Grund (Grundschrift), Fließtext: Andika (für Leseanfänger gestaltet). Beide unter OFL.
 */

export interface WorksheetFonts {
  regular: ArrayBuffer | Uint8Array;
  bold: ArrayBuffer | Uint8Array;
  /** Grundschrift für Buchstaben und Wörter zum Nachspuren. */
  school: ArrayBuffer | Uint8Array;
}

export const W = 595.28;
export const H = 841.89;
export const M = 40;
export const CW = W - 2 * M;

export const BLACK = rgb(0, 0, 0);
export const WHITE = rgb(1, 1, 1);
export const TRACE = rgb(0.68, 0.68, 0.68);
/** Zweite Stufe beim Nachspuren: kaum noch zu sehen. */
export const FAINT = rgb(0.86, 0.86, 0.86);
export const MUTED = rgb(0.4, 0.4, 0.4);
export const LINE = rgb(0.55, 0.55, 0.55);
export const BAND = rgb(0.93, 0.93, 0.93);
/** Silbenfarben: erste Silbe blau, zweite rot, dann wieder blau. Bögen zeigen die Silben auch im Schwarzweißdruck. */
export const BLUE = rgb(0.05, 0.3, 0.78);
export const RED = rgb(0.84, 0.1, 0.12);
export const SYL = [BLUE, RED];

/** Maße der Grundschrift relativ zur Schriftgröße (aus der Schriftdatei: Versalhöhe 935, x-Höhe 520, Unterlänge 440 je 1000). */
export const CAP = 0.935;
const XH = 0.52;
const DESC = 0.44;

export interface Ctx {
  page: PDFPage;
  regular: PDFFont;
  bold: PDFFont;
  school: PDFFont;
}

/** y von oben gemessen in PDF-Koordinaten (von unten) umrechnen. */
export const Y = (top: number) => H - top;

// ------------------------------------------------------------- Grundbausteine

/** Die Schriften haben kein echtes Minuszeichen (U+2212); der Halbgeviertstrich sieht gleich aus. */
const glyphs = (s: string) => s.replace(/\u2212/g, '\u2013');

export function text(c: Ctx, raw: string, x: number, top: number, size: number, opts: { font?: PDFFont; color?: RGB; align?: 'left' | 'center' | 'right' } = {}) {
  const font = opts.font ?? c.regular;
  const s = glyphs(raw);
  const width = font.widthOfTextAtSize(s, size);
  const dx = opts.align === 'center' ? -width / 2 : opts.align === 'right' ? -width : 0;
  c.page.drawText(s, { x: x + dx, y: Y(top), size, font, color: opts.color ?? BLACK });
  return width;
}

export function wrap(s: string, font: PDFFont, size: number, width: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of s.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (font.widthOfTextAtSize(next, size) > width && line) { lines.push(line); line = word; } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

/** Absatz mit Umbruch, gibt die nächste freie Zeile (von oben) zurück. */
export function paragraph(c: Ctx, s: string, x: number, top: number, size: number, width: number, opts: { font?: PDFFont; color?: RGB } = {}): number {
  const lines = wrap(s, opts.font ?? c.regular, size, width);
  lines.forEach((l, i) => text(c, l, x, top + i * size * 1.3, size, opts));
  return top + lines.length * size * 1.3;
}

export function hline(c: Ctx, x1: number, x2: number, top: number, opts: { thickness?: number; color?: RGB; dash?: number[] } = {}) {
  c.page.drawLine({
    start: { x: x1, y: Y(top) }, end: { x: x2, y: Y(top) },
    thickness: opts.thickness ?? 0.6, color: opts.color ?? BLACK, dashArray: opts.dash,
  });
}

export function roundRect(c: Ctx, x: number, top: number, w: number, h: number, opts: { r?: number; border?: number; dash?: number[]; fill?: RGB; color?: RGB } = {}) {
  const r = opts.r ?? 10;
  c.page.drawSvgPath(
    `M ${r} 0 L ${w - r} 0 Q ${w} 0 ${w} ${r} L ${w} ${h - r} Q ${w} ${h} ${w - r} ${h} L ${r} ${h} Q 0 ${h} 0 ${h - r} L 0 ${r} Q 0 0 ${r} 0 Z`,
    { x, y: Y(top), color: opts.fill, borderColor: opts.color ?? BLACK, borderWidth: opts.border ?? 1, borderDashArray: opts.dash },
  );
}

export function box(c: Ctx, x: number, top: number, size: number) {
  c.page.drawRectangle({ x, y: Y(top + size), width: size, height: size, borderColor: BLACK, borderWidth: 1 });
}

/** Strichzeichnung in ein Quadrat zeichnen (Kante `size`, linke obere Ecke x/top). */
export function illustration(c: Ctx, id: string | undefined, x: number, top: number, size: number, lineWidth = 2) {
  const ill = id ? ILLUSTRATIONS.get(id) : undefined;
  if (!ill) return;
  const scale = size / 100;
  for (const s of ill.shapes) {
    const fill = s.fill ?? 'white';
    c.page.drawSvgPath(s.d, {
      x, y: Y(top), scale,
      color: fill === 'none' ? undefined : fill === 'black' ? BLACK : WHITE,
      borderColor: s.stroke === false ? undefined : BLACK,
      borderWidth: s.stroke === false ? 0 : (lineWidth * (s.weight ?? 1)) / scale,
      borderLineCap: LineCapStyle.Round,
    });
  }
}

/** Buchstaben als Umriss (weiß gefüllt, schwarz umrandet) zum Ausmalen oder Nachfahren mit dem Finger. */
export function outlineText(c: Ctx, s: string, x: number, baselineTop: number, size: number, stroke = 1.6) {
  c.page.pushOperators(pushGraphicsState(), setTextRenderingMode(TextRenderingMode.FillAndOutline), setStrokingRgbColor(0, 0, 0), setLineWidth(stroke));
  c.page.drawText(s, { x, y: Y(baselineTop), size, font: c.school, color: WHITE });
  c.page.pushOperators(popGraphicsState());
}

// ------------------------------------------------------------- Lineatur

/** Vierlinien-Schreibzeile wie in der ersten Klasse: Oberlinie, Mittelband (grau), Grundlinie, Unterlinie. */
export function lineature(c: Ctx, x: number, baselineTop: number, width: number, capH: number) {
  const size = capH / CAP;
  const xh = size * XH;
  const desc = size * DESC;
  c.page.drawRectangle({ x, y: Y(baselineTop), width, height: xh, color: BAND });
  hline(c, x, x + width, baselineTop - capH, { color: LINE, thickness: 0.5 });
  hline(c, x, x + width, baselineTop - xh, { color: LINE, thickness: 0.5, dash: [3, 2] });
  hline(c, x, x + width, baselineTop, { thickness: 0.9 });
  hline(c, x, x + width, baselineTop + desc, { color: LINE, thickness: 0.5 });
}

interface TraceItem { text: string; style: 'model' | 'trace' | 'faint' | 'star' }

/** Eine Schreibzeile: Vorlage schwarz, Nachspur-Buchstaben grau, danach Platz zum Selberschreiben. */
function traceRow(c: Ctx, items: TraceItem[], x: number, baselineTop: number, width: number, capH: number) {
  lineature(c, x, baselineTop, width, capH);
  let size = capH / CAP;
  const gap = capH * 0.9;
  // Lange Wörter verkleinern, damit wenigstens eins in die Zeile passt
  const firstWidth = c.school.widthOfTextAtSize(items[0]?.text ?? '', size);
  if (firstWidth > width - 2 * gap) size *= (width - 2 * gap) / firstWidth;
  let cx = x + capH * 0.35;
  for (const item of items) {
    if (item.style === 'star') {
      const r = Math.min(10, capH * 0.28);
      if (cx + 2 * r > x + width - 4) break;
      // Stern: ab hier ist alles freiwillig
      star(c, cx + r, baselineTop - capH * 0.45, r);
      cx += 2 * r + gap;
      continue;
    }
    const w = c.school.widthOfTextAtSize(item.text, size);
    if (cx + w > x + width - 4) {
      // Zu lang für die Zeile: den Stern trotzdem setzen, damit klar ist, wo Schluss ist
      const r = Math.min(10, capH * 0.28);
      if (items.some((it) => it.style === 'star') && cx + 2 * r <= x + width - 4) star(c, cx + r, baselineTop - capH * 0.45, r);
      break;
    }
    c.page.drawText(item.text, { x: cx, y: Y(baselineTop), size, font: c.school, color: item.style === 'model' ? BLACK : item.style === 'faint' ? FAINT : TRACE });
    cx += w + gap;
  }
}

const repeat = (s: string, n: number, style: TraceItem['style'] = 'trace'): TraceItem[] => Array.from({ length: n }, () => ({ text: s, style }));

/**
 * Wenig, aber in Stufen: Vorlage, dann dunkel nachspuren, dann hell nachspuren, dann der Stern.
 * Nach dem Stern ist Platz zum Selberschreiben, freiwillig.
 */
const steps = (s: string, dark = 2, faint = 2): TraceItem[] => [
  { text: s, style: 'model' }, ...repeat(s, dark), ...repeat(s, faint, 'faint'), { text: '', style: 'star' },
];

/** Größere Schreibzeilen für Anfänger (Versalhöhe in pt). */
const BIG = 40;

/** Ideen ohne Stift: die Bewegung lernen, bevor die Hand müde wird. */
function noPencilBox(c: Ctx, letters: LetterInfo[], top: number, height: number) {
  const names = letters.map((l) => l.upper).join(' und ');
  roundRect(c, M, top, CW, height, { color: LINE, dash: [4, 3] });
  text(c, 'Vor dem Stift (das zählt genauso):', M + 14, top + 24, 13, { font: c.bold });
  const ideas = [
    `${names} mit dem Finger in Sand, Mehl oder Rasierschaum malen`,
    `${names} aus Knete, Wolle oder Steinen legen`,
    `${names} mit Wasserpinsel groß an die Tafel oder Wand malen`,
    `${names} groß auf den Boden kleben und ablaufen`,
  ];
  ideas.forEach((idea, i) => text(c, `•  ${idea}`, M + 14, top + 50 + i * 22, 12));
}

// ------------------------------------------------------------- Kopf und Fuß

export function header(c: Ctx, title: string, instruction: string | undefined, withName: boolean): number {
  const titleWidth = withName ? CW - 200 : CW;
  let size = 24;
  while (c.bold.widthOfTextAtSize(title, size) > titleWidth && size > 14) size -= 1;
  text(c, title, M, 64, size, { font: c.bold });
  if (withName) {
    text(c, 'Name:', W - M - 190, 64, 12, { color: MUTED });
    hline(c, W - M - 150, W - M, 66, { color: LINE });
  }
  return instruction ? paragraph(c, instruction, M, 90, 12.5, CW, { color: BLACK }) : 80;
}

function footer(c: Ctx, plan: PackPlan, page: PlannedPage, index: number, total: number) {
  const kw = getISOWeek(fromDateKey(plan.pack.weekStart));
  const who = page.childName ?? 'für alle';
  text(c, `${plan.title} · KW ${kw} · ${who} · Unsere kleine große Welt`, M, H - 22, 8.5, { color: MUTED });
  text(c, `Seite ${index} von ${total}`, W - M, H - 22, 8.5, { color: MUTED, align: 'right' });
}

// ------------------------------------------------------------- Seiten

function letterIntro(c: Ctx, letter: LetterInfo, ill: string | undefined) {
  const single = letter.upper === letter.lower;
  header(c, single ? `Das ${letter.upper}` : `Das ${letter.upper} und das ${letter.lower}`, 'Fahre die großen Buchstaben mit dem Finger nach. Dann spurst du nach: erst die dunklen, dann die hellen. Beim Stern darfst du aufhören.', true);
  // Große Umrissbuchstaben
  const pair = single ? letter.upper : `${letter.upper} ${letter.lower}`;
  const maxW = CW - 190;
  let size = 170;
  while (c.school.widthOfTextAtSize(pair, size) > maxW) size -= 5;
  // Umlautpunkte ragen über die Versalhöhe hinaus
  const accent = /[ÄÖÜ]/.test(letter.upper) ? 0.22 : 0;
  // Unterlängen (g, p, ß ...) dürfen nicht in die erste Schreibzeile ragen
  const descender = /[fgjpqyß]/.test(letter.lower) ? DESC : 0;
  size = Math.min(size, 175 / (CAP + accent), 205 / (CAP + accent + descender));
  outlineText(c, pair, M + 6, 128 + size * (CAP + accent), size, 1.8);
  // Bildwort
  if (ill) {
    const x = W - M - 165;
    illustration(c, ill, x + 5, 128, 150, 2.2);
    wordWithInitial(c, letter, x + 80, 312, 28);
  } else {
    wordWithInitial(c, letter, W - M - 90, 300, 28);
  }
  const rows: TraceItem[][] = [
    ...(single ? [] : [steps(letter.upper)]),
    steps(letter.lower),
    steps(letter.word, 1, 1),
  ];
  rows.forEach((items, i) => traceRow(c, items, M, 384 + i * 86, CW, BIG));
  noPencilBox(c, [letter], 384 + rows.length * 86 - 18, 150);
}

/** ß und CH stehen fast nie am Wortanfang, dort fragen die Blätter nach dem Laut im Wort. */
const startsWords = (letter: LetterInfo) => letter.word.toUpperCase().startsWith(letter.upper);

/** Bildwort in Schulschrift, Anfangsbuchstabe unterstrichen. */
function wordWithInitial(c: Ctx, letter: LetterInfo, centerX: number, baselineTop: number, maxSize: number, maxWidth = 160) {
  const size = Math.min(maxSize, (maxSize * maxWidth) / c.school.widthOfTextAtSize(letter.word, maxSize));
  const width = c.school.widthOfTextAtSize(letter.word, size);
  const x = centerX - width / 2;
  c.page.drawText(letter.word, { x, y: Y(baselineTop), size, font: c.school, color: BLACK });
  // Den Buchstaben im Wort unterstreichen (bei Drache das ch, bei Fuß das ß)
  const at = Math.max(0, letter.word.toLowerCase().indexOf(letter.lower));
  const before = c.school.widthOfTextAtSize(letter.word.slice(0, at), size);
  const iw = c.school.widthOfTextAtSize(letter.word.slice(at, at + letter.lower.length), size);
  hline(c, x + before, x + before + iw, baselineTop + 5, { thickness: 2 });
}

const REVIEW_COLORS = ['rot', 'blau', 'grün', 'gelb'];

function reviewHunt(c: Ctx, spec: Extract<PageSpec, { kind: 'review-hunt' }>) {
  const { letters, grid } = spec;
  const names = letters.map((l) => l.upper);
  const how = letters.map((l, i) => `${l.upper === l.lower ? `jedes ${l.upper}` : `jedes ${l.upper} und ${l.lower}`} ${REVIEW_COLORS[i % REVIEW_COLORS.length]}`);
  header(c, `Weißt du noch? ${names.join(' und ')}`, `Diese Buchstaben kennst du schon. Kreise ${how.join(', ')} ein.`, true);
  const top = 118;
  const rows = grid.length;
  const cols = grid[0].length;
  const cellW = CW / cols;
  const cellH = 46;
  roundRect(c, M, top, CW, rows * cellH + 8, { color: LINE, border: 0.8 });
  grid.forEach((row, r) => row.forEach((token, col) => {
    const size = token.length > 2 ? 26 : 32;
    const w = c.school.widthOfTextAtSize(token, size);
    c.page.drawText(token, { x: M + col * cellW + (cellW - w) / 2, y: Y(top + 4 + r * cellH + cellH * 0.72), size, font: c.school, color: BLACK });
  }));
  const after = top + rows * cellH + 8;
  letters.forEach((l, i) => {
    const x = M + i * (CW / letters.length);
    text(c, `So viele ${l.upper}:`, x, after + 34, 13);
    hline(c, x + 82, x + 132, after + 36, { color: LINE });
  });
  const boxTop = after + 72;
  const gap = 10;
  const w = (CW - gap * (letters.length - 1)) / letters.length;
  letters.forEach((l, i) => {
    const x = M + i * (w + gap);
    paragraph(c, startsWords(l) ? `Male etwas mit ${l.upper} am Anfang.` : `Male etwas, in dem man ${l.lower} hört.`, x, boxTop, 13, w, { font: c.bold });
    roundRect(c, x, boxTop + 34, w, H - 60 - boxTop - 34, { color: LINE });
  });
}

function onsetSort(c: Ctx, spec: Extract<PageSpec, { kind: 'onset-sort' }>) {
  header(c, 'Womit fängt es an?', 'Sag das Wort laut und langsam. Welchen Buchstaben hörst du am Anfang? Kreise ihn ein.', true);
  const top = 120;
  const cols = 3;
  const gap = 12;
  const w = (CW - gap * (cols - 1)) / cols;
  const cellH = 300;
  const choices = spec.letters.map((l) => l.upper);
  spec.pictures.forEach((p, i) => {
    const x = M + (i % cols) * (w + gap);
    const t = top + Math.floor(i / cols) * (cellH + gap);
    roundRect(c, x, t, w, cellH, { color: LINE, border: 0.8 });
    const size = Math.min(w - 30, 150);
    illustration(c, p.id, x + (w - size) / 2, t + 12, size, 2);
    text(c, ILLUSTRATIONS.get(p.id)?.word ?? '', x + w / 2, t + size + 34, 10, { color: MUTED, align: 'center' });
    const fs = choices.length > 2 ? 30 : 38;
    const slot = (w - 20) / choices.length;
    choices.forEach((ch, k) => {
      const cw = c.school.widthOfTextAtSize(ch, fs);
      c.page.drawText(ch, { x: x + 10 + k * slot + (slot - cw) / 2, y: Y(t + cellH - 26), size: fs, font: c.school, color: BLACK });
    });
  });
}

function reviewWrite(c: Ctx, spec: Extract<PageSpec, { kind: 'review-write' }>) {
  header(c, 'Ein bisschen schreiben', 'Nur eine kurze Zeile pro Buchstabe: erst dunkel, dann hell nachspuren. Beim Stern ist Schluss. Zum Schluss: Kringel deinen schönsten Buchstaben ein.', true);
  const rows: TraceItem[][] = spec.letters.flatMap((l) => (l.upper === l.lower ? [steps(l.upper)] : [steps(l.upper), steps(l.lower)]));
  const pitch = rows.length > 4 ? 76 : 86;
  rows.forEach((items, i) => traceRow(c, items, M, 190 + i * pitch, CW, rows.length > 4 ? 34 : BIG));
  const boxTop = 190 + rows.length * pitch - 18;
  noPencilBox(c, spec.letters, boxTop, Math.min(150, H - 50 - boxTop));
}

function letterHunt(c: Ctx, spec: Extract<PageSpec, { kind: 'letter-hunt' }>) {
  const { letter, grid } = spec;
  header(c, `Finde das ${letter.upper}`, letter.upper === letter.lower ? `Kreise jedes ${letter.upper} ein.` : `Kreise jedes ${letter.upper} und jedes ${letter.lower} ein.`, true);
  const top = 112;
  const rows = grid.length;
  const cols = grid[0].length;
  const cellW = CW / cols;
  const cellH = 46;
  roundRect(c, M, top, CW, rows * cellH + 8, { color: LINE, border: 0.8 });
  grid.forEach((row, r) => row.forEach((token, col) => {
    const size = token.length > 2 ? 26 : 32;
    const w = c.school.widthOfTextAtSize(token, size);
    c.page.drawText(token, { x: M + col * cellW + (cellW - w) / 2, y: Y(top + 4 + r * cellH + cellH * 0.72), size, font: c.school, color: BLACK });
  }));
  const after = top + rows * cellH + 8;
  text(c, 'So viele habe ich gefunden:', M, after + 34, 13);
  hline(c, M + 175, M + 235, after + 36, { color: LINE });

  const picturesTop = after + 72;
  if (spec.pictures.length) {
    text(c, `Welche Bilder fangen mit ${letter.upper} an? Male sie an.`, M, picturesTop, 14, { font: c.bold });
    pictureGrid(c, spec.pictures.map((p) => p.id), picturesTop + 14, 3, 140);
  } else {
    text(c, startsWords(letter) ? `Male drei Dinge, die mit ${letter.upper} anfangen.` : `Male drei Dinge, in denen man ${letter.lower} hört.`, M, picturesTop, 14, { font: c.bold });
    const w = (CW - 20) / 3;
    for (let i = 0; i < 3; i++) roundRect(c, M + i * (w + 10), picturesTop + 14, w, 260, { color: LINE });
  }
}

/** Bilderraster mit Rahmen und kleinem Wort (zum Vorlesen für die Eltern). */
function pictureGrid(c: Ctx, ids: string[], top: number, cols: number, cellH: number) {
  const gap = 10;
  const w = (CW - gap * (cols - 1)) / cols;
  ids.forEach((id, i) => {
    const x = M + (i % cols) * (w + gap);
    const t = top + Math.floor(i / cols) * (cellH + gap);
    roundRect(c, x, t, w, cellH, { color: LINE, border: 0.8 });
    const size = cellH - 34;
    illustration(c, id, x + (w - size) / 2, t + 6, size, 1.8);
    text(c, ILLUSTRATIONS.get(id)?.word ?? '', x + w / 2, t + cellH - 10, 10, { color: MUTED, align: 'center' });
  });
}

function syllables(c: Ctx, spec: Extract<PageSpec, { kind: 'syllables' }>) {
  const first = spec.syllables[0];
  header(c, 'Laute verbinden', `Sprich die Laute langsam: ${first[0].toLowerCase().repeat(3)} und ${first[1].toLowerCase().repeat(3)} wird ${first}. Fahre den Bogen nach, lies die Silbe und spure sie dann nach.`, true);
  spec.syllables.forEach((syl, i) => {
    const top = 140 + i * 130;
    const base = top + 62;
    const size = 54;
    const [a, b] = [syl[0], syl.slice(1)];
    const ax = M + 6;
    const bx = M + 86;
    c.page.drawText(a, { x: ax, y: Y(base), size, font: c.school, color: BLACK });
    c.page.drawText(b, { x: bx, y: Y(base), size, font: c.school, color: BLACK });
    // Lautbogen gestrichelt zum Nachfahren
    const aw = c.school.widthOfTextAtSize(a, size);
    const bw = c.school.widthOfTextAtSize(b, size);
    const x1 = ax + aw / 2;
    const x2 = bx + bw / 2;
    c.page.drawSvgPath(`M 0 0 Q ${(x2 - x1) / 2} 34 ${x2 - x1} 0`, {
      x: x1, y: Y(base + 14), borderColor: BLACK, borderWidth: 1.6, borderDashArray: [4, 3],
    });
    traceRow(c, steps(syl, 2, 1), M + 180, base + 4, CW - 180, 30);
  });
}

function wordTrace(c: Ctx, spec: Extract<PageSpec, { kind: 'word-trace' }>) {
  const { letter, name, illustration: ill } = spec;
  header(c, 'Wörter schreiben', 'Spure das Wort und deinen Namen nach, erst dunkel, dann hell. Beim Stern darfst du aufhören.', true);
  if (ill) illustration(c, ill, W - M - 120, 112, 115, 2);
  text(c, letter.word, M + 4, 200, 56, { font: c.school });
  traceRow(c, steps(letter.word, 1, 1), M, 310, CW, BIG);
  text(c, 'Mein Name', M, 362, 13, { font: c.bold });
  traceRow(c, steps(name, 1, 1), M, 430, CW, BIG);
  text(c, startsWords(letter) ? `Male etwas, das mit ${letter.upper} anfängt.` : `Male etwas, in dem man ${letter.lower} hört.`, M, 492, 13, { font: c.bold });
  roundRect(c, M, 504, CW, 290, { color: LINE });
}

function counting(c: Ctx, spec: Extract<PageSpec, { kind: 'counting' }>) {
  header(c, 'Wie viele sind es?', 'Zähle die Bilder. Kreise die richtige Zahl ein.', true);
  spec.rows.forEach((row, i) => {
    const top = 116 + i * 136;
    roundRect(c, M, top, CW, 124, { color: LINE, border: 0.8 });
    const size = 56;
    for (let k = 0; k < row.count; k++) illustration(c, row.illustration, M + 12 + k * 62, top + 34, size, 1.6);
    for (let n = 1; n <= 5; n++) {
      const cx = M + 345 + (n - 1) * 36;
      c.page.drawCircle({ x: cx, y: Y(top + 62), size: 15, borderColor: LINE, borderWidth: 0.8 });
      text(c, String(n), cx, top + 69, 20, { font: c.bold, align: 'center' });
    }
  });
}

function syllableOnset(c: Ctx, spec: Extract<PageSpec, { kind: 'syllable-onset' }>) {
  const instruction = spec.onset
    ? `Sprecht jedes Wort und klatscht dazu. Male für jede Silbe einen Kreis an. Hörst du am Anfang „${spec.letter.upper}“? Dann male auch das Kästchen an.`
    : 'Sprecht jedes Wort und klatscht dazu. Male für jede Silbe einen Kreis an.';
  const top = header(c, 'Silben klatschen', instruction, true) + 12;
  const cols = 3;
  const gap = 10;
  const w = (CW - gap * 2) / cols;
  const cellH = Math.min(330, (H - 40 - top - gap) / 2);
  spec.pictures.forEach((id, i) => {
    const x = M + (i % cols) * (w + gap);
    const t = top + Math.floor(i / cols) * (cellH + gap);
    roundRect(c, x, t, w, cellH, { color: LINE, border: 0.8 });
    illustration(c, id, x + (w - 120) / 2, t + 14, 120, 1.8);
    text(c, ILLUSTRATIONS.get(id)?.word ?? '', x + w / 2, t + 158, 11, { color: MUTED, align: 'center' });
    for (let k = 0; k < 3; k++) c.page.drawCircle({ x: x + w / 2 + (k - 1) * 40, y: Y(t + 196), size: 14, borderColor: BLACK, borderWidth: 1.2 });
    if (spec.onset) {
      text(c, spec.letter.upper, x + w / 2 - 16, t + 258, 22, { font: c.bold, align: 'right' });
      box(c, x + w / 2 - 4, t + 236, 26);
    }
  });
}

function coloring(c: Ctx, spec: Extract<PageSpec, { kind: 'coloring' }>) {
  const ill = ILLUSTRATIONS.get(spec.illustration);
  header(c, `Ausmalbild: ${ill?.word ?? ''}`, 'Male mit Wachsmalstiften an oder klebe bunte Papierschnipsel auf.', true);
  const size = 470;
  illustration(c, spec.illustration, (W - size) / 2, 130, size, 4.5);
  if (ill) {
    const s = 70;
    const w = c.school.widthOfTextAtSize(ill.word, s);
    outlineText(c, ill.word, (W - w) / 2, 720, s, 1.6);
  }
}

const PLAYER_HINT: Record<string, string> = {
  toddler: 'sucht gleiche Bilder',
  preschool: 'klatscht die Silben',
  letters: 'sagt den Anfangslaut',
  reading: 'liest das Wort vor',
};

function memory(c: Ctx, spec: Extract<PageSpec, { kind: 'memory' }>) {
  const hints = spec.players.map((p) => `${p.name} ${PLAYER_HINT[p.track] ?? 'spielt mit'}.`).join(' ');
  const top = header(c, 'Memory für alle', `Karten ausschneiden, umdrehen und Paare suchen. ${hints}`, false) + 14;
  const cols = 3;
  const rows = 4;
  const cw = 165;
  const ch = Math.min(160, (H - 46 - top) / rows);
  const x0 = (W - cols * cw) / 2;
  const dash = [5, 4];
  for (let r = 0; r <= rows; r++) hline(c, x0, x0 + cols * cw, top + r * ch, { dash, color: MUTED });
  for (let col = 0; col <= cols; col++) {
    c.page.drawLine({ start: { x: x0 + col * cw, y: Y(top) }, end: { x: x0 + col * cw, y: Y(top + rows * ch) }, thickness: 0.6, color: MUTED, dashArray: dash });
  }
  spec.cards.slice(0, cols * rows).forEach((id, i) => {
    const x = x0 + (i % cols) * cw;
    const t = top + Math.floor(i / cols) * ch;
    const size = ch - 50;
    illustration(c, id, x + (cw - size) / 2, t + 8, size, 1.8);
    const word = ILLUSTRATIONS.get(id)?.word ?? '';
    const ws = 22;
    const ww = c.school.widthOfTextAtSize(word, ws);
    c.page.drawText(word, { x: x + (cw - ww) / 2, y: Y(t + ch - 14), size: ws, font: c.school, color: BLACK });
  });
}

const LEVEL_COLUMNS = [['selbst-', 'ständig'], ['mit wenig', 'Hilfe'], ['mit viel', 'Hilfe'], ['noch', 'nicht'], ['nicht', 'beurteilt']];

function observation(c: Ctx, spec: Extract<PageSpec, { kind: 'observation' }>) {
  let top = header(c, 'Beobachtungsbogen', 'Nach dem Lernen kurz ankreuzen und danach in der App eintragen: Eltern › Lernpaket › Bogen eintragen. Ein einzelnes Blatt entscheidet nichts, erst mehrere Beobachtungen an verschiedenen Tagen.', false);
  text(c, 'Datum:', M, top + 16, 12, { color: MUTED });
  hline(c, M + 44, M + 180, top + 18, { color: LINE });
  top += 40;
  const goalW = 235;
  const colW = (CW - goalW) / LEVEL_COLUMNS.length;
  for (const row of spec.rows) {
    text(c, row.name, M, top + 14, 15, { font: c.bold });
    top += 24;
    LEVEL_COLUMNS.forEach(([a, b], i) => {
      const cx = M + goalW + i * colW + colW / 2;
      text(c, a, cx, top + 10, 8.5, { color: MUTED, align: 'center' });
      text(c, b, cx, top + 20, 8.5, { color: MUTED, align: 'center' });
    });
    top += 26;
    for (const { label: goal } of row.goals) {
      hline(c, M, W - M, top, { color: LINE, thickness: 0.4 });
      const lines = wrap(goal, c.regular, 10.5, goalW - 8);
      lines.forEach((l, i) => text(c, l, M, top + 15 + i * 12, 10.5));
      const h = Math.max(24, lines.length * 12 + 10);
      LEVEL_COLUMNS.forEach((_, i) => box(c, M + goalW + i * colW + colW / 2 - 6, top + h / 2 - 6, 12));
      top += h;
    }
    hline(c, M, W - M, top, { color: LINE, thickness: 0.4 });
    top += 20;
    text(c, 'Stimmung:', M, top, 10.5, { color: MUTED });
    ['Hat Spaß gemacht', 'War okay', 'Heute keine Lust'].forEach((label, i) => {
      const x = M + 70 + i * 125;
      box(c, x, top - 10, 12);
      text(c, label, x + 18, top, 10.5);
    });
    top += 24;
    text(c, 'Notiz:', M, top, 10.5, { color: MUTED });
    hline(c, M + 40, W - M, top + 2, { color: LINE });
    top += 30;
  }
}

function renderPage(c: Ctx, spec: PageSpec) {
  switch (spec.kind) {
    case 'letter-intro': return letterIntro(c, spec.letter, spec.illustration);
    case 'letter-hunt': return letterHunt(c, spec);
    case 'review-hunt': return reviewHunt(c, spec);
    case 'onset-sort': return onsetSort(c, spec);
    case 'review-write': return reviewWrite(c, spec);
    case 'syllables': return syllables(c, spec);
    case 'word-trace': return wordTrace(c, spec);
    case 'counting': return counting(c, spec);
    case 'syllable-onset': return syllableOnset(c, spec);
    case 'coloring': return coloring(c, spec);
    case 'memory': return memory(c, spec);
    case 'observation': return observation(c, spec);
    case 'math': return mathPage(c, spec.title, spec.math);
    case 'reading': return readingPage(c, spec.title, spec.reading);
    case 'math-memory': return mathMemory(c, spec.heading, spec.cards);
    case 'swing': return swingPage(c, spec);
    case 'picture': return picturePage(c, spec);
    case 'craft': return craftPage(c, spec);
    case 'sound-week': return soundWeek(c, spec);
    case 'sound-animal': return soundAnimalPage(c, spec);
    case 'syllable-carpet': return syllableCarpetPage(c, spec);
    case 'syllable-cards': return syllableCardsPage(c, spec);
    case 'syllable-words': return syllableWordsPage(c, spec);
    case 'syllable-write': return syllableWritePage(c, spec);
  }
}

// ------------------------------------------------------------- Ausmalbilder und Bastelvorlagen

/** Zeichnung mittig in ein Feld (Ursprung oben links) einpassen. Linienstärke 1 entspricht `line` pt im Druck. */
function drawDrawing(c: Ctx, drawing: Drawing, x: number, top: number, width: number, height: number, line = 2.6) {
  const s = Math.min(width / drawing.width, height / drawing.height);
  const ox = x + (width - drawing.width * s) / 2;
  const oy = top + (height - drawing.height * s) / 2;
  for (const sh of drawing.shapes) {
    const w = (line * (sh.weight ?? 1)) / s;
    c.page.drawSvgPath(sh.d, {
      x: ox, y: Y(oy), scale: s,
      color: sh.fill === 'black' ? BLACK : sh.fill === 'none' ? undefined : WHITE,
      borderColor: BLACK, borderWidth: w,
      borderDashArray: sh.dashed ? [7 / s, 5 / s] : undefined,
      borderLineCap: LineCapStyle.Round,
    });
  }
}

function picturePage(c: Ctx, spec: Extract<PageSpec, { kind: 'picture' }>) {
  const top = header(c, `Ausmalbild: ${spec.title}`, `${spec.theme} · Bild ${spec.index + 1} von 3. Ausmalen, wie du magst.`, true) + 10;
  drawDrawing(c, spec.drawing, M, top, CW, H - 50 - top);
}

function craftPage(c: Ctx, spec: Extract<PageSpec, { kind: 'craft' }>) {
  const { craft } = spec;
  let top = header(c, `Basteln: ${craft.title}`, craft.intro, true) + 4;
  text(c, 'Ihr braucht:', M, top + 12, 11.5, { font: c.bold });
  top = paragraph(c, craft.materials.join(', '), M + 78, top + 12, 11.5, CW - 78) + 2;
  craft.steps.forEach((step, i) => {
    text(c, `${i + 1}.`, M, top + 12, 11.5, { font: c.bold });
    top = paragraph(c, step, M + 18, top + 12, 11.5, CW - 18) + 2;
  });
  top += 6;
  text(c, '- - - ausschneiden', W - M, top + 2, 9.5, { color: MUTED, align: 'right' });
  drawDrawing(c, craft.drawing, M, top + 8, CW, H - 50 - top - 8, 2.4);
}

// ------------------------------------------------------------- Schwungübungen

/** Striche zeichnen: gestrichelt grau zum Nachfahren oder schwarz als Vorlage. Ursprung = linke obere Ecke. */
function drawStrokes(c: Ctx, strokes: Stroke[], x: number, top: number, mode: 'trace' | 'model', thickness: number, dash: number[]) {
  for (const s of strokes) {
    c.page.drawSvgPath(strokeToPath(s), {
      x, y: Y(top), borderColor: mode === 'model' ? BLACK : TRACE, borderWidth: thickness,
      borderDashArray: mode === 'trace' ? dash : undefined, borderLineCap: LineCapStyle.Round,
    });
  }
}

/** Startpunkt: hier geht es los. */
function startDot(c: Ctx, strokes: Stroke[], x: number, top: number, r: number) {
  const p = strokes[0]?.[0];
  if (p) c.page.drawCircle({ x: x + p[0], y: Y(top + p[1]), size: r, color: BLACK });
}

/** Eine Schwungzeile: alles gestrichelt (trace) oder nur der Anfang vorgemalt und dann frei (start). */
function swingRow(c: Ctx, row: SwingRow, x: number, top: number, width: number, thickness: number, dash: number[], dot: number) {
  const strokes = swingStrokes(row.pattern, width, row.height, row.period || width);
  if (row.style === 'trace') {
    drawStrokes(c, strokes, x, top, 'trace', thickness, dash);
  } else {
    const first = strokesUpTo(strokes, Math.max(row.period, 1));
    drawStrokes(c, first, x, top, 'model', thickness * 0.8, dash);
    // Ober- und Unterkante als Hilfe zum Weitermalen
    hline(c, x, x + width, top, { color: LINE, thickness: 0.5, dash: [2, 3] });
    hline(c, x, x + width, top + row.height, { color: LINE, thickness: 0.5, dash: [2, 3] });
  }
  if (row.pattern !== 'dots') startDot(c, strokes, x, top, dot);
}

function swingPage(c: Ctx, spec: Extract<PageSpec, { kind: 'swing' }>) {
  const { sheet, level, variant } = spec;
  const top = header(c, `Schwungblatt ${variant + 1} von ${SWING_VARIANTS}: ${sheet.title}`, SWING_INSTRUCTION[level], true) + 14;
  const bottom = H - 50;

  if (level === 'letters') {
    const capH = BIG;
    const lines = [...sheet.rows.map((r) => ({ swing: r })), ...(sheet.letters ?? []).map((l) => ({ glyph: l })), ...(sheet.digits ?? []).map((d) => ({ glyph: d }))];
    const pitch = (bottom - top) / lines.length;
    lines.forEach((line, i) => {
      const base = top + i * pitch + capH + 8;
      if ('swing' in line && line.swing) {
        // Schwung groß über die ganze Schreibhöhe, mit Hilfslinien oben und unten
        const row = { ...line.swing, height: capH, period: line.swing.period * 1.5 };
        if (row.style === 'trace') {
          hline(c, M, M + CW, base - capH, { color: LINE, thickness: 0.5, dash: [2, 3] });
          hline(c, M, M + CW, base, { color: LINE, thickness: 0.5, dash: [2, 3] });
        }
        swingRow(c, row, M + 8, base - capH, CW - 16, 1.8, [4, 3], 2.8);
      } else if ('glyph' in line && line.glyph) {
        traceRow(c, steps(line.glyph, 2, 2), M, base, CW, capH);
      }
    });
    return;
  }

  const toddler = level === 'toddler';
  const captionH = 18;
  const total = sheet.rows.reduce((n, r) => n + r.height + captionH, 0);
  const gap = Math.max(10, (bottom - top - total) / sheet.rows.length);
  let t = top;
  for (const row of sheet.rows) {
    text(c, row.style === 'start' ? `${PATTERN_NAME[row.pattern]}: selbst weitermalen` : PATTERN_NAME[row.pattern], M, t + 11, 11, { color: MUTED });
    t += captionH;
    const pic = toddler && (row.from || row.to) ? Math.min(row.height, 70) : 0;
    const x = M + (row.from ? pic + 12 : 0);
    const width = CW - (row.from ? pic + 12 : 0) - (row.to ? pic + 12 : 0);
    if (row.from) illustration(c, row.from, M, t + (row.height - pic) / 2, pic, 2);
    if (row.to) illustration(c, row.to, W - M - pic, t + (row.height - pic) / 2, pic, 2);
    swingRow(c, row, x, t, width, toddler ? 5 : 2.4, toddler ? [10, 8] : [6, 5], toddler ? 6 : 3.5);
    t += row.height + gap;
  }
}

// ------------------------------------------------------------- Rechenblätter

const PIPS: Record<number, [number, number][]> = {
  1: [[1, 1]],
  2: [[0, 0], [2, 2]],
  3: [[0, 0], [1, 1], [2, 2]],
  4: [[0, 0], [2, 0], [0, 2], [2, 2]],
  5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]],
  6: [[0, 0], [0, 1], [0, 2], [2, 0], [2, 1], [2, 2]],
};

/** Würfelbild in einem Quadrat (linke obere Ecke x/top). */
export function dice(c: Ctx, k: number, x: number, top: number, size: number) {
  roundRect(c, x, top, size, size, { r: size * 0.16, border: 1.4 });
  const step = size * 0.28;
  for (const [col, row] of PIPS[k] ?? []) {
    c.page.drawCircle({ x: x + size * 0.22 + col * step, y: Y(top + size * 0.22 + row * step), size: size * 0.085, color: BLACK });
  }
}

/** Zehnerfeld (2 × 5); die ersten `filled` Kreise sind ausgemalt. */
export function tenFrame(c: Ctx, x: number, top: number, cell: number, filled = 0) {
  for (let i = 0; i < 10; i++) {
    const col = i % 5;
    const row = Math.floor(i / 5);
    const cx = x + col * cell;
    const ct = top + row * cell;
    c.page.drawRectangle({ x: cx, y: Y(ct + cell), width: cell, height: cell, borderColor: BLACK, borderWidth: 0.9 });
    c.page.drawCircle({ x: cx + cell / 2, y: Y(ct + cell / 2), size: cell * 0.34, borderColor: BLACK, borderWidth: 0.9, color: i < filled ? BLACK : undefined });
  }
  // Fünferlinie betonen (Kraft der Fünf)
  c.page.drawLine({ start: { x: x + 5 * cell, y: Y(top) }, end: { x: x + 5 * cell, y: Y(top + 2 * cell) }, thickness: 1.6, color: BLACK });
}

/** Aufgabenzeile: Text und leere Kästchen nebeneinander. Gibt die Breite zurück. */
export function taskRow(c: Ctx, parts: TaskPart[], x: number, baselineTop: number, size: number, draw = true): number {
  const boxW = size * 2;
  const boxH = size * 1.5;
  let cx = x;
  for (const part of parts) {
    if (part === null) {
      if (draw) c.page.drawRectangle({ x: cx, y: Y(baselineTop + size * 0.38), width: boxW, height: boxH, borderColor: BLACK, borderWidth: 0.9 });
      cx += boxW + size * 0.35;
    } else {
      const p = glyphs(part);
      const w = c.regular.widthOfTextAtSize(p, size);
      if (draw) c.page.drawText(p, { x: cx, y: Y(baselineTop), size, font: c.regular, color: BLACK });
      cx += w + size * 0.35;
    }
  }
  return cx - x;
}

export function mathPage(c: Ctx, title: string, spec: MathSpec) {
  switch (spec.kind) {
    case 'dice-match': return diceMatch(c, title, spec);
    case 'digit-trace': return digitTrace(c, title, spec);
    case 'ten-frame': return tenFramePage(c, title, spec);
    case 'number-house': return numberHouses(c, title, spec);
    case 'packets': return packetsPage(c, spec);
    case 'number-wall': return numberWalls(c, title, spec);
    case 'times-row': return timesRow(c, title, spec);
    case 'story': return storyPage(c, title, spec);
    case 'task-family': return taskFamilyPage(c, title, spec);
    case 'neighbors': return neighborsPage(c, title, spec);
    case 'hundred-chart': return hundredChartPage(c, title, spec);
    case 'dot-draw': return dotDrawPage(c, title, spec);
  }
}

function diceMatch(c: Ctx, title: string, spec: Extract<MathSpec, { kind: 'dice-match' }>) {
  header(c, title, 'Verbinde jedes Würfelbild mit der passenden Zahl.', true);
  const size = 62;
  spec.dice.forEach((k, i) => {
    const top = 122 + i * 84;
    dice(c, k, M + 40, top, size);
    c.page.drawCircle({ x: M + 40 + size + 18, y: Y(top + size / 2), size: 4, color: BLACK });
    const d = String(spec.digits[i]);
    c.page.drawCircle({ x: W - M - 110, y: Y(top + size / 2), size: 4, color: BLACK });
    text(c, d, W - M - 70, top + size / 2 + 15, 42, { font: c.bold, align: 'center' });
  });
  let top = 122 + spec.dice.length * 84 + 10;
  text(c, 'Wo sind mehr Punkte? Kreise das Würfelbild ein.', M, top, 14, { font: c.bold });
  top += 16;
  const s = 52;
  spec.compare.forEach(([a, b], i) => {
    const x = M + i * (CW / 3) + (CW / 3 - (2 * s + 18)) / 2;
    dice(c, a, x, top, s);
    dice(c, b, x + s + 18, top, s);
  });
  top += s + 34;
  text(c, 'Male so viele Punkte, wie die Zahl sagt.', M, top, 14, { font: c.bold });
  top += 12;
  const w = (CW - 20) / 3;
  spec.dice.slice(0, 3).forEach((k, i) => {
    const x = M + i * (w + 10);
    roundRect(c, x, top, w, H - 46 - top, { color: LINE, border: 0.8 });
    text(c, String(k), x + 12, top + 30, 26, { font: c.bold });
  });
}

function digitTrace(c: Ctx, title: string, spec: Extract<MathSpec, { kind: 'digit-trace' }>) {
  header(c, title, 'Spure die grauen Zahlen nach und schreibe dann selbst. Links siehst du, wie viele das sind.', true);
  const box = 14.17; // 5 mm Rechenkaro
  const gridX = M + 96;
  const cols = Math.floor((W - M - gridX) / box);
  const rowH = 66;
  spec.digits.forEach((d, i) => {
    const top = 116 + i * rowH;
    tenFrame(c, M, top + 4, 15, d);
    // zwei Kästchen hohe Schreibzeile auf Rechenkaro
    for (let r = 0; r <= 3; r++) hline(c, gridX, gridX + cols * box, top + r * box, { color: LINE, thickness: 0.4 });
    for (let k = 0; k <= cols; k++) {
      c.page.drawLine({ start: { x: gridX + k * box, y: Y(top) }, end: { x: gridX + k * box, y: Y(top + 3 * box) }, thickness: 0.4, color: LINE });
    }
    // Ziffer zwei Kästchen hoch in den unteren beiden Reihen, alle drei Kästchen eine
    const size = (2 * box * 0.9) / CAP;
    const baseline = top + 3 * box - 1;
    for (let k = 0; k < 5; k++) {
      const str = String(d);
      const w = c.school.widthOfTextAtSize(str, size);
      c.page.drawText(str, { x: gridX + k * 3 * box + 1.5 * box - w / 2, y: Y(baseline), size, font: c.school, color: k === 0 ? BLACK : TRACE });
    }
  });
}

function tenFramePage(c: Ctx, title: string, spec: Extract<MathSpec, { kind: 'ten-frame' }>) {
  header(c, title, 'Male so viele Kreise an, wie die Zahl sagt. Wie viele fehlen bis 10? Das ist die verliebte Zahl.', true);
  const cell = 30;
  spec.numbers.forEach((n, i) => {
    const x = M + (i % 2) * (CW / 2);
    const top = 128 + Math.floor(i / 2) * 210;
    roundRect(c, x, top, CW / 2 - 12, 190, { color: LINE, border: 0.8 });
    text(c, String(n), x + 22, top + 52, 40, { font: c.bold });
    tenFrame(c, x + 70, top + 18, cell, 0);
    taskRow(c, [`${n} +`, null, '= 10'], x + 22, top + 130, 20);
    taskRow(c, ['10 =', null, '+', null], x + 22, top + 172, 20);
  });
}

function numberHouses(c: Ctx, title: string, spec: Extract<MathSpec, { kind: 'number-house' }>) {
  header(c, title, 'In jedem Stockwerk ergeben die zwei Zahlen zusammen die Zahl im Dach. Fülle die leeren Fenster aus.', true);
  const gap = 18;
  const w = (CW - gap * (spec.houses.length - 1)) / spec.houses.length;
  const rowH = Math.min(30, (H - 60 - 200) / Math.max(...spec.houses.map((h) => h.rows.length)));
  spec.houses.forEach((house, i) => {
    const x = M + i * (w + gap);
    const top = 130;
    c.page.drawSvgPath(`M 0 60 L ${w / 2} 0 L ${w} 60 Z`, { x, y: Y(top), borderColor: BLACK, borderWidth: 1.4, color: WHITE });
    text(c, String(house.top), x + w / 2, top + 50, 26, { font: c.bold, align: 'center' });
    house.rows.forEach((row, r) => {
      const t = top + 60 + r * rowH;
      row.forEach((v, k) => {
        c.page.drawRectangle({ x: x + k * (w / 2), y: Y(t + rowH), width: w / 2, height: rowH, borderColor: BLACK, borderWidth: 1 });
        if (v !== null) text(c, String(v), x + k * (w / 2) + w / 4, t + rowH * 0.7, rowH * 0.6, { align: 'center' });
      });
    });
  });
}

function packetsPage(c: Ctx, spec: Extract<MathSpec, { kind: 'packets' }>) {
  let top = header(c, spec.heading, spec.instruction, true) + 10;
  if (spec.help) {
    text(c, 'Zum Legen und Malen:', M, top + 14, 11, { color: MUTED });
    tenFrame(c, M + 120, top, 18, 0);
    if (spec.help === 'twenty') tenFrame(c, M + 120 + 5 * 18 + 16, top, 18, 0);
    top += 2 * 18 + 22;
  }
  const size = 17;
  const widest = Math.max(...spec.tasks.map((t) => taskRow(c, t, 0, 0, size, false)));
  const cols = widest > CW / 3 - 12 ? 2 : 3;
  const colW = CW / cols;
  const rows = Math.ceil(spec.tasks.length / cols);
  const rowH = Math.min(46, (H - 50 - top) / rows);
  spec.tasks.forEach((t, i) => {
    const col = Math.floor(i / rows);
    const row = i % rows;
    taskRow(c, t, M + col * colW, top + 26 + row * rowH, size);
  });
}

function numberWalls(c: Ctx, title: string, spec: Extract<MathSpec, { kind: 'number-wall' }>) {
  header(c, title, 'Zwei Steine nebeneinander ergeben zusammen den Stein darüber.', true);
  const bw = 66;
  const bh = 34;
  spec.walls.forEach((wall, i) => {
    const x0 = M + (i % 2) * (CW / 2) + (CW / 2 - 3 * bw) / 2;
    const base = 130 + Math.floor(i / 2) * 220 + 3 * bh;
    wall.forEach((row, level) => {
      row.forEach((v, k) => {
        const x = x0 + level * (bw / 2) + k * bw;
        const top = base - (level + 1) * bh;
        c.page.drawRectangle({ x, y: Y(top + bh), width: bw, height: bh, borderColor: BLACK, borderWidth: 1.1 });
        if (v !== null) text(c, String(v), x + bw / 2, top + bh * 0.7, 17, { align: 'center' });
      });
    });
  });
}

const CORE_ROWS = new Set([1, 2, 5, 10]);

function timesRow(c: Ctx, title: string, spec: Extract<MathSpec, { kind: 'times-row' }>) {
  const n = spec.n;
  header(c, title, spec.withDiv
    ? 'Rechne die Malaufgabe. Rechts steht die passende Geteiltaufgabe: Sie hat dieselben Zahlen.'
    : 'Rechne. Fett gedruckt sind die Kernaufgaben, aus ihnen kannst du die anderen ableiten.', true);
  let top = 122;
  text(c, `Zähle in ${n}er-Schritten:`, M, top + 6, 13, { font: c.bold });
  top += 18;
  const bw = CW / 10;
  spec.skip.forEach((v, i) => {
    c.page.drawRectangle({ x: M + i * bw, y: Y(top + 32), width: bw, height: 32, borderColor: BLACK, borderWidth: 0.9 });
    if (v !== null) text(c, String(v), M + i * bw + bw / 2, top + 23, 15, { align: 'center' });
  });
  top += 70;
  const size = 18;
  const rowH = 46;
  for (let k = 1; k <= 10; k++) {
    const t = top + (k - 1) * rowH;
    const core = CORE_ROWS.has(k);
    const label = `${k} · ${n} =`;
    c.page.drawText(label, { x: M, y: Y(t), size, font: core ? c.bold : c.regular, color: BLACK });
    taskRow(c, [null], M + c.bold.widthOfTextAtSize(label, size) + 8, t, size);
    const right = spec.withDiv ? `${k * n} : ${n} =` : `${n} · ${k} =`;
    taskRow(c, [right, null], M + CW / 2 + 10, t, size);
  }
  const tip = top + 10 * rowH + 4;
  if (tip < H - 60 && n > 2) text(c, `Tipp: 6 · ${n} ist 5 · ${n} und noch einmal ${n}. 9 · ${n} ist 10 · ${n} minus ${n}.`, M, tip, 11.5, { color: MUTED });
}

function mathMemory(c: Ctx, heading: string, cards: string[]) {
  const top = header(c, `Rechen-Memory: ${heading}`, 'Karten ausschneiden, umdrehen und Paare suchen. Wer ein Paar findet, sagt laut, warum es zusammengehört.', false) + 14;
  const cols = 3;
  const rows = 4;
  const cw = 165;
  const ch = Math.min(160, (H - 46 - top) / rows);
  const x0 = (W - cols * cw) / 2;
  const dash = [5, 4];
  for (let r = 0; r <= rows; r++) hline(c, x0, x0 + cols * cw, top + r * ch, { dash, color: MUTED });
  for (let col = 0; col <= cols; col++) {
    c.page.drawLine({ start: { x: x0 + col * cw, y: Y(top) }, end: { x: x0 + col * cw, y: Y(top + rows * ch) }, thickness: 0.6, color: MUTED, dashArray: dash });
  }
  cards.slice(0, cols * rows).forEach((card, i) => {
    const x = x0 + (i % cols) * cw;
    const t = top + Math.floor(i / cols) * ch;
    const [kind, value] = card.split(':');
    if (kind === 'dice' && value) dice(c, Number(value), x + (cw - 80) / 2, t + (ch - 80) / 2, 80);
    else if (kind === 'frame' && value) tenFrame(c, x + (cw - 125) / 2, t + (ch - 50) / 2, 25, Number(value));
    else {
      let size = 40;
      while (c.bold.widthOfTextAtSize(card, size) > cw - 24) size -= 2;
      text(c, card, x + cw / 2, t + ch / 2 + size * 0.35, size, { font: c.bold, align: 'center' });
    }
  });
}

function storyPage(c: Ctx, title: string, spec: Extract<MathSpec, { kind: 'story' }>) {
  const top0 = header(c, title, 'Lies die Geschichte oder lass sie dir vorlesen. Male oder lege sie nach. Schreibe dann die Rechnung und die Antwort.', true) + 8;
  const blockH = (H - 50 - top0) / spec.stories.length;
  spec.stories.forEach((st, i) => {
    const top = top0 + i * blockH;
    roundRect(c, M, top, CW, blockH - 10, { color: LINE, border: 0.8 });
    const after = paragraph(c, st.text, M + 12, top + 22, 13.5, CW - 24);
    const rowTop = Math.max(after + 30, top + blockH - 70);
    text(c, 'Rechnung:', M + 12, rowTop, 12, { color: MUTED });
    taskRow(c, [null, st.op, null, '=', null], M + 80, rowTop, 16);
    text(c, 'Antwort:', M + 12, rowTop + 36, 12, { color: MUTED });
    hline(c, M + 70, W - M - 12, rowTop + 38, { color: LINE });
  });
}

function taskFamilyPage(c: Ctx, title: string, spec: Extract<MathSpec, { kind: 'task-family' }>) {
  header(c, title, 'Mit drei Zahlen kannst du vier Aufgaben bilden: zwei Plusaufgaben und zwei Minusaufgaben.', true);
  spec.triples.forEach(([a, b, sum], i) => {
    const x = M + (i % 2) * (CW / 2);
    const top = 128 + Math.floor(i / 2) * 330;
    roundRect(c, x, top, CW / 2 - 12, 310, { color: LINE, border: 0.8 });
    [a, b, sum].forEach((n, k) => {
      const cx = x + 50 + k * 70;
      c.page.drawCircle({ x: cx, y: Y(top + 46), size: 24, borderColor: BLACK, borderWidth: 1.2 });
      text(c, String(n), cx, top + 54, 22, { font: c.bold, align: 'center' });
    });
    (['+', '+', '−', '−'] as const).forEach((op, k) => taskRow(c, [null, op, null, '=', null], x + 18, top + 120 + k * 48, 18));
  });
}

function neighborsPage(c: Ctx, title: string, spec: Extract<MathSpec, { kind: 'neighbors' }>) {
  header(c, title, 'Schreibe die Zahl davor und die Zahl danach. Das sind die Nachbarzahlen.', true);
  const size = spec.max > 20 ? 17 : 19;
  const rows = Math.ceil(spec.numbers.length / 3);
  spec.numbers.forEach((n, i) => {
    const col = Math.floor(i / rows);
    const row = i % rows;
    taskRow(c, [null, String(n), null], M + col * (CW / 3), 150 + row * 62, size);
  });
  const top = 150 + rows * 62 + 10;
  text(c, `Zahlenstrahl bis ${spec.max}:`, M, top, 13, { font: c.bold });
  const step = spec.max <= 10 ? 1 : spec.max <= 20 ? 1 : 10;
  const marks = spec.max / step;
  const x0 = M + 10;
  const len = CW - 20;
  hline(c, x0, x0 + len, top + 40, { thickness: 1.4 });
  for (let k = 0; k <= marks; k++) {
    const x = x0 + (len * k) / marks;
    c.page.drawLine({ start: { x, y: Y(top + 32) }, end: { x, y: Y(top + 48) }, thickness: k % 5 === 0 ? 1.4 : 0.8, color: BLACK });
    if (k === 0 || k === marks || (spec.max <= 20 ? k % 5 === 0 : true)) text(c, String(k * step), x, top + 64, 10, { align: 'center' });
  }
}

function hundredChartPage(c: Ctx, title: string, spec: Extract<MathSpec, { kind: 'hundred-chart' }>) {
  header(c, title, 'Fülle die leeren Felder aus. Tipp: In jeder Zeile wird es um 1 mehr, in jeder Spalte um 10.', true);
  const cell = CW / 10;
  const top = 128;
  spec.shown.forEach((shown, i) => {
    const x = M + (i % 10) * cell;
    const t = top + Math.floor(i / 10) * cell;
    c.page.drawRectangle({ x, y: Y(t + cell), width: cell, height: cell, borderColor: BLACK, borderWidth: 0.8, color: shown ? BAND : undefined });
    if (shown) text(c, String(i + 1), x + cell / 2, t + cell * 0.64, 16, { align: 'center' });
  });
}

function dotDrawPage(c: Ctx, title: string, spec: Extract<MathSpec, { kind: 'dot-draw' }>) {
  header(c, title, 'Male so viele Punkte, Kreise oder Dinge, wie die Zahl sagt. Danach zählt ihr gemeinsam nach.', true);
  const cols = 2;
  const rows = Math.ceil(spec.numbers.length / cols);
  const h = (H - 60 - 128) / rows;
  spec.numbers.forEach((n, i) => {
    const x = M + (i % cols) * (CW / 2);
    const t = 128 + Math.floor(i / cols) * h;
    roundRect(c, x, t, CW / 2 - 12, h - 12, { color: LINE, border: 0.8 });
    text(c, String(n), x + 16, t + 46, 40, { font: c.bold });
  });
}

// ------------------------------------------------------------- Lese- und Schreibblätter

/**
 * Text mit Silbenbögen setzen (Silben mit "-" getrennt). Bricht nach Breite um und gibt die Unterkante zurück.
 * Ohne Bögen ist es einfacher Fließtext mit derselben Silbentrennung.
 */
function syllableText(c: Ctx, hyphenated: string, x: number, top: number, width: number, size: number, opts: { font?: PDFFont; arcs?: boolean; lineH?: number } = {}): number {
  const font = opts.font ?? c.regular;
  const lineH = opts.lineH ?? size * (opts.arcs ? 2 : 1.45);
  const space = font.widthOfTextAtSize(' ', size);
  let cx = x;
  let base = top + size;
  for (const token of hyphenated.split(/\s+/).filter(Boolean)) {
    const w = font.widthOfTextAtSize(plain(token), size);
    if (cx > x && cx + w > x + width) { cx = x; base += lineH; }
    for (const syl of token.split('-')) {
      const sw = font.widthOfTextAtSize(syl, size);
      c.page.drawText(syl, { x: cx, y: Y(base), size, font, color: BLACK });
      const letters = syl.replace(/[.,!?:;„“"…]+$/g, '').replace(/^[„"]/, '');
      if (opts.arcs && /[\p{L}\d]/u.test(letters)) {
        const lead = syl.startsWith('„') ? font.widthOfTextAtSize('„', size) : 0;
        const lw = font.widthOfTextAtSize(letters, size);
        const drop = size * 0.32;
        c.page.drawSvgPath(`M 0 0 Q ${lw / 2} ${drop * 2} ${lw} 0`, { x: cx + lead + 1, y: Y(base + size * 0.2), borderColor: BLACK, borderWidth: 0.9 });
      }
      cx += sw;
    }
    cx += space;
  }
  return base + size * 0.6;
}

export function star(c: Ctx, cx: number, centerTop: number, r: number) {
  const pts: string[] = [];
  for (let k = 0; k < 10; k++) {
    const rr = k % 2 === 0 ? r : r * 0.45;
    const a = -Math.PI / 2 + (k * Math.PI) / 5;
    pts.push(`${(rr * Math.cos(a)).toFixed(2)} ${(rr * Math.sin(a)).toFixed(2)}`);
  }
  c.page.drawSvgPath(`M ${pts.join(' L ')} Z`, { x: cx, y: Y(centerTop), borderColor: BLACK, borderWidth: 1.4 });
}

function readingPage(c: Ctx, title: string, spec: ReadingSpec) {
  switch (spec.kind) {
    case 'read-draw': {
      header(c, title, 'Lies das Wort. Die Bögen zeigen dir die Silben. Male dann ein Bild dazu.', true);
      const cols = 2;
      const rows = Math.ceil(spec.words.length / cols);
      const h = (H - 50 - 122) / rows;
      spec.words.forEach((w, i) => {
        const x = M + (i % cols) * (CW / 2);
        const t = 122 + Math.floor(i / cols) * h;
        roundRect(c, x, t, CW / 2 - 12, h - 12, { color: LINE, border: 0.8 });
        syllableText(c, w, x + 16, t + 8, CW / 2 - 40, 30, { font: c.school, arcs: true });
      });
      return;
    }
    case 'word-copy': {
      header(c, title, 'Lies das Wort. Schreibe es daneben ab, so schön du kannst. Vergleiche danach Buchstabe für Buchstabe.', true);
      spec.words.forEach((w, i) => traceRow(c, [{ text: plain(w), style: 'model' }], M, 190 + i * 104, CW, 30));
      return;
    }
    case 'sound-boxes': {
      header(c, title, 'Sprich das Wort langsam wie in Zeitlupe. Für jeden Laut gibt es ein Kästchen. Schreibe in jedes Kästchen einen Buchstaben.', true);
      const rows = Math.ceil(spec.items.length / 2);
      const h = (H - 76 - 128) / rows;
      spec.items.forEach((it, i) => {
        const x = M + (i % 2) * (CW / 2);
        const t = 128 + Math.floor(i / 2) * h;
        roundRect(c, x, t, CW / 2 - 12, h - 12, { color: LINE, border: 0.8 });
        const size = Math.min(110, h - 70);
        illustration(c, it.ill, x + (CW / 2 - 12 - size) / 2, t + 8, size, 1.8);
        const bs = Math.min(36, (CW / 2 - 40) / it.sounds - 4);
        const total = it.sounds * (bs + 4) - 4;
        for (let k = 0; k < it.sounds; k++) box(c, x + (CW / 2 - 12 - total) / 2 + k * (bs + 4), t + h - 12 - bs - 14, bs);
      });
      text(c, `Für Eltern, zum Vorsprechen: ${spec.items.map((x) => x.word).join(', ')}`, M, H - 52, 9.5, { color: MUTED });
      return;
    }
    case 'sentence-check': {
      header(c, title, 'Lies den Satz. Stimmt das? Kreuze ja oder nein an.', true);
      const rowH = spec.sightWords ? 54 : 70;
      spec.items.forEach((it, i) => {
        const t = 120 + i * rowH;
        syllableText(c, it.s, M, t, CW - 150, 19, { arcs: true });
        box(c, W - M - 130, t + 4, 20); text(c, 'ja', W - M - 104, t + 20, 14);
        box(c, W - M - 66, t + 4, 20); text(c, 'nein', W - M - 40, t + 20, 14);
        hline(c, M, W - M, t + rowH - 8, { color: LINE, thickness: 0.4 });
      });
      if (spec.sightWords) {
        const t = 120 + spec.items.length * rowH + 14;
        text(c, 'Blitzwörter: Lies so schnell du kannst.', M, t, 14, { font: c.bold });
        const w = CW / 5;
        spec.sightWords.forEach((sw, k) => {
          const x = M + (k % 5) * w;
          const tt = t + 14 + Math.floor(k / 5) * 52;
          roundRect(c, x + 4, tt, w - 8, 44, { color: LINE, border: 0.8 });
          text(c, sw, x + w / 2, tt + 30, 22, { font: c.school, align: 'center' });
        });
      }
      return;
    }
    case 'sentence-draw': {
      const top = header(c, title, 'Lies den Satz. Male ein Bild dazu, auf dem man alles aus dem Satz sieht.', true) + 6;
      const h = (H - 50 - top) / spec.sentences.length;
      spec.sentences.forEach((s, i) => {
        const t = top + i * h;
        const bottom = syllableText(c, s, M, t, CW, 22, { arcs: true });
        roundRect(c, M, bottom + 8, CW, t + h - bottom - 22, { color: LINE, border: 0.8 });
      });
      return;
    }
    case 'sentence-write': {
      header(c, title, 'Lies den Satz und schreibe ihn ab. Denk an den großen Anfang und den Punkt am Ende.', true);
      syllableText(c, spec.model, M, 118, CW, 22, { arcs: true });
      traceRow(c, [], M, 230, CW, 26);
      traceRow(c, [], M, 300, CW, 26);
      text(c, 'Mein eigener Satz: Male ein Bild und schreibe einen Satz dazu.', M, 352, 14, { font: c.bold });
      roundRect(c, M, 364, CW, 250, { color: LINE, border: 0.8 });
      traceRow(c, [], M, 680, CW, 26);
      traceRow(c, [], M, 750, CW, 26);
      return;
    }
    case 'read-aloud': {
      header(c, title, 'Lies den Text an drei verschiedenen Tagen vor. Die Bögen zeigen die Silben. Male nach jedem Mal einen Stern an. Beim dritten Mal klingt es schon viel flüssiger!', true);
      text(c, spec.text.title, M, 150, 20, { font: c.bold });
      const bottom = syllableText(c, spec.text.text, M, 162, CW, 21, { arcs: true });
      const t = Math.max(bottom + 40, 560);
      ['1. Mal', '2. Mal', '3. Mal'].forEach((label, k) => {
        const cx = M + 70 + k * 170;
        star(c, cx, t + 40, 34);
        text(c, label, cx, t + 100, 13, { align: 'center' });
        text(c, 'Datum:', cx - 60, t + 128, 10, { color: MUTED });
        hline(c, cx - 22, cx + 60, t + 130, { color: LINE });
      });
      text(c, 'Wem habe ich vorgelesen?', M, t + 170, 13, { font: c.bold });
      hline(c, M + 170, W - M, t + 172, { color: LINE });
      return;
    }
    case 'text-questions': {
      header(c, title, 'Lies den Text. Kreuze bei jeder Frage die richtige Antwort an.', true);
      text(c, spec.text.title, M, 142, 18, { font: c.bold });
      let t = syllableText(c, spec.text.text, M, 152, CW, 16.5, { lineH: 25 }) + 22;
      for (const q of spec.questions) {
        text(c, q.q, M, t, 14.5, { font: c.bold });
        t += 12;
        q.options.forEach((o, k) => {
          box(c, M + 6, t + 8 + k * 30, 16);
          text(c, o, M + 32, t + 22 + k * 30, 14);
        });
        t += q.options.length * 30 + 22;
      }
      return;
    }
  }
}


// ------------------------------------------------------------- Silbenmethode

/** Breite eines Silbenworts ("Ma-ma") in Schulschrift. */
const sylWidth = (c: Ctx, word: string, size: number) => c.school.widthOfTextAtSize(plain(word), size);

/**
 * Silbenwort in Blau und Rot im Wechsel, mit Silbenbögen in derselben Farbe. Gibt die Breite zurück.
 * `start` verschiebt die Farbe (für einzelne Silben im Teppich).
 */
export function colorWord(c: Ctx, word: string, x: number, baselineTop: number, size: number, opts: { arcs?: boolean; start?: number } = {}): number {
  let cx = x;
  word.split('-').forEach((syl, i) => {
    const color = SYL[(i + (opts.start ?? 0)) % 2];
    const w = c.school.widthOfTextAtSize(syl, size);
    c.page.drawText(syl, { x: cx, y: Y(baselineTop), size, font: c.school, color });
    if (opts.arcs !== false) {
      const drop = size * 0.28;
      c.page.drawSvgPath(`M 0 0 Q ${w / 2} ${drop * 2} ${w} 0`, { x: cx + 1, y: Y(baselineTop + size * 0.18), borderColor: color, borderWidth: Math.max(1.2, size / 26) });
    }
    cx += w;
  });
  return cx - x;
}

/** Kästchen zum Abhaken. */
const tick = (c: Ctx, x: number, top: number) => box(c, x, top, 13);

function soundWeek(c: Ctx, spec: Extract<PageSpec, { kind: 'sound-week' }>) {
  const title = spec.review ? `Silbenwoche für ${spec.childName}: Wiederholung` : `Silbenwoche für ${spec.childName}`;
  let t = header(c, title, 'Für Mama und Papa: jeden Tag 5 bis 10 Minuten, immer gemeinsam. Lieber fröhlich aufhören, solange es noch Spaß macht.', false) + 8;
  // Lauttiere
  const boxTop = t;
  t += 22;
  spec.letters.forEach((l, i) => {
    const a = spec.animals[i];
    if (spec.letters.length > 1) {
      t = paragraph(c, `${l.upper} wie ${a.animal}: ${a.sound}. Gebärde: ${a.sign}`, M + 14, t, 10.5, CW - 28) + 4;
      return;
    }
    text(c, `${l.upper} wie ${a.animal}`, M + 14, t, 16, { font: c.bold });
    t = paragraph(c, `Laut: ${a.sound}${a.inside ? ` (der Laut steckt mitten im Wort ${a.animal})` : ''}.`, M + 14, t + 20, 11, CW - 28);
    t = paragraph(c, `Lautspruch: „${a.rhyme}“`, M + 14, t + 2, 11, CW - 28);
    t = paragraph(c, `Gebärde: ${a.sign} Immer wenn der Laut vorkommt, macht ihr die Gebärde dazu.`, M + 14, t + 2, 11, CW - 28);
  });
  roundRect(c, M, boxTop, CW, t - boxTop + 4, { color: LINE, border: 0.8 });
  t += 26;
  // Tage
  for (const d of spec.days) {
    tick(c, M, t - 11);
    text(c, `${d.day}: ${d.title}`, M + 22, t, 12, { font: c.bold });
    t = paragraph(c, d.todo, M + 22, t + 16, 10.5, CW - 22) + 8;
  }
  // So geht es
  t += 6;
  text(c, 'So funktioniert die Silbenmethode', M, t, 12.5, { font: c.bold });
  const tips = [
    'A, E, I, O, U sind die Silbenmacher: In jeder Silbe steckt einer. Ein Mitlaut rutscht zu ihm hin: mmm + aaa = MA.',
    'Blau und Rot wechseln sich ab, so sieht man, wo eine Silbe aufhört. Die Bögen zeigen es auch im Schwarzweißdruck.',
    'Immer den Laut sagen (mmm), nicht den Buchstabennamen (em). Fehler sind Hinweise, kein Versagen.',
  ];
  t += 6;
  for (const tip of tips) t = paragraph(c, `•  ${tip}`, M, t + 10, 10, CW) - 2;
  // Ziel der Woche
  t += 16;
  text(c, `Am Ende der Woche kann ${spec.childName} …`, M, t, 12.5, { font: c.bold });
  t += 6;
  for (const g of spec.goals) t = paragraph(c, `•  ${g}`, M, t + 10, 10.5, CW) - 2;
}

function soundAnimalPage(c: Ctx, spec: Extract<PageSpec, { kind: 'sound-animal' }>) {
  const { letter, animal } = spec;
  const single = letter.upper === letter.lower;
  header(c, `Das ${letter.upper} wie ${animal.animal}`, 'Sag den Lautspruch und mach die Gebärde. Fahre die großen Buchstaben mit dem Finger nach. Danach nur eine kurze Zeile nachspuren: Beim Stern ist Schluss.', true);
  const pair = single ? letter.upper : `${letter.upper} ${letter.lower}`;
  let size = 150;
  while (c.school.widthOfTextAtSize(pair, size) > CW - 200) size -= 5;
  const accent = /[ÄÖÜ]/.test(letter.upper) ? 0.22 : 0;
  const descender = /[fgjpqyß]/.test(letter.lower) ? DESC : 0;
  size = Math.min(size, 160 / (CAP + accent + descender));
  outlineText(c, pair, M + 6, 130 + size * (CAP + accent), size, 1.8);
  // Lauttier
  const x = W - M - 170;
  if (animal.illustration) illustration(c, animal.illustration, x + 15, 120, 140, 2.2);
  else {
    roundRect(c, x, 120, 170, 140, { color: LINE, dash: [4, 3] });
    text(c, `Male ${animal.animal.endsWith('e') ? 'die' : 'den'} ${animal.animal}.`, x + 85, 196, 11, { color: MUTED, align: 'center' });
  }
  const aw = Math.min(28, (28 * 160) / c.school.widthOfTextAtSize(animal.animal, 28));
  const ax = x + 85 - c.school.widthOfTextAtSize(animal.animal, aw) / 2;
  c.page.drawText(animal.animal, { x: ax, y: Y(292), size: aw, font: c.school, color: BLACK });
  const at = animal.animal.toLowerCase().indexOf(letter.lower);
  if (at >= 0) {
    const before = c.school.widthOfTextAtSize(animal.animal.slice(0, at), aw);
    hline(c, ax + before, ax + before + c.school.widthOfTextAtSize(animal.animal.slice(at, at + letter.lower.length), aw), 297, { thickness: 2 });
  }
  text(c, `„${animal.rhyme}“`, M, 330, 14, { font: c.bold });
  paragraph(c, `Für Mama oder Papa: Laut ${animal.sound}. Gebärde: ${animal.sign}`, M, 350, 10, CW, { color: MUTED });
  const rows: TraceItem[][] = single ? [steps(letter.upper, 1, 1)] : [steps(letter.upper, 1, 1), steps(letter.lower, 1, 1)];
  rows.forEach((items, i) => traceRow(c, items, M, 430 + i * 80, CW, 36));
  const top = 430 + rows.length * 80 - 10;
  if (spec.pictures.length) {
    text(c, `Welche Bilder fangen mit ${letter.lower.repeat(3)} an? Male sie an.`, M, top, 14, { font: c.bold });
    pictureGrid(c, spec.pictures.map((p) => p.id), top + 12, 3, Math.min(110, (H - 60 - top - 22) / 2));
  } else {
    noPencilBox(c, [letter], top, Math.min(150, H - 50 - top));
  }
}

const SWING_WORDS = ['Ma-ma', 'Ba-na-ne', 'Scho-ko-la-de', 'Ap-fel'];

function syllableCarpetPage(c: Ctx, spec: Extract<PageSpec, { kind: 'syllable-carpet' }>) {
  header(c, 'Silbenteppich', 'Erst rutschen: Die Laute klingen lang und rutschen zusammen. Dann zeigt Mama auf eine Silbe und du liest sie. Jede gelesene Silbe darfst du ausmalen.', true);
  // Silbenrutschen
  const slides = spec.slide.slice(0, 3);
  const sw = CW / Math.max(slides.length, 1);
  slides.forEach((syl, i) => {
    const x = M + i * sw;
    const onset = syl.slice(0, syl.length - 1);
    const vowel = syl.slice(-1);
    const ow = text(c, onset, x + 8, 160, 36, { font: c.school });
    text(c, vowel, x + sw * 0.4, 222, 36, { font: c.school });
    // Rutsche vom Mitlaut hinunter zum Silbenmacher (zum Nachfahren mit dem Finger)
    const dx = sw * 0.4 - ow - 12;
    c.page.drawSvgPath(`M 0 0 C ${dx * 0.55} 0 ${dx * 0.45} 44 ${dx} 46`, { x: x + 12 + ow, y: Y(146), borderColor: LINE, borderWidth: 2.4, borderDashArray: [5, 3] });
    text(c, '→', x + sw * 0.6, 216, 22, { color: MUTED });
    colorWord(c, cap(syl), x + sw * 0.72, 220, 34, { start: 0 });
  });
  // Teppich
  const top = 262;
  const rows = spec.carpet.length;
  const cols = spec.carpet[0]?.length ?? 5;
  const cw = CW / cols;
  const ch = 66;
  roundRect(c, M, top, CW, rows * ch + 8, { color: LINE, border: 0.8 });
  spec.carpet.forEach((row, r) => row.forEach((syl, k) => {
    const size = 38;
    const w = c.school.widthOfTextAtSize(syl, size);
    colorWord(c, syl, M + k * cw + (cw - w) / 2, top + 4 + r * ch + ch * 0.62, size, { start: (r + k) % 2 });
  }));
  // Silben schwingen
  const t = top + rows * ch + 34;
  text(c, 'Silben schwingen (ohne Lesen, nur hören):', M, t, 14, { font: c.bold });
  paragraph(c, 'Sag ein Wort und schwing bei jeder Silbe den Arm in einem Bogen, oder geh bei jeder Silbe einen Schritt. Wie viele Bögen hat dein Name?', M, t + 18, 11.5, CW);
  SWING_WORDS.forEach((w, i) => colorWord(c, w, M + 6 + (i % 2) * (CW / 2), t + 100 + Math.floor(i / 2) * 64, 30));
  // Ausprobieren mit eigenen Wörtern
  const bt = t + 200;
  if (bt < H - 90) {
    text(c, 'Mein Name in Bögen:', M, bt, 13, { font: c.bold });
    hline(c, M + 140, W - M, bt + 2, { color: LINE });
  }
}

export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();

function syllableCardsPage(c: Ctx, spec: Extract<PageSpec, { kind: 'syllable-cards' }>) {
  header(c, 'Silbenkarten', 'Für Mama oder Papa: an den gestrichelten Linien ausschneiden. Blaue Karten (mit Punkt) sind erste Silben, rote Karten (mit Ring) zweite. Legt daraus Wörter und lest sie laut. Quatschwörter sind ausdrücklich erlaubt!', true);
  const cols = 4;
  const top = 136;
  const cw = CW / cols;
  const ch = 104;
  spec.cards.forEach((card, i) => {
    const x = M + (i % cols) * cw;
    const t = top + Math.floor(i / cols) * ch;
    c.page.drawRectangle({ x, y: Y(t + ch), width: cw, height: ch, borderColor: LINE, borderWidth: 0.8, borderDashArray: [5, 4] });
    const color = SYL[card.color];
    // Punkt (blau) oder Ring (rot), damit man die Karten auch schwarzweiß unterscheidet
    c.page.drawCircle({ x: x + 14, y: Y(t + 14), size: 6, color: card.color === 0 ? color : undefined, borderColor: color, borderWidth: 1.6 });
    let size = 48;
    while (c.school.widthOfTextAtSize(card.text, size) > cw - 20) size -= 2;
    const w = c.school.widthOfTextAtSize(card.text, size);
    c.page.drawText(card.text, { x: x + (cw - w) / 2, y: Y(t + ch * 0.66), size, font: c.school, color });
  });
  const after = top + Math.ceil(spec.cards.length / cols) * ch + 34;
  if (spec.recipes.length) {
    text(c, 'Diese Wörter könnt ihr legen:', M, after, 13, { font: c.bold });
    text(c, spec.recipes.join('     '), M, after + 24, 14, { font: c.school });
  }
  paragraph(c, 'Spielidee: Karten verdeckt ziehen, eine blaue und eine rote. Lesen! Ist es ein echtes Wort oder ein Quatschwort?', M, after + 56, 11, CW, { color: MUTED });
}

function syllableWordsPage(c: Ctx, spec: Extract<PageSpec, { kind: 'syllable-words' }>) {
  const anyPics = spec.words.some((w) => w.options.length);
  const allPics = spec.words.every((w) => w.options.length);
  header(c, 'Wörter lesen', `Lies Silbe für Silbe, dein Finger fährt die Bögen mit. Dann lies das Wort noch einmal schnell. ${
    allPics ? 'Kreuze das passende Bild an.' : anyPics ? 'Kreuze das passende Bild an. Ist kein Bild da, malst du selbst eins.' : 'Male zu jedem Wort ein kleines Bild.'}`, true);
  const top = 130;
  const rh = Math.min(112, (H - 60 - top) / spec.words.length);
  spec.words.forEach((item, i) => {
    const t = top + i * rh;
    roundRect(c, M, t, CW, rh - 10, { color: LINE, border: 0.8 });
    let size = 40;
    while (sylWidth(c, item.word, size) > CW * 0.42 && size > 22) size -= 2;
    colorWord(c, item.word, M + 16, t + (rh - 10) / 2 + size * 0.32, size);
    const px = M + CW * 0.48;
    if (item.options.length) {
      const pw = (CW * 0.52 - 12) / item.options.length;
      const ps = Math.min(rh - 34, pw - 24);
      item.options.forEach((id, k) => {
        const x = px + k * pw;
        illustration(c, id, x + (pw - ps) / 2 - 8, t + 6, ps, 1.6);
        box(c, x + pw - 26, t + rh - 34, 14);
      });
    } else {
      roundRect(c, px, t + 8, CW * 0.52 - 12, rh - 26, { color: LINE, dash: [4, 3], border: 0.8 });
    }
  });
}

function syllableWritePage(c: Ctx, spec: Extract<PageSpec, { kind: 'syllable-write' }>) {
  header(c, 'Silben schreiben', 'Erst schwingen, dann schreiben: Sag die Silbe laut und schwing den Arm. Dann einmal dunkel und einmal hell nachspuren. Beim Stern ist Schluss.', true);
  const rows = spec.syllables.map((s) => steps(s, 1, 1));
  if (spec.word) rows.push(steps(plain(spec.word), 1, 0));
  rows.forEach((items, i) => traceRow(c, items, M, 200 + i * 82, CW, 36));
  let t = 200 + rows.length * 82;
  // Silbendiktat
  text(c, 'Silbendiktat: Mama sagt eine Silbe, du schreibst sie über einen Bogen.', M, t, 13, { font: c.bold });
  lineature(c, M, t + 64, CW, 30);
  const slot = CW / 3;
  for (let k = 0; k < 3; k++) {
    c.page.drawSvgPath(`M 0 0 Q ${(slot - 40) / 2} 22 ${slot - 40} 0`, { x: M + k * slot + 20, y: Y(t + 80), borderColor: SYL[k % 2], borderWidth: 1.6 });
  }
  t += 120;
  if (!spec.word) return;
  // Zettel für den Alltag
  const nh = Math.min(170, H - 50 - t);
  if (nh < 110) return;
  c.page.drawRectangle({ x: M, y: Y(t + nh), width: CW, height: nh, borderColor: LINE, borderWidth: 1, borderDashArray: [5, 4] });
  text(c, `Mein Zettel: Schreib ${plain(spec.word)} auf. Dann ausschneiden und benutzen!`, M + 14, t + 24, 13, { font: c.bold });
  text(c, 'An die Tür hängen, verschenken oder auf den Einkaufszettel kleben.', M + 14, t + 42, 10.5, { color: MUTED });
  colorWord(c, spec.word, M + 18, t + nh - 34, 30);
  lineature(c, M + 18 + sylWidth(c, spec.word, 30) + 30, t + nh - 30, CW - sylWidth(c, spec.word, 30) - 66, 34);
}

export async function renderWorksheets(plan: PackPlan, pages: PlannedPage[], fonts: WorksheetFonts): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  doc.setTitle(`Lernpaket ${plan.title}`);
  doc.setAuthor('Unsere kleine große Welt');
  doc.setLanguage('de-DE');
  const [regular, bold, school] = await Promise.all([
    doc.embedFont(fonts.regular, { subset: true }),
    doc.embedFont(fonts.bold, { subset: true }),
    doc.embedFont(fonts.school, { subset: true }),
  ]);
  pages.forEach((p, i) => {
    const page = doc.addPage([W, H]);
    const c: Ctx = { page, regular, bold, school };
    renderPage(c, p.spec);
    footer(c, plan, p, i + 1, pages.length);
  });
  return doc.save();
}

/** Schriften im Browser laden (liegen im App-Ordner fonts/ und sind offline zwischengespeichert). */
export async function loadWorksheetFonts(): Promise<WorksheetFonts> {
  const get = async (name: string) => {
    const res = await fetch(`fonts/${name}`);
    if (!res.ok) throw new Error('Die Schriften für die Arbeitsblätter konnten nicht geladen werden.');
    return res.arrayBuffer();
  };
  const [regular, bold, school] = await Promise.all([get('andika-regular.ttf'), get('andika-bold.ttf'), get('grundschrift.ttf')]);
  return { regular, bold, school };
}
