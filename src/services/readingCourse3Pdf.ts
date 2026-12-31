import fontkit from '@pdf-lib/fontkit';
import { PDFDocument } from 'pdf-lib';
import { COURSE3_SIGHT_WORDS, COURSE3_WEEKS, type Course3Week } from '../data/readingCourse3';
import { plain } from './reading';
import { knownUntil, storyHero } from './syllableCourse';
import { bullets, sentence, title } from './syllableCoursePdf';
import {
  BAND, BLACK, CAP, CW, H, LINE, M, MUTED, W, box, colorWord, hline, illustration, lineature, paragraph, roundRect,
  star, text, type Ctx, type WorksheetFonts,
} from './worksheetPdf';

/**
 * Druckpaket Silbenkurs Teil 3 „Sätze, Geschichten und der Stift“ (Wochen 20 bis 24):
 * Wochenplan, Blitzwörter, Geschichte, Fragen zum Text, Schreibseite; am Ende der Lese-Pass.
 */

export const COURSE3_TITLE = 'Sätze, Geschichten und der Stift';

export interface Course3Options { name?: string; weeks?: number[] }

type Page = { label: string; draw: (c: Ctx) => void };

const ALL = knownUntil(19);
export const hero3 = (name?: string) => storyHero(name, 19);
export const fill = (s: string, name?: string) => s.replace(/\{held\}/g, hero3(name)).replace(/\{name\}/g, plain(hero3(name)));

function coverPage(c: Ctx, name?: string) {
  roundRect(c, M - 10, 40, CW + 20, H - 90, { r: 18, color: LINE, border: 1.2 });
  text(c, 'Silbenkurs Teil 3', W / 2, 110, 18, { font: c.bold, align: 'center', color: MUTED });
  text(c, COURSE3_TITLE, W / 2, 158, 30, { font: c.bold, align: 'center' });
  const word = 'Ge-schich-ten';
  colorWord(c, word, W / 2 - c.school.widthOfTextAtSize(plain(word), 72) / 2, 270, 72);
  text(c, '5 Wochen · 10 Minuten am Tag · Juni und Juli', W / 2, 318, 14, { align: 'center' });
  ['haus', 'sonne', 'baum', 'blume'].forEach((id, i) => illustration(c, id, M + 30 + i * 125, 360, 90, 1.8));
  text(c, name ? `für ${plain(name)}` : 'für', W / 2 - (name ? 0 : 120), 530, 30, { font: c.school, align: name ? 'center' : 'left' });
  if (!name) hline(c, W / 2 - 60, W / 2 + 140, 534, { color: LINE });
  const t = 590;
  text(c, 'Was drin ist', M + 20, t, 13, { font: c.bold });
  bullets(c, [
    'fünf Geschichten vom Schulanfang: Schultüte, Schulweg, Pause, wenn es zu laut ist, erster Schultag',
    '20 Blitzwörter (der, die, das, und ...), die bald auf einen Blick gehen',
    'Fragen zum Text und pro Woche eine kurze Schreibseite: der eigene Name, Bildwörter, ein Satz',
    'am Ende der Lese-Pass',
  ], t + 4, 11, CW - 40, M + 20);
}

function guidePage(c: Ctx) {
  let t = title(c, 'Für Mama und Papa: Lesen üben und der Stift');
  t = paragraph(c, 'Alle Buchstaben sind jetzt bekannt. In Teil 3 geht es nicht mehr um Neues, sondern darum, dass Lesen leichter und flüssiger wird. Dazu kommt ganz vorsichtig der Stift.', M, t + 6, 11.5, CW) + 14;
  text(c, 'Eine Geschichte pro Woche, fünfmal gelesen', M, t, 13.5, { font: c.bold });
  t = bullets(c, [
    'Wiederholtes Lesen desselben Textes ist eine der am besten belegten Methoden für flüssiges Lesen. Beim dritten Mal klingt es deutlich besser, und das Kind merkt es selbst.',
    'Tag 1: Mama liest vor, das Kind fährt mit dem Finger mit. Tag 2: Echo-Lesen (Mama liest einen Satz, das Kind liest ihn nach). Ab Tag 3 liest das Kind, Mama hilft nur bei Bedarf.',
    'Die Geschichten erzählen vom Schulanfang. Sie sind auch ein Gesprächsanlass: Unter jedem Wochenplan steht eine Frage dazu.',
  ], t + 4, 11) + 12;
  text(c, 'Blitzwörter', M, t, 13.5, { font: c.bold });
  t = bullets(c, [
    'Kleine, häufige Wörter (der, die, ist, und) werden später nicht mehr erlesen, sondern erkannt. Jede Woche kommen vier dazu, die alten bleiben im Stapel.',
    'Eine Minute am Tag reicht: Karte zeigen, lesen, auf den Ich-kann-Stapel oder zurück in den Übe-Stapel.',
  ], t + 4, 11) + 12;
  text(c, 'Der Stift', M, t, 13.5, { font: c.bold });
  t = bullets(c, [
    'Wenig und mit Sinn: der eigene Name, ein paar Wörter zu Bildern, ein Satz. Kein Nachspuren, das muss nicht sein.',
    'Zum Schreiben eines Wortes: Wort sagen, Silben schwingen, jede Silbe langsam sprechen und die Laute aufschreiben, die man hört. Fehler sind erlaubt: Ein Kind, das „Sofa“ als „SOFA“ oder „Sofer“ schreibt, hört schon sehr genau hin.',
    'Stifthaltung: Daumen und Zeigefinger halten, der Mittelfinger stützt (Dreipunktgriff). Dicke, dreieckige Stifte helfen. Locker halten, nicht drücken.',
    'In Baden-Württemberg lernen Kinder in der Grundschule zuerst die Druckschrift. Schreibschrift bitte nicht vorwegnehmen.',
  ], t + 4, 11) + 12;
  text(c, 'Ein Lerntag (etwa 10 Minuten)', M, t, 13.5, { font: c.bold });
  paragraph(c, '1 Minute Blitzwörter, dann die Geschichte (Tag 1 bis 5 wie im Wochenplan). Die Schreibseite kommt an Tag 4 dazu, 5 Minuten reichen.', M, t + 18, 11, CW);
}

function weekPlanPage(c: Ctx, wk: Course3Week, name?: string) {
  let t = title(c, `Woche ${wk.n}: ${wk.title}`, 'Für Mama und Papa: jeden Tag etwa 10 Minuten, immer gemeinsam. Zu Beginn eine Minute Blitzwörter mit allen Karten.', 'Wochenplan');
  t += 14;
  const days: [string, string][] = [
    ['Neue Blitzwörter und Vorlesen', `Die vier neuen Blitzwörter ausschneiden: ${wk.sightWords.map(plain).join(', ')}. Mit den alten mischen und lesen. Dann liest Mama die Geschichte vor, das Kind fährt mit dem Finger unter den Silbenbögen mit.`],
    ['Echo-Lesen', 'Mama liest einen Satz, das Kind liest denselben Satz nach. Satz für Satz durch die Geschichte. Danach Bild zur Geschichte malen.'],
    ['Selbst lesen und Fragen', 'Das Kind liest die Geschichte, Mama hilft nur, wenn es hakt. Dann die Fragen-Seite: lesen und ankreuzen.'],
    ['Schreiben', 'Schreibseite, höchstens 5 bis 10 Minuten. Danach die Geschichte noch einmal lesen: Klingt es schon flüssiger?'],
    ['Vorlese-Tag', 'Das Kind liest die Geschichte jemandem vor: Papa, Oma am Telefon, dem Kuscheltier. Dann Blitzwörter-Spiel: Karten im Raum verstecken, finden, lesen.'],
  ];
  days.forEach(([d, todo], i) => {
    box(c, M, t - 11, 13);
    text(c, `Tag ${i + 1}: ${d}`, M + 22, t, 12, { font: c.bold });
    t = paragraph(c, todo, M + 22, t + 16, 10.8, CW - 22) + 10;
  });
  t += 6;
  const top = t;
  text(c, 'Darüber reden', M + 12, t + 20, 12, { font: c.bold });
  t = paragraph(c, wk.talk, M + 12, t + 36, 11, CW - 24) + 4;
  roundRect(c, M, top, CW, t - top, { color: LINE, border: 0.8 });
  t += 24;
  text(c, `Am Ende der Woche kann ${name ? plain(name) : 'das Kind'} …`, M, t, 12, { font: c.bold });
  bullets(c, ['die Geschichte mit wenig Hilfe vorlesen', `die Blitzwörter ${wk.sightWords.map(plain).join(', ')} schnell lesen`, 'Fragen zum Text beantworten'], t + 2, 10.8);
}

function sightPage(c: Ctx, wk: Course3Week) {
  title(c, 'Blitzwörter', 'Ausschneiden und zu den anderen Karten. Kurz zeigen, lesen, fertig. Die kleinen Wörter sind überall, wer sie auf einen Blick erkennt, liest viel schneller.', `Woche ${wk.n}`);
  const before = COURSE3_SIGHT_WORDS.slice(0, COURSE3_SIGHT_WORDS.indexOf(wk.sightWords[0]));
  const cards = [...wk.sightWords, ...wk.sightWords];
  const cols = 2; const cw = CW / cols; const ch = 120; const top = 140;
  cards.forEach((wd, i) => {
    const x = M + (i % cols) * cw; const t = top + Math.floor(i / cols) * ch;
    c.page.drawRectangle({ x, y: H - (t + ch), width: cw, height: ch, borderColor: LINE, borderWidth: 0.8, borderDashArray: [5, 4] });
    const size = 58;
    colorWord(c, wd, x + cw / 2 - c.school.widthOfTextAtSize(plain(wd), size) / 2, t + ch * 0.62, size);
  });
  const t = top + 4 * ch + 40;
  if (before.length) {
    text(c, 'Diese kennst du schon:', M, t, 12, { font: c.bold });
    paragraph(c, before.map(plain).join('   '), M, t + 24, 16, CW, { font: c.school });
  }
}

function storyPage(c: Ctx, wk: Course3Week, name?: string) {
  title(c, wk.title, 'Lies Satz für Satz. Die Bögen zeigen die Silben. Jeden Tag ein bisschen flüssiger!', `Woche ${wk.n}`);
  let t = 160;
  for (const line of wk.story) {
    const l = fill(line, name);
    let size = 27;
    while (sentence(c, l, 0, 0, size, false) > CW) size -= 1;
    sentence(c, l, M, t, size);
    t += 50;
  }
  const bh = H - 70 - t;
  if (bh > 80) {
    roundRect(c, M, t, CW, bh, { color: LINE, dash: [4, 3], border: 0.8 });
    text(c, 'Male ein Bild zur Geschichte:', M + 12, t + 20, 11, { color: MUTED });
  }
  // Lesezähler
  text(c, 'So oft gelesen:', M, H - 46, 11, { color: MUTED });
  for (let k = 0; k < 5; k++) star(c, M + 110 + k * 30, H - 50, 10);
}

function questionsPage(c: Ctx, wk: Course3Week, name?: string) {
  title(c, 'Fragen zur Geschichte', 'Lies die Frage und die Antworten. Kreuze die richtige Antwort an. Wenn du nicht sicher bist, schau in der Geschichte nach!', `Woche ${wk.n}`);
  let t = 160;
  for (const q of wk.questions) {
    const qs = fill(q.q, name);
    roundRect(c, M, t, CW, 180, { color: LINE, border: 0.8 });
    let size = 26;
    while (sentence(c, qs, 0, 0, size, false) > CW - 30) size -= 1;
    sentence(c, qs, M + 14, t + 40, size);
    q.options.forEach((o, k) => {
      const os = fill(o, name);
      const ot = t + 82 + k * 32;
      box(c, M + 20, ot - 18, 20);
      sentence(c, os, M + 54, ot, 22);
    });
    t += 196;
  }
}

function writeLine(c: Ctx, model: string, x: number, baseTop: number, width: number, capH = 34) {
  lineature(c, x, baseTop, width, capH);
  const size = capH / CAP;
  c.page.drawText(model, { x: x + 8, y: H - baseTop, size, font: c.school, color: BLACK });
}

function writePage(c: Ctx, wk: Course3Week, name?: string) {
  const w = wk.write;
  title(c, 'Schreiben', w.name
    ? 'Dein Name: Mama oder Papa schreibt ihn vorne vor, du schreibst ihn daneben und darunter. Groß anfangen, dann klein weiter. Ein schöner Name reicht, du musst nicht alle Zeilen füllen.'
    : 'Sag das Wort, schwing die Silben, sprich jede Silbe langsam und schreib die Laute auf, die du hörst. Ein Bogen ist eine Silbe. Fehler sind erlaubt!', `Woche ${wk.n}`);
  let t = 150;
  if (w.name) {
    const nm = name ? plain(name) : '';
    for (let k = 0; k < 4; k++) { writeLine(c, k === 0 ? nm : '', M, t + 60, CW); t += 86; }
    t += 10;
    roundRect(c, M, t, CW, 150, { color: LINE, border: 0.8 });
    text(c, 'Für Mama und Papa: So halten wir den Stift', M + 12, t + 22, 12, { font: c.bold });
    bullets(c, [
      'Daumen und Zeigefinger halten den Stift, der Mittelfinger liegt darunter und stützt.',
      'Etwa zwei Finger breit über der Spitze greifen. Locker, nicht drücken.',
      'Die andere Hand hält das Blatt fest. Füße auf dem Boden, Rücken gerade.',
      'Vor dem Schreiben: Hände ausschütteln, Finger-Krabbeln, eine Schwungübung in die Luft.',
    ], t + 30, 10.8, CW - 24, M + 12);
    return;
  }
  if (w.pictures) {
    w.pictures.forEach(([ill, word], i) => {
      const rt = t + i * 112;
      roundRect(c, M, rt, CW, 100, { color: LINE, border: 0.8 });
      illustration(c, ill, M + 10, rt + 8, 84, 1.6);
      const syl = word.split('-').length;
      // Silbenbögen als Hilfe: so viele Bögen wie Silben
      for (let k = 0; k < syl; k++) c.page.drawSvgPath('M 0 0 Q 30 16 60 0', { x: M + 120 + k * 70, y: H - (rt + 24), borderColor: LINE, borderWidth: 1.6 });
      lineature(c, M + 110, rt + 80, CW - 130, 24);
    });
    t += w.pictures.length * 112 + 14;
  }
  if (w.digits) {
    text(c, 'Zahlen schreiben: Schreib die Zahlen von 1 bis 10 in die Zeile.', M, t + 8, 12, { font: c.bold });
    writeLine(c, '1 2 3', M, t + 60, CW);
    t += 84;
  }
  if (w.sentence) {
    const s = fill(w.sentence, name);
    text(c, w.pictures ? 'Und ein Satz: Schreib ihn ab.' : 'Ein ganzer Satz! Schreib ihn ab und mal ein Bild dazu.', M, t + 8, 12, { font: c.bold });
    sentence(c, s, M, t + 50, 30);
    writeLine(c, '', M, t + 120, CW);
    writeLine(c, '', M, t + 190, CW);
    t += 210;
    const bh = H - 80 - t;
    if (bh > 90) roundRect(c, M, t, CW, bh, { color: LINE, dash: [4, 3], border: 0.8 });
  }
  if (w.pictures) {
    text(c, `Zum Nachschauen für Mama: ${w.pictures.map(([, wd]) => plain(wd)).join(', ')}`, M, H - 46, 9.5, { color: MUTED });
  }
}

const PASS = [
  'Ich kenne alle Buchstaben und ihre Laute.',
  'Ich lese Wörter Silbe für Silbe.',
  'Ich lese lange Wörter wie Schokolade.',
  'Ich lese die 20 Blitzwörter schnell.',
  'Ich lese eine kurze Geschichte vor.',
  'Ich beantworte Fragen zu einer Geschichte.',
  'Ich schreibe meinen Namen.',
  'Ich schreibe kurze Wörter so, wie ich sie höre.',
  'Ich schreibe die Zahlen bis 10.',
  'Ich halte den Stift locker mit drei Fingern.',
];

function passPage(c: Ctx, name?: string) {
  title(c, name ? `${plain(name)}s Lese-Pass` : 'Mein Lese-Pass', 'Für alles, was du kannst, malst du einen Stern aus. Was noch nicht klappt, ist auch gut: Dafür ist die erste Klasse da.', 'Woche 24');
  PASS.forEach((it, i) => {
    const t = 160 + i * 52;
    star(c, M + 18, t - 6, 14);
    text(c, it, M + 46, t, 17, { font: c.school });
    hline(c, M, W - M, t + 18, { color: BAND });
  });
}

export function course3Pages(opts: Course3Options = {}): Page[] {
  const { name } = opts;
  const full = !opts.weeks?.length;
  const pages: Page[] = [];
  if (full) {
    pages.push({ label: 'Titel', draw: (c) => coverPage(c, name) });
    pages.push({ label: 'Anleitung', draw: guidePage });
  }
  for (const wk of COURSE3_WEEKS.filter((w) => full || opts.weeks!.includes(w.n))) {
    pages.push({ label: `Woche ${wk.n}`, draw: (c) => weekPlanPage(c, wk, name) });
    pages.push({ label: `Woche ${wk.n}`, draw: (c) => sightPage(c, wk) });
    pages.push({ label: `Woche ${wk.n}`, draw: (c) => storyPage(c, wk, name) });
    pages.push({ label: `Woche ${wk.n}`, draw: (c) => questionsPage(c, wk, name) });
    pages.push({ label: `Woche ${wk.n}`, draw: (c) => writePage(c, wk, name) });
  }
  if (full) pages.push({ label: 'Lese-Pass', draw: (c) => passPage(c, name) });
  return pages;
}

export async function renderCourse3(fonts: WorksheetFonts, opts: Course3Options = {}): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  doc.setTitle(COURSE3_TITLE);
  doc.setLanguage('de-DE');
  const [regular, bold, school] = await Promise.all([
    doc.embedFont(fonts.regular, { subset: true }),
    doc.embedFont(fonts.bold, { subset: true }),
    doc.embedFont(fonts.school, { subset: true }),
  ]);
  const pages = course3Pages(opts);
  pages.forEach((p, i) => {
    const page = doc.addPage([W, H]);
    const c: Ctx = { page, regular, bold, school };
    p.draw(c);
    text(c, `${COURSE3_TITLE} (Silbenkurs Teil 3) · ${p.label}`, M, H - 22, 8.5, { color: MUTED });
    text(c, `Seite ${i + 1} von ${pages.length}`, W - M, H - 22, 8.5, { color: MUTED, align: 'right' });
  });
  return doc.save();
}

export { ALL as COURSE3_KNOWN };
