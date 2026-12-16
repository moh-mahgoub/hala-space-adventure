/**
 * Deutsche Erzählung (de-DE). Gleiche IDs und Struktur wie das ägyptisch-arabische
 * Original (../script.ts) — frei und kindgerecht nachgedichtet, nicht wörtlich
 * übersetzt: kurze Sätze, „du“, warmes Hochdeutsch ohne Dialekt.
 * `{name}` = der Name des Kindes (Hala). `{planet}` steht im Nominativ
 * (z. B. „die Erde“, „Saturn“) — die Sätze sind so gebaut, dass das passt.
 */
import type { ScriptPack } from '../../i18n/types'

export const script: ScriptPack = {
  common: {
    numbers: ['Eins', 'Zwei', 'Drei', 'Vier', 'Fünf', 'Sechs', 'Sieben', 'Acht', 'Neun', 'Zehn'],
    ordinals: ['erste', 'zweite', 'dritte', 'vierte', 'fünfte', 'sechste', 'siebte', 'achte'],
    praise: ['Super, {name}!', 'Toll gemacht!', 'Klasse! Du bist echt schlau!', 'Wunderbar, {name}!'],
    tryAgain: 'Macht nichts! Wir probieren es zusammen nochmal.',
    star: 'Du hast einen Stern bekommen!',
  },
  start: {
    welcome: 'Hallo, {name}! Ich freue mich so, dass du heute dabei bist! Bist du bereit? Wir steigen in unser Raumschiff und entdecken die Planeten!',
  },
  zizo: {
    intro: 'Hallo, Kapitänin {name}! Ich bin Zizo, der Roboter! Anschnallen, wir fliegen los!',
    planets: {
      sun: 'Huch, ist das hell! Ich brauche meine Roboter-Sonnenbrille!',
      mercury: 'Merkur ist klein und flink… genau wie ich!',
      venus: 'Puh! Die Venus ist so heiß, ich schmelze gleich!',
      earth: 'Das ist die Erde! Wink mal Mama und Papa zu, {name}!',
      moon: 'Der Mond ist der Freund der Erde? Und wer ist mein Freund? Ach ja, du, Kapitänin!',
      mars: 'Der Mars ist ja ganz rot! Ist er etwa verlegen?',
      jupiter: 'Boah, {name}! Der ist ja riesig! Ich brauche eine größere Brille!',
      saturn: 'Hui, {name}! Schau mal! Hat Saturn etwa einen riesigen Hula-Hoop-Reifen?',
      uranus: 'Uranus liegt auf der Seite? Der ist bestimmt müde vom vielen Drehen!',
      neptune: 'Brrrr! Neptun ist so kalt! Bringt mir mal eine Decke!',
      pluto: 'Oh! Der ist klein und kalt! Aber Moment mal… hat der ein Herz im Gesicht, oder träume ich?',
    },
    celebrate: ['Juhu, Kapitänin {name}!', 'Hurra! Mission geschafft!', 'Ich mache einen Roboter-Freudentanz!'],
    neverMind: 'Macht nichts, Kapitänin! Ich bringe auch manchmal was durcheinander!',
    pluto: {
      jacket: 'Pluto?! Da soll es ja super kalt sein! Moment, ich ziehe schnell meine Jacke an!',
      heartFound: 'Super, Kapitänin {name}! Ich habe auch ein Herz… aber meins ist aus Schrauben!',
    },
    translator: 'Piep, piep! Jetzt spricht Zizo Deutsch!',
  },
  home: {
    hello: 'Komm, {name}, wir entdecken den Weltraum! Was möchtest du machen?',
    explore: 'Komm, wir erkunden das Sonnensystem!',
    story: 'Komm, wir hören eine schöne Geschichte über die Planeten!',
    games: 'Komm, wir spielen Weltraumspiele!',
    map: 'Komm, wir schauen uns deine Karte an, und alle Sterne, die du gesammelt hast!',
  },
  space: {
    intro: 'Das ist das Sonnensystem, {name}! In der Mitte ist die Sonne, und acht Planeten kreisen um sie herum. Tipp auf einen Planeten, dann besuchen wir ihn!',
    tour: 'Komm, wir machen eine Rundreise! Wir fangen bei der Sonne an und besuchen die Planeten, einen nach dem anderen.',
    suggest: 'Jetzt ist {planet} dran! Tipp drauf.',
    tourNext: 'Weiter zum nächsten! Tipp auf den Pfeil.',
    tourEnd: 'Die Rundreise ist geschafft! Wir haben die Sonne, alle acht Planeten und den Mond besucht, und auch Pluto, den Zwergplaneten. Du bist eine tolle Entdeckerin!',
  },
  planets: {
    sun: {
      intro: 'Schau mal, {name}! Das ist die Sonne. Die Sonne ist kein Planet, die Sonne ist ein Stern! Ein riesengroßer Stern, der uns Licht gibt und uns wärmt.',
      facts: [
        'Die Sonne ist riesig groß! Viel, viel größer als die Erde.',
        'Alle Sterne, die wir nachts sehen, sind auch Sonnen. Sie sind nur ganz weit weg, deshalb sehen sie so klein aus.',
        'Wir schauen nie direkt in die Sonne, weil ihr Licht viel zu stark ist.',
      ],
      factIcons: ['☀️', '✨', '🕶️'],
      short: 'Das ist die Sonne! Ein großer Stern, der uns Licht gibt. Wir schauen sie nur von weitem an.',
      activity: {
        prompt: 'Tipp dreimal auf die Sonne, dann sehen wir ihr schönes Licht!',
        steps: ['Noch einmal!', 'Und noch einmal!'],
        done: 'Super! Die Sonne schickt Licht und Wärme zu allen Planeten um sie herum.',
      },
    },
    mercury: {
      intro: 'Das ist Merkur! Merkur ist der kleinste Planet, und er ist der Sonne am nächsten.',
      facts: [
        'Merkur ist der schnellste Planet! Er saust ganz schnell um die Sonne.',
        'Auf Merkur gibt es ganz viele Löcher. Die heißen Krater.',
        'Auf Merkur ist es am Tag sehr heiß und in der Nacht sehr kalt!',
      ],
      factIcons: ['🏃‍♀️', '🕳️', '🌡️'],
      short: 'Das ist Merkur, der kleinste Planet und der Sonne am nächsten!',
      activity: {
        prompt: 'Komm, wir zählen die Krater auf Merkur! Tipp auf die Kreise, die leuchten.',
        steps: [],
        done: 'Super! Du hast fünf Krater auf Merkur gezählt!',
      },
    },
    venus: {
      intro: 'Das ist die Venus! Die Venus ist in dicke, dicke Wolken eingepackt, und sie ist hellgelb.',
      facts: [
        'Die Venus ist der heißeste Planet im Sonnensystem! Viel heißer als ein Backofen.',
        'Manchmal sehen wir die Venus hell am Himmel leuchten, wie einen Stern. Aber sie ist ein Planet, kein Stern!',
        'Die Venus dreht sich rückwärts, andersherum als die meisten Planeten!',
      ],
      factIcons: ['🔥', '✨', '🔄'],
      short: 'Das ist die Venus! Der heißeste Planet, ganz in Wolken eingepackt.',
      activity: {
        prompt: 'Die Wolken verstecken die Venus! Tipp auf die Wolken, dann schieben wir sie weg und schauen darunter.',
        steps: [],
        done: 'Siehst du? Unter den Wolken ist felsiger Boden, und der ist super, super heiß!',
      },
    },
    earth: {
      intro: 'Das ist die Erde, {name}! Unser großes Zuhause! Hier gibt es Meere und Land, Bäume und Tiere, und Menschen!',
      facts: [
        'Der größte Teil der Erde ist mit Wasser bedeckt. Deshalb sieht sie aus dem Weltraum blau aus.',
        'Die Erde dreht sich wie ein Kreisel, und so entstehen Tag und Nacht.',
        'Die Erde ist der einzige Planet, auf dem wir Leben kennen: Menschen, Tiere und Pflanzen.',
      ],
      factIcons: ['💧', '🔄', '🏡'],
      short: 'Das ist die Erde, unser großes Zuhause! Hier gibt es Wasser, Pflanzen und Menschen.',
      activity: {
        prompt: 'Dreh die Erde mit dem Finger hin und her, und wir schauen, was es da gibt!',
        steps: [
          'Das ist ein großes Meer! Da leben Fische und Wale.',
          'Das ist grünes Land! Da leben Bäume, Tiere und Menschen.',
          'Das ist eine Wüste! Da gibt es ganz viel Sand, und Kamele.',
        ],
        done: 'Die Erde hat sich einmal ganz herumgedreht! Das macht sie jeden Tag. Deshalb haben wir Tag und Nacht.',
      },
    },
    moon: {
      intro: 'Das ist der Mond! Der Mond ist kein Planet. Der Mond kreist um die Erde und ist immer in ihrer Nähe.',
      facts: [
        'Der Mond leuchtet nicht selbst. Er wirft das Licht der Sonne zurück. Deshalb sehen wir ihn nachts leuchten.',
        'Astronauten sind auf dem Mond herumgelaufen und haben dort ihre Fußspuren hinterlassen!',
        'Der Mond braucht ungefähr einen Monat, um einmal ganz um die Erde zu kreisen.',
      ],
      factIcons: ['🌕', '👣', '🗓️'],
      short: 'Das ist der Mond! Er kreist um die Erde.',
      activity: {
        prompt: 'Halt den Mond mit dem Finger fest und führ ihn um die Erde herum!',
        steps: ['Weiter so! Der Mond ist noch unterwegs.'],
        done: 'Einmal ganz herum! Der Mond ist um die Erde gekreist, so wie jeden Monat.',
      },
    },
    mars: {
      intro: 'Das ist der Mars! Man nennt ihn den Roten Planeten, weil er rot ist, fast wie ein Ziegelstein!',
      facts: [
        'Der Mars ist rot, weil in seinem Staub Rost ist, wie bei einem alten, rostigen Fahrrad.',
        'Auf dem Mars steht der höchste Berg im ganzen Sonnensystem, und das ist ein riesiger Vulkan!',
        'Auf dem Mars fahren kleine Roboter-Autos herum. Sie machen Fotos und untersuchen die Steine.',
      ],
      factIcons: ['🧱', '🌋', '🤖'],
      short: 'Das ist der Mars, der Rote Planet!',
      activity: {
        prompt: 'Das ist das Mars-Auto! Tipp auf die Steine, dann fährt das Auto hin und untersucht sie.',
        steps: [
          'Ein roter Stein aus Mars-Staub!',
          'Hier suchen Forscher nach Spuren, dass es vor langer, langer Zeit Wasser gab.',
          'Und da hinten ist ein riesengroßer Vulkan!',
        ],
        done: 'Super! Das Auto hat alle Steine untersucht. Du bist eine tolle Entdeckerin!',
      },
    },
    jupiter: {
      intro: 'Das ist Jupiter! Jupiter ist riesig! Er ist der größte Planet in unserem Sonnensystem!',
      facts: [
        'Der große rote Fleck auf Jupiter ist ein riesiger Sturm, und der ist größer als die ganze Erde!',
        'Jupiter besteht aus Gas. Da gibt es keinen Boden, auf dem man stehen kann.',
        'Jupiter hat ganz, ganz viele Monde!',
      ],
      factIcons: ['🌀', '☁️', '🌙'],
      short: 'Das ist Jupiter, der größte Planet im Sonnensystem!',
      activity: {
        prompt: 'Komm, wir schauen, wie viel größer Jupiter ist als die Erde! Tipp auf die kleine Erde, dann stecken wir sie in Jupiter hinein.',
        steps: ['Noch eine Erde!', 'Da ist noch ganz viel Platz!'],
        done: 'Jupiter ist riesengroß! Mehr als tausend Erden würden in ihn hineinpassen!',
      },
    },
    saturn: {
      intro: 'Schau mal, {name}! Das ist Saturn! Saturn hat große, wunderschöne Ringe um sich herum!',
      facts: [
        'Die Ringe von Saturn bestehen aus ganz vielen Stücken aus Eis und Stein, die um ihn herumkreisen.',
        'Saturn ist ganz leicht! Wenn es eine riesige, riesige Badewanne gäbe, würde Saturn darin schwimmen!',
        'Saturn ist der zweitgrößte Planet, nach Jupiter.',
      ],
      factIcons: ['💍', '🛁', '🥈'],
      short: 'Das ist Saturn, der Planet mit den wunderschönen Ringen!',
      activity: {
        prompt: 'Schieb deinen Finger auf Saturn nach oben und nach unten, dann siehst du die Ringe von allen Seiten!',
        steps: ['Jetzt tipp auf die Ringe, dann schauen wir ganz nah, woraus sie bestehen!'],
        done: 'Siehst du? Die Ringe sind Stücke aus Eis und Stein, kleine und große!',
      },
    },
    uranus: {
      intro: 'Das ist Uranus! Er ist blaugrün, und er ist ein sehr kalter Planet.',
      facts: [
        'Uranus liegt auf der Seite! Wenn er um die Sonne kreist, rollt er wie ein Ball.',
        'Uranus ist einer der kältesten Planeten. Deshalb nennt man ihn einen Eisriesen.',
        'Uranus hat auch Ringe! Sie sind ganz dünn, deshalb sieht man sie kaum.',
      ],
      factIcons: ['🎳', '🧊', '💍'],
      short: 'Das ist Uranus, der Planet, der auf der Seite liegt!',
      activity: {
        prompt: 'Tipp auf Uranus, dann rollt er wie ein Ball!',
        steps: ['Hopp! Noch einmal!'],
        done: 'Juhuu! Uranus rollt auf der Seite, während er um die Sonne kreist.',
      },
    },
    neptune: {
      intro: 'Das ist Neptun! Er ist der Planet, der am weitesten von der Sonne weg ist, und er ist wunderschön dunkelblau.',
      facts: [
        'Auf Neptun wehen die stärksten Winde im Sonnensystem. Sie sind viel schneller als ein Flugzeug!',
        'Neptun ist ganz weit weg von der Sonne. Deshalb ist es dort kalt und dunkel.',
        'Neptun braucht mehr als hundertsechzig Jahre, um nur einmal um die Sonne zu kreisen!',
      ],
      factIcons: ['💨', '🥶', '⏳'],
      short: 'Das ist Neptun, der Planet, der am weitesten von der Sonne weg ist!',
      activity: {
        prompt: 'Tipp auf Neptun, dann siehst du die starken Winde!',
        steps: ['Wuuusch!', 'Noch ein Windstoß!'],
        done: 'Die Winde auf Neptun sind so stark! Und hinter Neptun, ganz weit weg, gibt es einen kleinen Zwergplaneten. Er heißt Pluto.',
      },
      invite: 'Neptun ist der letzte der acht Planeten! Aber dahinter, ganz weit draußen, gibt es eine kleine Welt. Sie heißt Pluto. Möchtest du hinfliegen?',
    },
    pluto: {
      intro: 'Das ist Pluto! Pluto ist keiner der acht Planeten. Er ist ein Zwergplanet, winzig klein und ganz, ganz weit weg, hinter Neptun.',
      facts: [
        'Pluto ist winzig. Er ist sogar kleiner als unser Mond!',
        'Auf Pluto gibt es eine große Herzform aus Eis!',
        'Auf Pluto ist es eiskalt, kälter als jedes Eis auf der Erde!',
      ],
      factIcons: ['🌕', '🤍', '🥶'],
      short: 'Das ist Pluto, ein winziger Zwergplanet, ganz weit weg!',
      activity: {
        prompt: 'Auf Pluto versteckt sich ein Herz! Tipp auf das Herz, dann finden wir es.',
        steps: ['Super, {name}! Du hast die Form gefunden, die wie ein Herz aussieht! Das ist eine große, flache Eisfläche.'],
        done: 'Hurra! Und schau mal, Pluto neben unserem Mond… er ist kleiner! Deshalb nennen ihn die Forscher einen Zwergplaneten.',
      },
      hints: ['Such die helle Stelle, die wie ein Herz aussieht!', 'Schau mal, das Herz leuchtet! Tipp drauf.'],
    },
  },
  games: {
    hub: 'Such dir ein Spiel aus! Alle Spiele machen Spaß, und du kannst so oft spielen, wie du möchtest.',
    names: {
      find: 'Wo ist der Planet?',
      order: 'Planeten ordnen',
      dayNight: 'Tag und Nacht',
      explorer: 'Weltraumflug',
      shadow: 'Wessen Schatten?',
      size: 'Wer ist größer?',
    },
    find: {
      intro: 'Komm, wir spielen „Wo ist der Planet?“! Ich sage dir einen Planeten, und du tippst darauf.',
      question: '{name}, wo ist {planet}?',
      wrong: 'Das ist {chosen}. Such nochmal: Wo ist {planet}?',
      tryAgain: 'Such nochmal: Wo ist {planet}?',
      hint: 'Schau mal, {planet} leuchtet! Tipp drauf.',
      correct: 'Ja, das ist {planet}!',
      end: 'Du hast das Spiel geschafft! Du kennst alle Planeten. Super!',
    },
    shadow: {
      intro: 'Das ist das Schattenspiel! Ich zeige dir den Schatten von einem Planeten, und du rätst, wem er gehört.',
      question: 'Welcher Planet hat diesen Schatten? Tipp auf den Planeten, der passt.',
      wrong: 'Das ist {chosen}. Schau dir die Form vom Schatten nochmal an!',
      wrongTail: 'Schau dir die Form vom Schatten nochmal an!',
      hint: 'Schau mal, der richtige Planet leuchtet!',
      correct: 'Richtig! Das war {planet}!',
      end: 'Super! Du hast alle Schatten erkannt!',
    },
    size: {
      intro: 'Wer ist größer? Ich zeige dir zwei Planeten, und du suchst den aus, der in Wirklichkeit größer ist!',
      question: 'Wer ist größer: {a} oder {b}?',
      wrong: 'Das ist {chosen}. Schau mal, wie groß sie wirklich sind!',
      wrongTail: 'Schau mal, wie groß sie wirklich sind!',
      hint: 'Schau mal, der größere Planet leuchtet!',
      correct: 'Richtig! {planet} ist größer! Schau mal, wie groß sie wirklich sind.',
      end: 'Hurra! Jetzt kennst du die großen und die kleinen Planeten!',
    },
    order: {
      intro: 'Komm, wir ordnen die Planeten! Der erste Planet neben der Sonne ist Merkur. Zieh jeden Planeten an seinen Platz.',
      placed: '{planet}: der {ordinal} Planet von der Sonne aus!',
      wrong: 'Nicht hier. {planet} gehört an einen anderen Platz. Versuch es nochmal!',
      hint: 'Schau mal, wo es leuchtet!',
      pick: 'Tipp auf einen Planeten, und dann auf seinen Platz.',
      done: 'Hurra! Du hast alle acht Planeten geordnet!',
    },
    dayNight: {
      intro: 'Das sind die Erde und die Sonne. Dreh die Erde mit dem Finger und schau dir das kleine Haus an. Ist es Tag oder Nacht?',
      day: 'Jetzt ist Tag! Das Haus schaut zur Sonne, und alles ist hell.',
      night: 'Jetzt ist Nacht! Das Haus schaut von der Sonne weg, und es ist dunkel. Zeit zum Schlafen!',
      explain: 'Die Erde dreht sich jeden Tag einmal um sich selbst. Auf der Seite, die zur Sonne schaut, ist Tag, und auf der anderen Seite ist Nacht.',
    },
    explorer: {
      intro: 'Komm, wir fliegen das Raumschiff! Tipp irgendwohin, und das Raumschiff fliegt dahin. Sammle die Sterne und besuch die Planeten!',
      sun: 'Die Sonne ist super heiß! Wir schauen sie nur von weitem an.',
      allStars: 'Du hast alle Sterne gesammelt! Du bist eine tolle Astronautin!',
      allPlanets: 'Du hast mit dem Raumschiff alle Planeten besucht! Was für eine schöne Reise!',
    },
  },
  reactions: {
    sun: 'Wow, {name}! Die Sonne ist so hell!',
    saturn: 'Oh! Schau dir diese Ringe an!',
    correct: 'Super, {name}! Du bist eine tolle Astronautin!',
    journey: 'Herzlichen Glückwunsch, Kapitänin {name}! Du hast das ganze Sonnensystem entdeckt!',
    moonFlag: 'Juhu! Kapitänin {name} hat eine Fahne auf den Mond gesteckt!',
    rover: 'Komm, {name}, wir fahren das Mars-Auto!',
    mission: 'Mission geschafft, Kapitänin {name}!',
    alien: 'Ein freundlicher Außerirdischer sagt: Hallo, {name}!',
    bigHelmet: 'Hihi! Der Helm ist riesig geworden!',
    upsideDown: 'Schau mal! {name} schwebt kopfüber! Im Weltraum gibt es kein Oben und kein Unten.',
    sticker: 'Ein neuer Sticker für Kapitänin {name}!',
  },
  map: {
    intro: 'Das ist deine Karte, {name}! Die bunten Planeten hast du schon besucht, und die anderen warten noch auf dich.',
    allVisited: 'Juhu! Du hast alle acht Planeten besucht! Du bist eine echte Planeten-Entdeckerin!',
    badge: 'Du hast ein neues Abzeichen bekommen!',
    badgePluto: 'Du hast das Pluto-Entdeckerin-Abzeichen bekommen!',
  },
}
