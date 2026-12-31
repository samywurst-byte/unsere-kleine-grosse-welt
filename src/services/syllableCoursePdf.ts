import fontkit from '@pdf-lib/fontkit';
import { PDFDocument } from 'pdf-lib';
import { LETTERS, type LetterInfo } from '../data/readingCurriculum';
import { COURSE_QUESTIONS, COURSE_STORY, COURSE_WEEKS, type CourseWeek } from '../data/syllableCourse';
import { soundAnimal } from '../data/syllableMethod';
import { ILLUSTRATIONS } from '../data/illustrations';
import { seededRandom } from './learningPack';
import { plain } from './reading';
import { planWeek, storyLines, type WeekPlan } from './syllableCourse';
import { drawLetterArt, hasLetterArt } from './letterArt';
import {
  BAND, BLACK, CAP, CW, H, LINE, M, MUTED, SYL, W, Y, box, cap, colorWord, dice, hline, illustration,
  outlineText, paragraph, WHITE, roundRect, star, text, type Ctx, type WorksheetFonts,
} from './worksheetPdf';

/**
 * Druckpaket „Silben lesen lernen in 30 Tagen“ als A4-PDF: Anleitung, Leseraupe, 6 Wochen mit Wochenplan,
 * Lauttieren, Silbenteppich, Silbenkarten, Wörtern und einem Spiel, am Ende Geschichte und Urkunde.
 * Schreiben ist freiwillig: Das Paket ist zum Lesen, Hören und Spielen gemacht.
 */

export const COURSE_TITLE = 'Silben lesen lernen in 30 Tagen';

export interface CourseOptions {
  /** Name des Kindes, mit Silbenstrich (Ta-ro). Ohne Namen entsteht die neutrale Fassung. */
  name?: string;
  /** Nur diese Wochen (1 bis 6); ohne Angabe das ganze Paket mit Anleitung. */
  weeks?: number[];
}

type Page = { draw: (c: Ctx) => void; label: string };

const letterInfo = (upper: string): LetterInfo => LETTERS.find((l) => l.upper === upper)!;
const animalOf = (upper: string) => soundAnimal(upper, letterInfo(upper).word);
const displayName = (name?: string) => (name ? plain(name.trim()) : '');

// ------------------------------------------------------------- Bausteine

function title(c: Ctx, s: string, instruction?: string, tag?: string): number {
  let size = 24;
  const tw = tag ? CW - 120 : CW;
  while (c.bold.widthOfTextAtSize(s, size) > tw && size > 14) size -= 1;
  text(c, s, M, 64, size, { font: c.bold });
  if (tag) {
    const w = c.bold.widthOfTextAtSize(tag, 12) + 22;
    roundRect(c, W - M - w, 46, w, 26, { r: 13, fill: BAND, color: LINE, border: 0.8 });
    text(c, tag, W - M - w / 2, 64, 12, { font: c.bold, align: 'center' });
  }
  return instruction ? paragraph(c, instruction, M, 92, 12.5, CW) : 80;
}

function sylWidth(c: Ctx, word: string, size: number) {
  return c.school.widthOfTextAtSize(plain(word), size);
}

/** Satz mit bunten Silbenwörtern; Satzzeichen schwarz. Gibt die Breite zurück. */
function sentence(c: Ctx, s: string, x: number, baselineTop: number, size: number, draw = true): number {
  let cx = x;
  const space = c.school.widthOfTextAtSize(' ', size) * 1.4;
  for (const token of s.split(/\s+/).filter(Boolean)) {
    const m = token.match(/^([„"]?)(.*?)([.,!?:;“"]*)$/u)!;
    const [, lead, core, trail] = m;
    if (lead) { if (draw) c.page.drawText(lead, { x: cx, y: Y(baselineTop), size, font: c.school, color: BLACK }); cx += c.school.widthOfTextAtSize(lead, size); }
    if (core) cx += draw ? colorWord(c, core, cx, baselineTop, size) : sylWidth(c, core, size);
    if (trail) { if (draw) c.page.drawText(trail, { x: cx, y: Y(baselineTop), size, font: c.school, color: BLACK }); cx += c.school.widthOfTextAtSize(trail, size); }
    cx += space;
  }
  return cx - space - x;
}

function bullets(c: Ctx, items: string[], top: number, size = 11, width = CW, x = M): number {
  let t = top;
  for (const it of items) t = paragraph(c, `•  ${it}`, x, t + size, size, width) - size * 0.3 + 4;
  return t;
}

// ------------------------------------------------------------- Vorspann

function coverPage(c: Ctx, name?: string) {
  roundRect(c, M - 10, 40, CW + 20, H - 90, { r: 18, color: LINE, border: 1.2 });
  text(c, COURSE_TITLE.replace(' in 30 Tagen', ''), W / 2, 120, 34, { font: c.bold, align: 'center' });
  text(c, 'in 30 Tagen', W / 2, 162, 26, { font: c.bold, align: 'center' });
  const word = 'Sil-ben';
  const size = 92;
  colorWord(c, word, W / 2 - sylWidth(c, word, size) / 2, 290, size);
  text(c, '10 Minuten am Tag · 6 Wochen · immer gemeinsam', W / 2, 344, 14, { align: 'center' });
  const ills = ['maus', 'affe', 'esel', 'loewe', 'igel'];
  const s = 86;
  const gap = (CW - ills.length * s) / (ills.length - 1);
  ills.forEach((id, i) => illustration(c, id, M + i * (s + gap), 380, s, 1.8));
  text(c, name ? `für ${displayName(name)}` : 'für', W / 2 - (name ? 0 : 120), 548, 30, { font: c.school, align: name ? 'center' : 'left' });
  if (!name) hline(c, W / 2 - 60, W / 2 + 140, 552, { color: LINE });
  const t = 610;
  text(c, 'Was drin ist', M + 20, t, 13, { font: c.bold });
  bullets(c, [
    'Anleitung für Erwachsene, Leseraupe zum Ausmalen',
    'für jede Woche: Wochenplan, Lauttiere mit Gebärden, Silbenteppich, Silbenkarten, Wörter und ein Spiel',
    'zum Schluss: eine kleine Geschichte und eine Urkunde',
  ], t + 4, 11, CW - 40, M + 20);
  text(c, 'Ihr braucht: Schere, Würfel, zwei Spielfiguren, ein paar Knöpfe und einen Briefumschlag für die Karten.', W / 2, H - 70, 10, { color: MUTED, align: 'center' });
}

function guidePage(c: Ctx) {
  let t = title(c, 'Für Mama und Papa: So funktioniert es');
  t = paragraph(c, 'Dieses Paket bringt einem Kind ab etwa 5 Jahren das Lesen in Silben bei: 30 kurze Lerntage, fünf pro Woche. Jeder Tag dauert etwa 10 Minuten und wird gemeinsam gemacht. Schreiben ist nicht nötig, das Kind liest, hört, legt und spielt.', M, t + 6, 11.5, CW) + 14;
  text(c, 'Die Silbenmethode in vier Sätzen', M, t, 13.5, { font: c.bold });
  t = bullets(c, [
    'Laute statt Buchstabennamen: M klingt mmm, nicht „em“. So lässt sich lesen, was man hört.',
    'A, E, I, O, U sind die Silbenmacher. Ein Mitlaut rutscht zum Silbenmacher hin: mmm + aaa = MA. Das ist eine Silbe.',
    'Silben sind abwechselnd blau und rot gedruckt und haben einen Bogen darunter. So sieht das Kind, wo eine Silbe aufhört, auch im Schwarzweißdruck.',
    'Jeder Laut hat ein Lauttier und eine Handbewegung (Gebärde). Die Bewegung hilft dem Gedächtnis und macht Spaß.',
  ], t + 4, 11) + 12;
  text(c, 'Ein Lerntag (etwa 10 Minuten)', M, t, 13.5, { font: c.bold });
  const steps: [string, string][] = [
    ['1 Minute', 'Begrüßung: alle bekannten Lauttiere mit Gebärde aufsagen.'],
    ['4 Minuten', 'Das Neue des Tages (steht im Wochenplan).'],
    ['4 Minuten', 'Lesen oder spielen: Silbenteppich, Karten, Wörter.'],
    ['1 Minute', 'Ein Kreis der Leseraupe wird ausgemalt.'],
  ];
  t += 10;
  for (const [time, what] of steps) {
    roundRect(c, M, t, 78, 22, { r: 11, fill: BAND, color: LINE, border: 0.6 });
    text(c, time, M + 39, t + 15, 10, { font: c.bold, align: 'center' });
    text(c, what, M + 90, t + 15, 11);
    t += 30;
  }
  t += 10;
  text(c, 'Damit es Freude bleibt', M, t, 13.5, { font: c.bold });
  t = bullets(c, [
    'Aufhören, solange es noch Spaß macht. Lieber morgen weiter als heute Tränen.',
    'Einen Tag zu wiederholen ist normal, eine Woche auch. Die 30 Tage sind ein Rhythmus, kein Termin.',
    'Fehler sind Hinweise. Einfach noch einmal zusammen rutschen lassen, ohne „falsch“ zu sagen.',
    'Macht ab und zu absichtlich selbst einen Fehler. Kinder lieben es, Erwachsene zu verbessern.',
    'Bilder, Ausmalen und Gebärden zählen genauso wie das Lesen.',
    'Kennt das Kind schon Buchstaben, geht die erste Woche schneller. Nicht überspringen: Die Lauttiere und Gebärden kommen später in jedem Spiel vor.',
  ], t + 4, 11) + 12;
  text(c, 'Drucken', M, t, 13.5, { font: c.bold });
  paragraph(c, 'Am besten wochenweise drucken. Silbenkarten und Memory gern auf dickeres Papier. Bunt drucken lohnt sich wegen der blauen und roten Silben, schwarzweiß geht aber auch (Bögen, Punkte und Ringe zeigen es dann).', M, t + 18, 11, CW);
}

function overviewPage(c: Ctx) {
  let t = title(c, 'Die 6 Wochen auf einen Blick');
  t += 14;
  const cols = [M, M + 64, M + 200, M + 420];
  ['Woche', 'Neue Laute', 'Lauttiere', 'Spiel'].forEach((h, i) => text(c, h, cols[i], t, 11, { font: c.bold }));
  hline(c, M, W - M, t + 6, { color: LINE });
  t += 26;
  const gameName = { path: 'Silbenweg', bingo: 'Silbenbingo', memory: 'Wörter-Memory' };
  for (const wk of COURSE_WEEKS) {
    text(c, `${wk.n}`, cols[0] + 14, t, 13, { font: c.bold });
    text(c, wk.letters.length ? wk.letters.join('  ') : 'alles wiederholen', cols[1], t, wk.letters.length ? 15 : 11, { font: wk.letters.length ? c.school : c.regular });
    text(c, wk.letters.length ? wk.letters.map((l) => animalOf(l).animal).join(', ') : 'Lesefest und Geschichte', cols[2], t, 11);
    text(c, wk.n === 6 ? 'Silbenweg mit Wörtern' : gameName[wk.game], cols[3], t, 11);
    hline(c, M, W - M, t + 10, { color: BAND });
    t += 30;
  }
  t += 16;
  text(c, 'Alle Lauttiere und Gebärden', M, t, 13.5, { font: c.bold });
  t += 12;
  for (const l of COURSE_WEEKS.flatMap((w) => w.letters)) {
    const a = animalOf(l);
    const li = letterInfo(l);
    text(c, `${li.upper} ${li.lower}`, M, t + 18, 20, { font: c.school });
    text(c, `${a.animal}: ${a.sound.split(',')[0]}`, M + 56, t + 12, 10.5, { font: c.bold });
    t = paragraph(c, a.sign, M + 56, t + 26, 9.5, CW - 56, { color: MUTED }) + 4;
  }
}

function caterpillarPage(c: Ctx, name?: string) {
  title(c, name ? `${displayName(name)}s Leseraupe` : 'Meine Leseraupe', 'Nach jedem Lerntag darfst du einen Kreis ausmalen. Jede Reihe ist eine Woche. Am Ende wartet die Urkunde!');
  const top = 196;
  const rowH = 96;
  const r = 30;
  const step = (CW - 120) / 4;
  // Kopf
  const hx = M + 34;
  const hy = top - 30;
  c.page.drawCircle({ x: hx, y: Y(hy), size: 30, borderColor: BLACK, borderWidth: 2 });
  c.page.drawCircle({ x: hx - 10, y: Y(hy - 6), size: 3.5, color: BLACK });
  c.page.drawCircle({ x: hx + 10, y: Y(hy - 6), size: 3.5, color: BLACK });
  c.page.drawSvgPath('M 0 0 Q 10 10 20 0', { x: hx - 10, y: Y(hy + 8), borderColor: BLACK, borderWidth: 1.6 });
  c.page.drawSvgPath('M 0 0 L -8 -22 M 16 0 L 24 -22', { x: hx - 8, y: Y(hy - 26), borderColor: BLACK, borderWidth: 1.6 });
  c.page.drawCircle({ x: hx - 16, y: Y(hy - 50), size: 4, color: BLACK });
  c.page.drawCircle({ x: hx + 16, y: Y(hy - 50), size: 4, color: BLACK });
  COURSE_WEEKS.forEach((wk, row) => {
    const t = top + 50 + row * rowH;
    text(c, `Woche ${wk.n}`, M, t - r - 6, 10, { font: c.bold, color: MUTED });
    text(c, wk.letters.length ? wk.letters.join(' ') : 'Lesefest', M, t - r + 8, 10, { color: MUTED });
    for (let d = 0; d < 5; d++) {
      const k = row % 2 === 0 ? d : 4 - d;
      const x = M + 110 + k * step;
      c.page.drawCircle({ x, y: Y(t), size: r, borderColor: BLACK, borderWidth: 1.6 });
      text(c, `${row * 5 + d + 1}`, x, t + 6, 15, { font: c.bold, color: LINE, align: 'center' });
    }
    // Verbindung zur nächsten Reihe
    if (row < COURSE_WEEKS.length - 1) {
      const x = row % 2 === 0 ? M + 110 + 4 * step : M + 110;
      c.page.drawLine({ start: { x, y: Y(t + r) }, end: { x, y: Y(t + rowH - r) }, thickness: 1.6, color: BLACK });
    }
  });
}

function soundWallPage(c: Ctx, name?: string) {
  title(c, name ? `${displayName(name)}s Lautwand` : 'Meine Lautwand', 'Statt einer Anlauttabelle mit allen Buchstaben: nur die Laute aus dem Kurs, in der Reihenfolge, in der sie kommen. Das Tier steckt im Buchstaben. Aufhängen und Laute, die noch nicht dran waren, mit einem Zettel abdecken. Jede Woche wird aufgedeckt.');
  const letters = COURSE_WEEKS.flatMap((w) => w.letters.map((l) => ({ l, n: w.n })));
  const cols = 4;
  const top = 172;
  const cw = CW / cols;
  const ch = (H - 50 - top) / 3;
  letters.forEach(({ l, n }, i) => {
    const x = M + (i % cols) * cw;
    const t = top + Math.floor(i / cols) * ch;
    roundRect(c, x + 4, t + 4, cw - 8, ch - 8, { color: LINE, border: 0.8 });
    const s = Math.min(cw * 0.58, ch * 0.42);
    drawLetterArt(c, l, x + cw / 2 - s / 2, t + 46, s, 1.6);
    const li = letterInfo(l);
    const a = animalOf(l);
    text(c, a.animal, x + 16, t + ch - 30, 13, { font: c.bold });
    text(c, a.sound.split(',')[0], x + 16, t + ch - 15, 10, { color: MUTED });
    text(c, li.lower, x + cw - 18, t + ch - 16, 34, { font: c.school, align: 'right' });
    text(c, `Woche ${n}`, x + 14, t + 20, 8.5, { color: MUTED });
    star(c, x + cw - 20, t + 18, 8);
  });
  // letztes Feld: Platz für den nächsten Laut
  const i = letters.length;
  const x = M + (i % cols) * cw;
  const t = top + Math.floor(i / cols) * ch;
  roundRect(c, x + 4, t + 4, cw - 8, ch - 8, { color: LINE, border: 0.8, dash: [4, 3] });
  paragraph(c, 'Der nächste Laut: Malt das Tier selbst in den Buchstaben!', x + 16, t + ch / 2 - 10, 10.5, cw - 32, { color: MUTED });
}

function flashCardsPage(c: Ctx) {
  title(c, 'Buchstaben-Blitz', 'Karten ohne Bilder: Jetzt erkennt das Kind den Buchstaben selbst. Nur Karten der Laute nehmen, die schon dran waren. Eine Minute lang: Karte zeigen, das Kind sagt den Laut (mmm, nicht em). Gewusst: auf den Ich-kann-Stapel. Noch unsicher: morgen wieder dabei.');
  const letters = COURSE_WEEKS.flatMap((w) => w.letters);
  const cards = letters.flatMap((l) => [letterInfo(l).upper, letterInfo(l).lower]);
  const cols = 4;
  const top = 160;
  const cw = CW / cols;
  const ch = (H - 50 - top) / Math.ceil(cards.length / cols);
  cards.forEach((s, i) => {
    const x = M + (i % cols) * cw;
    const t = top + Math.floor(i / cols) * ch;
    c.page.drawRectangle({ x, y: Y(t + ch), width: cw, height: ch, borderColor: LINE, borderWidth: 0.8, borderDashArray: [5, 4] });
    const size = ch * 0.62;
    text(c, s, x + cw / 2, t + ch * 0.72, size, { font: c.school, align: 'center' });
  });
}

// ------------------------------------------------------------- Woche

function weekPlanPage(c: Ctx, p: WeekPlan, name?: string) {
  const wk = p.week;
  const who = name ? displayName(name) : 'das Kind';
  let t = title(c, `Woche ${wk.n}: ${wk.title}`, 'Für Mama und Papa: jeden Tag etwa 10 Minuten, immer gemeinsam. Vor jedem Tag kurz alle Lauttiere mit Gebärde begrüßen.', 'Wochenplan');
  t += 10;
  if (wk.letters.length) {
    const boxTop = t;
    t += 20;
    for (const l of wk.letters) {
      const a = animalOf(l);
      t = paragraph(c, `${l} wie ${a.animal}: ${a.sound}. Spruch: „${a.rhyme}“`, M + 14, t, 10.5, CW - 28, { font: c.bold }) + 1;
      t = paragraph(c, `Gebärde: ${a.sign}`, M + 14, t, 10, CW - 28, { color: MUTED }) + 6;
    }
    roundRect(c, M, boxTop, CW, t - boxTop, { color: LINE, border: 0.8 });
    t += 22;
  }
  wk.days.forEach((d, i) => {
    box(c, M, t - 11, 13);
    text(c, `Tag ${(wk.n - 1) * 5 + i + 1}: ${d.title}`, M + 22, t, 12, { font: c.bold });
    t = paragraph(c, d.todo, M + 22, t + 16, 10.5, CW - 22) + 9;
  });
  t += 6;
  text(c, `Am Ende der Woche kann ${who} …`, M, t, 12, { font: c.bold });
  t = bullets(c, wk.goals, t + 2, 10.5) + 10;
  const half = (CW - 12) / 2;
  const bh = Math.max(84, Math.min(120, H - 50 - t));
  roundRect(c, M, t, half, bh, { color: LINE, dash: [4, 3], border: 0.8 });
  roundRect(c, M + half + 12, t, half, bh, { color: LINE, dash: [4, 3], border: 0.8 });
  text(c, 'Geht ganz leicht?', M + 10, t + 20, 11, { font: c.bold });
  paragraph(c, wk.easy, M + 10, t + 34, 9.8, half - 20);
  text(c, 'Hakt es?', M + half + 22, t + 20, 11, { font: c.bold });
  paragraph(c, wk.hard, M + half + 22, t + 34, 9.8, half - 20);
}

function soundAnimalsPage(c: Ctx, wk: CourseWeek) {
  title(c, `Lauttiere: ${wk.letters.join(', ')}`, 'Lautspruch sagen und Gebärde machen. Wo steckt das Tier im Buchstaben? Die großen Buchstaben mit dem Finger nachfahren oder ausmalen. Kein Stift nötig.', `Woche ${wk.n}`);
  const top = 122;
  const n = wk.letters.length;
  const ph = (H - 50 - top) / n;
  wk.letters.forEach((l, i) => {
    const t = top + i * ph;
    const li = letterInfo(l);
    const a = animalOf(l);
    roundRect(c, M, t, CW, ph - 12, { color: LINE, border: 0.8 });
    const pair = `${li.upper} ${li.lower}`;
    const textBlock = 56;
    let size = Math.min(150, (ph - 12 - textBlock - 26) / CAP);
    while (c.school.widthOfTextAtSize(pair, size) > CW * 0.58) size -= 4;
    outlineText(c, pair, M + 22, t + 14 + size * CAP, size, 1.8);
    const is = Math.min(ph - 12 - textBlock - 44, 130);
    const ix = W - M - 22 - is;
    if (hasLetterArt(l)) drawLetterArt(c, l, ix + is * 0.2, t + 12 + is * 0.12, is * 0.6, 1.8);
    else if (a.illustration && ILLUSTRATIONS.get(a.illustration)) illustration(c, a.illustration, ix, t + 12, is, 2);
    else {
      roundRect(c, ix, t + 12, is, is, { color: LINE, dash: [4, 3], border: 0.8 });
      paragraph(c, `Male ${/e$/.test(a.animal) || a.animal === 'Robbe' ? 'die' : a.animal === 'Nashorn' ? 'das' : 'den'} ${a.animal}.`, ix + 10, t + 12 + is / 2 - 6, 10, is - 20, { color: MUTED });
    }
    const as = 22;
    const aw = c.school.widthOfTextAtSize(a.animal, as);
    const ax = ix + is / 2 - aw / 2;
    c.page.drawText(a.animal, { x: ax, y: Y(t + 12 + is + 28), size: as, font: c.school, color: BLACK });
    const at = a.animal.toLowerCase().indexOf(li.lower);
    if (at >= 0) {
      const before = c.school.widthOfTextAtSize(a.animal.slice(0, at), as);
      hline(c, ax + before, ax + before + c.school.widthOfTextAtSize(a.animal.slice(at, at + li.lower.length), as), t + 12 + is + 32, { thickness: 2 });
    }
    const bt = t + ph - 12 - textBlock;
    text(c, `„${a.rhyme}“`, M + 16, bt + 8, 13, { font: c.bold });
    paragraph(c, `Laut: ${a.sound}. Gebärde: ${a.sign}`, M + 16, bt + 24, 9.5, CW - 32, { color: MUTED });
  });
}

function carpetPage(c: Ctx, p: WeekPlan) {
  const review = !p.week.letters.length;
  title(c, review ? 'Der große Silbenteppich' : 'Silbenrutsche und Silbenteppich', review
    ? 'Alle Laute sind dabei. Mama zeigt auf eine Silbe, du liest. Dann tauscht ihr. Jede gelesene Silbe darfst du ausmalen.'
    : 'Erst rutschen: Der erste Laut klingt lang und rutscht zum Silbenmacher. Dann zeigt Mama auf eine Silbe und du liest. Jede gelesene Silbe darfst du ausmalen.', `Woche ${p.week.n}`);
  let top = 140;
  if (!review && p.slide.length) {
    const sw = CW / p.slide.length;
    p.slide.forEach((syl, i) => {
      const x = M + i * sw;
      const onset = syl.slice(0, -1);
      const vowel = syl.slice(-1);
      const ow = text(c, onset, x + 8, 170, 36, { font: c.school });
      text(c, vowel, x + sw * 0.4, 232, 36, { font: c.school });
      const dx = sw * 0.4 - ow - 12;
      c.page.drawSvgPath(`M 0 0 C ${dx * 0.55} 0 ${dx * 0.45} 44 ${dx} 46`, { x: x + 12 + ow, y: Y(156), borderColor: LINE, borderWidth: 2.4, borderDashArray: [5, 3] });
      text(c, '→', x + sw * 0.6, 226, 22, { color: MUTED });
      colorWord(c, cap(syl), x + sw * 0.72, 230, 34);
    });
    top = 276;
  }
  const rows = p.carpet.length;
  const cols = p.carpet[0]?.length ?? 5;
  const cw = CW / cols;
  const ch = Math.min(72, (H - 150 - top) / rows);
  roundRect(c, M, top, CW, rows * ch + 8, { color: LINE, border: 0.8 });
  p.carpet.forEach((row, r) => row.forEach((syl, k) => {
    const size = 38;
    const w = c.school.widthOfTextAtSize(syl, size);
    colorWord(c, syl, M + k * cw + (cw - w) / 2, top + 4 + r * ch + ch * 0.62, size, { start: (r + k) % 2 });
  }));
  const t = top + rows * ch + 40;
  text(c, 'Silben schwingen (nur hören, nicht lesen)', M, t, 13, { font: c.bold });
  paragraph(c, 'Sag ein Wort und schwing bei jeder Silbe den Arm in einem Bogen, oder hüpf bei jeder Silbe einmal. Wie viele Bögen hat dein Name? Und Schokolade?', M, t + 16, 11, CW);
}

function cardsPage(c: Ctx, p: WeekPlan) {
  title(c, 'Silbenkarten', 'Für Mama oder Papa: an den gestrichelten Linien ausschneiden und in einem Umschlag sammeln. Blaue Karten (Punkt) sind erste Silben, rote (Ring) zweite. Legt Wörter daraus und lest sie. Quatschwörter sind erlaubt!', `Woche ${p.week.n}`);
  const cols = 4;
  const top = 150;
  const cw = CW / cols;
  const ch = 112;
  p.cards.forEach((card, i) => {
    const x = M + (i % cols) * cw;
    const t = top + Math.floor(i / cols) * ch;
    c.page.drawRectangle({ x, y: Y(t + ch), width: cw, height: ch, borderColor: LINE, borderWidth: 0.8, borderDashArray: [5, 4] });
    const color = SYL[card.color];
    c.page.drawCircle({ x: x + 14, y: Y(t + 14), size: 6, color: card.color === 0 ? color : undefined, borderColor: color, borderWidth: 1.6 });
    let size = 50;
    while (c.school.widthOfTextAtSize(card.text, size) > cw - 20) size -= 2;
    const w = c.school.widthOfTextAtSize(card.text, size);
    c.page.drawText(card.text, { x: x + (cw - w) / 2, y: Y(t + ch * 0.66), size, font: c.school, color });
  });
  const after = top + Math.ceil(p.cards.length / cols) * ch + 34;
  text(c, 'Diese Wörter könnt ihr legen:', M, after, 13, { font: c.bold });
  const recipes = p.week.words.map((w) => w.w.split('-').join(' + '));
  paragraph(c, recipes.join(' · '), M, after + 28, 15, CW, { font: c.school });
}

/** Bilder, aus denen beim Ankreuzen gewählt wird. */
const PICTURE_POOL = ['maus', 'mond', 'melone', 'affe', 'apfel', 'ananas', 'igel', 'insel', 'ofen', 'ohr', 'loewe', 'sonne', 'sofa', 'socke', 'esel', 'ente', 'nase', 'nest', 'nuss', 'baum', 'ball', 'haus', 'fisch', 'herz', 'hut', 'tasse', 'blume']
  .filter((id) => ILLUSTRATIONS.has(id));

function wordsPage(c: Ctx, p: WeekPlan, heading = 'Wörter lesen') {
  title(c, heading, 'Lies Silbe für Silbe, dein Finger fährt die Bögen mit. Dann lies das Wort noch einmal schnell. Kreuze das passende Bild an. Ist kein Bild da, malt ihr eins (oder Mama malt und du sagst, was).', `Woche ${p.week.n}`);
  const rnd = seededRandom(`silbenkurs|bilder|${p.week.n}`);
  const top = 150;
  const rh = Math.min(112, (H - 50 - top) / p.readWords.length);
  p.readWords.forEach((item, i) => {
    const t = top + i * rh;
    roundRect(c, M, t, CW, rh - 10, { color: LINE, border: 0.8 });
    let size = 40;
    while (sylWidth(c, item.w, size) > CW * 0.44 && size > 22) size -= 2;
    colorWord(c, item.w, M + 16, t + (rh - 10) / 2 + size * 0.32, size);
    const px = M + CW * 0.5;
    const pwAll = CW * 0.5 - 12;
    if (item.ill) {
      const others = PICTURE_POOL.filter((id) => id !== item.ill);
      const a = others.splice(Math.floor(rnd() * others.length), 1)[0];
      const b = others.splice(Math.floor(rnd() * others.length), 1)[0];
      const opts = [item.ill, a, b];
      const at = Math.floor(rnd() * 3);
      [opts[0], opts[at]] = [opts[at], opts[0]];
      const pw = pwAll / 3;
      const ps = Math.min(rh - 34, pw - 24);
      opts.forEach((id, k) => {
        const x = px + k * pw;
        illustration(c, id, x + (pw - ps) / 2 - 8, t + 6, ps, 1.6);
        box(c, x + pw - 26, t + rh - 34, 14);
      });
    } else {
      roundRect(c, px, t + 8, pwAll, rh - 26, { color: LINE, dash: [4, 3], border: 0.8 });
    }
  });
}

function pathPage(c: Ctx, p: WeekPlan) {
  const words = !p.week.letters.length;
  title(c, words ? 'Silbenweg mit Wörtern' : 'Silbenweg', 'Würfeln und vorgehen. Lies, was auf deinem Feld steht. Auf einem Lauttier-Feld macht ihr beide die Gebärde und sagt den Spruch. Wer zuerst im Ziel ist, malt den Stern in der Leseraupe.', `Woche ${p.week.n}`);
  const fields = ['START', ...p.path, 'ZIEL'];
  const cols = 4;
  const top = 160;
  const fw = (CW - (cols - 1) * 18) / cols;
  const fh = 70;
  const gapY = 26;
  const pos = (i: number) => {
    const row = Math.floor(i / cols);
    const k = row % 2 === 0 ? i % cols : cols - 1 - (i % cols);
    return { x: M + k * (fw + 18), t: top + row * (fh + gapY), row, k };
  };
  // Verbindungen zuerst, damit die Felder darüber liegen
  for (let i = 0; i + 1 < fields.length; i++) {
    const a = pos(i);
    const b = pos(i + 1);
    c.page.drawLine({ start: { x: a.x + fw / 2, y: Y(a.t + fh / 2) }, end: { x: b.x + fw / 2, y: Y(b.t + fh / 2) }, thickness: 6, color: BAND });
  }
  fields.forEach((f, i) => {
    const { x, t } = pos(i);
    const special = f === 'START' || f === 'ZIEL';
    roundRect(c, x, t, fw, fh, { r: 14, color: BLACK, border: special ? 2 : 1, fill: WHITE });
    if (special) {
      text(c, f, x + fw / 2, t + fh / 2 + 7, 18, { font: c.bold, align: 'center' });
      if (f === 'ZIEL') star(c, x + fw - 18, t + 16, 9);
      else dice(c, 6, x + 8, t + 8, 18);
      return;
    }
    if (f.startsWith('#')) {
      const l = f.slice(1);
      const a = animalOf(l);
      outlineText(c, l, x + 10, t + fh / 2 + 16, 36, 1.4);
      text(c, a.animal, x + 48, t + fh / 2 - 2, 11, { font: c.bold });
      text(c, 'Gebärde!', x + 48, t + fh / 2 + 14, 10, { color: MUTED });
      return;
    }
    let size = words ? 26 : 34;
    while (sylWidth(c, f, size) > fw - 16) size -= 2;
    const display = words ? f : f.length <= 2 && i % 2 === 0 ? f.toLowerCase() : cap(f);
    colorWord(c, display, x + fw / 2 - sylWidth(c, display, size) / 2, t + fh / 2 + size * 0.3, size, { start: words ? 0 : i % 2 });
  });
}

function bingoPage(c: Ctx, p: WeekPlan, name?: string) {
  title(c, 'Silbenbingo', 'Die Silbenkarten verdeckt hinlegen. Abwechselnd eine Karte ziehen und laut lesen. Wer die Silbe auf seinem Feld hat, legt einen Knopf darauf (groß oder klein ist egal). Ist die Silbe nicht dabei, einfach die nächste ziehen. Drei in einer Reihe, quer oder schräg: Bingo!', `Woche ${p.week.n}`);
  const boards: [string, string[]][] = [[name ? displayName(name) : 'Kind', p.bingo[0]], ['Mama oder Papa', p.bingo[1]]];
  const cell = 74;
  boards.forEach(([who, cells], b) => {
    const t = 170 + b * (3 * cell + 80);
    const x = M + (CW - 3 * cell) / 2;
    text(c, who, W / 2, t - 14, 14, { font: c.bold, align: 'center' });
    cells.forEach((syl, i) => {
      const cx = x + (i % 3) * cell;
      const ct = t + Math.floor(i / 3) * cell;
      c.page.drawRectangle({ x: cx, y: Y(ct + cell), width: cell, height: cell, borderColor: BLACK, borderWidth: 1.2 });
      let size = 34;
      while (c.school.widthOfTextAtSize(syl, size) > cell - 12) size -= 2;
      const w = c.school.widthOfTextAtSize(syl, size);
      c.page.drawText(syl, { x: cx + (cell - w) / 2, y: Y(ct + cell * 0.64), size, font: c.school, color: SYL[(i + b) % 2] });
    });
  });
}

function memoryPage(c: Ctx, p: WeekPlan) {
  title(c, 'Wörter-Memory', 'Ausschneiden und verdeckt hinlegen. Jede aufgedeckte Karte wird laut gelesen: erst in Silben, dann schnell. Zwei gleiche Wörter sind ein Paar.', `Woche ${p.week.n}`);
  const cards = [...p.memory, ...p.memory];
  const cols = 3;
  const cw = CW / cols;
  const ch = 140;
  const top = 140;
  cards.forEach((word, i) => {
    const x = M + (i % cols) * cw;
    const t = top + Math.floor(i / cols) * ch;
    c.page.drawRectangle({ x, y: Y(t + ch), width: cw, height: ch, borderColor: LINE, borderWidth: 0.8, borderDashArray: [5, 4] });
    let size = 38;
    while (sylWidth(c, word, size) > cw - 24) size -= 2;
    colorWord(c, word, x + cw / 2 - sylWidth(c, word, size) / 2, t + ch / 2 + size * 0.3, size);
  });
}

function questionsPage(c: Ctx) {
  title(c, 'Ja oder nein?', 'Lies die Frage Silbe für Silbe. Bei kleinen Wörtern wie ist und ein darf Mama helfen. Kreuze an: ja oder nein?', 'Woche 6');
  const top = 160;
  const rh = 90;
  COURSE_QUESTIONS.forEach((q, i) => {
    const t = top + i * rh;
    roundRect(c, M, t, CW, rh - 14, { color: LINE, border: 0.8 });
    let size = 30;
    while (sentence(c, q.q, 0, 0, size, false) > CW - 180) size -= 2;
    sentence(c, q.q, M + 16, t + (rh - 14) / 2 + size * 0.32, size);
    const bx = W - M - 140;
    box(c, bx, t + 24, 22);
    text(c, 'ja', bx + 30, t + 42, 16, { font: c.bold });
    box(c, bx + 70, t + 24, 22);
    text(c, 'nein', bx + 100, t + 42, 16, { font: c.bold });
  });
}

function storyPage(c: Ctx, name?: string) {
  title(c, `Meine erste Geschichte: ${COURSE_STORY.title}`, 'Lies Silbe für Silbe, Mama oder Papa hilft dir. Morgen liest du schon ein Stück mehr allein.', 'Woche 6');
  let t = 170;
  for (const line of storyLines(name)) {
    let size = 28;
    while (sentence(c, line, 0, 0, size, false) > CW) size -= 2;
    sentence(c, line, M, t, size);
    t += 52;
  }
  t += 6;
  const bh = H - 60 - t;
  if (bh > 80) {
    roundRect(c, M, t, CW, bh, { color: LINE, dash: [4, 3], border: 0.8 });
    text(c, 'Male die Geschichte:', M + 12, t + 20, 11, { color: MUTED });
  }
}

function certificatePage(c: Ctx, name?: string) {
  roundRect(c, M - 10, 50, CW + 20, H - 110, { r: 20, border: 3 });
  roundRect(c, M, 60, CW, H - 130, { r: 16, border: 0.8, color: LINE });
  text(c, 'Urkunde', W / 2, 150, 46, { font: c.bold, align: 'center' });
  for (let k = 0; k < 5; k++) star(c, W / 2 - 100 + k * 50, 200, 16);
  if (name) text(c, displayName(name), W / 2, 300, 44, { font: c.school, align: 'center' });
  else hline(c, M + 80, W - M - 80, 300, { color: LINE });
  text(c, 'kann jetzt Silben lesen!', W / 2, 360, 24, { font: c.bold, align: 'center' });
  const word = 'Sil-ben-pro-fi';
  colorWord(c, word, W / 2 - sylWidth(c, word, 56) / 2, 460, 56);
  paragraph(c, '30 Tage gelernt, gelacht und gelesen: Maus, Affe, Oktopus, Löwe, Igel, Esel, Seehund, Nashorn, Uhu, Robbe und Tiger sind jetzt deine Freunde.', M + 50, 520, 13, CW - 100);
  illustration(c, 'maus', M + 40, 600, 90, 1.8);
  illustration(c, 'loewe', W - M - 130, 600, 90, 1.8);
  hline(c, M + 160, M + 300, 690, { color: LINE });
  hline(c, M + 320, W - M - 160, 690, { color: LINE });
  text(c, 'Datum', M + 230, 706, 10, { color: MUTED, align: 'center' });
  text(c, 'Unterschrift', (M + 320 + W - M - 160) / 2, 706, 10, { color: MUTED, align: 'center' });
}

// ------------------------------------------------------------- Zusammenbauen

export function coursePages(opts: CourseOptions = {}): Page[] {
  const { name } = opts;
  const weeks = opts.weeks?.length ? opts.weeks : COURSE_WEEKS.map((w) => w.n);
  const full = !opts.weeks?.length;
  const pages: Page[] = [];
  if (full) {
    pages.push({ label: 'Titel', draw: (c) => coverPage(c, name) });
    pages.push({ label: 'Anleitung', draw: guidePage });
    pages.push({ label: 'Überblick', draw: overviewPage });
    pages.push({ label: 'Leseraupe', draw: (c) => caterpillarPage(c, name) });
    pages.push({ label: 'Lautwand', draw: (c) => soundWallPage(c, name) });
    pages.push({ label: 'Buchstaben-Blitz', draw: flashCardsPage });
  }
  for (const n of weeks) {
    const p = planWeek(n, name);
    const wk = p.week;
    pages.push({ label: `Woche ${n}`, draw: (c) => weekPlanPage(c, p, name) });
    if (wk.letters.length) {
      pages.push({ label: `Woche ${n}`, draw: (c) => soundAnimalsPage(c, wk) });
      pages.push({ label: `Woche ${n}`, draw: (c) => carpetPage(c, p) });
      pages.push({ label: `Woche ${n}`, draw: (c) => cardsPage(c, p) });
      pages.push({ label: `Woche ${n}`, draw: (c) => wordsPage(c, p) });
      pages.push({ label: `Woche ${n}`, draw: (c) => (wk.game === 'bingo' ? bingoPage(c, p, name) : wk.game === 'memory' ? memoryPage(c, p) : pathPage(c, p)) });
    } else {
      pages.push({ label: `Woche ${n}`, draw: (c) => carpetPage(c, p) });
      pages.push({ label: `Woche ${n}`, draw: (c) => wordsPage(c, p, 'Lange Wörter') });
      pages.push({ label: `Woche ${n}`, draw: questionsPage });
      pages.push({ label: `Woche ${n}`, draw: (c) => storyPage(c, name) });
      pages.push({ label: `Woche ${n}`, draw: (c) => pathPage(c, p) });
      pages.push({ label: 'Urkunde', draw: (c) => certificatePage(c, name) });
    }
  }
  return pages;
}

export async function renderSyllableCourse(fonts: WorksheetFonts, opts: CourseOptions = {}): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  doc.setTitle(COURSE_TITLE);
  doc.setLanguage('de-DE');
  const [regular, bold, school] = await Promise.all([
    doc.embedFont(fonts.regular, { subset: true }),
    doc.embedFont(fonts.bold, { subset: true }),
    doc.embedFont(fonts.school, { subset: true }),
  ]);
  const pages = coursePages(opts);
  pages.forEach((p, i) => {
    const page = doc.addPage([W, H]);
    const c: Ctx = { page, regular, bold, school };
    p.draw(c);
    text(c, `${COURSE_TITLE} · ${p.label}`, M, H - 22, 8.5, { color: MUTED });
    text(c, `Seite ${i + 1} von ${pages.length}`, W - M, H - 22, 8.5, { color: MUTED, align: 'right' });
  });
  return doc.save();
}

