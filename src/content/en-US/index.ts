/** American English (en-US). */
import type { BodyId } from '../../data/planets'
import type { ContentPack } from '../../i18n/types'
import { script } from './script'
import { STORY, STORY_TITLE } from './story'
import { text } from './text'
import { ui } from './ui'

const bodies: ContentPack['bodies'] = {
  sun: { name: 'Sun', ref: 'the Sun' },
  mercury: { name: 'Mercury', ref: 'Mercury' },
  venus: { name: 'Venus', ref: 'Venus' },
  earth: { name: 'Earth', ref: 'Earth' },
  moon: { name: 'Moon', ref: 'the Moon' },
  mars: { name: 'Mars', ref: 'Mars' },
  jupiter: { name: 'Jupiter', ref: 'Jupiter' },
  saturn: { name: 'Saturn', ref: 'Saturn' },
  uranus: { name: 'Uranus', ref: 'Uranus' },
  neptune: { name: 'Neptune', ref: 'Neptune' },
  pluto: { name: 'Pluto', ref: 'Pluto' },
}

export const enPack: ContentPack = {
  locale: 'en-US',
  childName: 'Hala',
  script,
  story: STORY,
  storyTitle: STORY_TITLE,
  ui,
  text,
  bodies,
  thisIs: (id: BodyId) => `That’s ${bodies[id].ref}.`,
  pronunciation: [],
  num: (n) => n.toLocaleString('en-US'),
}
