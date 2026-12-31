import type { CourseDay, CourseGame, CourseStory, CourseWeek, CourseWord } from './syllableCourse';
import { SOUND_ANIMALS } from './syllableMethod';

/**
 * Silbenkurs Teil 2 „Alle Buchstaben lesen“: Wochen 7 bis 19, gleicher Rhythmus wie Teil 1
 * (5 Tage zu 10 Minuten). Pro Woche zwei bis vier neue Laute, zwei Lesefest-Wochen zum Festigen.
 * Alle Wörter, Fragen und Geschichten nur aus Lauten, die bis dahin dran waren (tests/syllableCourse.test.ts).
 */

const w = (s: string): CourseWord[] => s.trim().split(/\s+/).map((t) => {
  const [word, ill] = t.split('|');
  return ill ? { w: word, ill } : { w: word };
});

const GAME_TODO: Record<CourseGame, [string, string]> = {
  path: ['Spieltag: Silbenweg', 'Würfeln, vorgehen, lesen, was auf dem Feld steht. Auf einem Lauttier-Feld macht ihr beide die Gebärde. Wer zuerst im Ziel ist, malt den Kreis in der Leseraupe aus.'],
  bingo: ['Spieltag: Silbenbingo', 'Silbenkarten verdeckt hinlegen, abwechselnd ziehen und vorlesen. Wer die Silbe hat, legt einen Knopf darauf. Drei in einer Reihe: Bingo!'],
  memory: ['Spieltag: Wörter-Memory', 'Memory ausschneiden, verdeckt hinlegen. Jede Karte wird laut gelesen, erst in Silben, dann schnell. Mama liest auch mal absichtlich falsch: Wer merkt es?'],
};

const intro = (l: string) => {
  const a = SOUND_ANIMALS[l];
  return `${a.animal} begrüßen: „${a.rhyme}“ Gebärde zeigen und nachmachen.`;
};

/** Fünf Tage nach dem bewährten Muster: neue Laute, Rutschen und Teppich, Karten, Wörter, Spiel. */
function days(letters: string[], game: CourseGame, notes: { first?: string; second?: string; cards?: string; words?: string }): CourseDay[] {
  const [a, ...rest] = letters;
  const name = (l: string) => SOUND_ANIMALS[l].animal;
  return [
    { title: name(a), todo: `Alle Lauttiere kurz mit Gebärde begrüßen. Neu: ${intro(a)} ${notes.first ?? ''}`.trim() },
    { title: rest.map(name).join(' und ') + ' und der Silbenteppich', todo: `${rest.map(intro).join(' ')} ${notes.second ?? ''} Dann Silbenteppich: Mama zeigt, das Kind liest, dann umgekehrt.`.replace(/\s+/g, ' ').trim() },
    { title: 'Silbenkarten', todo: `Neue Silbenkarten ausschneiden und in den Umschlag. ${notes.cards ?? 'Wörter von der Kartenseite legen und lesen, dann Quatschwörter bauen.'}` },
    { title: 'Wörter lesen', todo: `Wörter-Seite: Silbe für Silbe, dann schnell. Passendes Bild ankreuzen oder schnell ein Bild malen. ${notes.words ?? ''}`.trim() },
    { title: GAME_TODO[game][0], todo: GAME_TODO[game][1] },
  ];
}

const story = (title: string, lines: string[]): CourseStory => ({ title, lines });

export const COURSE2_WEEKS: CourseWeek[] = [
  {
    n: 7, title: 'W und F', letters: ['W', 'F'], game: 'memory',
    words: w('O-fen|ofen Af-fe|affe Wal Wolf Wol-le Wurm Was-ser Fo-to Te-le-fon'),
    days: days(['W', 'F'], 'memory', { first: 'www summt lang und kann rutschen: WA, WO, WI.', second: 'Auch fff ist ein langer Laut: FA, FO, FU.', words: 'Te-le-fon hat drei Bögen!' }),
    goals: ['www und fff hören und zeigen', 'Silben mit W und F lesen', 'Wörter wie Wol-le und Te-le-fon lesen'],
    easy: 'Wörterjagd im Haus: Was fängt mit www oder fff an? Ein Zettel mit dem Wort dran, das Kind liest es später vor.',
    hard: 'W und F klingen ähnlich. Spiegel nehmen: Bei beiden beißen die Zähne auf die Lippe, bei www summt es, bei fff pustet nur Luft.',
  },
  {
    n: 8, title: 'H und EI', letters: ['H', 'EI'], game: 'bingo',
    words: w('Hut|hut Ha-se Ho-se Hals Ei-mer Eis Sei-fe Lei-ne Mei-se'),
    days: days(['H', 'EI'], 'bingo', {
      first: 'hhh ist nur warme Luft, ganz leise: HA, HO, HU.',
      second: 'EI ist neu: zwei Buchstaben, ein Laut. E und I halten sich an der Hand und sagen zusammen ei.',
      cards: 'Neu sind Karten mit ei: Ei-mer, Sei-fe. Wer findet das ei in den Wörtern?',
    }),
    goals: ['hhh und ei hören und zeigen', 'wissen: E und I zusammen klingen ei', 'Wörter wie Ei-mer und Sei-fe lesen'],
    easy: 'Ei-Detektiv: in Büchern oder auf Packungen ei suchen und mit dem Finger einkreisen.',
    hard: 'Mit zwei Silbenkarten spielen: E-Karte und I-Karte zusammenschieben, dann ist es ein ei. Auseinanderziehen: e, i.',
  },
  {
    n: 9, title: 'P und D', letters: ['P', 'D'], game: 'path',
    words: w('Pa-pa O-pa Pi-lot Pup-pe Pal-me Lam-pe Nu-del Do-se Del-fin Hund'),
    days: days(['P', 'D'], 'path', {
      first: 'p ist ein kurzer Laut wie t: Er hüpft zum Silbenmacher, PA, PO, PI. Nicht „pe“ sagen.',
      second: 'Auch d ist kurz: DA, DO, DU. Hand an den Hals: Bei d brummt es ein bisschen, bei t nicht.',
    }),
    goals: ['p und d hören und zeigen', 'kurze Laute an den Silbenmacher hängen', 'Wörter wie Pi-lot und Del-fin lesen'],
    easy: 'Pa-pa und O-pa einen Zettel mit ihrem Wort schreiben (Mama schreibt vor), das Kind liest vor und übergibt ihn.',
    hard: 'P und D sehen sich ähnlich wie Kopf und Bauch: Bei P ist der Bauch oben, bei D ist der ganze Strich ein Bauch.',
  },
  {
    n: 10, title: 'K und AU', letters: ['K', 'AU'], game: 'memory',
    words: w('Haus|haus Maus|maus Au-to Rau-pe Ka-mel Ki-no Kuh Kis-sen Ka-ter Pau-se'),
    days: days(['K', 'AU'], 'memory', {
      first: 'k ist kurz und kommt hinten aus dem Mund: KA, KO, KI.',
      second: 'AU ist wie EI: zwei Buchstaben, ein Laut. A und U sagen zusammen au.',
      words: 'Bei Haus und Maus nur einen Bogen machen: Das ganze Wort ist eine Silbe.',
    }),
    goals: ['k und au hören und zeigen', 'ei und au sicher unterscheiden', 'Wörter wie Rau-pe und Ka-mel lesen'],
    easy: 'Reimkette: Haus, Maus, Laus ... Mama schreibt die Reimwörter auf, das Kind liest sie.',
    hard: 'ei und au nebeneinander legen und abwechselnd zeigen: ei (Eichhörnchen-Gebärde), au (Hand an die Wange).',
  },
  {
    n: 11, title: 'Lesefest: Der Wind', letters: [], game: 'path',
    words: w('Te-le-fon Pi-lot Ka-mel Rau-pe Del-fin Pu-del Ei-mer Au-to'),
    days: [
      { title: 'Großer Silbenteppich', todo: 'Alle Lauttiere mit Gebärde begrüßen, auch die aus Teil 1. Dann den großen Silbenteppich lesen, jede gelesene Silbe ausmalen.' },
      { title: 'Lange Wörter', todo: 'Wörter mit drei Silben lesen, erst Silbe für Silbe, dann schnell. Die Silbenkarten aus dem Umschlag helfen beim Legen.' },
      { title: 'Ja oder nein?', todo: 'Fragen lesen und ankreuzen. Lachen über die Quatschfragen ist ausdrücklich erlaubt.' },
      { title: 'Die Geschichte', todo: 'Die Geschichte gemeinsam lesen: Mama liest einen Satz, das Kind den nächsten. Morgen tauschen.' },
      { title: 'Vorlesen und Silbenweg', todo: 'Das Kind liest die Geschichte jemandem vor. Danach Silbenweg mit Wörtern.' },
    ],
    goals: ['alle Laute bis jetzt sicher lesen', 'Fragen lesen und beantworten', 'eine Geschichte mit Hilfe vorlesen'],
    easy: 'Eigene Fragen erfinden: Mama schreibt sie in Silben auf (blau und rot geht auch mit Buntstiften).',
    hard: 'Die Geschichte drei Tage lang wiederholen. Beim dritten Mal klingt es schon viel flüssiger, und genau das ist das Ziel.',
    questions: [
      { q: 'Ist Eis kalt?', yes: true },
      { q: 'Kann ein Hut lau-fen?', yes: false },
      { q: 'Ist ein Pu-del ein Hund?', yes: true },
      { q: 'Kann ein Wal ren-nen?', yes: false },
      { q: 'Hat ei-ne Maus ei-nen Hut?', yes: false },
      { q: 'Ist ein Del-fin im Was-ser?', yes: true },
    ],
    story: story('Der Wind', [
      '{held} und Pa-pa sind am See.',
      'Pa-pa hat ei-nen Hut.',
      'Da kommt Wind.',
      'Hui! Der Hut ist fort.',
      'Wo ist der Hut?',
      'Er ist im See.',
      'Ei-ne En-te hat den Hut.',
      'Pa-pa ruft: „He, En-te!“',
      'Nun hat Pa-pa den Hut.',
      'Er ist nass.',
    ]),
  },
  {
    n: 12, title: 'B und G', letters: ['B', 'G'], game: 'bingo',
    words: w('Ball|ball Baum|baum I-gel|igel Ba-na-ne Ga-bel Gans Bus Re-gen Berg Bo-gen'),
    days: days(['B', 'G'], 'bingo', {
      first: 'b ist kurz, die Lippen machen auf: BA, BO, BU. Hand an den Hals: Es brummt, bei p nicht.',
      second: 'g ist kurz und kommt hinten aus dem Hals: GA, GO, GI.',
    }),
    goals: ['b und g hören und zeigen', 'b und p, g und k auseinanderhalten', 'Wörter wie Ba-na-ne und Ga-bel lesen'],
    easy: 'Einkaufszettel lesen: Mama schreibt drei Sachen in Silben auf (Ba-na-nen, Ei-er ...), das Kind liest im Laden vor.',
    hard: 'b und d verwechseln sehr viele Kinder bis in die zweite Klasse, das ist normal. Merksatz: Erst der Strich, dann der Bauch beim b (wie bei B).',
  },
  {
    n: 13, title: 'SCH und Z', letters: ['SCH', 'Z'], game: 'memory',
    words: w('Fisch|fisch Herz|herz Schaf Schuh Ta-sche Ze-bra Zelt Zahn Pilz'),
    days: days(['SCH', 'Z'], 'memory', {
      first: 'SCH sind drei Buchstaben für einen Laut, wie bei ei. Finger auf die Lippen: schhh.',
      second: 'z klingt wie ts, ganz kurz: ZA, ZO, ZE.',
      cards: 'Mit sch und z gibt es viele neue Wörter. Legt Schu-he, Ta-sche, Ze-bra.',
    }),
    goals: ['sch und z hören und zeigen', 'sch als einen Laut lesen, nicht s-c-h', 'Wörter wie Ta-sche und Ze-bra lesen'],
    easy: 'Sch-Jagd: Schuh, Schrank, Schal, Schüssel. Wer findet die meisten Dinge im Haus?',
    hard: 'SCH-Karte basteln: die drei Buchstaben auf einen Streifen, der zusammen bleibt. Beim Lesen immer den ganzen Streifen zeigen.',
  },
  {
    n: 14, title: 'Ä, Ö und Ü', letters: ['Ä', 'Ö', 'Ü'], game: 'path',
    words: w('Lö-we|loewe Löf-fel|loeffel Kä-se Bär Tür Mö-we Rü-be Hüt-te Ge-mü-se Kö-nig'),
    days: [
      { title: 'Die Pünktchen-Buchstaben', todo: 'Alle Lauttiere begrüßen. Neu: Zwei Pünktchen machen aus A ein Ä, aus O ein Ö, aus U ein Ü. Erst Ä mit dem Äffchen: „Das Äffchen gähnt: äää.“' },
      { title: 'Möwe und Küken', todo: 'Ö wie Möwe: „Die Möwe staunt: ööö.“ Ü wie Küken: „Das Küken piepst: üüü.“ Lippen spitzen und im Spiegel anschauen. Dann Silbenteppich.' },
      { title: 'Silbenkarten', todo: 'Neue Karten ausschneiden. Paare legen: Hut und Hü-te? Ha-se und Hä-sin? Mama sagt ein Wort, das Kind zeigt: mit oder ohne Pünktchen?' },
      { title: 'Wörter lesen', todo: 'Wörter-Seite lesen und Bilder ankreuzen. Kö-nig, Ge-mü-se: lange Wörter, schön langsam.' },
      { title: GAME_TODO.path[0], todo: GAME_TODO.path[1] },
    ],
    goals: ['ä, ö, ü hören und zeigen', 'wissen: Pünktchen verändern den Laut', 'Wörter wie Lö-we und Kö-nig lesen'],
    easy: 'Ein Wort, zwei Laute: Maus und Mäu-se, Hut und Hü-te, Topf und Töp-fe. Mama schreibt, das Kind liest.',
    hard: 'Nur Ä und Ö diese Woche, Ü kommt nächste Woche dazu. Drei neue Laute sind viel.',
  },
  {
    n: 15, title: 'CH und IE', letters: ['CH', 'IE'], game: 'bingo',
    words: w('Ku-chen Dra-che Buch Milch Koch Bie-ne Wie-se Spie-gel Tie-re Brief'),
    days: days(['CH', 'IE'], 'bingo', {
      first: 'CH: zwei Buchstaben, ein Laut. Nach a, o, u faucht er hinten wie ein Drache (Buch, Koch), sonst klingt er weich wie in ich.',
      second: 'IE ist ein langes iii. Das e sagt nichts, es macht das i nur lang. Die Biene fliegt lange: iiie.',
    }),
    goals: ['ch und ie hören und zeigen', 'ie als langes i lesen', 'Wörter wie Ku-chen und Bie-ne lesen'],
    easy: 'Kleine Wörter, die jetzt gehen: ich, die, wie, sie, nicht. Auf Kärtchen schreiben und als Blitzwörter üben.',
    hard: 'ie ist eine Regel, kein Laut zum Rutschen. Einfach die ie-Karte immer zusammen zeigen und lang lesen.',
  },
  {
    n: 16, title: 'J, EU und V', letters: ['J', 'EU', 'V'], game: 'memory',
    words: w('Ja-gu-ar Ju-li Jo-jo Eu-le Feu-er Heu Freund Vo-gel Va-ter Vul-kan'),
    days: [
      { title: 'Der Jaguar', todo: `Alle Lauttiere begrüßen. Neu: ${intro('J')} j klingt wie am Anfang von ja: JA, JO, JU.` },
      { title: 'Die Eule', todo: `${intro('EU')} EU ist wieder zwei Buchstaben, ein Laut, und klingt wie oi. Dann Silbenteppich.` },
      { title: 'Der Vogel', todo: `${intro('V')} V klingt fast immer wie fff: Vo-gel, Va-ter. Im Silbenteppich die Silben mit v finden.` },
      { title: 'Wörter lesen und Silbenkarten', todo: 'Neue Karten ausschneiden, Wörter legen. Dann die Wörter-Seite lesen und Bilder malen.' },
      { title: GAME_TODO.memory[0], todo: GAME_TODO.memory[1] },
    ],
    goals: ['j, eu und v hören und zeigen', 'wissen: V klingt meist wie F', 'Wörter wie Eu-le und Vo-gel lesen'],
    easy: 'Die Lautwand ist fast voll. Lautwand-Quiz: Mama macht eine Gebärde, das Kind zeigt den Buchstaben.',
    hard: 'Ei, au, eu sind sich ähnlich. Nur diese drei Karten mischen und raten lassen, jeden Tag eine Minute.',
  },
  {
    n: 17, title: 'St, Sp und Pf', letters: ['ST', 'SP', 'PF'], game: 'path',
    words: w('Ap-fel|apfel Stern Stein Stuhl Stie-fel Spin-ne Spiel Pferd Kopf Topf'),
    days: [
      { title: 'Der Storch', todo: `Alle Lauttiere begrüßen. Neu: ${intro('ST')} Am Wortanfang liest man St wie scht: Stern, Stein.` },
      { title: 'Die Spinne', todo: `${intro('SP')} Am Wortanfang liest man Sp wie schp: Spiel, Spin-ne. In der Mitte bleibt es s-t (Nest, Wes-pe).` },
      { title: 'Das Pferd', todo: `${intro('PF')} Pf sind zwei Laute ganz schnell hintereinander. Dann Silbenteppich.` },
      { title: 'Wörter lesen', todo: 'Neue Karten ausschneiden. Wörter-Seite lesen und Bilder ankreuzen oder malen.' },
      { title: GAME_TODO.path[0], todo: GAME_TODO.path[1] },
    ],
    goals: ['St und Sp am Wortanfang richtig lesen (scht, schp)', 'pf lesen', 'Wörter wie Stie-fel und Spin-ne lesen'],
    easy: 'Auf Spaziergängen Schilder lesen: Stopp, Straße (das ß kommt nächste Woche), Post.',
    hard: 'Nur St diese Woche. Sp und Pf vertragen auch eine Woche später.',
  },
  {
    n: 18, title: 'ß, Qu, X und ck', letters: ['ß', 'QU', 'X', 'C'], game: 'bingo',
    words: w('So-cke|socke Ja-cke Zu-cker Fuß Stra-ße Qual-le Quark He-xe Ta-xi Box'),
    days: [
      { title: 'Das ß', todo: 'Alle Lauttiere begrüßen. Neu: ß klingt wie ein scharfes sss. Es steht nie am Wortanfang: Fuß, Stra-ße, groß.' },
      { title: 'Qu und X', todo: 'Qu klingt wie kw: Qual-le, Quark. X klingt wie ks: He-xe, Ta-xi. Beide sind selten, es reicht, sie zu erkennen.' },
      { title: 'Das ck', todo: 'C kommt im Deutschen fast nur in ck und ch vor. ck klingt wie k und steht nach einem kurzen Laut: So-cke, Ja-cke. Dann Silbenteppich.' },
      { title: 'Wörter lesen', todo: 'Neue Karten ausschneiden. Wörter-Seite lesen. Jetzt kennt das Kind alle Buchstaben, die in Büchern für die erste Klasse vorkommen.' },
      { title: GAME_TODO.bingo[0], todo: GAME_TODO.bingo[1] },
    ],
    goals: ['ß, qu, x und ck erkennen und lesen', 'wissen: Es gibt jetzt keinen unbekannten Buchstaben mehr (außer y)', 'Wörter wie Stra-ße und He-xe lesen'],
    easy: 'Das y gibt es auch noch (Ponys, Baby), es kommt selten vor. Einfach zeigen, wenn es auftaucht.',
    hard: 'Diese Woche ist zum Kennenlernen, nicht zum Können. ß und ck reichen völlig.',
  },
  {
    n: 19, title: 'Großes Lesefest: Im Wald', letters: [], game: 'path',
    words: w('Eich-hörn-chen Schmet-ter-ling Ruck-sack Spa-zier-gang Fahr-rad Ku-chen-tel-ler'),
    days: [
      { title: 'Großer Silbenteppich', todo: 'Alle Lauttiere aus beiden Teilen mit Gebärde begrüßen. Dann der große Silbenteppich mit allen Lauten.' },
      { title: 'Riesenwörter', todo: 'Wörter mit vier und fünf Silben: erst Silbe für Silbe, dann schnell. Wer schafft Ku-chen-tel-ler ohne Pause?' },
      { title: 'Ja oder nein?', todo: 'Fragen lesen und ankreuzen. Das Kind liest jetzt auch die kleinen Wörter selbst.' },
      { title: 'Die Geschichte', todo: 'Die Geschichte zusammen lesen, am nächsten Tag noch einmal. Wer liest schon ganze Sätze allein?' },
      { title: 'Lesefest und Urkunde', todo: 'Silbenweg spielen, Geschichte vorlesen (Oma, Papa, Kuscheltier), Urkunde ausfüllen und aufhängen. Alle Buchstaben geschafft!' },
    ],
    goals: ['alle Buchstaben und Laute lesen', 'Wörter mit vier Silben lesen', 'eine Geschichte mit zehn Sätzen vorlesen'],
    easy: 'Weiter geht es mit Teil 3: Sätze, Geschichten und der Stift.',
    hard: 'Erst eine Woche Pause, dann das Lesefest noch einmal. Die Urkunde gibt es für das Dranbleiben.',
    questions: [
      { q: 'Kann ein Fisch flie-gen?', yes: false },
      { q: 'Hat ein Pferd vier Bei-ne?', yes: true },
      { q: 'Ist Zu-cker sau-er?', yes: false },
      { q: 'Wohnt ein Eich-hörn-chen im Wald?', yes: true },
      { q: 'Kann ei-ne Kuh Rad fah-ren?', yes: false },
      { q: 'Ist ei-ne Qual-le im Meer?', yes: true },
    ],
    story: story('Im Wald', [
      'Heu-te ist Sonn-tag.',
      '{held} packt sei-nen Ruck-sack.',
      'Mit Ma-ma und Pa-pa geht es in den Wald.',
      'Im Wald ist es still.',
      'Da! Ein Eich-hörn-chen springt von Baum zu Baum.',
      '{held} fin-det ei-nen di-cken Stock.',
      'Un-ter ei-nem Stein sitzt ein Kä-fer.',
      'Ein Specht klopft: tock, tock, tock.',
      'Zum Schluss gibt es Ku-chen und Tee.',
      'Was für ein schö-ner Tag!',
    ]),
  },
];
