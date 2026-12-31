/**
 * Silbenkurs „Silben lesen lernen in 30 Tagen“: 6 Wochen, 5 Tage pro Woche, 10 Minuten am Tag.
 * Eigenständiges Druckpaket (ohne App-Daten). Jede Woche kommen höchstens drei neue Laute dazu,
 * alle Wörter bestehen nur aus Lauten, die bis dahin eingeführt sind (geprüft in tests/syllableCourse.test.ts).
 * Lauttiere und Gebärden kommen aus syllableMethod.ts.
 */

export type CourseGame = 'path' | 'bingo' | 'memory';

export interface CourseWord {
  /** Silben mit "-" getrennt. */
  w: string;
  /** Strichzeichnung aus illustrations.ts, wenn es eine gibt. */
  ill?: string;
}

export interface CourseDay {
  title: string;
  todo: string;
}

export interface CourseStory {
  title: string;
  /** Sätze mit Silbenstrichen; {held} wird durch den Namen ersetzt. */
  lines: string[];
}

export interface CourseQuestion { q: string; yes: boolean }

export interface CourseWeek {
  n: number;
  title: string;
  /** Neue Laute dieser Woche (leer in der Wiederholungswoche). */
  letters: string[];
  words: CourseWord[];
  game: CourseGame;
  days: CourseDay[];
  goals: string[];
  /** Tipp, wenn es leicht geht / wenn es hakt. */
  easy: string;
  hard: string;
  /** Lesefest-Wochen in Teil 2: eigene Fragen und Geschichte (Teil 1 nutzt COURSE_QUESTIONS und COURSE_STORY). */
  questions?: CourseQuestion[];
  story?: CourseStory;
}

const w = (s: string): CourseWord[] => s.trim().split(/\s+/).map((t) => {
  const [word, ill] = t.split('|');
  return ill ? { w: word, ill } : { w: word };
});

const GAME_DAY: Record<CourseGame, CourseDay> = {
  path: { title: 'Spieltag: Silbenweg', todo: 'Würfeln, so viele Felder vorgehen, die Silbe auf dem Feld laut lesen. Auf einem Lauttier-Feld macht ihr beide die Gebärde. Wer zuerst im Ziel ist, darf den Stern in die Leseraupe malen.' },
  bingo: { title: 'Spieltag: Silbenbingo', todo: 'Die Silbenkarten verdeckt hinlegen. Abwechselnd eine ziehen und vorlesen. Wer die Silbe auf seinem Bingofeld hat, legt einen Knopf darauf. Drei in einer Reihe: Bingo!' },
  memory: { title: 'Spieltag: Wörter-Memory', todo: 'Memory ausschneiden und verdeckt hinlegen. Jede aufgedeckte Karte wird laut gelesen, erst in Silben, dann als ganzes Wort. Mama oder Papa liest auch, gern mal absichtlich falsch: Wer findet den Fehler?' },
};

export const COURSE_WEEKS: CourseWeek[] = [
  {
    n: 1, title: 'M, A und O', letters: ['M', 'A', 'O'], game: 'path',
    words: w('Ma-ma O-ma Mo-mo'),
    days: [
      { title: 'Maus und Affe', todo: 'Lauttier-Seite: Maus und Affe begrüßen, Lautspruch sagen, Gebärde machen. Die großen Buchstaben mit dem Finger nachfahren. Dann ein Laut-Ratespiel: Mama sagt ein Wort, das Kind macht die Gebärde, wenn es mmm oder aaa hört.' },
      { title: 'Oktopus und die erste Silbenrutsche', todo: 'Oktopus begrüßen. Dann Silbenrutsche: mmm lang halten und zum aaa rutschen lassen, MA. Genauso MO. Danach auf dem Silbenteppich die erste Reihe lesen, jede gelesene Silbe ausmalen.' },
      { title: 'Silbenkarten', todo: 'Silbenkarten gemeinsam ausschneiden (Mama schneidet, Kind sortiert blau und rot). Ma + ma legen und lesen. Dann blind eine blaue und eine rote ziehen: echtes Wort oder Quatschwort?' },
      { title: 'Das erste Wort: Mama', todo: 'Wörter-Seite: Ma-ma und O-ma lesen, der Finger fährt die Bögen mit. Dann das Wort noch einmal schnell sagen. Zu jedem Wort ein kleines Bild malen (oder Mama malt, das Kind sagt was).' },
      GAME_DAY.path,
    ],
    goals: ['die Laute mmm, aaa, ooo hören und zeigen', 'MA, MO, AM, OM rutschen', 'Ma-ma und O-ma lesen'],
    easy: 'Kennt das Kind die Buchstaben schon, macht Tag 1 und 2 an einem Tag und spielt dafür länger.',
    hard: 'Nur rutschen, nichts lesen: Mama sagt mmm-aaa, das Kind hört MA. Lesen kommt von allein, wenn das Hören klappt.',
  },
  {
    n: 2, title: 'L und I', letters: ['L', 'I'], game: 'bingo',
    words: w('La-ma Li-la Mi-la Lo-la O-li Mi-a Li-li Mi-mi'),
    days: [
      { title: 'Der Löwe', todo: 'Lauttiere vom letzten Mal kurz begrüßen (alle Gebärden). Neu: Löwe, lll. Rutschen: LA, LO, und auch MA, MO zur Wiederholung.' },
      { title: 'Der Igel und der Silbenteppich', todo: 'Igel begrüßen, iii. Rutschen: MI, LI. Auf dem Silbenteppich zeigt Mama auf eine Silbe, das Kind liest. Danach darf das Kind zeigen und Mama liest.' },
      { title: 'Silbenkarten', todo: 'Neue Silbenkarten ausschneiden und zu den alten in den Umschlag. La + ma legen. Welche Wörter findet ihr noch? Quatschwörter laut lesen und lachen.' },
      { title: 'Wörter lesen', todo: 'Wörter-Seite: La-ma, Li-la, Mi-la ... Erst Silbe für Silbe, dann schnell. Bei Li-la: etwas Lila malen.' },
      GAME_DAY.bingo,
    ],
    goals: ['lll und iii hören und zeigen', 'Silben mit M und L lesen', 'zweisilbige Wörter wie La-ma lesen'],
    easy: 'Namen aus der Familie in Silben schwingen und zählen: Wie viele Bögen hat Oma?',
    hard: 'Beim Lesen nur blaue Silben lesen lassen, die roten liest Mama. Am nächsten Tag tauschen.',
  },
  {
    n: 3, title: 'E und S', letters: ['E', 'S'], game: 'memory',
    words: w('E-sel|esel Sa-la-mi Li-sa Le-o Mi-mo-se See Lo-se Li-mo'),
    days: [
      { title: 'Der Esel', todo: 'Alle Lauttiere begrüßen. Neu: Esel, eee. Rutschen: ME, LE. Wer hört das eee in E-sel, Le-o, See?' },
      { title: 'Der Seehund', todo: 'Seehund begrüßen, sss wie eine Biene. Rutschen: SA, SO, SE, SI. Silbenteppich lesen und ausmalen.' },
      { title: 'Silbenkarten und drei Silben', todo: 'Neue Karten ausschneiden. Sa + la + mi legen: das erste Wort mit drei Silben! Mit drei Karten Quatschwörter bauen.' },
      { title: 'Wörter lesen', todo: 'Wörter-Seite lesen, beim Esel das richtige Bild ankreuzen. Für die anderen Wörter ein schnelles Bild malen.' },
      GAME_DAY.memory,
    ],
    goals: ['eee und sss hören und zeigen', 'Silben mit M, L und S lesen', 'ein Wort mit drei Silben lesen (Sa-la-mi)'],
    easy: 'Silbendiktat ohne Stift: Mama sagt eine Silbe, das Kind sucht die passende Karte.',
    hard: 'Eine Woche verlängern ist völlig in Ordnung. Wiederholt dann Tag 4 und 5 mit den Wörtern von Woche 2.',
  },
  {
    n: 4, title: 'N und U', letters: ['N', 'U'], game: 'path',
    words: w('Na-se|nase Na-me Ni-na U-li Ne-mo Mo-na In-sel|insel Me-lo-ne|melone A-na-nas|ananas Nuss|nuss'),
    days: [
      { title: 'Das Nashorn', todo: 'Alle Lauttiere begrüßen. Neu: Nashorn, nnn durch die Nase. Rutschen: NA, NE, NI, NO.' },
      { title: 'Der Uhu', todo: 'Uhu begrüßen, uuu. Rutschen: MU, LU, SU, NU. Silbenteppich: Wer findet alle Silben mit u?' },
      { title: 'Silbenkarten', todo: 'Neue Karten ausschneiden. Na + se, Me + lo + ne legen. Das Kind legt ein Wort, Mama liest es, auch wenn es Quatsch ist.' },
      { title: 'Wörter lesen', todo: 'Wörter-Seite: lesen und das passende Bild ankreuzen. Nuss ist ein kurzes Wort mit nur einem Bogen: lang rutschen, nnn-uuu-sss.' },
      GAME_DAY.path,
    ],
    goals: ['nnn und uuu hören und zeigen', 'Wörter mit zwei und drei Silben lesen', 'zum Wort das passende Bild finden'],
    easy: 'Das Kind darf Mama Silben diktieren, Mama legt die Karten (und macht absichtlich Fehler).',
    hard: 'Nur Wörter mit zwei offenen Silben lesen (Na-se, Ni-na, Mo-na). Nuss und In-sel dürfen warten.',
  },
  {
    n: 5, title: 'R und T', letters: ['R', 'T'], game: 'bingo',
    words: w('Ro-se To-ma-te Ti-mo Ro-sa Mo-tor Tor Ra-sen En-te|ente Tas-se|tasse Son-ne|sonne Nest|nest'),
    days: [
      { title: 'Die Robbe', todo: 'Alle Lauttiere begrüßen. Neu: Robbe, rrr im Hals. Rutschen: RA, RO, RU, RE.' },
      { title: 'Der Tiger', todo: 'Tiger begrüßen: t ganz kurz, ohne e danach. t ist ein kurzer Laut, er kann nicht rutschen: er hüpft zum Silbenmacher, TA, TO, TI. Silbenteppich lesen.' },
      { title: 'Silbenkarten', todo: 'Neue Karten ausschneiden. To + ma + te legen. Jetzt gibt es so viele Karten, dass ihr eine ganze Wörterschlange legen könnt.' },
      { title: 'Wörter lesen', todo: 'Wörter-Seite lesen und Bilder ankreuzen. Bei Son-ne und Tas-se hört die erste Silbe mit einem Mitlaut auf: Son, Tas.' },
      GAME_DAY.bingo,
    ],
    goals: ['rrr und t hören und zeigen', 'kurze Laute (t) richtig an den Silbenmacher hängen', 'Wörter mit drei Silben lesen (To-ma-te)'],
    easy: 'Eigene Namen und Lieblingswörter mit den Karten legen, die schon gehen.',
    hard: 'Den Tiger-Laut üben: Hand vor den Mund, nur ein kurzer Hauch. Nicht „te“ sagen, sonst wird aus T + A ein „tea“.',
  },
  {
    n: 6, title: 'Lesefest', letters: [], game: 'path',
    words: w('To-ma-te Sa-la-mi Me-lo-ne|melone A-na-nas|ananas Ro-si-ne Ma-ro-ne La-ter-ne Mi-mo-se'),
    days: [
      { title: 'Großer Silbenteppich', todo: 'Alle Lauttiere begrüßen, mit allen Gebärden. Dann der große Silbenteppich mit allen Lauten. Wie schnell schafft ihr eine Reihe? Nicht stoppen, einfach freuen.' },
      { title: 'Lange Wörter', todo: 'Wörter mit drei Silben lesen: erst die Silben einzeln, dann rückwärts und vorwärts zusammensetzen. Die Silbenkarten helfen.' },
      { title: 'Ja oder nein?', todo: 'Die Fragen auf der Seite lesen. Das Kind liest Silbe für Silbe, Mama hilft bei kleinen Wörtern wie ist und ein. Ja oder nein ankreuzen, Quatschfragen dürfen laut belacht werden.' },
      { title: 'Die erste Geschichte', todo: 'Die Mini-Geschichte gemeinsam lesen: Das Kind liest die langen Silbenwörter, Mama hilft bei den kleinen. Am nächsten Tag liest das Kind schon mehr allein.' },
      { title: 'Lesefest und Urkunde', todo: 'Silbenweg mit Wörtern spielen, danach die Urkunde ausfüllen und aufhängen. Die Geschichte jemandem vorlesen: Oma, Papa oder dem Kuscheltier.' },
    ],
    goals: ['alle Silben mit M A O L I E S N U R T lesen', 'Wörter mit drei Silben lesen', 'eine kleine Geschichte mit Hilfe lesen'],
    easy: 'Als Nächstes kommen neue Laute (P, D, W, F, H, K) nach demselben Rhythmus, oder ihr schreibt eure eigenen Wörter auf Silbenkarten.',
    hard: 'Lieber Woche 5 noch einmal. Die Urkunde gibt es für das Durchhalten, nicht für perfektes Lesen.',
  },
];

/** Fragen für die Wiederholungswoche: Ja oder nein? Nur mit Lauten des Kurses, außer dem Signalwort „ein“ (lesen Eltern mit). */
export const COURSE_QUESTIONS: CourseQuestion[] = [
  { q: 'Ist Tee nass?', yes: true },
  { q: 'Ist Sa-lat li-la?', yes: false },
  { q: 'Ist To-ma-te rot?', yes: true },
  { q: 'Ist O-mas Na-se li-la?', yes: false },
  { q: 'Ist Li-mo nass?', yes: true },
  { q: 'Ist ein E-sel ro-sa?', yes: false },
];

/** Mini-Geschichte für die letzte Woche. {held} ist der Name des Kindes, wenn er mit den Kurslauten lesbar ist, sonst Ti-mo. */
export const COURSE_STORY: CourseStory = {
  title: 'Am See',
  lines: [
    '{held} ist mit O-ma am See.',
    'O-ma isst Sa-la-mi.',
    '{held} isst To-ma-ten.',
    '{held} rennt rum.',
    'O-ma: „{held}! {held}!“',
    '{held} ist im See.',
    '{held} ist nass.',
    'Nun ist O-ma nass.',
  ],
};

/** Alle Laute des Kurses in ihrer Reihenfolge. */
export const COURSE_ALL_LETTERS = COURSE_WEEKS.flatMap((wk) => wk.letters);
