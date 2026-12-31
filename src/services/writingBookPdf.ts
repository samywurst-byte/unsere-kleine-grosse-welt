import fontkit from '@pdf-lib/fontkit';
import { LineCapStyle, PDFDocument, rgb } from 'pdf-lib';
import { LOWER, UPPER, WRITE_GAMES, type LetterStroke, type Pt } from '../data/letterStrokes';
import { soundAnimal } from '../data/syllableMethod';
import { LETTERS } from '../data/readingCurriculum';
import { plain } from './reading';
import { ALL_WEEKS } from './syllableCourse';
import { bullets, title } from './syllableCoursePdf';
import { BAND, BLACK, CW, H, LINE, M, MUTED, W, WHITE, Y, box, colorWord, hline, lineature, paragraph, roundRect, text, type Ctx, type WorksheetFonts } from './worksheetPdf';

/**
 * Heft „Schreiben ohne Nachspuren“: zu jedem Buchstaben aus dem Silbenkurs eine Seite mit Startpunkt,
 * Strichreihenfolge und Pfeilen (groß und klein), einem Wort zum Legen und einer Spielidee ohne Stift.
 * Regel: an jedem Lerntag drei schöne Buchstaben, meist an der Tafel, einmal pro Woche auf Papier.
 */

export const WRITING_TITLE = 'Schreiben ohne Nachspuren';

export interface WritingLetter { upper: string; lower: string; week: number; animal: string; word?: string }

/** Einzelbuchstaben in der Reihenfolge des Silbenkurses (Doppellaute bringen keine neue Buchstabenform). */
export function writingLetters(): WritingLetter[] {
  const out: WritingLetter[] = [];
  for (const wk of ALL_WEEKS) {
    for (const l of wk.letters) {
      const upper = l === 'QU' ? 'Q' : l;
      if (upper.length > 1 || upper === 'ß' && out.some((x) => x.lower === 'ß')) continue;
      const lower = upper === 'ß' ? 'ß' : upper.toLowerCase();
      const info = LETTERS.find((x) => x.upper === l)!;
      const pool = ALL_WEEKS.filter((w) => w.n >= wk.n).flatMap((w) => w.words.map((x) => x.w));
      const word = pool.find((x) => plain(x).toLowerCase().includes(lower));
      out.push({ upper: upper === 'ß' ? '' : upper, lower, week: wk.n, animal: soundAnimal(l, info.word).animal, word });
    }
  }
  return out;
}

type Page = { label: string; draw: (c: Ctx) => void };
const GREY = rgb(0.78, 0.78, 0.78);

/** Punkt auf dem Strich bei Anteil f der Länge und die Richtung dort. */
function along(s: Pt[], f: number): { p: Pt; dx: number; dy: number } {
  const seg = s.slice(1).map((q, i) => Math.hypot(q[0] - s[i][0], q[1] - s[i][1]));
  const total = seg.reduce((a, b) => a + b, 0);
  let want = total * f;
  for (let i = 0; i < seg.length; i++) {
    if (want <= seg[i] || i === seg.length - 1) {
      const t = seg[i] ? Math.min(1, want / seg[i]) : 0;
      const a = s[i]; const b = s[i + 1];
      return { p: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], dx: (b[0] - a[0]) / (seg[i] || 1), dy: (b[1] - a[1]) / (seg[i] || 1) };
    }
    want -= seg[i];
  }
  return { p: s[0], dx: 1, dy: 0 };
}

/** Buchstabe mit Schreibweg: graue Spur, schwarze Pfeile, nummerierte Startpunkte. Ursprung (ox, oy) = Oberlinie links, k = Maßstab. */
function drawGuide(c: Ctx, strokes: LetterStroke[], ox: number, oy: number, k: number) {
  const width = Math.max(14, 30 * k * 0.5);
  for (const s of strokes) {
    if (s.length === 1) c.page.drawCircle({ x: ox + s[0][0] * k, y: Y(oy + s[0][1] * k), size: width * 0.6, color: GREY });
    else s.slice(1).forEach((q, i) => c.page.drawLine({
      start: { x: ox + s[i][0] * k, y: Y(oy + s[i][1] * k) }, end: { x: ox + q[0] * k, y: Y(oy + q[1] * k) },
      thickness: width, color: GREY, lineCap: LineCapStyle.Round,
    }));
  }
  // Pfeile auf der Spur
  strokes.forEach((s) => {
    if (s.length < 2) return;
    const spots: { p: Pt; dx: number; dy: number }[] = [];
    if (s.length > 8) for (const f of [0.3, 0.7]) spots.push(along(s, f));
    else s.slice(1).forEach((q, i) => {
      const len = Math.hypot(q[0] - s[i][0], q[1] - s[i][1]);
      if (len >= 25) spots.push(along([s[i], q], 0.55));
    });
    for (const { p, dx, dy } of spots) {
      const cx = ox + p[0] * k; const cy = oy + p[1] * k;
      const a = 9; const b = 6;
      const tip: Pt = [cx + dx * a, cy + dy * a];
      const l: Pt = [cx - dx * a * 0.6 - dy * b, cy - dy * a * 0.6 + dx * b];
      const r: Pt = [cx - dx * a * 0.6 + dy * b, cy - dy * a * 0.6 - dx * b];
      c.page.drawSvgPath(`M ${tip[0]} ${tip[1]} L ${l[0]} ${l[1]} L ${r[0]} ${r[1]} Z`, { x: 0, y: H, color: BLACK });
    }
  });
  // Startpunkte mit Nummer
  strokes.forEach((s, i) => {
    let [x, y] = s[0];
    // Beginnen zwei Striche am selben Punkt, rückt die spätere Nummer ein Stück in ihre Schreibrichtung.
    if (s.length > 1 && strokes.slice(0, i).some((o) => Math.hypot(o[0][0] - x, o[0][1] - y) < 8)) {
      const { dx, dy } = along(s, 0);
      x += dx * 14; y += dy * 14;
    }
    const cx = ox + x * k; const cy = oy + y * k;
    c.page.drawCircle({ x: cx, y: Y(cy), size: 10, color: BLACK });
    text(c, String(i + 1), cx, cy + 4.5, 12, { font: c.bold, align: 'center', color: WHITE });
  });
}

function bounds(strokes: LetterStroke[]) {
  const xs = strokes.flat().map((p) => p[0]);
  return { min: Math.min(...xs), max: Math.max(...xs) };
}

function guideLines(c: Ctx, x: number, w: number, oy: number, k: number) {
  c.page.drawRectangle({ x, y: Y(oy + 100 * k), width: w, height: 55 * k, color: BAND });
  [0, 45, 100, 145].forEach((ly) => hline(c, x, x + w, oy + ly * k, { color: LINE, thickness: ly === 100 ? 1 : 0.5, dash: ly === 45 ? [3, 2] : undefined }));
}

// ------------------------------------------------------------- Seiten

function coverPage(c: Ctx, name?: string) {
  roundRect(c, M - 10, 40, CW + 20, H - 90, { r: 18, color: LINE, border: 1.2 });
  text(c, WRITING_TITLE, W / 2, 140, 32, { font: c.bold, align: 'center' });
  text(c, 'Drei schöne Buchstaben am Tag · Tafel, Kreide, Sand und einmal pro Woche Papier', W / 2, 172, 12, { align: 'center' });
  const k = 1.5;
  drawGuide(c, UPPER.M, M + 90, 230, k);
  drawGuide(c, LOWER.m, M + 290, 230, k);
  text(c, name ? `für ${name}` : 'für', W / 2 - (name ? 0 : 120), 560, 30, { font: c.school, align: name ? 'center' : 'left' });
  if (!name) hline(c, W / 2 - 60, W / 2 + 140, 564, { color: LINE });
  bullets(c, [
    'zu jedem Buchstaben aus dem Silbenkurs: Startpunkt, Reihenfolge und Richtung, groß und klein',
    'ein Wort zum Legen mit Buchstabenkarten und eine Spielidee ohne Stift',
    'Buchstabenkarten zum Ausschneiden und das Freitagsblatt für die besonderen Stifte',
  ], 620, 11, CW - 40, M + 20);
}

function guidePage(c: Ctx) {
  let t = title(c, 'Für Mama und Papa: So geht es');
  t = paragraph(c, 'Nachspuren ist langweilig und muss nicht sein. Wichtig ist, dass jeder Buchstabe von Anfang an mit der richtigen Bewegung geschrieben wird: am richtigen Punkt anfangen, in die richtige Richtung, in der richtigen Reihenfolge. Falsch eingeübte Bewegungen lassen sich später schwer umlernen, eine schöne Reihe dagegen braucht es nicht.', M, t + 6, 11.5, CW) + 14;
  text(c, 'Die Regel: drei schöne Buchstaben pro Lerntag', M, t, 13.5, { font: c.bold });
  t = bullets(c, [
    'Etwa zwei Minuten, dann ist Schluss. Gemacht wird es aber jeden Lerntag, das gehört dazu wie das Zähneputzen.',
    'Welche drei? Der neue Buchstabe der Woche und zwei alte nach Wahl. Das Kind sucht auch aus, womit: Kreide, Pinsel, Finger im Sand.',
    'Montag bis Donnerstag: Tafel, Hof, Sand, Rasierschaum, Rücken. Freitag ist Papier-Tag mit den besonderen Stiften (Filzstifte oder dicke Buntstifte) auf dem Freitagsblatt.',
    'Erst groß, dann kleiner: Große Bewegungen aus dem Arm sind leichter als kleine aus den Fingern.',
  ], t + 4, 11) + 12;
  text(c, 'So liest man die Buchstabenseite', M, t, 13.5, { font: c.bold });
  t = bullets(c, [
    'Der schwarze Punkt mit der 1 ist der Start. Die Pfeile zeigen die Richtung. Gibt es eine 2, geht der Stift hoch und setzt dort neu an.',
    'Mama zeigt den Buchstaben einmal an der Tafel vor und spricht die Bewegung mit: „Oben anfangen, runter, hoch, Bogen.“ Dann schreibt das Kind.',
    'Die vier Linien: Kleine Buchstaben wohnen im grauen Band, große und lange stoßen oben an, g, j, p, q, y hängen nach unten.',
    'Die Schule zeigt manche Buchstaben leicht anders (zum Beispiel M oder t). Dann macht es so wie die Schule.',
  ], t + 4, 11) + 12;
  text(c, 'Wörter bauen ohne Stift', M, t, 13.5, { font: c.bold });
  t = bullets(c, [
    'Mit den Buchstabenkarten: Mama sagt ein Wort, das Kind spricht es langsam und legt es. So lernt es Rechtschreiben, und die Hand hat Pause.',
    'Jede Buchstabenseite nennt ein Wort zum Legen. Fehler sind Hinweise: Einfach zusammen noch einmal langsam sprechen.',
  ], t + 4, 11) + 12;
  text(c, 'Der Stift', M, t, 13.5, { font: c.bold });
  paragraph(c, 'Locker mit drei Fingern halten (Daumen und Zeigefinger halten, der Mittelfinger stützt). Ab Mai oder Juni darf der Stift öfter dran, am liebsten mit echtem Grund: Name aufs Bild, Ei auf den Einkaufszettel, ein Schild für die Kinderfirma. Tut die Hand schnell weh oder bleibt es sehr mühsam, das im Sommer bei Kita oder Kinderarzt ansprechen.', M, t + 18, 11, CW);
}

function overviewPage(c: Ctx, letters: WritingLetter[]) {
  let t = title(c, 'Welcher Buchstabe wann?', 'Der neue Buchstabe kommt in derselben Woche wie im Silbenkurs. In den Wochen mit Doppellauten (ei, au, sch, ...) gibt es keine neue Form: Dann einfach die Lieblingsbuchstaben schreiben.');
  t += 16;
  const weeks = [...new Set(letters.map((l) => l.week))];
  for (const wk of weeks) {
    const ls = letters.filter((l) => l.week === wk);
    const course = ALL_WEEKS.find((w) => w.n === wk)!;
    text(c, `Woche ${wk}`, M, t, 12, { font: c.bold });
    text(c, ls.map((l) => `${l.upper} ${l.lower}`.trim()).join('    '), M + 80, t + 1, 18, { font: c.school });
    text(c, course.title, M + 300, t, 10.5, { color: MUTED });
    hline(c, M, W - M, t + 9, { color: BAND });
    t += 28;
  }
}

function tilesPage(c: Ctx, part: number) {
  title(c, 'Buchstabenkarten zum Wörterbauen', part === 1 ? 'Ausschneiden und in einer Dose sammeln. Nur die Buchstaben nehmen, die schon dran waren. Mama sagt ein Wort, das Kind legt es.' : 'Zweiter Teil der Karten.', `Karten ${part}`);
  const all = 'a a a e e e e i i i o o o u u u m m n n n r r s s s t t t l l h h d d w f p k b g z ä ö ü j v ß x c q ch ch sch ei au'.split(' ');
  const per = 40;
  const tiles = all.slice((part - 1) * per, part * per);
  const cols = 5; const cw = CW / cols; const ch = 78; const top = 140;
  tiles.forEach((s, i) => {
    const x = M + (i % cols) * cw; const t = top + Math.floor(i / cols) * ch;
    c.page.drawRectangle({ x, y: Y(t + ch), width: cw, height: ch, borderColor: LINE, borderWidth: 0.8, borderDashArray: [5, 4] });
    const vowel = /^(a|e|i|o|u|ä|ö|ü|ei|au)$/.test(s);
    c.page.drawText(s, { x: x + cw / 2 - c.school.widthOfTextAtSize(s, 46) / 2, y: Y(t + ch * 0.68), size: 46, font: c.school, color: vowel ? rgb(0.84, 0.1, 0.12) : BLACK });
  });
  if (part === 1) text(c, 'Rot: die Silbenmacher. Ohne sie geht kein Wort.', M, top + Math.ceil(tiles.length / cols) * ch + 26, 11, { color: MUTED });
}

function letterPage(c: Ctx, l: WritingLetter, i: number) {
  const heading = l.upper ? `${l.upper} ${l.lower} wie ${l.animal}` : `${l.lower} wie ${l.animal}`;
  title(c, heading, 'Mama zeigt einmal vor und spricht mit. Dann schreibst du drei schöne: an die Tafel, in den Sand oder in die Luft.', `Woche ${l.week}`);
  const top = 130; const bh = 300;
  const k = 1.7;
  const oy = top + 50;
  const cards: [string, LetterStroke[] | undefined][] = l.upper ? [['groß', UPPER[l.upper]], ['klein', LOWER[l.lower]]] : [['', LOWER[l.lower]]];
  const cw = CW / cards.length;
  cards.forEach(([label, strokes], j) => {
    const x = M + j * cw;
    roundRect(c, x + 4, top, cw - 8, bh, { color: LINE, border: 0.8 });
    if (label) text(c, label, x + 16, top + 20, 10, { color: MUTED });
    guideLines(c, x + 14, cw - 28, oy, k);
    if (!strokes) return;
    const b = bounds(strokes);
    const ox = x + cw / 2 - ((b.min + b.max) / 2) * k;
    drawGuide(c, strokes, ox, oy, k);
  });
  let t = top + bh + 30;
  if (l.word) {
    text(c, 'Wort zum Legen', M, t, 13, { font: c.bold });
    text(c, '(mit den Buchstabenkarten, Mama sagt es langsam vor)', M + 116, t, 10.5, { color: MUTED });
    colorWord(c, l.word, M, t + 56, 44);
    t += 86;
  }
  const g = WRITE_GAMES[i % WRITE_GAMES.length];
  const gt = t;
  text(c, `Spielidee: ${g.title}`, M + 12, t + 22, 12.5, { font: c.bold });
  t = paragraph(c, g.how, M + 12, t + 40, 11, CW - 24) + 6;
  roundRect(c, M, gt, CW, t - gt, { color: LINE, border: 0.8 });
  t += 30;
  text(c, 'Papier-Tag: deine drei schönsten mit dem Lieblingsstift', M, t, 11.5, { font: c.bold });
  lineature(c, M, Math.min(t + 64, H - 70), CW, 34);
}

function fridayPage(c: Ctx) {
  title(c, 'Freitagsblatt', 'Papier-Tag! Such dir deine besonderen Stifte aus. Schreib drei Buchstaben, die du diese Woche an der Tafel geübt hast, so schön du kannst. Mehr nicht. Danach darfst du ein Wort legen oder schreiben, wenn du magst. (Diese Seite mehrmals drucken.)');
  text(c, 'Datum:', M, 160, 11, { color: MUTED });
  hline(c, M + 46, M + 200, 162, { color: LINE });
  for (let r = 0; r < 4; r++) lineature(c, M, 260 + r * 110, CW, 40);
  box(c, W - M - 30, 150, 20);
  text(c, 'geschafft', W - M - 40, 165, 10, { color: MUTED, align: 'right' });
}

export function writingPages(opts: { name?: string } = {}): Page[] {
  const letters = writingLetters();
  return [
    { label: 'Titel', draw: (c) => coverPage(c, opts.name) },
    { label: 'Anleitung', draw: guidePage },
    { label: 'Überblick', draw: (c) => overviewPage(c, letters) },
    { label: 'Buchstabenkarten', draw: (c) => tilesPage(c, 1) },
    { label: 'Buchstabenkarten', draw: (c) => tilesPage(c, 2) },
    { label: 'Freitagsblatt', draw: fridayPage },
    ...letters.map((l, i): Page => ({ label: `Woche ${l.week}`, draw: (c) => letterPage(c, l, i) })),
  ];
}

export async function renderWritingBook(fonts: WorksheetFonts, opts: { name?: string } = {}): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  doc.setTitle(WRITING_TITLE);
  doc.setLanguage('de-DE');
  const [regular, bold, school] = await Promise.all([
    doc.embedFont(fonts.regular, { subset: true }),
    doc.embedFont(fonts.bold, { subset: true }),
    doc.embedFont(fonts.school, { subset: true }),
  ]);
  const pages = writingPages(opts);
  pages.forEach((p, i) => {
    const page = doc.addPage([W, H]);
    const c: Ctx = { page, regular, bold, school };
    p.draw(c);
    text(c, `${WRITING_TITLE} · ${p.label}`, M, H - 22, 8.5, { color: MUTED });
    text(c, `Seite ${i + 1} von ${pages.length}`, W - M, H - 22, 8.5, { color: MUTED, align: 'right' });
  });
  return doc.save();
}
