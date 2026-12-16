/**
 * „Hala und die acht Planeten“ — Deutsch. Gleiche Kapitel, Schritte, Effekte und
 * Symbole wie das arabische Original (../story.ts); ein Test prüft das.
 */
import type { StoryChapter } from '../story'

export const STORY_TITLE = '{name} und die acht Planeten'

export const STORY: StoryChapter[] = [
  {
    id: 'start',
    title: 'Der Anfang',
    backdrop: 'room',
    steps: [
      { type: 'say', text: 'Es war einmal ein kluges kleines Mädchen namens {name}, das so gern aus dem Fenster die Sterne anschaute.' },
      { type: 'say', text: 'In einer schönen Nacht landete ein kleines Raumschiff vor ihrem Haus, und heraus kam ein lustiger, lieber Roboter namens Zizo!' },
      { type: 'say', speaker: 'zizo', text: 'Hallo, {name}! Kommst du mit? Wir besuchen die acht Planeten!' },
      {
        type: 'tap',
        text: 'Tipp auf das Raumschiff, dann steigen wir ein!',
        done: 'Los geht’s! Drei, zwei, eins... Start!',
        effect: 'launch',
      },
    ],
  },
  {
    id: 'sun',
    title: 'Die Sonne',
    body: 'sun',
    backdrop: 'space',
    steps: [
      { type: 'say', text: 'Das Erste, was {name} im Weltraum sah, war die Sonne! Groß und so hell.' },
      { type: 'say', speaker: 'zizo', text: 'Die Sonne ist ein Stern, und alle Planeten kreisen um sie herum.' },
      { type: 'say', text: 'Die Sonne wärmt die Erde, lässt die Pflanzen wachsen und macht unseren Tag hell.' },
      {
        type: 'choice',
        text: 'Das Licht der Sonne ist so stark! Was machen wir, damit unsere Augen geschützt sind?',
        options: [
          { icon: '🕶️', label: 'Weltraum-Brille', reply: 'Gute Idee! Und wir schauen nie direkt in die Sonne.' },
          { icon: '🙈', label: 'Augen zu', reply: 'Schlau! Wir schauen nie in die Sonne, damit unsere Augen gesund bleiben.' },
        ],
      },
    ],
  },
  {
    id: 'mercury',
    title: 'Merkur',
    body: 'mercury',
    backdrop: 'space',
    steps: [
      { type: 'say', text: 'Das Raumschiff flog zum Planeten, der der Sonne am nächsten ist: Merkur! Er ist winzig und grau, und voller Krater.' },
      { type: 'say', text: 'Und Merkur saust ganz schnell um die Sonne, schneller als alle anderen Planeten!' },
      {
        type: 'tap',
        text: 'Tipp auf Merkur und sag Hallo!',
        done: 'Merkur sagt: Hallo, {name}! Ich bin der kleinste Planet, und der schnellste auch!',
        effect: 'wave',
      },
    ],
  },
  {
    id: 'venus',
    title: 'Venus',
    body: 'venus',
    backdrop: 'space',
    steps: [
      { type: 'say', text: 'Danach kamen sie zur Venus. Die Venus ist in dicke gelbe Wolken eingepackt.' },
      { type: 'say', speaker: 'zizo', text: 'Die Venus ist der heißeste Planet. Sie ist sogar heißer als Merkur!' },
      {
        type: 'choice',
        text: 'Die Venus ist super, super heiß! Landen wir auf ihr, oder schauen wir sie vom Raumschiff aus an?',
        options: [
          { icon: '🚀', label: 'Vom Raumschiff', reply: 'Kluge Wahl! Die Venus ist der heißeste Planet, also schauen wir sie von weitem an.' },
          { icon: '🔥', label: 'Landen', reply: 'Oh nein, {name}, die Venus ist viel zu heiß! Wir schauen sie lieber vom Raumschiff aus an.' },
        ],
      },
    ],
  },
  {
    id: 'earth',
    title: 'Erde und Mond',
    body: 'earth',
    backdrop: 'space',
    steps: [
      { type: 'say', text: 'Dann sah {name} einen wunderschönen blauen Planeten... Das war die Erde! Unser Zuhause!' },
      {
        type: 'tap',
        text: 'Tipp auf die Erde, und wir winken Mama und Papa und allen anderen zu!',
        done: 'Hallo, Erde! Du hast Meere und Bäume und Tiere, und alle, die wir lieb haben.',
        effect: 'wave',
      },
      { type: 'say', text: 'Und neben der Erde war der Mond, ihr bester Freund. Er kreist jeden Monat einmal um sie herum.' },
    ],
  },
  {
    id: 'mars',
    title: 'Mars',
    body: 'mars',
    backdrop: 'space',
    steps: [
      { type: 'say', text: 'Nach der Erde kamen sie zum Roten Planeten: zum Mars!' },
      { type: 'say', text: 'Der Mars ist rot, weil in seinem Staub Rost ist, wie bei einem alten, rostigen Fahrrad.' },
      { type: 'say', text: 'Und auf dem Mars fuhr ein kleines Roboter-Auto herum und untersuchte die Steine.' },
      {
        type: 'tap',
        text: 'Tipp auf den Mars, und wir sagen dem Roboter-Auto Hallo!',
        done: 'Das Roboter-Auto hob seinen Arm und sagte: Hallo, {name}! Ich untersuche die Steine auf dem Mars.',
        effect: 'rover',
      },
    ],
  },
  {
    id: 'jupiter',
    title: 'Jupiter',
    body: 'jupiter',
    backdrop: 'space',
    steps: [
      { type: 'say', text: 'Wow! Vor ihnen war ein riesiger, riesiger Planet... Das war Jupiter, der größte Planet im Sonnensystem!' },
      { type: 'say', speaker: 'zizo', text: 'Jupiter ist so groß, da würden mehr als tausend Erden hineinpassen!' },
      {
        type: 'tap',
        text: 'Siehst du den roten Fleck? Tipp auf Jupiter!',
        done: 'Der Fleck ist ein riesiger Sturm, der sich dreht und dreht, und er ist größer als die ganze Erde!',
        effect: 'spin',
      },
    ],
  },
  {
    id: 'saturn',
    title: 'Saturn',
    body: 'saturn',
    backdrop: 'space',
    steps: [
      { type: 'say', text: 'Dann sahen sie den schönsten Planeten mit Ringen: Saturn!' },
      { type: 'say', text: 'Die Ringe bestehen aus ganz vielen Stücken aus Eis und Stein, die sich immer um Saturn herum drehen.' },
      {
        type: 'choice',
        text: 'Fliegen wir mit dem Raumschiff oben um die Ringe herum, oder unten?',
        options: [
          { icon: '⬆️', label: 'Oben', reply: 'Hui! Von oben sehen die Ringe aus wie ein großer, glänzender Teller!' },
          { icon: '⬇️', label: 'Unten', reply: 'Hui! Von unten sehen wir das Eis und die Steine glitzern!' },
        ],
      },
    ],
  },
  {
    id: 'uranus',
    title: 'Uranus',
    body: 'uranus',
    backdrop: 'space',
    steps: [
      { type: 'say', text: 'Nach Saturn trafen sie Uranus. Ein blaugrüner Planet, und sehr kalt.' },
      { type: 'say', text: 'Und Uranus war ein bisschen komisch... Er lag auf der Seite!' },
      {
        type: 'tap',
        text: 'Uranus liegt auf der Seite! Tipp ihn an, dann schauen wir, wie er rollt.',
        done: 'Juhuu! Uranus rollt wie ein Ball, während er um die Sonne kreist!',
        effect: 'roll',
      },
    ],
  },
  {
    id: 'neptune',
    title: 'Neptun',
    body: 'neptune',
    backdrop: 'space',
    steps: [
      { type: 'say', text: 'Und endlich kamen sie zum Planeten, der am weitesten weg ist: Neptun, dem dunkelblauen Planeten.' },
      { type: 'say', text: 'Neptun ist ganz, ganz weit weg von der Sonne. Deshalb ist es dort kalt und dunkel.' },
      {
        type: 'tap',
        text: 'Tipp auf Neptun, und wir hören den Wind!',
        done: 'Wuuusch! Auf Neptun wehen die stärksten Winde im ganzen Sonnensystem!',
        effect: 'wind',
      },
    ],
  },
  {
    id: 'home',
    title: 'Wieder zu Hause',
    backdrop: 'room',
    steps: [
      { type: 'say', text: 'Nach dieser schönen Reise flog das Raumschiff zurück zu {name} nach Hause.' },
      {
        type: 'count',
        text: 'Komm, wir zählen die Planeten, die wir besucht haben! Tipp auf jeden Planeten.',
        done: 'Acht! Wir haben acht Planeten besucht, und alle kreisen um die Sonne!',
      },
      { type: 'say', speaker: 'zizo', text: 'Danke, {name}! Das war die allerschönste Reise! Bis bald!' },
      { type: 'say', text: 'Und {name} schlief ein und träumte von Sternen und Planeten. Gute Nacht, {name}!' },
    ],
  },
]
