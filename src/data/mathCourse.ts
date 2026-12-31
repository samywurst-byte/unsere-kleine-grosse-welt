/**
 * Rechenkurs „Rechnen bis zum Schulstart“: 25 Lernwochen von Januar bis Juli, je drei Rechenzeiten zu etwa 10 Minuten.
 * Orientiert am Bildungsplan Baden-Württemberg, Mathematik Klasse 1 (Zahlen bis 20, Zerlegen, Plus und Minus,
 * Formen und Muster, Lage im Raum, Geld, Uhr, Daten). Material vor Blatt: Erst legen, dann sehen, dann rechnen.
 * Blätter sind Angebote: Die Antwort sagen reicht, schreiben darf das Kind, wenn es mag.
 */

export type MathMaterial = 'm-dots' | 'm-cards' | 'm-path' | 'm-frames' | 'm-coins' | 'm-clock';

export type MathSheet =
  | 'dice' | 'dots5' | 'dots10' | 'count5' | 'count10' | 'compare' | 'neighbors10' | 'frame' | 'position'
  | 'shapes' | 'patterns' | 'patterns2' | 'house6' | 'house10' | 'pairs10' | 'dotadd' | 'story-add' | 'add10'
  | 'swap' | 'dotsub' | 'story-sub' | 'sub10' | 'family10' | 'wall10' | 'twenty' | 'neighbors20' | 'double'
  | 'analog' | 'money' | 'clock' | 'tally' | 'add20' | 'sub20' | 'story-mix' | 'wall20' | 'pass';

export interface MathSession { title: string; todo: string }

export interface MathWeek {
  /** Lernwoche 1 bis 25 (Ferien zählen nicht mit). */
  n: number;
  title: string;
  /** Bereich im Bildungsplan, für die Eltern. */
  area: 'Zahlen' | 'Plus und Minus' | 'Raum und Form' | 'Größen' | 'Daten' | 'Wiederholen';
  sessions: [MathSession, MathSession, MathSession];
  /** Mathe im Alltag, ohne Blatt. */
  everyday: string;
  goals: string[];
  material?: MathMaterial[];
  sheets: MathSheet[];
  /** Freiwilliger Vorgriff auf Klasse 1 (nur wenn es leicht geht). */
  optional?: boolean;
}

const s = (title: string, todo: string): MathSession => ({ title, todo });

export const MATH_WEEKS: MathWeek[] = [
  {
    n: 1, title: 'Würfelbilder und Fingerbilder', area: 'Zahlen', material: ['m-dots'], sheets: ['dice', 'dots5'],
    sessions: [
      s('Blitzblick mit Würfeln', 'Einen Würfel kurz zeigen und wieder verdecken: Wie viele Punkte? Ziel ist, bis 5 nicht mehr zu zählen, sondern zu sehen. Dann tauschen, das Kind zeigt.'),
      s('Fingerbilder', 'Mama sagt eine Zahl bis 10, das Kind zeigt sie mit den Fingern, ohne einzeln abzuzählen. Fünf ist immer eine ganze Hand. Dann umgekehrt.'),
      s('Punktekarten', 'Punktekarten ausschneiden, kurz zeigen, Anzahl sagen. Danach das Blatt Würfelbilder gemeinsam machen.'),
    ],
    everyday: 'Beim Tischdecken: Wie viele Teller brauchen wir? Erst schätzen, dann prüfen.',
    goals: ['Würfelbilder bis 6 auf einen Blick erkennen', 'Zahlen bis 10 mit Fingern zeigen, ohne zu zählen'],
  },
  {
    n: 2, title: 'Zählen bis 20', area: 'Zahlen', material: ['m-cards', 'm-path'], sheets: ['count5'],
    sessions: [
      s('Zählen vorwärts und rückwärts', 'Bei jeder Zahl eine Treppenstufe gehen: hoch bis 20, runter bis 0. Rückwärts zählen ist schwerer und genauso wichtig. Raketenstart: 10, 9, 8 ... 0, los!'),
      s('Zahlenkarten', 'Zahlenkarten 0 bis 20 ausschneiden. Erst 0 bis 10 in eine Reihe legen, dann eine Karte heimlich umdrehen: Welche fehlt?'),
      s('Spiel: Zahlenweg', 'Würfeln, vorgehen und dabei die Zahlen laut mitzählen. Auf den Sternfeldern: noch einmal würfeln.'),
    ],
    everyday: 'Weiterzählen ab einer beliebigen Zahl: „Zähl ab 7 weiter!“ Im Auto, beim Anziehen, beim Warten.',
    goals: ['bis 20 vorwärts zählen', 'von 10 rückwärts zählen', 'von einer Zahl aus weiterzählen'],
  },
  {
    n: 3, title: 'Zahl und Menge bis 10', area: 'Zahlen', sheets: ['count10', 'dots10'],
    sessions: [
      s('Zahlen lesen', 'Zahlenkarten 0 bis 10 mischen. Eine ziehen, die Zahl sagen und so viele Steine oder Nudeln daneben legen.'),
      s('Zählen mit Zeigefinger', 'Dinge im Bild zählen: Jedes Ding nur einmal berühren, die letzte Zahl ist die Anzahl. Dann das Blatt „Zähle und kreise ein“.'),
      s('Male so viele', 'Das Kind würfelt mit zwei Würfeln oder zieht eine Zahlenkarte und malt so viele Punkte auf das Blatt.'),
    ],
    everyday: 'Einkauf: Leg 6 Äpfel in die Tüte. Wie viele Eier sind noch im Karton?',
    goals: ['Zahlen 0 bis 10 lesen', 'Mengen bis 10 sicher abzählen', 'zu einer Zahl die Menge legen'],
  },
  {
    n: 4, title: 'Mehr, weniger, gleich viel', area: 'Zahlen', sheets: ['compare', 'neighbors10'],
    sessions: [
      s('Wer hat mehr?', 'Beide greifen eine Handvoll Steine und legen sie in Reihen nebeneinander. Wer hat mehr? Wie viele mehr? Paare bilden hilft: Wer bleibt übrig?'),
      s('Größer oder kleiner?', 'Zwei Zahlenkarten ziehen. Welche Zahl ist größer? Das Krokodil frisst immer die größere Zahl: Mit dem Arm ein Maul machen.'),
      s('Nachbarzahlen', 'Zahlenkarten 0 bis 10 in eine Reihe legen. Eine Zahl zeigen: Wer wohnt davor, wer danach? Dann das Blatt Nachbarzahlen.'),
    ],
    everyday: 'Treppe: Auf welcher Stufe stehst du? Und eine Stufe drüber, eine drunter?',
    goals: ['Mengen vergleichen: mehr, weniger, gleich viel', 'die größere von zwei Zahlen zeigen', 'Vorgänger und Nachfolger bis 10 nennen'],
  },
  {
    n: 5, title: 'Kraft der Fünf und das Zehnerfeld', area: 'Zahlen', material: ['m-frames'], sheets: ['frame'],
    sessions: [
      s('Das Zehnerfeld', 'Zehnerfeld aus dem Material nehmen. Plättchen (Knöpfe, Nudeln) immer von links oben füllen: erst die obere Reihe mit 5, dann unten. 7 ist: 5 oben und 2 unten.'),
      s('Blitzblick mit dem Zehnerfeld', 'Mama legt eine Zahl, zeigt sie 2 Sekunden. Wie viele? Das Kind sieht: „5 und noch 3, also 8.“ Dann tauschen.'),
      s('Blatt Zehnerfeld', 'Das Blatt Zehnerfeld gemeinsam machen. Die Antwort sagen reicht, Mama schreibt sie auf, oder das Kind schreibt selbst.'),
    ],
    everyday: 'Hände sind Zehnerfelder: 8 ist eine ganze Hand und noch 3 Finger.',
    goals: ['Zahlen bis 10 ins Zehnerfeld legen', 'Zahlen im Zehnerfeld auf einen Blick erkennen (5 und noch ...)'],
  },
  {
    n: 6, title: 'Links, rechts, oben, unten', area: 'Raum und Form', sheets: ['position', 'frame'],
    sessions: [
      s('Körper-Spiel', 'Hebe die rechte Hand, tippe mit der linken Hand auf dein rechtes Knie. Ein Armband oder Punkt auf der rechten Hand hilft. Rechts und links zu verwechseln ist mit 5 Jahren normal.'),
      s('Wo ist der Ball?', 'Ein Kuscheltier verstecken und mit Lagewörtern beschreiben: auf, unter, neben, hinter, vor, zwischen. Das Kind sucht, dann beschreibt das Kind.'),
      s('Blatt: Wo ist was?', 'Mama liest die Fragen auf dem Blatt vor, das Kind zeigt oder kreist ein. Danach eine Runde Blitzblick mit dem Zehnerfeld.'),
    ],
    everyday: 'Beim Tischdecken: Die Gabel liegt links vom Teller, das Messer rechts.',
    goals: ['oben, unten, neben, zwischen benutzen', 'die rechte und linke Hand meistens richtig zeigen'],
  },
  {
    n: 7, title: 'Formen und Muster', area: 'Raum und Form', sheets: ['shapes', 'patterns'],
    sessions: [
      s('Formen suchen', 'Kreis, Dreieck, Viereck (Quadrat und Rechteck) im Haus suchen: Teller, Fenster, Tür, Sandwich. Wie viele Ecken hat es?'),
      s('Formen-Bild', 'Das Blatt Formen: Alle Kreise in einer Farbe ausmalen, alle Dreiecke in einer anderen. Dann zählen: Wie viele sind es?'),
      s('Muster fortsetzen', 'Mit Bausteinen oder Besteck ein Muster legen (Löffel, Gabel, Löffel, Gabel ...). Wie geht es weiter? Dann das Blatt Muster.'),
    ],
    everyday: 'Muster finden: Zebrastreifen, Socken, Fliesen. Ein Klatsch-Muster: klatschen, stampfen, klatschen ...',
    goals: ['Kreis, Dreieck, Viereck erkennen und benennen', 'einfache Muster erkennen und fortsetzen'],
  },
  {
    n: 8, title: 'Zahlen zerlegen bis 6', area: 'Zahlen', sheets: ['house6'],
    sessions: [
      s('Die Schüttelbox', 'In eine kleine Dose mit Trennwand (Eierkarton geht auch) 5 Knöpfe legen, schütteln, öffnen: 3 links und 2 rechts. Welche Zerlegungen findet ihr alle?'),
      s('Hände verstecken', 'Mama hat 6 Steine, versteckt einige in der Hand. 4 liegen noch da: Wie viele sind versteckt? Dann tauschen.'),
      s('Zahlenhaus', 'Im Zahlenhaus wohnt oben die Zahl, in jedem Stockwerk zwei Zahlen, die zusammen so viel sind. Das Blatt mit Plättchen legen, dann sagen oder schreiben.'),
    ],
    everyday: '5 Gummibärchen auf zwei Teller verteilen: Wie viele Möglichkeiten gibt es?',
    goals: ['Zahlen bis 6 auf verschiedene Arten zerlegen', 'fehlende Teile finden (6 ist 4 und ...)'],
  },
  {
    n: 9, title: 'Zahlen zerlegen bis 10', area: 'Zahlen', sheets: ['house10'],
    sessions: [
      s('Schüttelbox mit 8', 'Wie in der letzten Woche, jetzt mit 7, 8 oder 9 Knöpfen. Alle Zerlegungen in eine Tabelle: Mama schreibt, das Kind diktiert.'),
      s('Zehnerfeld mit zwei Farben', 'Zahl ins Zehnerfeld legen, mit zwei Farben: 7 sind 4 rote und 3 blaue. Wie geht es noch?'),
      s('Zahlenhäuser', 'Das Blatt Zahlenhäuser. Wer ein Muster entdeckt (eine Zahl wird größer, die andere kleiner), ist ein Mathe-Detektiv!'),
    ],
    everyday: 'Treppen-Spiel: 8 Stufen hochhüpfen, dabei zweimal hüpfen: Wie viele beim ersten, wie viele beim zweiten Sprung?',
    goals: ['Zahlen bis 10 zerlegen', 'systematisch alle Zerlegungen finden'],
  },
  {
    n: 10, title: 'Verliebte Zahlen', area: 'Zahlen', sheets: ['pairs10'],
    sessions: [
      s('Zehnerfeld voll machen', 'Eine Zahl ins Zehnerfeld legen. Wie viele fehlen bis zur 10? Die leeren Plätze verraten es.'),
      s('Memory der Zehnerfreunde', 'Zahlenkarten 0 bis 10 verdeckt hinlegen. Wer zwei Karten aufdeckt, die zusammen 10 sind, darf sie behalten (3 und 7, 6 und 4 ...).'),
      s('Blatt Verliebte Zahlen', 'Das Blatt gemeinsam machen. Die Hände helfen: 10 Finger, 7 hoch, wie viele sind unten?'),
    ],
    everyday: 'Kegeln mit 10 Flaschen: Wie viele sind umgefallen, wie viele stehen noch?',
    goals: ['alle Zahlenpaare zur 10 kennen (verliebte Zahlen)'],
  },
  {
    n: 11, title: 'Plus: Es kommt etwas dazu', area: 'Plus und Minus', sheets: ['dotadd', 'story-add'],
    sessions: [
      s('Rechengeschichten spielen', 'Mit Kuscheltieren: 3 Tiere sitzen auf dem Sofa, 2 kommen dazu. Wie viele sind es jetzt? Mama schreibt: 3 + 2 = 5. Das Pluszeichen heißt: kommt dazu.'),
      s('Plus mit Punkten', 'Das Blatt Plus mit Punkten: Erst beide Felder anschauen, dann die Summe sagen. Wer bei der größeren Zahl weiterzählt, ist schneller.'),
      s('Eigene Geschichten', 'Mama liest eine Rechengeschichte vom Blatt vor, das Kind legt sie mit Steinen nach. Dann erfindet das Kind eine Geschichte für Mama.'),
    ],
    everyday: 'Am Tisch: 2 Kartoffeln auf dem Teller, 3 kommen dazu. Wie viele sind es jetzt?',
    goals: ['Plus als Dazukommen verstehen', 'Plusaufgaben mit Bildern und Material lösen', 'eine Rechengeschichte erzählen'],
  },
  {
    n: 12, title: 'Plus bis 10', area: 'Plus und Minus', sheets: ['add10', 'swap'],
    sessions: [
      s('Aufgaben legen', 'Plusaufgaben im Zehnerfeld legen: erst die erste Zahl in einer Farbe, dann die zweite in einer anderen. Ablesen.'),
      s('Tauschaufgaben', '2 + 6 und 6 + 2 haben dasselbe Ergebnis. Mit Steinen in zwei Haufen zeigen und den Teller drehen. Trick: Immer bei der größeren Zahl anfangen.'),
      s('Plus-Blatt', 'Das Blatt Plus bis 10. Erlaubt ist alles: Finger, Zehnerfeld, Steine. Aufhören, wenn die Lust weg ist, das Blatt wartet.'),
    ],
    everyday: 'Würfelspiel: zwei Würfel, Augen zusammenzählen. Wer mehr hat, bekommt einen Stein.',
    goals: ['Plusaufgaben bis 10 lösen', 'Tauschaufgaben kennen und nutzen'],
  },
  {
    n: 13, title: 'Minus: Es geht etwas weg', area: 'Plus und Minus', sheets: ['dotsub', 'story-sub'],
    sessions: [
      s('Minus spielen', '6 Kekse auf dem Teller, das Kind isst 2 (wirklich!). Wie viele sind noch da? 6 − 2 = 4. Das Minuszeichen heißt: geht weg.'),
      s('Minus mit Punkten', 'Das Blatt Minus mit Punkten: Durchgestrichene Punkte sind weg. Wie viele bleiben übrig?'),
      s('Geschichten', 'Rechengeschichten vom Blatt vorlesen und mit Steinen nachspielen. Plus oder minus? Kommt etwas dazu oder geht etwas weg?'),
    ],
    everyday: 'Treppe runter: Du stehst auf Stufe 8, gehst 3 runter. Wo bist du?',
    goals: ['Minus als Wegnehmen verstehen', 'Minusaufgaben mit Bildern lösen', 'Plus- und Minus-Geschichten unterscheiden'],
  },
  {
    n: 14, title: 'Minus bis 10', area: 'Plus und Minus', sheets: ['sub10'],
    sessions: [
      s('Zehnerfeld-Minus', 'Zahl ins Zehnerfeld legen, einige Plättchen wegnehmen. Ablesen, was bleibt. Rückwärts zählen hilft bei kleinen Minuszahlen.'),
      s('Hände-Minus', '10 Finger hoch, 3 einklappen. Wie viele stehen noch? Dann mit 8, 9, 7 starten.'),
      s('Minus-Blatt', 'Das Blatt Minus bis 10. Eine Reihe am Tag reicht völlig.'),
    ],
    everyday: 'Beim Einräumen: 7 Becher in der Spülmaschine, 4 sind schon im Schrank. Wie viele fehlen noch?',
    goals: ['Minusaufgaben bis 10 lösen', 'rückwärts zählen als Hilfe nutzen'],
  },
  {
    n: 15, title: 'Aufgabenfamilien und Rechenmauern', area: 'Plus und Minus', sheets: ['family10', 'wall10'],
    sessions: [
      s('Aufgabenfamilie', 'Drei Zahlen sind eine Familie: 3, 5, 8. Daraus entstehen vier Aufgaben: 3 + 5, 5 + 3, 8 − 3, 8 − 5. Mit Steinen zeigen.'),
      s('Rechenmauern', 'Zwei Steine nebeneinander tragen den Stein darüber: Er ist so viel wie beide zusammen. Mit Bauklötzen bauen und Zahlenkarten drauflegen.'),
      s('Blätter', 'Ein Blatt nach Wahl des Kindes: Familien oder Mauern.'),
    ],
    everyday: 'Rätsel beim Spazierengehen: Ich denke an zwei Zahlen, zusammen 7, eine ist 3. Welche ist die andere?',
    goals: ['Plus und Minus als Umkehrung erleben', 'Rechenmauern bis 10 lösen'],
  },
  {
    n: 16, title: 'Zahlen bis 20', area: 'Zahlen', sheets: ['twenty', 'neighbors20'],
    sessions: [
      s('Das Zwanzigerfeld', 'Zwei Zehnerfelder untereinander sind das Zwanzigerfeld. 14 ist ein volles Zehnerfeld und noch 4. Zehn und vier, deshalb heißt es vierzehn.'),
      s('Zehner bündeln', '17 Nudeln abzählen: Immer 10 in ein Glas, Rest daneben. Ein Glas und 7, das ist siebzehn. Achtung: Man sagt die Einer zuerst (sieben-zehn).'),
      s('Blätter', 'Blatt Zwanzigerfeld oder Nachbarzahlen bis 20. Zahlenkarten 11 bis 20 in die Reihe legen.'),
    ],
    everyday: 'Hausnummern, Busnummern, Preise im Laden bis 20 lesen.',
    goals: ['Zahlen bis 20 lesen und legen', 'wissen: 14 ist 10 und 4', 'Nachbarzahlen bis 20 nennen'],
  },
  {
    n: 17, title: 'Verdoppeln und Halbieren', area: 'Plus und Minus', sheets: ['double'],
    sessions: [
      s('Spiegel-Verdoppeln', 'Einen kleinen Spiegel neben 3 Steine stellen: Jetzt sind es 6. Verdoppeln heißt: gleich viel noch einmal. 1 + 1 bis 10 + 10.'),
      s('Gerecht teilen', '8 Erdbeeren gerecht auf zwei Teller teilen: Halbieren. Was passiert bei 7? Eine bleibt übrig, die isst Mama.'),
      s('Blatt', 'Das Blatt Verdoppeln und Halbieren, mit Spiegel oder Steinen.'),
    ],
    everyday: 'Socken und Schuhe: 3 Kinder haben wie viele Schuhe?',
    goals: ['Verdopplungsaufgaben bis 10 + 10 kennen', 'gerade Zahlen halbieren'],
  },
  {
    n: 18, title: 'Plus und Minus bis 20, ohne Zehnerübergang', area: 'Plus und Minus', sheets: ['analog'],
    sessions: [
      s('Kleine Aufgabe, große Aufgabe', '3 + 4 = 7, also ist 13 + 4 = 17. Im Zwanzigerfeld zeigen: Der volle Zehner bleibt einfach liegen.'),
      s('Minus genauso', '8 − 3 = 5, also 18 − 3 = 15. Zahlenkarten legen: die kleine Aufgabe oben, die große darunter.'),
      s('Blatt', 'Das Blatt mit Aufgabenpaaren. Wer das Muster sieht, rechnet die große Aufgabe in einer Sekunde.'),
    ],
    everyday: 'Geld: 12 Euro und 3 Euro dazu? Mit Spielgeld legen.',
    goals: ['Aufgaben bis 20 mit Hilfe der kleinen Aufgabe lösen (13 + 4, 18 − 3)'],
  },
  {
    n: 19, title: 'Geld', area: 'Größen', material: ['m-coins'], sheets: ['money'],
    sessions: [
      s('Münzen kennenlernen', 'Echte Münzen anschauen: 1, 2, 5, 10, 20, 50 Cent, 1 und 2 Euro. Nach Größe und Farbe sortieren. Größer heißt nicht immer mehr wert!'),
      s('Kaufladen', 'Spielgeld ausschneiden. Kaufladen mit Preisen bis 10 Euro: Das Kind bezahlt und Mama gibt Wechselgeld, dann tauschen.'),
      s('Blatt Geld', 'Wie viel Geld ist das? Erst die großen Münzen zählen, dann die kleinen dazu.'),
    ],
    everyday: 'Beim Bäcker selbst bezahlen. In der Geldwelt der App das eigene Sparschwein zählen.',
    goals: ['Euro-Münzen und Scheine bis 20 Euro erkennen', 'Beträge bis 20 Euro legen und zählen'],
  },
  {
    n: 20, title: 'Uhr und Strichlisten', area: 'Daten', material: ['m-clock'], sheets: ['clock', 'tally'],
    sessions: [
      s('Uhr basteln', 'Lernuhr aus dem Material basteln (Musterbeutelklammer für die Zeiger). Der kurze Zeiger zeigt die Stunde. Steht der lange oben auf der 12, ist es genau so viel Uhr.'),
      s('Tagesuhr', 'Wann stehst du auf, wann gibt es Mittagessen, wann gehst du ins Bett? Volle Stunden auf der Lernuhr einstellen.'),
      s('Strichliste', 'Autos zählen am Fenster: rote, blaue, schwarze. Für jedes Auto ein Strich, der fünfte Strich geht quer. Dann das Blatt Strichliste.'),
    ],
    everyday: 'Bei jeder vollen Stunde auf die echte Uhr schauen: Der lange Zeiger ist oben. Wie viel Uhr ist es?',
    goals: ['volle Stunden auf der Uhr ablesen', 'Strichlisten führen und lesen'],
  },
  {
    n: 21, title: 'Über die 10 rechnen: Plus', area: 'Plus und Minus', sheets: ['add20'], optional: true,
    sessions: [
      s('Erst bis 10, dann weiter', '8 + 5: Im Zwanzigerfeld erst das obere Zehnerfeld voll machen (8 + 2), dann die restlichen 3 nach unten. 10 + 3 = 13. Die verliebten Zahlen helfen!'),
      s('Verdoppeln hilft', '6 + 7 ist fast 6 + 6. Also 12 und noch 1. Wer mag, findet weitere Fast-Verdoppler.'),
      s('Blatt', 'Das Blatt Plus bis 20. Das ist Stoff der ersten Klasse: Wenn es hakt, einfach weglassen und später wiederholen.'),
    ],
    everyday: 'Würfeln mit zwei Würfeln plus 5: Wer kommt über 10?',
    goals: ['erste Aufgaben über die 10 mit dem Zwanzigerfeld lösen (freiwillig)'],
  },
  {
    n: 22, title: 'Über die 10 rechnen: Minus', area: 'Plus und Minus', sheets: ['sub20'], optional: true,
    sessions: [
      s('Erst zur 10, dann weiter', '13 − 5: Erst 3 weg bis zur 10, dann noch 2 weg. 10 − 2 = 8. Im Zwanzigerfeld zeigen.'),
      s('Plus-Trick', '13 − 5 fragt auch: Wie viel fehlt von 5 bis 13? Das Kind zählt vorwärts mit Fingern.'),
      s('Blatt', 'Das Blatt Minus bis 20. Zwei Reihen reichen.'),
    ],
    everyday: 'Rückwärts zählen von 20 beim Zähneputzen.',
    goals: ['erste Minusaufgaben über die 10 lösen (freiwillig)'],
  },
  {
    n: 23, title: 'Körper, Spiegeln und schwere Muster', area: 'Raum und Form', sheets: ['patterns2', 'shapes'],
    sessions: [
      s('Körper im Haus', 'Kugel (Ball), Würfel (Spielwürfel), Quader (Schachtel), Zylinder (Dose) suchen. Was rollt, was nicht? Was kann man stapeln?'),
      s('Spiegeln', 'Ein halbes Herz falten und ausschneiden: Es wird ganz. Mit einem Spiegel halbe Bilder ergänzen.'),
      s('Muster für Profis', 'Das Blatt mit schweren Mustern (drei Farben, wachsende Muster). Dann selbst ein Muster für Mama erfinden.'),
    ],
    everyday: 'Bauklötze: Baue genau nach, was ich gebaut habe (Bauplan aus dem Gedächtnis).',
    goals: ['Kugel, Würfel, Quader, Zylinder benennen', 'Muster mit drei Elementen fortsetzen und erfinden'],
  },
  {
    n: 24, title: 'Mathe-Olympiade', area: 'Wiederholen', sheets: ['story-mix', 'wall20'],
    sessions: [
      s('Station 1: Blitzblick', 'Würfelbilder, Fingerbilder, Zehnerfeld: Wie viele schafft ihr in einer Minute? Gegen sich selbst, nicht gegen die Geschwister.'),
      s('Station 2: Rechengeschichten', 'Geschichten vom Blatt vorlesen, das Kind rechnet und erzählt, wie es gerechnet hat. Wie hast du das gemacht?'),
      s('Station 3: Rechenmauern', 'Rechenmauern bis 20. Wer eine eigene Mauer für Mama baut, bekommt einen Extrapunkt.'),
    ],
    everyday: 'Kartenspiele wie Mau-Mau oder Elfer raus: Zahlen erkennen und ordnen ganz nebenbei.',
    goals: ['alles Gelernte gemischt anwenden', 'erklären, wie man gerechnet hat'],
  },
  {
    n: 25, title: 'Mein Mathe-Pass', area: 'Wiederholen', sheets: ['pass'],
    sessions: [
      s('Was kann ich schon?', 'Den Mathe-Pass gemeinsam durchgehen. Was das Kind kann, bekommt einen Stern. Was noch nicht sitzt, kommt in die Ferienkiste.'),
      s('Lieblingsspiel', 'Das Kind sucht sich das liebste Mathe-Spiel aus dem halben Jahr aus.'),
      s('Mathe-Fest', 'Urkunde ausfüllen und feiern. Im Sommer gibt es nur noch Spiele, kein neues Blatt.'),
    ],
    everyday: 'Ferienkiste packen: Würfel, Zahlenkarten, Spielgeld, Lernuhr und das Zehnerfeld.',
    goals: ['stolz auf das Gelernte sein', 'wissen, was in den Ferien spielerisch wiederholt wird'],
  },
];
