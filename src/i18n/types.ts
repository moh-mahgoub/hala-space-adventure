import type { BodyId } from '../data/planets'
import type { script } from '../content/script'
import type { ui } from '../content/ui'
import type { text } from '../content/ar-EG/text'
import type { StoryChapter } from '../content/story'
import type { Locale } from './locales'

/** Same keys and nesting as the Arabic original, every leaf a string (tuples keep their length). */
export type Localized<T> = T extends string ? string : { readonly [K in keyof T]: Localized<T[K]> }

export type ScriptPack = Localized<typeof script>
export type UiPack = Localized<typeof ui>
export type TextPack = Localized<typeof text>

export interface BodyWords {
  /** stand-alone label, e.g. «زحل», “Saturn”, “Sonne” */
  name: string
  /** inside a sentence (fills {planet}), e.g. “the Sun”, „die Erde“ */
  ref: string
}

export interface ContentPack {
  locale: Locale
  /** how this language writes the default child name (حلا / Hala) */
  childName: string
  script: ScriptPack
  story: StoryChapter[]
  storyTitle: string
  ui: UiPack
  text: TextPack
  bodies: Record<BodyId, BodyWords>
  /** “This is …” for composed game answers */
  thisIs(id: BodyId): string
  /** pronunciation-only spellings sent to the voice (never shown) */
  pronunciation: { from: string; to: string; ids: string[] }[]
  /** numbers as this language writes them */
  num(n: number): string
}
