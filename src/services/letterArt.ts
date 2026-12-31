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
  P: {
    letter: 'M 24 100 L 24 8 L 56 8 C 88 8 88 56 56 56 L 24 56',
    shapes: ['M 80 26 L 98 32 L 80 38 Z', 'M 10 100 Q 22 90 34 100 Z'],
    dots: [circle(52, 24, 3.5), circle(66, 24, 3.5)],
    lines: 'M 40 40 Q 54 48 68 40',
  },
  D: {
    letter: 'M 20 8 L 20 92 L 46 92 C 94 92 94 8 46 8 Z',
    shapes: ['M 50 9 L 58 -8 L 66 10 Z', 'M 70 13 L 84 0 L 84 22 Z', 'M 84 32 L 102 28 L 90 48 Z'],
    dots: [circle(42, 32, 3.8)],
    lines: 'M 34 58 Q 48 70 62 58 M 20 92 C 6 100 -4 94 -6 84',
  },
  W: {
    letter: 'M 6 10 L 28 92 L 50 34 L 72 92 L 94 10',
    dots: [circle(28, 54, 3.5)],
    lines: 'M 50 24 L 50 4 C 42 -8 34 -6 32 0 M 50 4 C 58 -8 66 -6 68 0 M 50 4 L 50 -10 '
      + 'M -2 106 Q 10 98 22 106 Q 34 114 46 106 Q 58 98 70 106 Q 82 114 100 106',
  },
  F: {
    letter: 'M 24 100 L 24 8 L 84 8 M 24 54 L 70 54',
    shapes: ['M 32 8 L 36 -12 L 46 6 Z', 'M 48 6 L 58 -12 L 60 8 Z'],
    dots: [circle(40, 22, 3.2), circle(54, 22, 3.2), circle(47, 32, 3.6)],
    lines: 'M 44 34 L 30 32 M 50 34 L 64 32 M 24 100 C 6 102 0 84 8 76 C 14 72 20 78 16 84',
  },
  H: {
    letter: 'M 20 100 L 20 8 M 80 100 L 80 8 M 20 54 L 80 54',
    shapes: ['M 20 6 C 8 -18 12 -34 20 -34 C 28 -34 32 -18 20 6 Z', 'M 80 6 C 68 -18 72 -34 80 -34 C 88 -34 92 -18 80 6 Z', 'M 45 54 L 55 54 L 55 64 L 45 64 Z'],
    dots: [circle(40, 30, 3.5), circle(60, 30, 3.5), circle(50, 42, 3.5)],
    lines: 'M 46 44 L 30 40 M 46 46 L 30 50 M 54 44 L 70 40 M 54 46 L 70 50 M 50 64 L 50 54',
  },
  K: {
    letter: 'M 22 100 L 22 8 M 82 8 L 24 58 L 84 100',
    shapes: ['M 8 12 L 10 -8 L 20 4 Z', 'M 24 4 L 34 -8 L 36 12 Z'],
    dots: [circle(12, 22, 3.3), circle(32, 22, 3.3)],
    lines: 'M 14 34 L 0 30 M 14 38 L 0 40 M 30 34 L 44 30 M 30 38 L 44 40 M 84 100 C 100 104 104 84 92 80',
  },
  B: {
    letter: 'M 22 100 L 22 8 L 52 8 C 78 8 78 52 52 52 L 22 52 M 52 52 C 86 52 86 100 52 100 L 22 100',
    shapes: [circle(30, 4, 8), circle(62, 6, 8)],
    dots: [circle(40, 26, 3.4), circle(54, 26, 3.4), circle(47, 36, 3.8)],
    lines: 'M 40 42 Q 47 47 54 42 M 52 74 C 56 76 56 80 52 80',
  },
  G: {
    letter: 'M 84 22 C 74 6 62 4 50 4 C 24 4 10 26 10 52 C 10 78 26 96 50 96 C 72 96 86 82 86 60 L 56 60',
    shapes: ['M 82 18 L 102 12 L 92 30 Z', 'M 30 98 L 22 110 L 40 110 Z', 'M 60 98 L 52 110 L 70 110 Z'],
    dots: [circle(72, 16, 3.4)],
    lines: 'M 26 48 Q 40 40 54 50',
  },
  Z: {
    letter: 'M 12 10 L 88 10 L 12 92 L 88 92',
    shapes: ['M 14 10 L 6 -8 L 22 2 Z'],
    dots: [circle(24, 22, 3.4)],
    lines: 'M 56 20 L 68 30 M 44 32 L 58 42 M 34 44 L 48 54 M 24 56 L 38 66 M 30 10 L 30 0 M 40 10 L 40 0 M 50 10 L 50 0 M 60 10 L 60 0 '
      + 'M 88 92 C 98 92 100 102 96 110 M 96 110 L 90 116 M 96 110 L 102 116',
  },
  J: {
    letter: 'M 70 14 L 70 70 C 70 92 56 98 42 98 C 28 98 18 90 16 76',
    shapes: [circle(70, 0, 13), 'M 60 -8 L 58 -20 L 68 -12 Z', 'M 80 -8 L 82 -20 L 72 -12 Z', circle(54, 40, 4), circle(86, 52, 4), circle(54, 66, 4), circle(30, 82, 3.5)],
    dots: [circle(65, -2, 2.6), circle(75, -2, 2.6), circle(70, 5, 2.4)],
    lines: 'M 16 76 L 8 70 M 16 76 L 6 80',
  },
  V: {
    letter: 'M 10 10 L 50 92 L 90 10',
    shapes: ['M 45 95 L 50 108 L 55 95 Z'],
    dots: [circle(44, 66, 3.2), circle(56, 66, 3.2)],
    lines: 'M 10 10 L -2 2 M 10 10 L 0 16 M 10 10 L 4 -2 M 90 10 L 102 2 M 90 10 L 100 16 M 90 10 L 96 -2',
  },
  Ö: {
    letter: 'M 50 6 C 80 6 94 28 94 52 C 94 76 78 94 50 94 C 22 94 6 76 6 52 C 6 28 20 6 50 6 Z',
    shapes: ['M 92 44 L 112 50 L 92 56 Z'],
    dots: [circle(34, -12, 6), circle(66, -12, 6), circle(70, 38, 3.6)],
    lines: 'M 22 62 Q 46 80 74 60 M 40 94 L 36 108 M 60 94 L 64 108',
  },
  Ü: {
    letter: 'M 12 4 L 12 60 C 12 84 28 96 50 96 C 72 96 88 84 88 60 L 88 4',
    shapes: ['M 42 50 L 58 50 L 50 62 Z'],
    dots: [circle(28, -12, 6), circle(72, -12, 6), circle(36, 38, 3.6), circle(64, 38, 3.6)],
    lines: 'M 36 96 L 30 108 M 36 96 L 40 108 M 64 96 L 60 108 M 64 96 L 70 108 M 26 70 Q 38 80 30 86 M 74 70 Q 62 80 70 86',
  },
};
ART['Ä'] = { ...ART.A, dots: [...(ART.A.dots ?? []), circle(30, -12, 6), circle(70, -12, 6)] };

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
