/** Standard German (de-DE). */
import type { BodyId } from '../../data/planets'
import type { ContentPack } from '../../i18n/types'
import { script } from './script'
import { STORY, STORY_TITLE } from './story'
import { text } from './text'
import { ui } from './ui'

/** `ref` is the nominative form used inside sentences (the scripts only put {planet} where the nominative fits). */
const bodies: ContentPack['bodies'] = {
  sun: { name: 'Sonne', ref: 'die Sonne' },
  mercury: { name: 'Merkur', ref: 'Merkur' },
  venus: { name: 'Venus', ref: 'die Venus' },
  earth: { name: 'Erde', ref: 'die Erde' },
  moon: { name: 'Mond', ref: 'der Mond' },
  mars: { name: 'Mars', ref: 'der Mars' },
  jupiter: { name: 'Jupiter', ref: 'Jupiter' },
  saturn: { name: 'Saturn', ref: 'Saturn' },
  uranus: { name: 'Uranus', ref: 'Uranus' },
  neptune: { name: 'Neptun', ref: 'Neptun' },
  pluto: { name: 'Pluto', ref: 'Pluto' },
}

export const dePack: ContentPack = {
  locale: 'de-DE',
  childName: 'Hala',
  script,
  story: STORY,
  storyTitle: STORY_TITLE,
  ui,
  text,
  bodies,
  thisIs: (id: BodyId) => `Das ist ${bodies[id].ref}.`,
  pronunciation: [],
  num: (n) => n.toLocaleString('de-DE'),
}
