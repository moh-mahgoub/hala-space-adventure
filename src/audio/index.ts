/** App-wide audio singletons, wired to the settings store. */
import { useSyncExternalStore } from 'react'
import { line, type Line, type Params } from '../content/lines'
import { rateFor, settingsStore } from '../state/settings'
import { Narrator, type NarratorState } from './narrator'
import { SoundEngine, type Sfx } from './sfx'
import { enablePlaybackAudio } from './iosAudioSession'
import manifest from './manifest.json'
import enLibraryUrl from './manifest.en-US.json?url'
import deLibraryUrl from './manifest.de-DE.json?url'
import { onRouteChange } from '../router'
import { getLocale, localeStore } from '../i18n/localeStore'
import type { Locale } from '../i18n/locales'

type Entry = { id: string; file: string; duration?: number; audioSha?: string }
/**
 * Clips that have actually been recorded (the generator records their duration),
 * addressed by content: `…/clip.mp3?v=<audioSha>`. A re-recorded clip gets a new
 * address, so neither the offline cache nor the browser can keep the old take
 * (audit finding A002-03).
 */
export function clipAddress(e: Entry, base = import.meta.env.BASE_URL): string {
  return e.audioSha ? `${base}${e.file}?v=${e.audioSha}` : `${base}${e.file}`
}
type Library = Map<string, string>
const toLibrary = (m: Entry[]): Library => new Map(m.filter((e) => e.duration).map((e) => [e.id, clipAddress(e)]))

/**
 * One narration library per language. Arabic (the default) ships inside the app bundle;
 * English and German manifests are separate chunks fetched only when that language is
 * chosen, so an Arabic-only family never downloads them. Clip files themselves live under
 * public/audio/<locale>/…, so cache entries can never collide across languages.
 */
const libraries: Partial<Record<Locale, Library>> = { 'ar-EG': toLibrary(manifest as Entry[]) }
const totals: Partial<Record<Locale, number>> = { 'ar-EG': (manifest as unknown[]).length }
/**
 * Fetched as plain JSON files rather than with import(): a failed import() can stay
 * failed for the rest of the visit (browsers may remember the failed module), so a
 * family that was offline at the first switch would never get the voice back. A failed
 * fetch can simply be retried (A004-02). The service worker caches these files too.
 */
const fetchLibrary = (url: string) => () =>
  fetch(url).then((r) => {
    if (!r.ok) throw new Error(`${r.status} ${url}`)
    return r.json() as Promise<unknown>
  })
const loaders: Record<Exclude<Locale, 'ar-EG'>, () => Promise<unknown>> = {
  'en-US': fetchLibrary(enLibraryUrl),
  'de-DE': fetchLibrary(deLibraryUrl),
}
const pending = new Map<Locale, Promise<boolean>>()

/** Load a language's clip library (idempotent). Resolves false when it can't be fetched (offline, not cached). */
export function loadLibrary(locale: Locale): Promise<boolean> {
  if (libraries[locale]) return Promise.resolve(true)
  let p = pending.get(locale)
  if (!p) {
    p = loaders[locale as Exclude<Locale, 'ar-EG'>]()
      .then((json) => {
        const entries = json as Entry[]
        libraries[locale] = toLibrary(entries)
        totals[locale] = entries.length
        return true
      })
      .catch(() => {
        pending.delete(locale) // allow a retry once back online
        return false
      })
    pending.set(locale, p)
  }
  return p
}
export const isLibraryLoaded = (locale: Locale = getLocale()) => Boolean(libraries[locale])

export const recordedClipCount = (locale: Locale = getLocale()) => libraries[locale]?.size ?? 0
export const totalClipCount = (locale: Locale = getLocale()) => totals[locale] ?? 0

export const narrator = new Narrator({
  getConfig: () => {
    const s = settingsStore.get()
    return { enabled: s.narration && !s.muted, volume: s.volume, rate: rateFor(s, getLocale()), childName: s.childName }
  },
  clips: {
    // the active language's library; a clip not (yet) available falls back to the caption.
    // If the library couldn't be fetched (offline on first switch), asking for a clip
    // tries again, so the voice comes back by itself once the network does (A004-02).
    url: (id) => {
      const l = getLocale()
      if (!libraries[l]) void loadLibrary(l)
      return libraries[l]?.get(id) ?? null
    },
  },
})

export const sound = new SoundEngine(() => {
  const s = settingsStore.get()
  return { sfx: s.sfx, music: s.music, volume: s.muted ? 0 : s.volume }
})

// Music gently dips while anyone is speaking
narrator.subscribe(() => sound.duck(narrator.getState().speaking))

// A new screen never inherits the previous screen's narration
onRouteChange(() => narrator.stop())

// A language switch never lets the old language keep talking: stop and cancel the queue,
// then make sure the new language's library is on its way.
let lastLocale = getLocale()
localeStore.subscribe(() => {
  const l = getLocale()
  if (l === lastLocale) return
  lastLocale = l
  narrator.stop()
  void loadLibrary(l)
})
if (lastLocale !== 'ar-EG') void loadLibrary(lastLocale)
if (typeof window !== 'undefined') window.addEventListener('online', () => void loadLibrary(getLocale()))

let wasAudible = true
settingsStore.subscribe(() => {
  sound.applyConfig()
  const s = settingsStore.get()
  const audible = s.narration && !s.muted
  // cut the voice immediately when muted (the caption is cleared too)
  if (wasAudible && !audible) narrator.stop()
  wasAudible = audible
})

/** Unlock all audio — call from the first user gesture. */
export function unlockAudio() {
  enablePlaybackAudio() // iPad: play even when the device is in silent mode
  narrator.unlock()
  sound.unlock()
}

/** Narrate a script line by id (interrupts whatever is playing). */
export function say(id: string, params?: Params) {
  return narrator.say(line(id, params))
}

/** Narrate several lines in sequence. */
export function sayAll(lines: (string | Line)[]) {
  return narrator.say(lines.map((l) => (typeof l === 'string' ? line(l) : l)))
}

export function sfx(name: Sfx) {
  sound.play(name)
}

export function useNarrator(): NarratorState {
  return useSyncExternalStore(narrator.subscribe, narrator.getState, narrator.getState)
}

export { line }

