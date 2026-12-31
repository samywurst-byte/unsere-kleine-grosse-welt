import { COURSE_QUESTIONS, COURSE_STORY, COURSE_WEEKS, type CourseQuestion, type CourseStory, type CourseWeek, type CourseWord } from '../data/syllableCourse';
import { COURSE2_WEEKS } from '../data/syllableCourse2';
import { canRead } from './projects';
import { plain } from './reading';
import { openSyllables, syllableCards, syllableCarpet, type SyllableCard } from './syllables';
import { seededRandom } from './learningPack';

/**
 * Silbenkurs „Silben lesen lernen in 30 Tagen“: plant die Inhalte jeder Woche (rein und deterministisch).
 * Gezeichnet wird in syllableCoursePdf.ts.
 */

type Rnd = () => number;

/** Beide Teile hintereinander: Teil 1 Wochen 1 bis 6, Teil 2 Wochen 7 bis 19. */
export const ALL_WEEKS: CourseWeek[] = [...COURSE_WEEKS, ...COURSE2_WEEKS];

export type CoursePart = 1 | 2;
export const partWeeks = (part: CoursePart): CourseWeek[] => (part === 1 ? COURSE_WEEKS : COURSE2_WEEKS);
export const LAST_WEEK_OF_PART: Record<CoursePart, number> = { 1: 6, 2: 19 };

function shuffle<T>(items: T[], rnd: Rnd): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Laute, die bis einschließlich Woche n eingeführt sind. */
export function knownUntil(n: number): string[] {
  return ALL_WEEKS.filter((w) => w.n <= n).flatMap((w) => w.letters);
}

/** Alle Wörter bis einschließlich Woche n (für Memory und den Silbenweg der letzten Woche). */
export function wordsUntil(n: number): CourseWord[] {
  const seen = new Set<string>();
  return ALL_WEEKS.filter((w) => w.n <= n).flatMap((w) => w.words).filter((w) => !seen.has(w.w) && !!seen.add(w.w));
}

/** Kleine Wörter, die Eltern mitlesen dürfen, auch wenn ihr Laut (EI) noch nicht dran war. */
export const HELPER_WORDS = ['ein'];

/** Fragen und Geschichte einer Lesefest-Woche (Woche 6 aus Teil 1, sonst aus der Woche selbst). */
export function weekQuestions(n: number): CourseQuestion[] {
  return n === 6 ? COURSE_QUESTIONS : ALL_WEEKS.find((w) => w.n === n)?.questions ?? [];
}
export function weekStory(n: number): CourseStory {
  return n === 6 ? COURSE_STORY : ALL_WEEKS.find((w) => w.n === n)?.story ?? COURSE_STORY;
}

/** Ist jedes Wort im Satz mit den Kurslauten lesbar (außer Hilfswörtern)? */
export function sentenceReadable(sentence: string, known: string[]): boolean {
  return plain(sentence).split(/\s+/).map((t) => t.replace(/[^\p{L}]/gu, '')).filter(Boolean)
    .every((t) => HELPER_WORDS.includes(t.toLowerCase()) || canRead(t, known));
}

/** Name als Held der Geschichte: nur wenn er mit den Kurslauten lesbar ist (Ta-ro ja, Ta-a-vi nicht). */
export function storyHero(name: string | undefined, upTo = 6): string {
  const all = knownUntil(upTo);
  const hyphenated = name?.trim();
  if (hyphenated && canRead(plain(hyphenated), all)) return hyphenated;
  return 'Ti-mo';
}

export function storyLines(name?: string, week = 6): string[] {
  const hero = storyHero(name, week);
  return weekStory(week).lines.map((l) => l.replace(/\{held\}/g, hero));
}

export interface WeekPlan {
  week: CourseWeek;
  known: string[];
  /** Silben für die Silbenrutsche (mit den neuen Lauten). */
  slide: string[];
  carpet: string[][];
  cards: SyllableCard[];
  /** Wörter für die Wörter-Seite (höchstens 7, mit Bild zuerst). */
  readWords: CourseWord[];
  /** Felder für den Silbenweg: Silbe/Wort oder ein Lauttier-Feld (Buchstabe mit #). */
  path: string[];
  bingo: [string[], string[]];
  memory: string[];
}

const PATH_FIELDS = 22;

export function planWeek(n: number, name?: string): WeekPlan {
  const week = ALL_WEEKS.find((w) => w.n === n);
  if (!week) throw new Error(`Woche ${n} gibt es nicht.`);
  const rnd = seededRandom(`silbenkurs|${n}`);
  const known = knownUntil(n);
  const focus = week.letters;
  const open = openSyllables(known, focus);
  const slide = (focus.length ? open.filter((s) => focus.some((f) => s.includes(f))) : open).filter((s) => s.length === 2).slice(0, 3);
  const carpet = syllableCarpet(known, focus, rnd, 5, focus.length ? 4 : 6);
  const extra = slide.length ? slide : open.slice(0, 4);
  const cards = syllableCards(week.words.map((w) => w.w), [...extra, ...open], 16);
  const withPic = week.words.filter((w) => w.ill);
  const noPic = week.words.filter((w) => !w.ill);
  const readWords = [...withPic.slice(0, 4), ...noPic].slice(0, 7);
  // Im Kurs mit eigenem Namen: Woche 5 bekommt den Namen als Lesewort, wenn er jetzt lesbar ist
  const hero = name ? storyHero(name, n) : undefined;
  if (hero && hero !== 'Ti-mo' && canRead(plain(hero), known) && !canRead(plain(hero), knownUntil(n - 1)) && readWords.every((w) => w.w !== hero)) {
    if (readWords.length >= 7) readWords.pop();
    readWords.push({ w: hero });
  }
  // Silbenweg: Silben (oder in der letzten Woche Wörter), jedes fünfte Feld ein Lauttier
  const pool = focus.length ? [...open.filter((s) => focus.some((f) => s.includes(f))), ...open] : wordsUntil(n).map((w) => w.w);
  const letters = known;
  const path: string[] = [];
  let bag: string[] = [];
  for (let i = 0; i < PATH_FIELDS; i++) {
    if (i % 5 === 3) { path.push(`#${letters[(i * 7 + n) % letters.length]}`); continue; }
    if (!bag.length) bag = shuffle(pool, rnd);
    let next = bag.pop()!;
    if (path[path.length - 1] === next && bag.length) next = bag.pop()!;
    path.push(next);
  }
  // Bingo aus den Silbenkarten der Woche, klein geschrieben (groß oder klein zählt gleich)
  const bingoPool = [...new Set(cards.map((c) => c.text.toLowerCase()))];
  // Zu wenige verschiedene Silben? Dann kommt eine Silbe zweimal vor (beide Felder bekommen einen Knopf)
  const board = () => {
    const out: string[] = [];
    while (out.length < 9) out.push(...shuffle(bingoPool, rnd));
    return out.slice(0, 9);
  };
  const all = wordsUntil(n).map((w) => w.w);
  const memory = [...week.words.map((w) => w.w), ...shuffle(all.filter((w) => !week.words.some((x) => x.w === w)), rnd)].slice(0, 6);
  return { week, known, slide, carpet, cards, readWords, path, bingo: [board(), board()], memory };
}

export { COURSE_QUESTIONS, COURSE_WEEKS };
