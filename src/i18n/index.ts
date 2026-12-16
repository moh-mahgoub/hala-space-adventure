/**
 * Localization entry point. Components ask for the CURRENT language's content
 * pack; game logic, ids, progress and settings never depend on the language.
 */
import { useSyncExternalStore } from 'react'
import { BODIES, type BodyId } from '../data/planets'
import { arPack } from '../content/ar-EG'
import { enPack } from '../content/en-US'
import { dePack } from '../content/de-DE'
import { getLocale, localeStore } from './localeStore'
import type { Locale } from './locales'
import type { ContentPack } from './types'

export * from './locales'
export * from './localeStore'
export type { ContentPack, Localized } from './types'

export const PACKS: Record<Locale, ContentPack> = { 'ar-EG': arPack, 'en-US': enPack, 'de-DE': dePack }

let forced: Locale | null = null

/** The active content pack. */
export function pack(): ContentPack {
  return PACKS[forced ?? getLocale()]
}

/** Run `fn` as if `locale` were active (development tools: manifest building). */
export function withLocale<T>(locale: Locale, fn: () => T): T {
  const prev = forced
  forced = locale
  try {
    return fn()
  } finally {
    forced = prev
  }
}

export function usePack(): ContentPack {
  return useSyncExternalStore(localeStore.subscribe, pack, pack)
}

/** Every way the default name is written; a custom name the parent typed is kept as is. */
const DEFAULT_NAMES = new Set(Object.values(PACKS).map((p) => p.childName))

/** The child's name as this language writes it (حلا ⇄ Hala); a custom name is kept. */
export function localName(childName: string, p: ContentPack = pack()): string {
  const n = childName?.trim()
  return !n || DEFAULT_NAMES.has(n) ? p.childName : n
}

/** Fill {placeholders} in an on-screen text. */
export function tf(template: string, params: Record<string, string | number> = {}): string {
  return template.replace(/\{(\w+)\}/g, (m, k: string) => (k in params ? String(params[k]) : m))
}

export const bodyName = (id: BodyId, p: ContentPack = pack()) => p.bodies[id]?.name ?? BODIES[id].nameEn
export const bodyRef = (id: BodyId, p: ContentPack = pack()) => p.bodies[id]?.ref ?? BODIES[id].nameEn
export const num = (n: number, p: ContentPack = pack()) => p.num(n)
/** Arrow pointing "forward" in reading direction. */
export const fwd = (p: ContentPack = pack()) => (p.locale === 'ar-EG' ? '←' : '→')
