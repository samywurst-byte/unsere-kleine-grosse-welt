/**
 * Silbenkurs Teil 3 „Sätze, Geschichten und der Stift“: 5 Wochen (Wochen 20 bis 24) nach dem Buchstabenkurs.
 * Jede Woche eine Geschichte, die mehrmals gelesen wird (wiederholtes Lesen macht flüssiger), vier Blitzwörter,
 * Fragen zum Text und eine kurze Schreibseite. Die Geschichten erzählen vom Schulanfang, damit das Neue schon vertraut klingt.
 * {held} ist der Name des Kindes (mit Silbenstrich), sonst Ti-mo.
 */

export interface TextQuestion { q: string; options: string[]; answer: number }

export interface Course3Week {
  n: number;
  title: string;
  story: string[];
  questions: TextQuestion[];
  /** Neue Blitzwörter (häufige kleine Wörter, die bald auf einen Blick gelesen werden). */
  sightWords: string[];
  /** Schreibseite: Bildwörter (Illustrations-Id und Wort mit Silbenstrich), Satz zum Abschreiben, Ziffern. */
  write: { name?: boolean; pictures?: [string, string][]; sentence?: string; digits?: boolean };
  /** Gesprächsanlass zur Geschichte, für die Eltern. */
  talk: string;
}

export const COURSE3_WEEKS: Course3Week[] = [
  {
    n: 20, title: 'Die Schultüte', sightWords: ['der', 'die', 'das', 'und'],
    story: [
      '{held} bas-telt mit Ma-ma ei-ne Schul-tü-te.',
      'Sie ist blau und hat ei-nen gro-ßen Stern.',
      'Was kommt in die Tü-te?',
      'Ein Stift, ein Ra-dier-gum-mi und ein Buch.',
      'Und ein biss-chen Scho-ko-la-de.',
      '{held} ist ge-spannt.',
      'Bald ist die Tü-te voll.',
    ],
    questions: [
      { q: 'Wer bas-telt die Schul-tü-te?', options: ['Ma-ma und {held}', 'O-pa', 'Pa-pa'], answer: 0 },
      { q: 'Wel-che Far-be hat die Tü-te?', options: ['rot', 'blau', 'grün'], answer: 1 },
      { q: 'Was ist auf der Tü-te?', options: ['ein Mond', 'ein Stern', 'ei-ne Son-ne'], answer: 1 },
    ],
    write: { name: true },
    talk: 'Was möchtest du in deiner Schultüte haben? Wer bastelt sie mit dir?',
  },
  {
    n: 21, title: 'Der Schulweg', sightWords: ['ist', 'ein', 'ei-ne', 'ich'],
    story: [
      'Heu-te ge-hen {held} und Pa-pa zur Schu-le.',
      'Nur zum Ü-ben.',
      'Sie ge-hen am Bä-cker vor-bei.',
      'Dann kommt die gro-ße Stra-ße.',
      'An der Am-pel war-ten sie.',
      'Rot heißt ste-hen. Grün heißt ge-hen.',
      'Da ist die Schu-le! Sie hat ei-nen gro-ßen Hof.',
      'Mor-gen ge-hen sie den Weg noch ein-mal.',
    ],
    questions: [
      { q: 'Wer geht mit zur Schu-le?', options: ['O-ma', 'Pa-pa', 'Ma-ma'], answer: 1 },
      { q: 'Wo war-ten sie?', options: ['am Bä-cker', 'an der Am-pel', 'am See'], answer: 1 },
      { q: 'Was heißt grün?', options: ['ste-hen', 'ge-hen', 'ren-nen'], answer: 1 },
    ],
    write: { pictures: [['sofa', 'So-fa'], ['nase', 'Na-se'], ['esel', 'E-sel'], ['ofen', 'O-fen']] },
    talk: 'Geht diese Woche euren echten Schulweg ab. Was seht ihr unterwegs?',
  },
  {
    n: 22, title: 'In der Pause', sightWords: ['du', 'er', 'sie', 'es'],
    story: [
      'Es klin-gelt. Pau-se!',
      'Al-le Kin-der ren-nen auf den Hof.',
      '{held} isst sein Brot.',
      'Ein Jun-ge steht al-lein am Zaun.',
      '{held} fragt: „Willst du mit-spie-len?“',
      'Der Jun-ge heißt Ben.',
      'Sie spie-len Fan-gen.',
      'Dann klin-gelt es wie-der.',
    ],
    questions: [
      { q: 'Was isst {held}?', options: ['ein Brot', 'ei-nen Ap-fel', 'ein Eis'], answer: 0 },
      { q: 'Wo steht der Jun-ge?', options: ['am Baum', 'am Zaun', 'an der Tür'], answer: 1 },
      { q: 'Was spie-len sie?', options: ['Ball', 'Ver-ste-cken', 'Fan-gen'], answer: 2 },
    ],
    write: { pictures: [['maus', 'Maus'], ['haus', 'Haus'], ['mond', 'Mond'], ['nest', 'Nest']], digits: true },
    talk: 'Was kannst du in der Pause spielen? Wie fragt man, ob man mitspielen darf? Probiert es im Spiel aus.',
  },
  {
    n: 23, title: 'Es ist mir zu laut', sightWords: ['mit', 'im', 'in', 'auf'],
    story: [
      'In der Klas-se ist es laut.',
      '{held} hält sich die Oh-ren zu.',
      'Er geht zur Leh-re-rin.',
      'Er sagt: „Es ist mir zu laut.“',
      'Die Leh-re-rin nickt.',
      'Sie zeigt ihm ei-ne ru-hi-ge E-cke.',
      'Da sitzt {held} ein paar Mi-nu-ten.',
      'Dann geht es ihm wie-der gut.',
    ],
    questions: [
      { q: 'Wie ist es in der Klas-se?', options: ['lei-se', 'dun-kel', 'laut'], answer: 2 },
      { q: 'Zu wem geht {held}?', options: ['zur Leh-re-rin', 'zu Ma-ma', 'nach Hau-se'], answer: 0 },
      { q: 'Wo sitzt er dann?', options: ['auf dem Hof', 'in ei-ner ru-hi-gen E-cke', 'im Bus'], answer: 1 },
    ],
    write: { pictures: [['fisch', 'Fisch'], ['apfel', 'Ap-fel'], ['blume', 'Blu-me'], ['sonne', 'Son-ne']], sentence: 'Ich bin {name}.' },
    talk: 'Was kannst du sagen, wenn dir etwas zu viel wird? Übt kurze Sätze: „Ich brauche Hilfe.“ „Ich brauche kurz Pause.“ „Es ist mir zu laut.“',
  },
  {
    n: 24, title: 'Der erste Schultag', sightWords: ['nicht', 'hat', 'sind', 'wo'],
    story: [
      'Heu-te ist der gro-ße Tag.',
      '{held} hat sei-nen Ran-zen auf.',
      'Die gan-ze Fa-mi-lie kommt mit.',
      'In der Schu-le sin-gen die Kin-der ein Lied.',
      'Dann geht {held} mit sei-ner Klas-se ins Zim-mer.',
      'Die Leh-re-rin lacht und sagt: „Will-kom-men!“',
      'Nach der Schu-le gibt es die Schul-tü-te.',
      'Und zu Hau-se ist end-lich Ru-he.',
    ],
    questions: [
      { q: 'Was hat {held} auf?', options: ['ei-nen Hut', 'sei-nen Ran-zen', 'ei-ne Müt-ze'], answer: 1 },
      { q: 'Wer sagt: Will-kom-men?', options: ['die Leh-re-rin', 'O-ma', 'Pa-pa'], answer: 0 },
      { q: 'Was gibt es nach der Schu-le?', options: ['ein Eis', 'ein Buch', 'die Schul-tü-te'], answer: 2 },
    ],
    write: { sentence: 'Ich ge-he in die Schu-le.' },
    talk: 'Wie stellst du dir deinen ersten Schultag vor? Was freut dich, was ist dir noch komisch? Alles darf gesagt werden.',
  },
];

/** Alle Blitzwörter aus Teil 3, in Reihenfolge. */
export const COURSE3_SIGHT_WORDS = COURSE3_WEEKS.flatMap((w) => w.sightWords);
