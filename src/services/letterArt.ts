import { LineCapStyle, rgb } from 'pdf-lib';
import { Y, type Ctx } from './worksheetPdf';

/**
 * Bildbuchstaben: Das Lauttier steckt IM Buchstaben (das O ist der Kopf des Oktopus, das U der Bauch des Uhus).
 * Solche „eingebetteten Merkbilder“ helfen nach Studien (Ehri, Deffner & Wilce 1984; Shmidman & Ehri 2010) besser
 * als ein Bild neben dem Buchstaben, weil die Form selbst an den Laut erinnert. Eigene Zeichnungen, Großbuchstaben
 * als Linien in einem 100 × 100-Feld (y nach unten), Schmuck darf über den Rand hinausragen.
 */

const circle = (cx: number, cy: number, r: number) =>
  `M ${cx - r} ${cy} A ${r} ${r} 0 1 0 ${cx + r} ${cy} A ${r} ${r} 0 1 0 ${cx - r} ${cy} Z`;

interface LetterArt {
  /** Der Buchstabe selbst (dicker Strich). */
  letter: string;
  /** Linien des Tiers (dünner Strich). */
  lines?: string;
  /** Weiß gefüllte Formen mit Rand (Ohren, Augen). */
  shapes?: string[];
  /** Schwarz gefüllte Punkte (Pupillen, Nase). */
  dots?: string[];
}

const ART: Record<string, LetterArt> = {
  M: {
    letter: 'M 8 100 L 8 8 L 50 62 L 92 8 L 92 100',
    shapes: [circle(4, 2, 13), circle(96, 2, 13)],
    dots: [circle(40, 30, 3.5), circle(60, 30, 3.5), circle(50, 64, 4)],
    lines: 'M 46 66 L 26 62 M 46 68 L 26 74 M 54 66 L 74 62 M 54 68 L 74 74 M 92 100 C 112 100 116 80 106 70',
  },
  A: {
    letter: 'M 10 100 L 50 4 L 90 100 M 26 64 L 74 64',
    shapes: [circle(30, 22, 9), circle(70, 22, 9)],
    dots: [circle(44, 40, 3.5), circle(56, 40, 3.5)],
    lines: 'M 43 52 Q 50 58 57 52 M 90 100 C 110 98 112 74 98 72 C 90 71 90 80 96 82',
  },
  O: {
    letter: 'M 50 6 C 80 6 94 28 94 52 C 94 76 78 94 50 94 C 22 94 6 76 6 52 C 6 28 20 6 50 6 Z',
    shapes: [circle(36, 42, 9), circle(64, 42, 9)],
    dots: [circle(37, 44, 4), circle(65, 44, 4)],
    lines: 'M 38 62 Q 50 72 62 62 M 22 88 Q 14 100 22 108 Q 30 116 20 124 M 40 94 Q 34 108 42 116 Q 48 124 40 130 M 60 94 Q 66 108 58 116 Q 52 124 60 130 M 78 88 Q 86 100 78 108 Q 70 116 80 124',
  },
  E: {
    letter: 'M 80 8 L 20 8 L 20 92 L 80 92 M 20 50 L 66 50',
    shapes: ['M 22 8 C 12 -6 14 -20 22 -24 C 30 -20 32 -6 30 8 Z', 'M 36 8 C 32 -8 38 -20 46 -20 C 54 -18 50 -6 44 8 Z'],
    dots: [circle(46, 28, 3.5), circle(64, 50, 3)],
    lines: 'M 40 70 Q 52 78 62 70',
  },
  L: {
    letter: 'M 22 30 L 22 92 L 84 92',
    shapes: [circle(22, 18, 17)],
    dots: [circle(16, 15, 2.8), circle(28, 15, 2.8), circle(22, 23, 3)],
    lines: 'M 22 -6 L 22 -14 M 38 2 L 44 -4 M 6 2 L 0 -4 M 44 18 L 52 18 M 0 18 L -8 18 M 38 34 L 44 40 M 6 34 L 0 40 '
      + 'M 84 92 C 100 92 102 70 94 62 M 94 62 L 88 54 M 94 62 L 100 54 M 94 62 L 94 52',
  },
  I: {
    letter: 'M 50 8 L 50 92',
    lines: 'M 56 14 L 76 8 L 60 26 L 82 22 L 62 40 L 84 38 L 62 54 L 84 54 L 62 68 L 82 72 L 60 82 L 76 90 M 44 14 L 24 8 L 40 26 L 18 22 L 38 40 L 16 38 L 38 54 L 16 54 L 38 68 L 18 72 L 40 82 L 24 90',
    dots: [circle(50, 100, 4.5), circle(44, 4, 3)],
  },
  S: {
    letter: 'M 80 20 C 70 4 30 2 22 22 C 14 44 82 48 82 72 C 82 96 30 100 16 82',
    dots: [circle(72, 20, 3.5), circle(83, 16, 3)],
    lines: 'M 84 18 L 100 12 M 84 20 L 100 22 M 16 82 C 4 90 2 100 12 102 M 16 82 C 12 96 18 104 24 100',
  },
  N: {
    letter: 'M 14 100 L 14 10 L 86 92 L 86 10',
    shapes: ['M 76 14 L 90 -20 L 96 14 Z'],
    dots: [circle(64, 30, 3.5), circle(96, 30, 3)],
    lines: 'M 80 40 Q 90 46 98 40',
  },
  U: {
    letter: 'M 12 4 L 12 60 C 12 84 28 96 50 96 C 72 96 88 84 88 60 L 88 4',
    shapes: [circle(33, 40, 13), circle(67, 40, 13), 'M 44 56 L 56 56 L 50 68 Z'],
    dots: [circle(35, 42, 5), circle(65, 42, 5)],
    lines: 'M 12 4 L 2 -12 M 12 4 L 22 -8 M 88 4 L 78 -8 M 88 4 L 98 -12 M 36 82 L 36 90 M 50 84 L 50 92 M 64 82 L 64 90',
  },
  R: {
    letter: 'M 18 100 L 18 8 L 54 8 C 80 8 84 50 54 52 L 18 52 M 46 52 L 84 100',
    dots: [circle(50, 26, 3.5), circle(76, 30, 3.5)],
    lines: 'M 78 34 L 96 30 M 78 36 L 96 40 M 84 100 L 100 92 M 84 100 L 98 108',
    shapes: [circle(80, -6, 10)],
  },
  T: {
    letter: 'M 8 12 L 92 12 M 50 12 L 50 100',
    shapes: ['M 8 12 L 4 -8 L 22 4 Z', 'M 92 12 L 96 -8 L 78 4 Z'],
    dots: [circle(38, 28, 3.5), circle(62, 28, 3.5)],
    lines: 'M 40 50 L 60 50 M 40 66 L 60 66 M 40 82 L 60 82 M 50 100 C 70 104 80 90 74 80',
  },
};

export const hasLetterArt = (upper: string) => upper in ART;

const BLACK = rgb(0, 0, 0);
const WHITE = rgb(1, 1, 1);

/** Bildbuchstaben zeichnen; das 100er-Feld liegt bei x/top mit Kantenlänge `size`. */
export function drawLetterArt(c: Ctx, upper: string, x: number, top: number, size: number, line = 2) {
  const art = ART[upper];
  if (!art) return;
  const scale = size / 100;
  const at = { x, y: Y(top), scale };
  const stroke = (d: string, width: number) => c.page.drawSvgPath(d, {
    ...at, borderColor: BLACK, borderWidth: width / scale, borderLineCap: LineCapStyle.Round,
  });
  stroke(art.letter, Math.max(4, size * 0.11));
  if (art.lines) stroke(art.lines, line);
  for (const s of art.shapes ?? []) c.page.drawSvgPath(s, { ...at, color: WHITE, borderColor: BLACK, borderWidth: line / scale });
  for (const d of art.dots ?? []) c.page.drawSvgPath(d, { ...at, color: BLACK });
}
