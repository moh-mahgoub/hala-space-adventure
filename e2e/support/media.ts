import type { Locator, Page } from '@playwright/test'

/** Shared browser-side audio instrumentation for the narration tests (A004-01/02). */

export type Locale = 'ar-EG' | 'en-US' | 'de-DE'
export const START: Record<Locale, string> = { 'ar-EG': 'يلا نبدأ!', 'en-US': 'Let’s go!', 'de-DE': 'Los geht’s!' }
export const GREETING: Record<Locale, string> = {
  'ar-EG': 'زيزو',
  'en-US': 'Beep boop! Zizo speaks English now!',
  'de-DE': 'Piep, piep! Jetzt spricht Zizo Deutsch!',
}

export type Played = { path: string; at: number }
export type Media = {
  /** clips whose playback position actually advanced (real playback, not just a request) */
  progressed: Played[]
  /** every play() call on a clip */
  started: Played[]
  /** clips playing right now */
  now: () => string[]
}

/** Record what every <audio> element really does. Paths only (clips carry ?v=<fingerprint>). */
export async function instrument(page: Page, locale?: Locale) {
  await page.addInitScript((l) => {
    localStorage.setItem('hala-space:debug-surprises', 'never')
    // only the first visit: a reload keeps the language the test switched to
    if (l && !localStorage.getItem('hala-space:locale')) localStorage.setItem('hala-space:locale', JSON.stringify({ locale: l }))
    const w = window as unknown as { __media: unknown; __speakCalls: number }
    const path = (s: string) => {
      try {
        return new URL(s, location.href).pathname
      } catch {
        return s
      }
    }
    const els = new Set<HTMLMediaElement>()
    const progressed: { path: string; at: number }[] = []
    const started: { path: string; at: number }[] = []
    const orig = HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play = function (this: HTMLMediaElement) {
      if (!els.has(this)) {
        els.add(this)
        let last = ''
        this.addEventListener('timeupdate', () => {
          const p = path(this.currentSrc || this.src)
          if (this.currentTime > 0.15 && p.endsWith('.mp3') && p + '#' + this.src !== last) {
            last = p + '#' + this.src
            progressed.push({ path: p, at: performance.now() })
          }
        })
        this.addEventListener('emptied', () => (last = ''))
      }
      const p = path(this.src)
      if (p.endsWith('.mp3')) started.push({ path: p, at: performance.now() })
      return orig.call(this)
    }
    w.__speakCalls = 0
    if ('speechSynthesis' in window) window.speechSynthesis.speak = () => void w.__speakCalls++
    w.__media = {
      progressed,
      started,
      now: () => [...els].filter((e) => !e.paused && !e.ended && path(e.src).endsWith('.mp3')).map((e) => path(e.src)),
    }
  }, locale)
  const requested: string[] = []
  page.on('request', (r) => {
    const u = new URL(r.url())
    if (u.pathname.endsWith('.mp3')) requested.push(u.pathname)
  })
  return requested
}

export const media = (page: Page) =>
  page.evaluate(() => {
    const m = (window as unknown as { __media: Media }).__media
    return { progressed: [...m.progressed], started: [...m.started], now: m.now(), clock: performance.now() }
  })
export const clock = (page: Page) => page.evaluate(() => performance.now())
export const playedSince = async (page: Page, t: number) => (await media(page)).progressed.filter((p) => p.at >= t).map((p) => p.path)
export const startedSince = async (page: Page, t: number) => (await media(page)).started.filter((p) => p.at >= t).map((p) => p.path)

/** Tap on touch devices (iPad, iPhone), click elsewhere — the way a child or parent would. */
export async function press(target: Locator) {
  const touch = await target.page().evaluate(() => matchMedia('(pointer: coarse)').matches)
  if (touch) await target.tap()
  else await target.click()
}

export async function switchTo(page: Page, locale: Locale) {
  await press(page.getByTestId('translator-toggle'))
  await press(page.getByTestId(`translator-${locale}`))
}
