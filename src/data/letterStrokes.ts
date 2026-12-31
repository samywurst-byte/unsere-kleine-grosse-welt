/**
 * Bewegungsabläufe der Druckbuchstaben für das Heft „Schreiben ohne Nachspuren“: pro Buchstabe die Striche
 * in Reihenfolge, jeder Strich als Punktfolge in Schreibrichtung (der erste Punkt ist der Startpunkt).
 * Koordinaten: y nach unten. Oberlinie 0, Mittellinie 45, Grundlinie 100, Unterlinie 145.
 * Ein Strich mit nur einem Punkt ist ein Punkt (i-Punkt, Pünktchen).
 * Angelehnt an die übliche Druckschrift der Grundschule; Schulen zeigen manche Buchstaben leicht anders.
 */

export type Pt = [number, number];
export type LetterStroke = Pt[];

/** Ellipsenbogen; Winkel in Grad, 0 = rechts, 90 = unten (y nach unten). a1 < a0 läuft gegen den Uhrzeigersinn. */
export function arc(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number): Pt[] {
  const steps = Math.max(6, Math.ceil(Math.abs(a1 - a0) / 10));
  return Array.from({ length: steps + 1 }, (_, i) => {
    const a = ((a0 + ((a1 - a0) * i) / steps) * Math.PI) / 180;
    return [Number((cx + rx * Math.cos(a)).toFixed(1)), Number((cy + ry * Math.sin(a)).toFixed(1))] as Pt;
  });
}

const cat = (...parts: Pt[][]): Pt[] => parts.reduce<Pt[]>((out, p) => {
  const [first, ...rest] = p;
  const last = out[out.length - 1];
  return last && first && last[0] === first[0] && last[1] === first[1] ? [...out, ...rest] : [...out, ...p];
}, []);

const dots = (...p: Pt[]): LetterStroke[] => p.map((d) => [d]);

const O_UP: LetterStroke = arc(45, 50, 40, 50, -90, -450);
const A_UP: LetterStroke[] = [[[35, 0], [5, 100]], [[35, 0], [65, 100]], [[16, 66], [54, 66]]];
const U_UP: LetterStroke = cat([[10, 0], [10, 62]], arc(37, 62, 27, 38, 180, 0), [[64, 62], [64, 0]]);
const A_LOW: LetterStroke[] = [cat(arc(30, 72, 22, 27, -60, -420), [[52, 45], [52, 100]])];
const O_LOW: LetterStroke = arc(30, 72, 24, 27, -90, -450);
const U_LOW: LetterStroke = cat([[8, 45], [8, 76]], arc(28, 76, 20, 24, 180, 0), [[48, 45], [48, 100]]);

export const UPPER: Record<string, LetterStroke[]> = {
  A: A_UP,
  B: [[[10, 0], [10, 100]], cat([[10, 0], [38, 0]], arc(38, 24, 22, 24, -90, 90), arc(38, 74, 28, 26, -90, 90), [[10, 100]])],
  C: [arc(50, 50, 42, 50, -40, -320)],
  D: [[[10, 0], [10, 100]], cat([[10, 0], [30, 0]], arc(30, 50, 36, 50, -90, 90), [[10, 100]])],
  E: [[[10, 0], [10, 100]], [[10, 0], [58, 0]], [[10, 50], [50, 50]], [[10, 100], [58, 100]]],
  F: [[[10, 0], [10, 100]], [[10, 0], [58, 0]], [[10, 50], [50, 50]]],
  G: [cat(arc(48, 50, 42, 50, -40, -360), [[56, 50]])],
  H: [[[10, 0], [10, 100]], [[60, 0], [60, 100]], [[10, 50], [60, 50]]],
  I: [[[10, 0], [10, 100]]],
  J: [cat([[45, 0], [45, 72]], arc(25, 72, 20, 28, 0, 180))],
  K: [[[10, 0], [10, 100]], [[58, 0], [12, 55], [60, 100]]],
  L: [[[10, 0], [10, 100], [55, 100]]],
  M: [[[8, 100], [8, 0], [40, 62], [72, 0], [72, 100]]],
  N: [[[10, 100], [10, 0], [60, 100], [60, 0]]],
  O: [O_UP],
  P: [[[10, 0], [10, 100]], cat([[10, 0], [34, 0]], arc(34, 26, 24, 26, -90, 90), [[10, 52]])],
  Q: [O_UP, [[52, 72], [84, 106]]],
  R: [[[10, 0], [10, 100]], cat([[10, 0], [34, 0]], arc(34, 26, 24, 26, -90, 90), [[10, 52]]), [[30, 52], [62, 100]]],
  S: [cat(arc(35, 25, 27, 25, -25, -270), arc(35, 75, 29, 25, -90, 150))],
  T: [[[2, 0], [66, 0]], [[34, 0], [34, 100]]],
  U: [U_UP],
  V: [[[4, 0], [35, 100], [66, 0]]],
  W: [[[2, 0], [22, 100], [45, 22], [68, 100], [88, 0]]],
  X: [[[5, 0], [62, 100]], [[62, 0], [5, 100]]],
  Y: [[[4, 0], [33, 48]], [[62, 0], [33, 48], [33, 100]]],
  Z: [[[5, 0], [60, 0], [5, 100], [62, 100]]],
  Ä: [...A_UP, ...dots([22, -18], [48, -18])],
  Ö: [O_UP, ...dots([30, -18], [60, -18])],
  Ü: [U_UP, ...dots([24, -18], [50, -18])],
};

export const LOWER: Record<string, LetterStroke[]> = {
  a: A_LOW,
  b: [[[8, 0], [8, 100]], arc(30, 72, 22, 27, 180, 540)],
  c: [arc(30, 72, 24, 27, -40, -320)],
  d: [arc(28, 72, 22, 27, 0, -360), [[50, 0], [50, 100]]],
  e: [cat([[8, 72], [52, 72]], arc(30, 72, 22, 27, 0, -320))],
  f: [cat(arc(40, 16, 14, 16, -20, -180), [[26, 100]]), [[10, 45], [44, 45]]],
  g: [arc(28, 70, 22, 25, -60, -420), cat([[50, 45], [50, 122]], arc(30, 122, 20, 22, 0, 160))],
  h: [cat([[8, 0], [8, 100], [8, 64]], arc(28, 64, 20, 19, 180, 360), [[48, 100]])],
  i: [[[10, 45], [10, 100]], ...dots([10, 24])],
  j: [cat([[30, 45], [30, 124]], arc(14, 124, 16, 20, 0, 150)), ...dots([30, 24])],
  k: [[[8, 0], [8, 100]], [[46, 45], [10, 76], [48, 100]]],
  l: [[[10, 0], [10, 100]]],
  m: [cat([[8, 45], [8, 100], [8, 64]], arc(24, 64, 16, 19, 180, 360), [[40, 100], [40, 64]], arc(56, 64, 16, 19, 180, 360), [[72, 100]])],
  n: [cat([[8, 45], [8, 100], [8, 64]], arc(28, 64, 20, 19, 180, 360), [[48, 100]])],
  o: [O_LOW],
  p: [[[8, 45], [8, 145]], arc(30, 72, 22, 27, 180, 540)],
  q: [arc(28, 72, 22, 27, 0, -360), [[50, 45], [50, 145]]],
  r: [cat([[8, 45], [8, 100], [8, 64]], arc(26, 64, 18, 18, 180, 300))],
  s: [cat(arc(26, 58, 18, 13, -25, -270), arc(26, 86, 20, 14, -90, 150))],
  t: [cat([[18, 8], [18, 86]], arc(30, 86, 12, 14, 180, 90), [[40, 97]]), [[4, 45], [36, 45]]],
  u: [U_LOW],
  v: [[[4, 45], [26, 100], [48, 45]]],
  w: [[[2, 45], [16, 100], [32, 58], [48, 100], [62, 45]]],
  x: [[[4, 45], [46, 100]], [[46, 45], [4, 100]]],
  y: [[[4, 45], [26, 100]], [[48, 45], [14, 145]]],
  z: [[[4, 45], [46, 45], [4, 100], [48, 100]]],
  ä: [...A_LOW, ...dots([20, 26], [44, 26])],
  ö: [O_LOW, ...dots([18, 26], [42, 26])],
  ü: [U_LOW, ...dots([18, 26], [40, 26])],
  ß: [cat([[8, 100], [8, 24]], arc(24, 24, 16, 22, 180, 450), arc(26, 73, 20, 27, -90, 140))],
};

/** Spielideen ohne Stift, reihum zu den Buchstaben. */
export const WRITE_GAMES: { title: string; how: string }[] = [
  { title: 'Kreidetafel', how: 'Groß an die Tafel, mit Kreide oder einem nassen Pinsel. Der Wasserbuchstabe verschwindet von selbst, dann gleich noch einmal.' },
  { title: 'Rasierschaum', how: 'Rasierschaum auf den Tisch oder ein Tablett, mit dem Zeigefinger schreiben, wegwischen, neu.' },
  { title: 'Rücken-Post', how: 'Mama malt den Buchstaben langsam auf den Rücken, das Kind rät. Dann malt das Kind bei Mama.' },
  { title: 'Sand oder Grieß', how: 'Grieß, Salz oder Sand auf ein Backblech. Buchstabe mit dem Finger, schütteln, weg. Wer schafft drei schöne?' },
  { title: 'Riesenbuchstabe', how: 'Mit Kreide auf den Hof, so groß wie das Kind. Dann den Buchstaben in Schreibrichtung ablaufen oder mit dem Laufrad fahren.' },
  { title: 'Knete oder Seil', how: 'Knete zu Würsten rollen oder ein Seil legen: in der richtigen Reihenfolge, Strich 1 zuerst.' },
  { title: 'Luftschrift', how: 'Mit ausgestrecktem Arm ganz groß in die Luft schreiben und den Laut dabei sprechen. Danach klein mit dem Finger auf den Tisch.' },
  { title: 'Taschenlampe', how: 'Abends im dunklen Zimmer mit der Taschenlampe an die Wand schreiben. Mama rät.' },
];
