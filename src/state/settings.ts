import { DEFAULT_CHILD_NAME } from '../content/lines'
import { createPersistedStore, useStore } from './store'
import { LOCALES, type Locale } from '../i18n/locales'

export type MotionPref = 'system' | 'reduce' | 'full'
export type ExploreMode = 'guided' | 'free'

export interface Settings {
  childName: string
  narration: boolean
  sfx: boolean
  music: boolean
  /** the parent's caption choice; see captionsShown() for what the child actually gets */
  captions: boolean
  /** quick mute from the child-facing speaker button */
  muted: boolean
  /** 0..1 master volume */
  volume: number
  /**
   * Speech rate per language, 0.6..1.3. The recordings aren't paced alike: the English
   * ones are slower, so the same speed sounded slow only in English.
   */
  rates: Record<Locale, number>
  motion: MotionPref
  mode: ExploreMode
}

export const DEFAULT_SETTINGS: Settings = {
  childName: DEFAULT_CHILD_NAME,
  narration: true,
  sfx: true,
  music: false,
  captions: true,
  muted: false,
  volume: 0.85,
  rates: { 'ar-EG': 0.9, 'en-US': 1, 'de-DE': 0.9 },
  motion: 'system',
  mode: 'guided',
}

/** Lowest volume: "silent" is the narration and sound switches, so the voice can't vanish by accident. */
export const MIN_VOLUME = 0.05
/** The single speed every language shared before speeds were kept per language. */
const OLD_DEFAULT_RATE = 0.9

const clamp = (n: unknown, lo: number, hi: number, d: number) =>
  typeof n === 'number' && Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d

/** Stored settings from before per-language speeds may still carry one `rate`. */
type StoredSettings = Partial<Settings> & { rate?: unknown }

function sanitizeRates(raw: StoredSettings): Record<Locale, number> {
  const d = DEFAULT_SETTINGS.rates
  // A speed the parent picked under the old single setting applies to every language;
  // the untouched old default gives way to the new per-language defaults.
  const legacy = typeof raw.rate === 'number' && Number.isFinite(raw.rate) && raw.rate !== OLD_DEFAULT_RATE ? raw.rate : undefined
  const given = raw.rates && typeof raw.rates === 'object' ? (raw.rates as Partial<Record<Locale, unknown>>) : {}
  const out = {} as Record<Locale, number>
  for (const l of LOCALES) out[l] = clamp(legacy ?? given[l], 0.6, 1.3, d[l])
  return out
}

export function sanitizeSettings(raw: StoredSettings): Settings {
  const d = DEFAULT_SETTINGS
  const name = typeof raw.childName === 'string' ? raw.childName.trim().slice(0, 24) : ''
  return {
    childName: name || d.childName,
    narration: typeof raw.narration === 'boolean' ? raw.narration : d.narration,
    sfx: typeof raw.sfx === 'boolean' ? raw.sfx : d.sfx,
    music: typeof raw.music === 'boolean' ? raw.music : d.music,
    captions: typeof raw.captions === 'boolean' ? raw.captions : d.captions,
    muted: raw.muted === true,
    volume: clamp(raw.volume, MIN_VOLUME, 1, d.volume),
    rates: sanitizeRates(raw),
    motion: raw.motion === 'reduce' || raw.motion === 'full' ? raw.motion : 'system',
    mode: raw.mode === 'free' ? 'free' : 'guided',
  }
}

export const settingsStore = createPersistedStore<Settings>('settings', DEFAULT_SETTINGS, sanitizeSettings)

export const useSettings = () => useStore(settingsStore)
export const updateSettings = (p: Partial<Settings>) => settingsStore.set(p)

/** The voice is silent: switched off by the parent, or muted by the child's speaker button. */
export const voiceOff = (s: Settings) => !s.narration || s.muted

/**
 * Whether the child sees captions. With the voice silent, captions are all that's left, so
 * they show whatever the parent chose (audit A006-01); the choice itself is kept, so turning
 * the voice back on restores it.
 */
export const captionsShown = (s: Settings) => s.captions || voiceOff(s)

/** The speech rate for a language. */
export const rateFor = (s: Settings, locale: Locale) => s.rates[locale]
/** Change one language's speech rate. */
export const setRate = (locale: Locale, rate: number) => settingsStore.set((s) => ({ rates: { ...s.rates, [locale]: rate } }))

export function systemPrefersReducedMotion(): boolean {
  try {
    return globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  } catch {
    return false
  }
}

export function isReducedMotion(s: Settings = settingsStore.get()): boolean {
  if (s.motion === 'reduce') return true
  if (s.motion === 'full') return false
  return systemPrefersReducedMotion()
}
