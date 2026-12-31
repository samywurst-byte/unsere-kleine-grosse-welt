/**
 * Schulstart-Plan 2027: verbindet die Druckpakete (Silbenkurs Teil 1 bis 3, Rechenkurs) zu einem Kalender
 * von Januar bis zur Einschulung im September. Ferien nach dem KMK-Ferienkalender für Baden-Württemberg 2027
 * (Ostern 30.03. bis 03.04., Pfingsten 18.05. bis 29.05., Sommer ab 29.07. bis 11.09.).
 */

export type PlanWeekKind = 'learn' | 'pause' | 'buffer' | 'summer';

export interface PlanWeek {
  /** Montag der Woche, ISO-Datum. */
  monday: string;
  kind: PlanWeekKind;
  /** Lernwoche 1 bis 25 (nur kind = learn). */
  learn?: number;
  note?: string;
}

const learnMondays = [
  '2027-01-04', '2027-01-11', '2027-01-18', '2027-01-25', '2027-02-01', '2027-02-08', '2027-02-15', '2027-02-22',
  '2027-03-01', '2027-03-08', '2027-03-15', '2027-03-22', '2027-04-05', '2027-04-12', '2027-04-19', '2027-04-26',
  '2027-05-03', '2027-05-10', '2027-05-31', '2027-06-07', '2027-06-14', '2027-06-21', '2027-06-28', '2027-07-05', '2027-07-12',
];

export const PLAN_WEEKS: PlanWeek[] = [
  ...learnMondays.map((monday, i): PlanWeek => ({ monday, kind: 'learn', learn: i + 1 })),
  { monday: '2027-03-29', kind: 'pause' as const, note: 'Osterferien: Pause' },
  { monday: '2027-05-17', kind: 'pause' as const, note: 'Pfingstferien: Pause' },
  { monday: '2027-05-24', kind: 'pause' as const, note: 'Pfingstferien: Pause' },
  { monday: '2027-07-19', kind: 'buffer' as const, note: 'Puffer: Liegengebliebenes nachholen oder Lieblingsspiele' },
  { monday: '2027-07-26', kind: 'buffer' as const, note: 'Puffer und Kita-Abschied' },
  ...['2027-08-02', '2027-08-09', '2027-08-16', '2027-08-23', '2027-08-30', '2027-09-06'].map((monday): PlanWeek => ({ monday, kind: 'summer', note: 'Ferienkiste: 3-mal pro Woche spielen' })),
].sort((a, b) => a.monday.localeCompare(b.monday));

/** Was aus den Lese-Paketen in einer Lernwoche dran ist. */
export function readingFor(learn: number): { pack: string; week?: number } {
  if (learn <= 6) return { pack: 'Silbenkurs Teil 1', week: learn };
  if (learn === 7) return { pack: 'Lesen: Wiederholen (Lautwand, Lieblingsspiel, Silbenkarten)' };
  if (learn <= 20) return { pack: 'Silbenkurs Teil 2', week: learn - 1 };
  return { pack: 'Silbenkurs Teil 3', week: learn - 1 };
}

export interface PlanMonth {
  month: number;
  name: string;
  focus: string;
  /** Schritte für den Übergang Kita – Schule. */
  transition: string[];
}

export const PLAN_MONTHS: PlanMonth[] = [
  { month: 1, name: 'Januar', focus: 'Einstieg: die ersten Laute und Silben, Mengen auf einen Blick, Zählen bis 20.',
    transition: ['Mit den Erzieherinnen über den Übergang sprechen: Was beobachten sie, was braucht das Kind?', 'Bei der Schule nachfragen, mit welcher Fibel und Anlauttabelle sie arbeitet.'] },
  { month: 2, name: 'Februar', focus: 'Silbenkurs Teil 1 abschließen (erste Geschichte!), Kraft der Fünf, Formen und Muster, Zerlegen beginnt.',
    transition: ['Schulanmeldung: Termin bei der Gemeinde oder Schule erfragen.', 'Der Schule früh sagen, was dem Kind hilft (Vorbereitung, feste Abläufe, ruhige Ecke). Dann kann sie den Start mitplanen.'] },
  { month: 3, name: 'März', focus: 'Neue Laute (W, F, H, ei, P, D, K, au), erstes Lesefest. Zerlegen bis 10, verliebte Zahlen, Plus.',
    transition: ['Das Schulgebäude und den Pausenhof von außen anschauen.', 'Den Schulweg zum ersten Mal gemeinsam gehen.'] },
  { month: 4, name: 'April', focus: 'B, G, sch, z, ä, ö, ü. Minus, Aufgabenfamilien, Zahlen bis 20.',
    transition: ['Kooperationsstunden von Kita und Schule nutzen: Vorher und nachher darüber reden.', 'Ein Bilderbuch über den Schulanfang gemeinsam lesen.'] },
  { month: 5, name: 'Mai', focus: 'ch, ie, j, eu, v. Verdoppeln, Halbieren, Plus und Minus bis 20 ohne Zehnerübergang.',
    transition: ['Schulranzen aussuchen und zu Hause tragen und packen üben.', 'Den Schulweg regelmäßig gehen, auch einmal zur echten Uhrzeit.'] },
  { month: 6, name: 'Juni', focus: 'St, Sp, Pf, ß, qu, x, ck, großes Lesefest mit Urkunde. Geld, Uhr, Strichlisten. Teil 3 beginnt: Geschichten und der Stift.',
    transition: ['Ein Kind finden, das in dieselbe Klasse kommt, und sich ein paarmal treffen.', 'Die Sätze aus der Geschichte üben: „Ich brauche Hilfe.“ „Es ist mir zu laut.“'] },
  { month: 7, name: 'Juli', focus: 'Geschichten vom Schulanfang, Name und erste Wörter schreiben. Mathe-Olympiade, Mathe-Pass. Ab 19. Juli nur noch Puffer.',
    transition: ['Schultüte zusammen basteln (passt zur Geschichte in Woche 20).', 'Den Abschied von der Kita bewusst feiern.'] },
  { month: 8, name: 'August', focus: 'Nichts Neues: Ferienkiste mit Lieblingsspielen, Vorlesen, Lesen und Rechnen im Alltag.',
    transition: ['Zwei Wochen vor Schulbeginn den Morgen üben: aufstehen, anziehen, frühstücken, losgehen, mit einem Bilderplan.', 'Schlafenszeit langsam an den Schulrhythmus anpassen.', 'Die ersten Schulwochen nachmittags frei halten: Ruhe statt Termine.'] },
];

/** Ferienkiste: kurze Spiele für die Sommerferien, nur aus Bekanntem. */
export const SUMMER_BOX: { day: string; ideas: string[] }[] = [
  { day: 'Montag: Lesen', ideas: ['eine Geschichte aus Teil 3 vorlesen (das Kind liest Mama vor)', 'Blitzwörter verstecken und suchen', 'Silbenbingo oder Wörter-Memory aus Teil 1 und 2'] },
  { day: 'Mittwoch: Rechnen', ideas: ['Zahlenweg bis 20 oder Würfelspiele mit zwei Würfeln', 'Kaufladen mit Spielgeld', 'Lernuhr: Wann gehen wir los? Wann gibt es Essen?'] },
  { day: 'Freitag: Lesen und Schreiben', ideas: ['eine Postkarte an Oma oder Opa schreiben: ein Wort oder ein Satz reicht', 'Einkaufszettel lesen und im Laden abhaken', 'Schilder und Speisekarten im Urlaub lesen'] },
];
