/** Egyptian Arabic (ar-EG) — the original, default experience. Text lives in ../script.ts, ../story.ts, ../ui.ts and ./text.ts. */
import { BODIES, type BodyId } from '../../data/planets'
import type { ContentPack } from '../../i18n/types'
import { script } from '../script'
import { STORY, STORY_TITLE } from '../story'
import { ui } from '../ui'
import { text } from './text'

const bodies = Object.fromEntries(
  Object.values(BODIES).map((b) => [b.id, { name: b.nameAr, ref: b.nameAr }]),
) as ContentPack['bodies']

export const arPack: ContentPack = {
  locale: 'ar-EG',
  childName: 'حلا',
  script,
  story: STORY,
  storyTitle: STORY_TITLE,
  ui,
  text,
  bodies,
  thisIs: (id: BodyId) => `${BODIES[id].genderAr === 'f' ? 'دي' : 'ده'} ${BODIES[id].nameAr}.`,
  pronunciation: [
    {
      // «المشتري» — guide the voice to el-moshtari
      from: 'المشتري',
      to: 'المُشْتَرِي',
      ids: [
        'games.find.correct.jupiter',
        'games.order.wrong.jupiter',
        'games.size.question.jupiter.earth',
        'games.size.question.jupiter.mars',
        'games.size.question.jupiter.uranus',
        'games.size.question.jupiter.neptune',
        'story.jupiter.0',
      ],
    },
  ],
  num: (n) => n.toLocaleString('ar-EG'),
}
