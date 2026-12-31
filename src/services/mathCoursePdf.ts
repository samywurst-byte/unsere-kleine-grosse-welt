import fontkit from '@pdf-lib/fontkit';
import { LineCapStyle, PDFDocument } from 'pdf-lib';
import { MATH_WEEKS, type MathMaterial, type MathSheet, type MathWeek } from '../data/mathCourse';
import { seededRandom } from './learningPack';
import { neighbors, numberWalls, packets, storySpec, taskFamilies, type MathSpec, type TaskPart } from './mathSheets';
import { bullets, title } from './syllableCoursePdf';
import {
  BAND, BLACK, CW, H, LINE, M, MUTED, W, WHITE, Y, box, dice, hline, illustration, mathPage, paragraph, roundRect,
  star, taskRow, tenFrame, text, type Ctx, type WorksheetFonts,
} from './worksheetPdf';

/**
 * Druckpaket „Rechnen bis zum Schulstart“: Anleitung, Material zum Ausschneiden, 25 Lernwochen
 * (Wochenplan mit drei Rechenzeiten und ein bis zwei Blättern), Mathe-Pass und Urkunde.
 * Rechenblätter aus dem Lernpaket (mathPage) werden wiederverwendet, dazu eigene Blätter für Vorschulinhalte.
 */

export const MATH_COURSE_TITLE = 'Rechnen bis zum Schulstart';

export interface MathCourseOptions {
  /** Name ohne Silbenstrich (für Titel, Pass und Urkunde). */
  name?: string;
  /** Nur diese Lernwochen, ohne Vorspann. */
  weeks?: number[];
}

type Page = { label: string; draw: (c: Ctx) => void };
type Rnd = () => number;
const int = (rnd: Rnd, a: number, b: number) => a + Math.floor(rnd() * (b - a + 1));
function shuffle<T>(items: T[], rnd: Rnd): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}
const MINUS = '–';
const ANSWER = 'Die Antwort sagen reicht. Wer mag, schreibt die Zahl selbst ins Kästchen.';

// ------------------------------------------------------------- Vorspann

function coverPage(c: Ctx, name?: string) {
  roundRect(c, M - 10, 40, CW + 20, H - 90, { r: 18, color: LINE, border: 1.2 });
  text(c, MATH_COURSE_TITLE, W / 2, 130, 32, { font: c.bold, align: 'center' });
  text(c, 'Januar bis Juli · 25 Lernwochen · 3-mal pro Woche 10 Minuten', W / 2, 166, 13, { align: 'center' });
  const fs = 34;
  [3, 8, 5].forEach((n, i) => tenFrame(c, M + 40 + i * 165, 220, fs * 0.9, n));
  [1, 2, 3, 4, 5, 6].forEach((k, i) => dice(c, k, M + 30 + i * 80, 330, 56));
  text(c, '3 + 5 = 8', W / 2, 470, 52, { font: c.school, align: 'center' });
  text(c, name ? `für ${name}` : 'für', W / 2 - (name ? 0 : 120), 560, 30, { font: c.school, align: name ? 'center' : 'left' });
  if (!name) hline(c, W / 2 - 60, W / 2 + 140, 564, { color: LINE });
  const t = 620;
  text(c, 'Was drin ist', M + 20, t, 13, { font: c.bold });
  bullets(c, [
    'Anleitung, Überblick und Material zum Ausschneiden (Punktekarten, Zahlenkarten, Zehnerfeld, Spielgeld, Lernuhr)',
    'für jede Woche: drei Rechenzeiten, Mathe im Alltag und ein bis zwei Blätter',
    'am Ende: Mathe-Pass und Urkunde',
  ], t + 4, 11, CW - 40, M + 20);
  text(c, 'Ihr braucht: Würfel, Knöpfe oder Nudeln als Plättchen, eine kleine Dose, Schere und Buntstifte.', W / 2, H - 70, 10, { color: MUTED, align: 'center' });
}

function guidePage(c: Ctx) {
  let t = title(c, 'Für Mama und Papa: So funktioniert es');
  t = paragraph(c, 'Der Kurs deckt das ab, was Kinder in Baden-Württemberg im ersten Schuljahr in Mathematik lernen: Zahlen bis 20, Zerlegen, Plus und Minus, Formen, Muster, Lage im Raum, Geld, Uhr und Strichlisten. Nicht alles muss bis September sitzen. Ziel ist, dass das Kind alles schon einmal erlebt hat und die Grundlagen sicher kann, damit der Schulstart sich vertraut anfühlt.', M, t + 6, 11.5, CW) + 14;
  text(c, 'Was die Forschung empfiehlt', M, t, 13.5, { font: c.bold });
  t = bullets(c, [
    'Erst legen, dann sehen, dann rechnen: Jede Woche beginnt mit Material (Plättchen, Finger, Zehnerfeld), das Blatt kommt zum Schluss.',
    'Mengen auf einen Blick erkennen statt einzeln zählen. Die Fünf (eine Hand, eine Reihe im Zehnerfeld) ist der wichtigste Anker. Kinder, die lange alles einzeln abzählen, tun sich in Klasse 1 und 2 schwerer.',
    'Zerlegen ist der Schlüssel: Wer weiß, dass 8 aus 5 und 3 oder 6 und 2 besteht, rechnet später, statt zu zählen.',
    'Kurz und oft schlägt lang und selten. Drei Mal 10 Minuten pro Woche, dazu Mathe im Alltag.',
    'Erklären lassen: „Wie hast du das gemacht?“ ist die beste Frage. Es gibt fast immer mehrere gute Wege.',
  ], t + 4, 11) + 12;
  text(c, 'Ein Rechentermin (etwa 10 Minuten)', M, t, 13.5, { font: c.bold });
  t = bullets(c, [
    'Nicht direkt nach dem Lesen, lieber zu einer anderen Tageszeit. Montag, Mittwoch und Freitag passen gut.',
    'Die drei Rechenzeiten stehen im Wochenplan. Was zu schnell geht, darf kürzer werden, was hakt, wird wiederholt.',
    'Blätter sind Angebote. Die Antwort sagen reicht, Mama oder Papa schreibt sie auf. Schreiben darf das Kind, wenn es mag.',
    'Wochen 21 und 22 (Rechnen über die 10) sind freiwillig. Das lernt jedes Kind in der Schule ausführlich.',
  ], t + 4, 11) + 12;
  text(c, 'Drucken', M, t, 13.5, { font: c.bold });
  paragraph(c, 'Das Material am Anfang einmal drucken, am besten auf dickeres Papier, und in einer Kiste sammeln. Die Wochen dann wochenweise drucken.', M, t + 18, 11, CW);
}

function overviewPage(c: Ctx) {
  let t = title(c, 'Die 25 Lernwochen auf einen Blick');
  t += 12;
  const cols = [M, M + 36, M + 300, M + 395];
  ['Woche', 'Thema', 'Bereich', 'Material'].forEach((h, i) => text(c, h, cols[i], t, 10.5, { font: c.bold }));
  hline(c, M, W - M, t + 6, { color: LINE });
  t += 22;
  const matName: Record<MathMaterial, string> = { 'm-dots': 'Punktekarten', 'm-cards': 'Zahlenkarten', 'm-path': 'Zahlenweg', 'm-frames': 'Zehnerfeld', 'm-coins': 'Spielgeld', 'm-clock': 'Lernuhr' };
  for (const wk of MATH_WEEKS) {
    text(c, `${wk.n}`, cols[0] + 10, t, 11, { font: c.bold });
    text(c, wk.title + (wk.optional ? ' (freiwillig)' : ''), cols[1], t, 10.5);
    text(c, wk.area, cols[2], t, 10, { color: MUTED });
    text(c, (wk.material ?? []).map((m) => matName[m]).join(', '), cols[3], t, 10, { color: MUTED });
    hline(c, M, W - M, t + 8, { color: BAND });
    t += 25;
  }
}

// ------------------------------------------------------------- Material

function cutGrid(c: Ctx, top: number, cols: number, rows: number, ch: number, each: (x: number, t: number, cw: number, ch: number, i: number) => void) {
  const cw = CW / cols;
  for (let i = 0; i < cols * rows; i++) {
    const x = M + (i % cols) * cw;
    const t = top + Math.floor(i / cols) * ch;
    c.page.drawRectangle({ x, y: Y(t + ch), width: cw, height: ch, borderColor: LINE, borderWidth: 0.8, borderDashArray: [5, 4] });
    each(x, t, cw, ch, i);
  }
}

function dotCardsPage(c: Ctx) {
  title(c, 'Punktekarten', 'Ausschneiden. Kurz zeigen (2 Sekunden), wieder umdrehen: Wie viele? Bis 5 auf einen Blick, darüber „5 und noch ...“. Später auch: Zeig mir die Karte mit einer mehr!', 'Material');
  const items = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 3, 4, 5, 6, 7, 8];
  cutGrid(c, 140, 4, 4, 160, (x, t, cw, ch, i) => {
    const n = items[i];
    if (i < 10 && n <= 6) dice(c, n, x + (cw - 80) / 2, t + (ch - 80) / 2, 80);
    else tenFrame(c, x + (cw - 110) / 2, t + (ch - 44) / 2, 22, n);
  });
}

function numberCardsPage(c: Ctx) {
  title(c, 'Zahlenkarten 0 bis 20', 'Ausschneiden und in einem Umschlag aufheben. Sie werden fast jede Woche gebraucht: zum Ordnen, Vergleichen, Memory und als Antwort auf den Blättern.', 'Material');
  cutGrid(c, 130, 4, 6, 108, (x, t, cw, ch, i) => {
    if (i > 20) return;
    text(c, String(i), x + cw / 2, t + ch * 0.68, 56, { font: c.school, align: 'center' });
    // Punkte als Hilfe klein unten (0 bis 10)
    if (i > 0 && i <= 10) for (let k = 0; k < i; k++) c.page.drawCircle({ x: x + cw / 2 - 36 + (k % 5) * 18, y: Y(t + ch - 18 + Math.floor(k / 5) * 9 - 6), size: 3, color: BLACK });
  });
}

function pathPage(c: Ctx) {
  title(c, 'Spiel: Zahlenweg bis 20', 'Würfeln, vorgehen und jede Zahl laut mitzählen. Auf einem Sternfeld noch einmal würfeln. Auf der Rutsche (Pfeil) geht es zurück. Wer zuerst auf der 20 ist, gewinnt.', 'Material');
  const cols = 5;
  const fw = (CW - (cols - 1) * 14) / cols;
  const fh = 72;
  const top = 150;
  const pos = (i: number) => {
    const row = Math.floor(i / cols);
    const k = row % 2 === 0 ? i % cols : cols - 1 - (i % cols);
    return { x: M + k * (fw + 14), t: top + row * (fh + 28) };
  };
  for (let i = 0; i < 20; i++) {
    const a = pos(i); const b = pos(i + 1);
    c.page.drawLine({ start: { x: a.x + fw / 2, y: Y(a.t + fh / 2) }, end: { x: b.x + fw / 2, y: Y(b.t + fh / 2) }, thickness: 6, color: BAND });
  }
  const stars = [4, 9, 13, 17];
  const back: Record<number, number> = { 11: 7, 18: 14 };
  for (let i = 0; i <= 20; i++) {
    const { x, t } = pos(i);
    roundRect(c, x, t, fw, fh, { r: 14, color: BLACK, border: i === 0 || i === 20 ? 2 : 1, fill: WHITE });
    text(c, i === 0 ? 'START' : String(i), x + fw / 2, t + fh / 2 + (i === 0 ? 6 : 14), i === 0 ? 16 : 38, { font: i === 0 ? c.bold : c.school, align: 'center' });
    if (stars.includes(i)) star(c, x + fw - 14, t + 14, 8);
    if (back[i]) text(c, `← ${back[i]}`, x + 8, t + 16, 10, { color: MUTED });
  }
}

function framesPage(c: Ctx) {
  title(c, 'Zehnerfeld und Zwanzigerfeld', 'Zum Legen mit Knöpfen, Nudeln oder Muggelsteinen. Immer links oben anfangen und erst die obere Reihe füllen. Die dicke Linie in der Mitte zeigt die Fünf.', 'Material');
  text(c, 'Zehnerfeld', M, 150, 14, { font: c.bold });
  tenFrame(c, M + (CW - 5 * 80) / 2, 166, 80, 0);
  text(c, 'Zwanzigerfeld', M, 370, 14, { font: c.bold });
  tenFrame(c, M + (CW - 5 * 70) / 2, 386, 70, 0);
  tenFrame(c, M + (CW - 5 * 70) / 2, 386 + 2 * 70 + 14, 70, 0);
  paragraph(c, 'Tipp: in eine Klarsichthülle stecken, dann kann man mit abwischbarem Stift Punkte malen.', M, 760, 10.5, CW, { color: MUTED });
}

function coin(c: Ctx, cx: number, ct: number, r: number, label: string, gold: boolean) {
  c.page.drawCircle({ x: cx, y: Y(ct), size: r, color: WHITE, borderColor: BLACK, borderWidth: 1.4 });
  c.page.drawCircle({ x: cx, y: Y(ct), size: r - 4, borderColor: gold ? BLACK : LINE, borderWidth: gold ? 1 : 0.6, borderDashArray: gold ? undefined : [2, 2] });
  let size = r * 0.62;
  while (c.bold.widthOfTextAtSize(label, size) > r * 1.6) size -= 1;
  text(c, label, cx, ct + size * 0.35, size, { font: c.bold, align: 'center' });
}

function coinsPage(c: Ctx) {
  title(c, 'Spielgeld', 'Ausschneiden und für den Kaufladen benutzen. Die Münzen sind ungefähr so groß wie die echten: Größer heißt nicht immer mehr wert (die 50 Cent sind größer als 1 Euro)! Spielgeld, kein echtes Geld.', 'Material');
  const coins: [string, number, boolean][] = [['1 ct', 16, false], ['2 ct', 19, false], ['5 ct', 21, false], ['10 ct', 20, true], ['20 ct', 22, true], ['50 ct', 24, true], ['1 €', 23, true], ['2 €', 26, true]];
  let t = 170;
  for (let row = 0; row < 3; row++) {
    coins.forEach(([label, mm, gold], i) => coin(c, M + 30 + i * 64, t + row * 70, mm * 1.25, label, gold));
  }
  t += 3 * 70 + 10;
  for (let row = 0; row < 3; row++) {
    for (let k = 0; k < 4; k++) coin(c, M + 34 + k * 66, t + row * 64, 26 * 1.25, '2 €', true);
    for (let k = 0; k < 3; k++) coin(c, M + 34 + (4 + k) * 66, t + row * 64, 23 * 1.25, '1 €', true);
  }
  t += 3 * 64 + 6;
  const notes = ['5 €', '5 €', '10 €', '10 €', '20 €', '5 €'];
  const nw = CW / 3;
  notes.forEach((n, i) => {
    const x = M + (i % 3) * nw + 6;
    const nt = t + Math.floor(i / 3) * 78;
    roundRect(c, x, nt, nw - 12, 66, { r: 6, color: BLACK, border: 1.2 });
    roundRect(c, x + 6, nt + 6, nw - 24, 54, { r: 4, color: LINE, border: 0.6, dash: [3, 2] });
    text(c, n, x + (nw - 12) / 2, nt + 44, 30, { font: c.bold, align: 'center' });
  });
}

function clockFace(c: Ctx, cx: number, ct: number, r: number, hour?: number) {
  c.page.drawCircle({ x: cx, y: Y(ct), size: r, color: WHITE, borderColor: BLACK, borderWidth: 2 });
  for (let k = 1; k <= 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    const tx = cx + Math.sin(a) * r * 0.78;
    const ty = ct - Math.cos(a) * r * 0.78;
    const size = r * 0.2;
    text(c, String(k), tx, ty + size * 0.35, size, { font: c.bold, align: 'center' });
    const ix = cx + Math.sin(a) * r * 0.95; const iy = ct - Math.cos(a) * r * 0.95;
    const ox = cx + Math.sin(a) * r; const oy = ct - Math.cos(a) * r;
    c.page.drawLine({ start: { x: ix, y: Y(iy) }, end: { x: ox, y: Y(oy) }, thickness: 1.4, color: BLACK });
  }
  if (hour !== undefined) {
    const a = (hour / 12) * Math.PI * 2;
    c.page.drawLine({ start: { x: cx, y: Y(ct) }, end: { x: cx + Math.sin(a) * r * 0.48, y: Y(ct - Math.cos(a) * r * 0.48) }, thickness: r * 0.07, color: BLACK, lineCap: LineCapStyle.Round });
    c.page.drawLine({ start: { x: cx, y: Y(ct) }, end: { x: cx, y: Y(ct - r * 0.72) }, thickness: r * 0.035, color: BLACK, lineCap: LineCapStyle.Round });
    c.page.drawCircle({ x: cx, y: Y(ct), size: r * 0.05, color: BLACK });
  }
}

function clockPage(c: Ctx) {
  title(c, 'Lernuhr zum Basteln', 'Zifferblatt und Zeiger ausschneiden (am besten auf Karton kleben). Die Mitte und die Zeiger-Enden mit einem Loch versehen und mit einer Musterbeutelklammer verbinden. Kurzer Zeiger: Stunde. Langer Zeiger: Minuten, für volle Stunden immer oben auf der 12.', 'Material');
  clockFace(c, W / 2, 400, 200);
  c.page.drawCircle({ x: W / 2, y: Y(400), size: 4, borderColor: BLACK, borderWidth: 1 });
  // Zeiger
  roundRect(c, M + 20, 650, 120, 26, { r: 13, border: 1.2, dash: [5, 4] });
  text(c, 'kurz: Stunde', M + 80, 668, 11, { font: c.bold, align: 'center' });
  roundRect(c, M + 180, 650, 180, 20, { r: 10, border: 1.2, dash: [5, 4] });
  text(c, 'lang: Minute', M + 270, 665, 10, { font: c.bold, align: 'center' });
  paragraph(c, 'Üben: Wann stehst du auf? Wann gibt es Mittagessen? Wann ist Schlafenszeit? Die Uhr einstellen und zur echten Uhr legen.', M, 720, 11, CW);
}

// ------------------------------------------------------------- Eigene Blätter

const PICS = ['apfel', 'ball', 'sonne', 'fisch', 'herz', 'blume', 'baum', 'hut', 'nuss', 'socke', 'maus', 'ente'];

function picsGroup(c: Ctx, id: string, n: number, x: number, t: number, w: number, h: number) {
  const cols = n <= 4 ? 2 : n <= 6 ? 3 : 5;
  const rows = Math.ceil(n / cols);
  const s = Math.min(w / cols, h / rows) * 0.86;
  for (let k = 0; k < n; k++) {
    const col = k % cols; const row = Math.floor(k / cols);
    illustration(c, id, x + (w - cols * s) / 2 + col * s, t + (h - rows * s) / 2 + row * s, s * 0.92, 1.2);
  }
}

function countSheet(c: Ctx, max: number, rnd: Rnd) {
  title(c, 'Zähle und kreise ein', 'Zähle die Dinge in jedem Feld, jedes nur einmal mit dem Finger antippen. Kreise die richtige Zahl ein.', 'Blatt');
  const nums = shuffle(Array.from({ length: max }, (_, i) => i + 1).filter((n) => n >= (max > 5 ? 4 : 1)), rnd).slice(0, 6);
  const pics = shuffle(PICS, rnd);
  const cw = CW / 2; const ch = 200;
  nums.forEach((n, i) => {
    const x = M + (i % 2) * cw; const t = 140 + Math.floor(i / 2) * ch;
    roundRect(c, x + 4, t, cw - 8, ch - 12, { color: LINE, border: 0.8 });
    picsGroup(c, pics[i], n, x + 14, t + 8, cw - 28, ch - 70);
    const opts = shuffle([n, n > 1 ? n - 1 : n + 2, n + 1], rnd);
    opts.forEach((o, k) => text(c, String(o), x + cw / 2 - 60 + k * 60, t + ch - 26, 28, { font: c.school, align: 'center' }));
  });
}

function compareSheet(c: Ctx, rnd: Rnd) {
  title(c, 'Wo sind mehr?', 'Oben: Kreise das Feld ein, in dem mehr Punkte sind. Wer es ohne Zählen sieht, ist ein Blitzblick-Profi. Unten: Kreise die größere Zahl ein.', 'Blatt');
  for (let i = 0; i < 4; i++) {
    const t = 150 + i * 92;
    const a = int(rnd, 2, 10); let b = int(rnd, 2, 10); if (b === a) b = a === 10 ? 7 : a + 1;
    tenFrame(c, M + 30, t, 26, a);
    tenFrame(c, M + CW / 2 + 30, t, 26, b);
  }
  const t0 = 540;
  hline(c, M, W - M, t0 - 20, { color: LINE });
  for (let i = 0; i < 6; i++) {
    const x = M + (i % 3) * (CW / 3); const t = t0 + Math.floor(i / 3) * 100;
    const a = int(rnd, 0, 10); let b = int(rnd, 0, 10); if (a === b) b = (a + 3) % 11;
    text(c, String(a), x + 50, t + 50, 44, { font: c.school, align: 'center' });
    text(c, String(b), x + 120, t + 50, 44, { font: c.school, align: 'center' });
  }
}

function positionSheet(c: Ctx, rnd: Rnd) {
  title(c, 'Wo ist was?', 'Mama oder Papa liest die Fragen vor. Zeige oder kreise das richtige Bild ein. Danach stellst du eine Frage!', 'Blatt');
  const grid = shuffle(['apfel', 'ball', 'sonne', 'fisch', 'herz', 'blume', 'baum', 'hut', 'maus'], rnd);
  const names: Record<string, string> = { apfel: 'Apfel', ball: 'Ball', sonne: 'Sonne', fisch: 'Fisch', herz: 'Herz', blume: 'Blume', baum: 'Baum', hut: 'Hut', maus: 'Maus' };
  const art: Record<string, string> = { apfel: 'dem', ball: 'dem', sonne: 'der', fisch: 'dem', herz: 'dem', blume: 'der', baum: 'dem', hut: 'dem', maus: 'der' };
  const cell = 120;
  const x0 = M + (CW - 3 * cell) / 2;
  grid.forEach((id, i) => {
    const x = x0 + (i % 3) * cell; const t = 130 + Math.floor(i / 3) * cell;
    c.page.drawRectangle({ x, y: Y(t + cell), width: cell, height: cell, borderColor: BLACK, borderWidth: 1 });
    illustration(c, id, x + 14, t + 14, cell - 28, 1.6);
  });
  const d = (r: number, k: number) => `${art[grid[r * 3 + k]]} ${names[grid[r * 3 + k]]}`;
  const qs = [
    'Was ist in der Mitte?',
    'Was ist oben links?',
    'Was ist unten rechts?',
    `Was ist über ${d(1, 0)}?`,
    `Was ist unter ${d(1, 2)}?`,
    `Was ist zwischen ${d(0, 0)} und ${d(0, 2)}?`,
    `Was ist links neben ${d(2, 1)}?`,
    `Was ist rechts neben ${d(1, 1)}?`,
  ];
  let t = 130 + 3 * cell + 30;
  text(c, 'Fragen zum Vorlesen', M, t, 13, { font: c.bold });
  t += 8;
  qs.forEach((q, i) => {
    const x = M + (i % 2) * (CW / 2);
    const qt = t + 20 + Math.floor(i / 2) * 26;
    box(c, x, qt - 11, 12);
    text(c, q, x + 20, qt, 11.5);
  });
}

type ShapeKind = 'circle' | 'triangle' | 'square' | 'rect';
function drawShape(c: Ctx, kind: ShapeKind, cx: number, ct: number, r: number) {
  const opt = { borderColor: BLACK, borderWidth: 1.6, color: WHITE };
  if (kind === 'circle') c.page.drawCircle({ x: cx, y: Y(ct), size: r, ...opt });
  else if (kind === 'square') c.page.drawRectangle({ x: cx - r, y: Y(ct + r), width: 2 * r, height: 2 * r, ...opt });
  else if (kind === 'rect') c.page.drawRectangle({ x: cx - r * 1.3, y: Y(ct + r * 0.65), width: 2.6 * r, height: 1.3 * r, ...opt });
  else c.page.drawSvgPath(`M 0 ${-r} L ${r * 1.1} ${r * 0.85} L ${-r * 1.1} ${r * 0.85} Z`, { x: cx, y: Y(ct), ...opt });
}

function shapesSheet(c: Ctx, rnd: Rnd) {
  title(c, 'Formen', 'Male alle Kreise rot, alle Dreiecke blau und alle Vierecke (Quadrat und Rechteck) gelb an. Zähle dann: Wie viele sind es von jeder Form?', 'Blatt');
  const kinds: ShapeKind[] = ['circle', 'triangle', 'square', 'rect'];
  const cols = 5; const rows = 5;
  const cw = CW / cols; const ch = 92;
  const counts: Record<string, number> = { circle: 0, triangle: 0, square: 0, rect: 0 };
  for (let i = 0; i < cols * rows; i++) {
    const kind = kinds[int(rnd, 0, 3)];
    counts[kind]++;
    const r = int(rnd, 16, 28);
    drawShape(c, kind, M + (i % cols) * cw + cw / 2 + int(rnd, -8, 8), 150 + Math.floor(i / cols) * ch + ch / 2 + int(rnd, -6, 6), r);
  }
  const t = 150 + rows * ch + 20;
  const labels: [ShapeKind, string][] = [['circle', 'Kreise (rot)'], ['triangle', 'Dreiecke (blau)'], ['square', 'Vierecke (gelb)']];
  labels.forEach(([k, l], i) => {
    const x = M + i * (CW / 3);
    drawShape(c, k, x + 20, t + 20, 14);
    text(c, l, x + 44, t + 18, 11.5, { font: c.bold });
    box(c, x + 44, t + 26, 26);
  });
}

type Glyph = 'circle' | 'dot' | 'triangle' | 'square' | 'star';
function glyph(c: Ctx, g: Glyph, cx: number, ct: number, r: number) {
  if (g === 'dot') c.page.drawCircle({ x: cx, y: Y(ct), size: r, color: BLACK });
  else if (g === 'star') star(c, cx, ct, r * 1.1);
  else drawShape(c, g, cx, ct, g === 'square' ? r * 0.85 : r);
}

function patternsSheet(c: Ctx, level: 1 | 2) {
  title(c, level === 1 ? 'Muster fortsetzen' : 'Muster für Profis', 'Wie geht das Muster weiter? Male die fehlenden Formen in die leeren Kästchen. Sag das Muster laut: Kreis, Punkt, Kreis, Punkt ...', 'Blatt');
  const easy: Glyph[][] = [
    ['circle', 'dot'], ['triangle', 'square'], ['star', 'star', 'circle'], ['dot', 'square', 'square'], ['circle', 'triangle', 'square'], ['dot', 'dot', 'star'],
  ];
  const hard: Glyph[][] = [
    ['circle', 'triangle', 'square'], ['star', 'dot', 'dot', 'star'], ['square', 'square', 'circle', 'triangle'], ['dot', 'circle', 'circle', 'dot'],
  ];
  const rows = level === 1 ? easy : hard;
  const cell = 46; const show = 9; const blanks = 3;
  rows.forEach((unit, r) => {
    const t = 150 + r * (level === 1 ? 92 : 86);
    for (let k = 0; k < show + blanks; k++) {
      const x = M + k * cell;
      if (k >= show) roundRect(c, x + 3, t, cell - 6, cell - 6, { color: LINE, dash: [4, 3], border: 1 });
      else glyph(c, unit[k % unit.length], x + cell / 2, t + (cell - 6) / 2, 13);
    }
  });
  if (level === 2) {
    // Wachsendes Muster: 1, 2, 3 Punkte ...
    const t = 150 + 4 * 86 + 20;
    text(c, 'Ein Muster, das wächst: Wie viele Punkte kommen als Nächstes?', M, t, 12.5, { font: c.bold });
    for (let k = 0; k < 5; k++) {
      const x = M + k * (CW / 5);
      roundRect(c, x + 4, t + 14, CW / 5 - 8, 120, { color: k >= 3 ? LINE : BLACK, dash: k >= 3 ? [4, 3] : undefined, border: 1 });
      if (k < 3) for (let d = 0; d <= k; d++) c.page.drawCircle({ x: x + CW / 10, y: Y(t + 34 + d * 26), size: 8, color: BLACK });
    }
  }
}

function dotTaskSheet(c: Ctx, op: '+' | '−', rnd: Rnd) {
  title(c, op === '+' ? 'Plus mit Punkten' : 'Minus mit Punkten', op === '+'
    ? 'Wie viele Punkte sind es zusammen? Tipp: Beim größeren Feld nicht zählen, sondern sehen, dann weiterzählen. ' + ANSWER
    : 'Die durchgestrichenen Punkte sind weg. Wie viele bleiben übrig? ' + ANSWER, 'Blatt');
  const cell = 18;
  const seen = new Set<string>();
  for (let i = 0; i < 8; i++) {
    let a = 0; let b = 0;
    do {
      if (op === '+') { a = int(rnd, 1, 8); b = int(rnd, 1, 10 - a); } else { a = int(rnd, 3, 10); b = int(rnd, 1, a - 1); }
    } while (seen.has(`${a},${b}`));
    seen.add(`${a},${b}`);
    const t = 150 + i * 76;
    const x = M + 10;
    tenFrame(c, x, t, cell, a);
    if (op === '+') {
      text(c, '+', x + 5 * cell + 22, t + cell + 8, 24, { font: c.bold, align: 'center' });
      tenFrame(c, x + 5 * cell + 44, t, cell, b);
      taskRow(c, [`${a} + ${b} =`, null], x + 10 * cell + 70, t + cell + 8, 17);
    } else {
      for (let k = a - b; k < a; k++) {
        const cx = x + (k % 5) * cell + cell / 2; const cy = t + Math.floor(k / 5) * cell + cell / 2;
        c.page.drawLine({ start: { x: cx - 8, y: Y(cy - 8) }, end: { x: cx + 8, y: Y(cy + 8) }, thickness: 1.8, color: BLACK });
      }
      taskRow(c, [`${a} ${MINUS} ${b} =`, null], x + 5 * cell + 60, t + cell + 8, 17);
    }
  }
}

function twentySheet(c: Ctx, rnd: Rnd) {
  title(c, 'Das Zwanzigerfeld', 'Ein volles Zehnerfeld ist 10. Wie viele Punkte sind es? Erst die 10 sehen, dann die Einer dazu. ' + ANSWER, 'Blatt');
  const nums = shuffle([11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 6, 9], rnd).slice(0, 8);
  const cell = 15;
  nums.forEach((n, i) => {
    const x = M + (i % 2) * (CW / 2) + 10; const t = 150 + Math.floor(i / 2) * 150;
    tenFrame(c, x, t, cell, Math.min(10, n));
    tenFrame(c, x, t + 2 * cell + 8, cell, Math.max(0, n - 10));
    taskRow(c, [null], x + 5 * cell + 30, t + 2 * cell + 10, 20);
  });
}

function moneySheet(c: Ctx, rnd: Rnd) {
  title(c, 'Wie viel Geld ist das?', 'Erst die Scheine, dann die großen Münzen, dann die kleinen. Mit dem Spielgeld nachlegen hilft. ' + ANSWER, 'Blatt');
  for (let i = 0; i < 6; i++) {
    const t = 150 + i * 104;
    roundRect(c, M, t, CW, 92, { color: LINE, border: 0.8 });
    const max = i < 3 ? 10 : 20;
    let items: number[] = [];
    for (let guard = 0; guard < 50; guard++) {
      items = [];
      let rest = int(rnd, 3, max);
      while (rest > 0) {
        const opts = [10, 5, 2, 1].filter((v) => v <= rest);
        const v = opts[int(rnd, 0, Math.min(opts.length - 1, 2))];
        items.push(v); rest -= v;
      }
      if (items.length <= 6) break;
    }
    items.sort((x, y) => y - x);
    let x = M + 16;
    for (const v of items) {
      if (v >= 5) { roundRect(c, x, t + 22, 70, 46, { r: 5, border: 1.2 }); text(c, `${v} €`, x + 35, t + 52, 20, { font: c.bold, align: 'center' }); x += 80; } else { coin(c, x + 26, t + 46, v === 2 ? 26 : 23, `${v} €`, true); x += 60; }
    }
    taskRow(c, [null, '€'], W - M - 100, t + 54, 18);
  }
}

function clockSheet(c: Ctx, rnd: Rnd) {
  title(c, 'Wie viel Uhr ist es?', 'Der kurze Zeiger zeigt die Stunde, der lange steht oben: Es ist genau so viel Uhr. Kreise die richtige Uhrzeit ein.', 'Blatt');
  const hours = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], rnd).slice(0, 6);
  hours.forEach((h, i) => {
    const x = M + (i % 2) * (CW / 2); const t = 140 + Math.floor(i / 2) * 210;
    clockFace(c, x + CW / 4, t + 80, 70, h);
    const opts = shuffle([h, (h % 12) + 1, ((h + 5) % 12) + 1], rnd);
    opts.forEach((o, k) => text(c, `${o} Uhr`, x + CW / 4 - 80 + k * 80, t + 185, 14, { font: c.bold, align: 'center' }));
  });
}

function tallySheet(c: Ctx, rnd: Rnd) {
  title(c, 'Strichliste', 'Zähle jede Sorte. Mach für jedes Bild einen Strich in die Tabelle, den fünften Strich quer darüber. Dann schreib oder sag die Zahl.', 'Blatt');
  const kinds = shuffle(['apfel', 'ball', 'sonne', 'herz'], rnd).slice(0, 3);
  const items: string[] = [];
  kinds.forEach((k) => { for (let n = int(rnd, 3, 8); n > 0; n--) items.push(k); });
  const mixed = shuffle(items, rnd);
  const cols = 6; const cw = CW / cols; const s = 56;
  mixed.forEach((id, i) => illustration(c, id, M + (i % cols) * cw + (cw - s) / 2, 140 + Math.floor(i / cols) * 66, s, 1.4));
  const t = 140 + Math.ceil(mixed.length / cols) * 66 + 24;
  kinds.forEach((k, i) => {
    const rt = t + i * 70;
    c.page.drawRectangle({ x: M, y: Y(rt + 60), width: CW, height: 60, borderColor: BLACK, borderWidth: 1 });
    illustration(c, k, M + 8, rt + 6, 48, 1.3);
    c.page.drawLine({ start: { x: M + 70, y: Y(rt) }, end: { x: M + 70, y: Y(rt + 60) }, thickness: 1, color: BLACK });
    c.page.drawLine({ start: { x: W - M - 80, y: Y(rt) }, end: { x: W - M - 80, y: Y(rt + 60) }, thickness: 1, color: BLACK });
  });
  // Beispiel einer Fünferbündelung
  const ex = t + 3 * 70 + 24;
  text(c, 'So geht es:', M, ex, 11, { color: MUTED });
  for (let k = 0; k < 4; k++) c.page.drawLine({ start: { x: M + 80 + k * 8, y: Y(ex + 6) }, end: { x: M + 80 + k * 8, y: Y(ex - 16) }, thickness: 1.6, color: BLACK });
  c.page.drawLine({ start: { x: M + 74, y: Y(ex - 2) }, end: { x: M + 110, y: Y(ex - 10) }, thickness: 1.6, color: BLACK });
  text(c, '= 5', M + 122, ex, 12, { font: c.bold });
}

const PASS_ITEMS = [
  'Ich erkenne Würfelbilder ohne zu zählen.',
  'Ich zähle bis 20 und von 10 rückwärts.',
  'Ich lese die Zahlen bis 20.',
  'Ich zeige jede Zahl bis 10 mit den Fingern.',
  'Ich sehe Zahlen im Zehnerfeld auf einen Blick.',
  'Ich kenne links und rechts, oben und unten.',
  'Ich kenne Kreis, Dreieck und Viereck.',
  'Ich setze Muster fort.',
  'Ich zerlege Zahlen bis 10 (8 ist 5 und 3).',
  'Ich kenne die verliebten Zahlen (7 und 3 sind 10).',
  'Ich rechne Plus bis 10.',
  'Ich rechne Minus bis 10.',
  'Ich kenne Zehner und Einer bis 20.',
  'Ich verdopple bis 10 + 10.',
  'Ich kenne die Euro-Münzen.',
  'Ich lese volle Stunden auf der Uhr.',
];

function passPage(c: Ctx, name?: string) {
  title(c, name ? `${name}s Mathe-Pass` : 'Mein Mathe-Pass', 'Für jedes, was du kannst, malst du den Stern aus. Was noch nicht klappt, kommt in die Ferienkiste und wird im Sommer gespielt.', 'Woche 25');
  PASS_ITEMS.forEach((it, i) => {
    const t = 150 + i * 38;
    star(c, M + 16, t - 4, 11);
    text(c, it, M + 40, t, 13);
    hline(c, M, W - M, t + 14, { color: BAND });
  });
}

function certificatePage(c: Ctx, name?: string) {
  roundRect(c, M - 10, 50, CW + 20, H - 110, { r: 20, border: 3 });
  roundRect(c, M, 60, CW, H - 130, { r: 16, border: 0.8, color: LINE });
  text(c, 'Urkunde', W / 2, 150, 46, { font: c.bold, align: 'center' });
  for (let k = 0; k < 5; k++) star(c, W / 2 - 100 + k * 50, 200, 16);
  if (name) text(c, name, W / 2, 300, 44, { font: c.school, align: 'center' });
  else hline(c, M + 80, W - M - 80, 300, { color: LINE });
  text(c, 'ist ein echter Rechenprofi!', W / 2, 360, 24, { font: c.bold, align: 'center' });
  [2, 5, 8].forEach((n, i) => tenFrame(c, M + 60 + i * 150, 420, 22, n));
  paragraph(c, 'Ein halbes Jahr gezählt, gelegt, zerlegt und gerechnet. Die Zahlen bis 20 sind jetzt deine Freunde, und die Schule kann kommen!', M + 50, 520, 13, CW - 100);
  hline(c, M + 160, M + 300, 690, { color: LINE });
  hline(c, M + 320, W - M - 160, 690, { color: LINE });
  text(c, 'Datum', M + 230, 706, 10, { color: MUTED, align: 'center' });
  text(c, 'Unterschrift', (M + 320 + W - M - 160) / 2, 706, 10, { color: MUTED, align: 'center' });
}

// ------------------------------------------------------------- Wochenplan

function weekPlanPage(c: Ctx, wk: MathWeek, name?: string) {
  let t = title(c, `Lernwoche ${wk.n}: ${wk.title}`, `Für Mama und Papa: drei Rechenzeiten zu etwa 10 Minuten, zum Beispiel Montag, Mittwoch und Freitag. Bereich im Bildungsplan: ${wk.area}.`, 'Rechnen');
  t += 12;
  if (wk.optional) {
    roundRect(c, M, t, CW, 40, { color: LINE, border: 0.8, dash: [4, 3] });
    paragraph(c, 'Freiwillig: Das ist Stoff aus der Mitte der ersten Klasse. Nur machen, wenn die Wochen davor leicht gingen. Sonst einfach Woche 18 oder 19 wiederholen.', M + 10, t + 16, 10.5, CW - 20);
    t += 56;
  }
  wk.sessions.forEach((s, i) => {
    box(c, M, t - 11, 13);
    text(c, `Rechenzeit ${i + 1}: ${s.title}`, M + 22, t, 12.5, { font: c.bold });
    t = paragraph(c, s.todo, M + 22, t + 17, 11, CW - 22) + 12;
  });
  t += 4;
  const boxTop = t;
  text(c, 'Mathe im Alltag', M + 12, t + 20, 12, { font: c.bold });
  t = paragraph(c, wk.everyday, M + 12, t + 36, 11, CW - 24) + 4;
  roundRect(c, M, boxTop, CW, t - boxTop, { color: LINE, border: 0.8 });
  t += 24;
  text(c, `Am Ende der Woche kann ${name ?? 'das Kind'} …`, M, t, 12, { font: c.bold });
  t = bullets(c, wk.goals, t + 2, 11) + 10;
  const matName: Record<MathMaterial, string> = { 'm-dots': 'Punktekarten', 'm-cards': 'Zahlenkarten 0 bis 20', 'm-path': 'Zahlenweg', 'm-frames': 'Zehnerfeld und Zwanzigerfeld', 'm-coins': 'Spielgeld', 'm-clock': 'Lernuhr' };
  if (wk.material?.length) {
    text(c, `Neu aus dem Material: ${wk.material.map((m) => matName[m]).join(', ')}`, M, t + 8, 11, { color: MUTED });
  }
}

// ------------------------------------------------------------- Blätter zusammensetzen

function packetsSpec(heading: string, instruction: string, tasks: TaskPart[][], help?: 'ten' | 'twenty'): MathSpec {
  return { kind: 'packets', heading, instruction, tasks, ...(help ? { help } : {}) };
}

function sheetPage(sheet: MathSheet, n: number, name?: string): (c: Ctx) => void {
  const rnd = seededRandom(`rechenkurs|${n}|${sheet}`);
  const reuse = (t: string, spec: MathSpec | null) => (c: Ctx) => { if (spec) mathPage(c, t, spec); };
  switch (sheet) {
    case 'dice': {
      const d = shuffle([1, 2, 3, 4, 5, 6], rnd).slice(0, 5);
      const compare: [number, number][] = [[2, 5], [6, 3], [4, 1]];
      return reuse('Würfelbilder', { kind: 'dice-match', dice: d, digits: shuffle(d, rnd), compare });
    }
    case 'dots5': return reuse('Male so viele', { kind: 'dot-draw', numbers: shuffle([1, 2, 3, 4, 5], rnd) });
    case 'dots10': return reuse('Male so viele', { kind: 'dot-draw', numbers: shuffle([4, 5, 6, 7, 8, 9, 10], rnd).slice(0, 6) });
    case 'count5': return (c) => countSheet(c, 5, rnd);
    case 'count10': return (c) => countSheet(c, 10, rnd);
    case 'compare': return (c) => compareSheet(c, rnd);
    case 'neighbors10': return reuse('Nachbarzahlen', neighbors(10, rnd));
    case 'neighbors20': return reuse('Nachbarzahlen bis 20', neighbors(20, rnd));
    case 'frame': return reuse('Das Zehnerfeld', { kind: 'ten-frame', numbers: shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9], rnd).slice(0, 6) });
    case 'position': return (c) => positionSheet(c, rnd);
    case 'shapes': return (c) => shapesSheet(c, rnd);
    case 'patterns': return (c) => patternsSheet(c, 1);
    case 'patterns2': return (c) => patternsSheet(c, 2);
    case 'house6': case 'house10': {
      const tops = sheet === 'house6' ? [4, 5, 6] : [7, 8, 10];
      const houses = tops.map((top) => ({ top, rows: Array.from({ length: top + 1 }, (_, i): [number | null, number | null] => (rnd() < 0.5 ? [i, null] : [null, top - i])) }));
      return reuse('Zahlenhäuser', { kind: 'number-house', houses });
    }
    case 'pairs10': return reuse('', packetsSpec('Verliebte Zahlen', 'Wie viele fehlen bis 10? Das Zehnerfeld oder deine Finger helfen. ' + ANSWER,
      shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 1, 3, 5, 7, 9, 2, 4], rnd).map((a): TaskPart[] => [`${a} +`, null, '= 10']), 'ten'));
    case 'dotadd': return (c) => dotTaskSheet(c, '+', rnd);
    case 'dotsub': return (c) => dotTaskSheet(c, '−', rnd);
    case 'story-add': return reuse('Rechengeschichten: Plus', storySpec('+', 10, rnd));
    case 'story-sub': return reuse('Rechengeschichten: Minus', storySpec('−', 10, rnd));
    case 'story-mix': return reuse('Rechengeschichten', storySpec('mix', 20, rnd));
    case 'add10': return reuse('', packets('math.add10', rnd));
    case 'sub10': return reuse('', packets('math.sub10', rnd));
    case 'add20': return reuse('', packets('math.add20', rnd));
    case 'sub20': return reuse('', packets('math.sub20', rnd));
    case 'double': return reuse('', packets('math.double-half', rnd));
    case 'swap': {
      const tasks: TaskPart[][] = [];
      const seen = new Set<string>();
      while (tasks.length < 16) {
        const a = int(rnd, 1, 8); const b = int(rnd, 1, 10 - a);
        if (a === b || seen.has(`${Math.min(a, b)},${Math.max(a, b)}`)) continue;
        seen.add(`${Math.min(a, b)},${Math.max(a, b)}`);
        tasks.push([`${a} + ${b} =`, null], [`${b} + ${a} =`, null]);
      }
      return reuse('', packetsSpec('Tauschaufgaben', 'Immer zwei Aufgaben gehören zusammen. Was fällt dir auf? ' + ANSWER, tasks.slice(0, 16)));
    }
    case 'analog': {
      const tasks: TaskPart[][] = [];
      for (let i = 0; i < 8; i++) {
        if (i % 2 === 0) { const a = int(rnd, 1, 6); const b = int(rnd, 1, 9 - a); tasks.push([`${a} + ${b} =`, null], [`1${a} + ${b} =`, null]); } else { const a = int(rnd, 4, 9); const b = int(rnd, 1, a - 1); tasks.push([`${a} ${MINUS} ${b} =`, null], [`1${a} ${MINUS} ${b} =`, null]); }
      }
      return reuse('', packetsSpec('Kleine Aufgabe, große Aufgabe', 'Rechne erst die kleine Aufgabe, dann die große darunter. Der Zehner bleibt einfach liegen. ' + ANSWER, tasks, 'twenty'));
    }
    case 'family10': return reuse('Aufgabenfamilien', taskFamilies(10, rnd));
    case 'wall10': return reuse('Rechenmauern bis 10', numberWalls(4, rnd));
    case 'wall20': return reuse('Rechenmauern bis 20', numberWalls(5, rnd));
    case 'twenty': return (c) => twentySheet(c, rnd);
    case 'money': return (c) => moneySheet(c, rnd);
    case 'clock': return (c) => clockSheet(c, rnd);
    case 'tally': return (c) => tallySheet(c, rnd);
    case 'pass': return (c) => passPage(c, name);
  }
}

const MATERIAL: Record<MathMaterial, [string, (c: Ctx) => void]> = {
  'm-dots': ['Punktekarten', dotCardsPage],
  'm-cards': ['Zahlenkarten', numberCardsPage],
  'm-path': ['Zahlenweg', pathPage],
  'm-frames': ['Zehnerfeld', framesPage],
  'm-coins': ['Spielgeld', coinsPage],
  'm-clock': ['Lernuhr', clockPage],
};

export function mathCoursePages(opts: MathCourseOptions = {}): Page[] {
  const { name } = opts;
  const full = !opts.weeks?.length;
  const weeks = MATH_WEEKS.filter((w) => full || opts.weeks!.includes(w.n));
  const pages: Page[] = [];
  if (full) {
    pages.push({ label: 'Titel', draw: (c) => coverPage(c, name) });
    pages.push({ label: 'Anleitung', draw: guidePage });
    pages.push({ label: 'Überblick', draw: overviewPage });
    for (const wk of MATH_WEEKS) for (const m of wk.material ?? []) pages.push({ label: `Material: ${MATERIAL[m][0]}`, draw: MATERIAL[m][1] });
  }
  for (const wk of weeks) {
    pages.push({ label: `Lernwoche ${wk.n}`, draw: (c) => weekPlanPage(c, wk, name) });
    for (const sh of wk.sheets) pages.push({ label: `Lernwoche ${wk.n}`, draw: sheetPage(sh, wk.n, name) });
    if (wk.n === 25) pages.push({ label: 'Urkunde', draw: (c) => certificatePage(c, name) });
  }
  return pages;
}

export async function renderMathCourse(fonts: WorksheetFonts, opts: MathCourseOptions = {}): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  doc.setTitle(MATH_COURSE_TITLE);
  doc.setLanguage('de-DE');
  const [regular, bold, school] = await Promise.all([
    doc.embedFont(fonts.regular, { subset: true }),
    doc.embedFont(fonts.bold, { subset: true }),
    doc.embedFont(fonts.school, { subset: true }),
  ]);
  const pages = mathCoursePages(opts);
  pages.forEach((p, i) => {
    const page = doc.addPage([W, H]);
    const c: Ctx = { page, regular, bold, school };
    p.draw(c);
    text(c, `${MATH_COURSE_TITLE} · ${p.label}`, M, H - 22, 8.5, { color: MUTED });
    text(c, `Seite ${i + 1} von ${pages.length}`, W - M, H - 22, 8.5, { color: MUTED, align: 'right' });
  });
  return doc.save();
}
