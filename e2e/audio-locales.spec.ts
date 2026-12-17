import { expect, test } from '@playwright/test'
import { GREETING, START, clock, instrument, media, playedSince, startedSince, press, switchTo, type Locale } from './support/media'

/**
 * Audit finding A004-02: multilingual narration, checked at the level of the real
 * <audio> element — not only which files were requested, but which one actually PLAYED
 * (its playback position moved), that the old language stops, that mute silences, that
 * rapid switching can't leave the wrong voice talking, and that a slow or missing
 * language library degrades to captions and then recovers.
 *
 * Runs in Chromium and WebKit (see playwright.config.ts).
 */

const SOUND_ON: Record<Locale, string> = { 'ar-EG': '', 'en-US': 'Sound is on', 'de-DE': 'Ton ist an' }
const SOUND_OFF: Record<Locale, string> = { 'ar-EG': '', 'en-US': 'Sound is off', 'de-DE': 'Ton ist aus' }
const LIBRARY_CHUNK = (l: Locale) => new RegExp(`/assets/manifest\\.${l}-[\\w-]+\\.json$`)

// These checks drive the network directly (slow / failing library); a service worker
// would answer some requests itself and hide them from page.route.
test.use({ serviceWorkers: 'block' })

for (const locale of ['ar-EG', 'en-US', 'de-DE'] as const) {
  test(`${locale}: requests and really plays only ${locale} clips, never browser speech`, async ({ page }) => {
    const requested = await instrument(page, locale)
    await page.goto('./')
    await press(page.getByRole('button', { name: START[locale] }))
    await expect.poll(async () => (await media(page)).progressed.map((p) => p.path), { timeout: 15_000 }).toContainEqual(
      expect.stringContaining(`/audio/${locale}/narrator/welcome/start.welcome.mp3`),
    )
    const other = (await media(page)).started.map((s) => s.path).filter((p) => !p.includes(`/audio/${locale}/`))
    expect(other, 'clips from another language').toEqual([])
    expect(requested.filter((p) => !p.includes(`/audio/${locale}/`))).toEqual([])
    expect(await page.evaluate(() => (window as unknown as { __speakCalls: number }).__speakCalls)).toBe(0)
  })
}

test('switching language mid-sentence stops the old voice and the new language plays', async ({ page }) => {
  await instrument(page)
  await page.goto('./')
  await press(page.getByRole('button', { name: START['ar-EG'] }))
  // the long Arabic welcome is playing on the home screen
  await expect.poll(async () => (await media(page)).now, { timeout: 15_000 }).toContainEqual(expect.stringContaining('/audio/ar-EG/'))

  const t = await clock(page)
  await switchTo(page, 'en-US')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en-US')
  // the Arabic clip is stopped at once, and no Arabic clip starts afterwards
  await expect.poll(async () => (await media(page)).now.filter((p) => p.includes('/audio/ar-EG/')), { timeout: 2000 }).toEqual([])
  await expect(page.getByTestId('caption')).toContainText(GREETING['en-US'], { timeout: 10_000 })
  await expect.poll(() => playedSince(page, t), { timeout: 15_000 }).toContainEqual(expect.stringContaining('/audio/en-US/zizo/'))
  expect((await startedSince(page, t)).filter((p) => !p.includes('/audio/en-US/'))).toEqual([])
})

for (const locale of ['en-US', 'de-DE'] as const) {
  test(`${locale}: mute silences the voice at once and nothing plays until unmuted`, async ({ page }) => {
    await instrument(page, locale)
    await page.goto('./')
    await press(page.getByRole('button', { name: START[locale] }))
    await expect.poll(async () => (await media(page)).now, { timeout: 15_000 }).toContainEqual(expect.stringContaining(`/audio/${locale}/`))

    const t = await clock(page)
    await press(page.getByRole('button', { name: SOUND_ON[locale] }))
    await expect(page.getByRole('button', { name: SOUND_OFF[locale] })).toHaveAttribute('aria-pressed', 'false')
    await expect.poll(async () => (await media(page)).now, { timeout: 2000 }).toEqual([])
    // narration on a new screen is caption-only while muted
    await page.evaluate(() => (location.hash = '#/planet/saturn'))
    await expect(page.getByTestId('caption')).toContainText(/Saturn/, { timeout: 10_000 })
    await page.waitForTimeout(1500)
    expect(await startedSince(page, t), 'clips started while muted').toEqual([])

    // unmute: the voice comes back, in the same language
    await page.evaluate(() => (location.hash = '#/'))
    await press(page.getByRole('button', { name: SOUND_OFF[locale] }))
    const t2 = await clock(page)
    await page.evaluate(() => (location.hash = '#/planet/saturn'))
    await expect.poll(() => playedSince(page, t2), { timeout: 15_000 }).toContainEqual(
      expect.stringContaining(`/audio/${locale}/narrator/planets/planets.saturn.intro.mp3`),
    )
  })
}

test('rapid language switching: only the last language is heard', async ({ page }) => {
  await instrument(page)
  await page.goto('./')
  await press(page.getByRole('button', { name: START['ar-EG'] }))
  await expect.poll(async () => (await media(page)).now, { timeout: 15_000 }).not.toEqual([])
  for (const l of ['en-US', 'de-DE', 'ar-EG', 'en-US'] as const) await switchTo(page, l)
  const t = await clock(page)
  await switchTo(page, 'de-DE')
  await expect(page.locator('html')).toHaveAttribute('lang', 'de-DE')
  await expect(page.getByTestId('caption')).toContainText(GREETING['de-DE'], { timeout: 10_000 })
  await expect.poll(() => playedSince(page, t), { timeout: 15_000 }).toContainEqual(expect.stringContaining('/audio/de-DE/zizo/'))
  // let any late library download or stale greeting surface, then check nothing else spoke
  await page.waitForTimeout(2500)
  expect((await startedSince(page, t)).filter((p) => !p.includes('/audio/de-DE/'))).toEqual([])
  expect((await media(page)).now.filter((p) => !p.includes('/audio/de-DE/'))).toEqual([])
})

test('a slow language library: no wrong-language voice while it loads, then the new voice plays', async ({ page }) => {
  await instrument(page)
  let release!: () => void
  const gate = new Promise<void>((r) => (release = r))
  await page.route(LIBRARY_CHUNK('en-US'), async (route) => {
    await gate
    await route.continue()
  })
  await page.goto('./')
  await press(page.getByRole('button', { name: START['ar-EG'] }))
  await expect.poll(async () => (await media(page)).now, { timeout: 15_000 }).not.toEqual([])
  const t = await clock(page)
  await switchTo(page, 'en-US')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en-US')
  await page.waitForTimeout(2500) // library still downloading
  expect(await startedSince(page, t), 'nothing plays while the library loads').toEqual([])
  expect((await media(page)).now).toEqual([])
  release()
  await expect.poll(() => playedSince(page, t), { timeout: 15_000 }).toContainEqual(expect.stringContaining('/audio/en-US/zizo/'))
  expect((await startedSince(page, t)).filter((p) => !p.includes('/audio/en-US/'))).toEqual([])
})

test('an unavailable language library falls back to captions, then recovers once it can be fetched', async ({ page }) => {
  await instrument(page)
  let failing = true
  const attempts: string[] = [] // for the failure message: every try to fetch the German library
  await page.route(LIBRARY_CHUNK('de-DE'), (route) => {
    attempts.push(failing ? 'aborted' : 'served')
    return failing ? route.abort('internetdisconnected') : route.continue()
  })
  await page.goto('./')
  await press(page.getByRole('button', { name: START['ar-EG'] }))
  const t = await clock(page)
  await switchTo(page, 'de-DE')
  await expect(page.getByTestId('translator-offline')).toBeVisible({ timeout: 10_000 })
  // the greeting is shown as text; no clip in any language is played instead
  await expect(page.getByTestId('caption')).toContainText(GREETING['de-DE'], { timeout: 10_000 })
  await page.evaluate(() => (location.hash = '#/planet/saturn'))
  await expect(page.getByTestId('caption')).toContainText('Saturn', { timeout: 10_000 })
  await page.waitForTimeout(1000)
  expect(await startedSince(page, t)).toEqual([])

  // back online: the next narration loads the library and the German voice returns
  failing = false
  await page.evaluate(() => (location.hash = '#/games'))
  const t2 = await clock(page)
  await page.evaluate(() => (location.hash = '#/planet/saturn'))
  try {
    await expect
      .poll(
        async () => {
          // a child would tap "listen again"; keep trying until the library has arrived
          if (!(await media(page)).now.length) await press(page.getByRole('button', { name: 'Nochmal hören' }))
          return playedSince(page, t2)
        },
        { timeout: 20_000, intervals: [1500] },
      )
      .toContainEqual(expect.stringContaining('/audio/de-DE/narrator/planets/planets.saturn.intro.mp3'))
  } catch (e) {
    throw new Error(`${(e as Error).message}\nGerman library fetches: ${attempts.join(', ') || 'none'}`)
  }
  expect((await startedSince(page, t2)).filter((p) => !p.includes('/audio/de-DE/'))).toEqual([])
})
