import fontkit from '@pdf-lib/fontkit';
import { PDFDocument } from 'pdf-lib';
import { format, parseISO } from 'date-fns';
import { de } from 'date-fns/locale';
import { MATH_WEEKS } from '../data/mathCourse';
import { COURSE3_WEEKS } from '../data/readingCourse3';
import { PLAN_MONTHS, PLAN_WEEKS, readingFor, SUMMER_BOX, type PlanWeek } from '../data/schoolStartPlan';
import { plain } from './reading';
import { ALL_WEEKS } from './syllableCourse';
import { bullets, title } from './syllableCoursePdf';
import { BAND, CW, H, LINE, M, MUTED, W, box, hline, paragraph, roundRect, star, text, type Ctx, type WorksheetFonts } from './worksheetPdf';

/** Elternheft „Schulstart-Plan 2027“: Kalender, Monatsseiten mit Kann-ich-Listen und Übergangsschritten, Ferienkiste, Morgenplan. */

export const PLAN_TITLE = 'Schulstart-Plan 2027';

type Page = { label: string; draw: (c: Ctx) => void };

const d = (iso: string, f = 'd. MMM') => format(parseISO(iso), f, { locale: de });

function readingLabel(n: number): string {
  const r = readingFor(n);
  if (!r.week) return r.pack;
  const t = r.week <= 19 ? ALL_WEEKS.find((w) => w.n === r.week)?.title : COURSE3_WEEKS.find((w) => w.n === r.week)?.title;
  return `${r.pack.replace('Silbenkurs ', '')}, Woche ${r.week}: ${t}`;
}

function readingGoal(n: number): string | undefined {
  const r = readingFor(n);
  if (!r.week) return undefined;
  if (r.week <= 19) { const g = ALL_WEEKS.find((w) => w.n === r.week)?.goals ?? []; return g[g.length - 1] && plain(g[g.length - 1]); }
  const wk = COURSE3_WEEKS.find((w) => w.n === r.week)!;
  return `die Geschichte „${wk.title}“ mit wenig Hilfe vorlesen`;
}

function coverPage(c: Ctx, name?: string) {
  roundRect(c, M - 10, 40, CW + 20, H - 90, { r: 18, color: LINE, border: 1.2 });
  text(c, PLAN_TITLE, W / 2, 140, 36, { font: c.bold, align: 'center' });
  text(c, 'Lesen, Schreiben und Rechnen von Januar bis zur Einschulung', W / 2, 176, 14, { align: 'center' });
  text(c, name ? `für ${name}` : 'für', W / 2 - (name ? 0 : 120), 300, 34, { font: c.school, align: name ? 'center' : 'left' });
  if (!name) hline(c, W / 2 - 60, W / 2 + 140, 304, { color: LINE });
  const steps = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep'];
  const sw = CW / steps.length;
  steps.forEach((s, i) => {
    const x = M + i * sw + sw / 2;
    if (i < steps.length - 1) hline(c, x, x + sw, 420, { thickness: 3, color: LINE });
    c.page.drawCircle({ x, y: H - 420, size: 14, borderColor: LINE, borderWidth: 2 });
    text(c, s, x, 456, 11, { font: c.bold, align: 'center' });
  });
  star(c, M + 8.5 * sw, 420, 12);
  text(c, 'Einschulung', M + 8.5 * sw, 474, 9, { align: 'center', color: MUTED });
  let t = 540;
  text(c, 'Dazu gehören vier Druckpakete', M + 20, t, 13, { font: c.bold });
  t = bullets(c, [
    'Silbenkurs Teil 1: Silben lesen lernen in 30 Tagen (Januar, Februar)',
    'Silbenkurs Teil 2: Alle Buchstaben lesen (Februar bis Juni)',
    'Silbenkurs Teil 3: Sätze, Geschichten und der Stift (Juni, Juli)',
    'Rechnen bis zum Schulstart (Januar bis Juli)',
  ], t + 4, 11.5, CW - 40, M + 20);
}

function aboutPage(c: Ctx) {
  let t = title(c, 'So ist der Plan gebaut');
  t = paragraph(c, 'Ziel ist nicht, die erste Klasse vorwegzunehmen. Ziel ist, dass der Stoff vertraut ist, wenn die Schule beginnt: Buchstaben, Silben, kleine Geschichten, Zahlen bis 20, Plus und Minus. Dann bleibt Kraft für alles andere, was neu ist: der Weg, das Gebäude, die Klasse, die Lehrerin, der Tagesablauf.', M, t + 6, 11.5, CW) + 14;
  text(c, 'Eine normale Woche', M, t, 13.5, { font: c.bold });
  t = bullets(c, [
    'Lesen: Montag bis Freitag je etwa 10 Minuten nach dem Wochenplan im Silbenkurs.',
    'Rechnen: Montag, Mittwoch und Freitag je etwa 10 Minuten, nicht direkt nach dem Lesen.',
    'Wochenende frei. Vorlesen jeden Tag, so viel ihr mögt: Das zählt mehr als jedes Blatt.',
    'Ferienwochen sind Pausen. Wenn ihr lieber durchmacht, rückt alles eine Woche nach vorn und am Ende bleibt mehr Puffer.',
  ], t + 4, 11) + 12;
  text(c, 'Wenn es hakt', M, t, 13.5, { font: c.bold });
  t = bullets(c, [
    'Eine Woche wiederholen ist kein Rückschritt. Die zwei Pufferwochen im Juli fangen das auf.',
    'Freiwillig sind: Rechnen über die 10 (Lernwochen 21, 22) und die seltenen Buchstaben (ß, Qu, X). Das macht die Schule ausführlich.',
    'Lieber kurz und fröhlich als lang und zäh. Wer müde, hungrig oder aufgedreht ist, lernt nichts. Dann lieber nur vorlesen.',
  ], t + 4, 11) + 12;
  text(c, 'Drucken', M, t, 13.5, { font: c.bold });
  t = bullets(c, [
    'Material am Anfang (Rechenkurs: Punktekarten, Zahlenkarten, Zehnerfeld) einmal drucken und in einer Kiste sammeln.',
    'Dann wochenweise drucken: Die Seiten jeder Woche stehen in den Paketen hintereinander, die Fußzeile nennt die Woche.',
    'Bunt lohnt sich wegen der blauen und roten Silben, schwarzweiß geht auch.',
  ], t + 4, 11) + 12;
  text(c, 'Worauf der Plan sich stützt', M, t, 13.5, { font: c.bold });
  bullets(c, [
    'Inhalte: Bildungsplan Baden-Württemberg 2016, Deutsch und Mathematik Klasse 1/2. Ferien: KMK-Ferienkalender 2027.',
    'Lesen: Silbenmethode mit Lautgebärden; Merkbilder im Buchstaben (Ehri, Deffner und Wilce 1984; Shmidman und Ehri 2010); wiederholtes Lesen für Leseflüssigkeit (National Reading Panel 2000). Kein Lese-Lehrgang ist nachweislich allen anderen überlegen, Struktur hilft aber besonders Kindern, denen Neues schwerfällt (Mercator-Institut, Faktencheck 2018).',
    'Rechnen: Mengen strukturiert erfassen statt zählen, Zerlegen als Grundlage (u. a. Krajewski; Gaidoschik zum verfestigten zählenden Rechnen).',
  ], t + 4, 10.5);
}

function calendarPage(c: Ctx, weeks: PlanWeek[], part: number) {
  let t = title(c, part === 1 ? 'Der Kalender: Januar bis April' : 'Der Kalender: Mai bis September', 'Lesen fünfmal, Rechnen dreimal pro Woche. Abhaken, was geschafft ist.');
  t += 16;
  const cols = [M, M + 22, M + 92, M + 330];
  ['', 'Woche ab', 'Lesen', 'Rechnen'].forEach((h, i) => text(c, h, cols[i], t, 10.5, { font: c.bold }));
  hline(c, M, W - M, t + 6, { color: LINE });
  t += 24;
  for (const wk of weeks) {
    const rowH = 28;
    if (wk.kind !== 'learn') {
      c.page.drawRectangle({ x: M, y: H - (t + 9), width: CW, height: rowH - 6, color: BAND });
      text(c, d(wk.monday), cols[1], t + 4, 10.5, { font: c.bold });
      text(c, wk.note ?? '', cols[2], t + 4, 10.5, { color: MUTED });
    } else {
      box(c, cols[0], t - 7, 12);
      text(c, d(wk.monday), cols[1], t + 4, 10.5, { font: c.bold });
      let rl = readingLabel(wk.learn!);
      let size = 9.5;
      while (c.regular.widthOfTextAtSize(rl, size) > cols[3] - cols[2] - 8 && size > 7.5) size -= 0.25;
      if (c.regular.widthOfTextAtSize(rl, size) > cols[3] - cols[2] - 8) rl = rl.slice(0, 48) + '…';
      text(c, rl, cols[2], t + 4, size);
      const mw = MATH_WEEKS[wk.learn! - 1];
      let ms = 9.5;
      const ml = `${mw.n}: ${mw.title}`;
      while (c.regular.widthOfTextAtSize(ml, ms) > W - M - cols[3] && ms > 7.5) ms -= 0.25;
      text(c, ml, cols[3], t + 4, ms);
    }
    hline(c, M, W - M, t + 13, { color: BAND });
    t += rowH;
  }
  if (part === 2) {
    t += 10;
    roundRect(c, M, t, CW, 44, { color: LINE, border: 1 });
    star(c, M + 22, t + 22, 10);
    text(c, 'Montag, 13. September: Die Schule beginnt (Einschulungsfeier oft am Samstag davor oder danach).', M + 44, t + 26, 10.5, { font: c.bold });
  }
}

function monthPage(c: Ctx, m: (typeof PLAN_MONTHS)[number], name?: string) {
  let t = title(c, m.name, m.focus, 'Monat');
  t += 16;
  const weeks = PLAN_WEEKS.filter((w) => parseISO(w.monday).getMonth() + 1 === m.month);
  text(c, 'Die Wochen', M, t, 13, { font: c.bold });
  t += 8;
  for (const wk of weeks) {
    t += 22;
    text(c, d(wk.monday), M, t, 10.5, { font: c.bold });
    if (wk.kind === 'learn') {
      text(c, `Lesen: ${readingLabel(wk.learn!)}`, M + 60, t, 10);
      t += 15;
      text(c, `Rechnen: Lernwoche ${wk.learn}, ${MATH_WEEKS[wk.learn! - 1].title}`, M + 60, t, 10, { color: MUTED });
    } else text(c, wk.note ?? '', M + 60, t, 10, { color: MUTED });
  }
  t += 32;
  const learn = weeks.filter((w) => w.kind === 'learn').map((w) => w.learn!);
  const can = [
    ...learn.map(readingGoal).filter((g): g is string => !!g),
    ...learn.map((n) => MATH_WEEKS[n - 1].goals[0]),
  ].filter((g, i, all) => all.indexOf(g) === i);
  if (can.length) {
    text(c, `Am Ende des Monats kann ${name ?? 'das Kind'} …`, M, t, 13, { font: c.bold });
    t += 6;
    for (const g of can) {
      t += 22;
      star(c, M + 8, t - 4, 7);
      text(c, g, M + 24, t, 10.8);
    }
    t += 30;
  } else if (m.month === 8) {
    text(c, 'Im August kommt nichts Neues', M, t, 13, { font: c.bold });
    t = paragraph(c, 'Die Ferienkiste (nächste Seite) hält alles warm: dreimal pro Woche 10 Minuten Lieblingsspiele, dazu Vorlesen. Was im Mathe-Pass und Lese-Pass noch keinen Stern hat, kommt hier spielerisch dran.', M, t + 18, 11, CW) + 22;
  }
  const top = t;
  text(c, 'Den Übergang vorbereiten', M + 12, t + 22, 13, { font: c.bold });
  t += 30;
  for (const s of m.transition) {
    box(c, M + 12, t + 2, 12);
    t = paragraph(c, s, M + 32, t + 12, 10.8, CW - 48) + 6;
  }
  roundRect(c, M, top, CW, t - top + 6, { color: LINE, border: 0.8 });
}

function summerPage(c: Ctx) {
  let t = title(c, 'Die Ferienkiste: August und Anfang September', 'In die Kiste kommt: Würfel, Zahlenkarten, Spielgeld, Lernuhr, Zehnerfeld, Silbenkarten, Blitzwörter und die Geschichten aus Teil 3. Dreimal pro Woche 10 Minuten, im Urlaub gern auch gar nicht.');
  t += 14;
  for (const day of SUMMER_BOX) {
    text(c, day.day, M, t + 4, 13, { font: c.bold });
    t = bullets(c, day.ideas, t + 8, 11) + 14;
  }
  t += 4;
  text(c, 'Die letzten zwei Wochen vor der Schule', M, t, 13, { font: c.bold });
  bullets(c, [
    'Morgen-Plan (nächste Seite) aufhängen und den Schulmorgen einmal pro Tag durchspielen, mit Wecker, Frühstück und Losgehen.',
    'Den Schulweg zur echten Uhrzeit gehen. Wo stellen wir uns morgens hin? Wo holen wir dich ab?',
    'Wer mag, packt den Ranzen probeweise: Was kommt hinein? Wo ist das Pausenbrot?',
    'Über den ersten Tag reden, ohne ihn größer zu machen, als er ist: Was passiert, wer ist da, wann geht es nach Hause?',
    'Nach der Schule: Die ersten Wochen nachmittags Ruhe einplanen. Fragen dürfen bis zum Abendessen warten.',
  ], t + 4, 11);
}

function morningPage(c: Ctx, name?: string) {
  title(c, name ? `${name}s Schulmorgen` : 'Mein Schulmorgen', 'Male in jedes Feld, was du machst, oder klebt ein Foto hinein. Jeden Morgen wird abgehakt, was geschafft ist. So weißt du immer, was als Nächstes kommt.');
  const steps = ['Aufstehen', 'Anziehen', 'Frühstücken', 'Zähne putzen', 'Ranzen und Brotdose', 'Schuhe und Jacke', 'Losgehen', 'Schule!'];
  const cols = 2; const cw = CW / cols; const ch = 150; const top = 150;
  steps.forEach((s, i) => {
    const x = M + (i % cols) * cw; const t = top + Math.floor(i / cols) * ch;
    roundRect(c, x + 6, t, cw - 12, ch - 14, { color: LINE, border: 1 });
    text(c, `${i + 1}`, x + 22, t + 28, 22, { font: c.bold });
    text(c, s, x + 48, t + 26, 15, { font: c.school });
    box(c, x + cw - 40, t + 12, 20);
  });
}

export function planPages(opts: { name?: string } = {}): Page[] {
  const { name } = opts;
  const first = PLAN_WEEKS.filter((w) => w.monday < '2027-05-01');
  const second = PLAN_WEEKS.filter((w) => w.monday >= '2027-05-01');
  return [
    { label: 'Titel', draw: (c) => coverPage(c, name) },
    { label: 'So ist der Plan gebaut', draw: aboutPage },
    { label: 'Kalender', draw: (c) => calendarPage(c, first, 1) },
    { label: 'Kalender', draw: (c) => calendarPage(c, second, 2) },
    ...PLAN_MONTHS.map((m): Page => ({ label: m.name, draw: (c) => monthPage(c, m, name) })),
    { label: 'Ferienkiste', draw: summerPage },
    { label: 'Morgenplan', draw: (c) => morningPage(c, name) },
  ];
}

export async function renderPlan(fonts: WorksheetFonts, opts: { name?: string } = {}): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  doc.setTitle(PLAN_TITLE);
  doc.setLanguage('de-DE');
  const [regular, bold, school] = await Promise.all([
    doc.embedFont(fonts.regular, { subset: true }),
    doc.embedFont(fonts.bold, { subset: true }),
    doc.embedFont(fonts.school, { subset: true }),
  ]);
  const pages = planPages(opts);
  pages.forEach((p, i) => {
    const page = doc.addPage([W, H]);
    const c: Ctx = { page, regular, bold, school };
    p.draw(c);
    text(c, `${PLAN_TITLE} · ${p.label}`, M, H - 22, 8.5, { color: MUTED });
    text(c, `Seite ${i + 1} von ${pages.length}`, W - M, H - 22, 8.5, { color: MUTED, align: 'right' });
  });
  return doc.save();
}
