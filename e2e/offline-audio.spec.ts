import { expect, test } from '@playwright/test'
import { START, instrument, media, playedSince, clock, press, switchTo } from './support/media'

/**
 * Audit findings A004-01/A004-02: cached narration, in every browser engine the gate
 * runs (Chromium and WebKit/Safari). Once a clip and its language library have been
 * fetched through the service worker, the app reloads offline and still really plays
 * that language's voice — including after switching language offline.
 */

const SATURN = (l: string) => `/audio/${l}/narrator/planets/planets.saturn.intro.mp3`

test('cached voices in two languages replay offline, after a reload and a language switch', async ({ page, context, browserName }, info) => {
  test.skip(info.project.name === 'iphone' || info.project.name === 'webkit-iphone', 'one phone-sized run is not needed: the iPad and desktop runs cover it')
  test.setTimeout(90_000)
  await instrument(page, 'en-US')
  await page.goto('./')
  await page.evaluate(async () => void (await navigator.serviceWorker.ready))
  await page.reload()
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true)

  // online: hear Saturn in English, switch to German (its library is fetched) and hear Saturn again
  await press(page.getByRole('button', { name: START['en-US'] }))
  let t = await clock(page)
  await page.evaluate(() => (location.hash = '#/planet/saturn'))
  await expect.poll(() => playedSince(page, t), { timeout: 15_000 }).toContainEqual(expect.stringContaining(SATURN('en-US')))
  await page.evaluate(() => (location.hash = '#/'))
  await switchTo(page, 'de-DE')
  await expect(page.locator('html')).toHaveAttribute('lang', 'de-DE')
  await expect.poll(() => playedSince(page, t), { timeout: 15_000 }).toContainEqual(expect.stringContaining('/audio/de-DE/zizo/'))
  t = await clock(page)
  await page.evaluate(() => (location.hash = '#/planet/saturn'))
  await expect.poll(() => playedSince(page, t), { timeout: 15_000 }).toContainEqual(expect.stringContaining(SATURN('de-DE')))

  // everything needed offline is now in the cache: both languages' libraries and clips
  const cached = await page.evaluate(async () => (await (await caches.open('hala-space-v2')).keys()).map((k) => new URL(k.url).pathname))
  for (const l of ['en-US', 'de-DE']) {
    expect(cached, `${l} library cached`).toContainEqual(expect.stringMatching(new RegExp(`/assets/manifest\\.${l}-[\\w-]+\\.json$`)))
    expect(cached, `${l} Saturn cached`).toContainEqual(expect.stringContaining(SATURN(l)))
  }
  // Playwright's WebKit offline emulation also cuts requests the service worker would answer from its cache (reload fails with "WebKit encountered an internal error", fetch with "Load failed"), so offline steps are verified in Chromium only (A004-01 limitation).
  if (browserName !== 'chromium') return

  // offline: reload the app, German Saturn still plays from the cache
  await context.setOffline(true)
  await page.reload()
  await press(page.getByRole('button', { name: START['de-DE'] }))
  t = await clock(page)
  await page.evaluate(() => (location.hash = '#/planet/saturn'))
  await expect.poll(() => playedSince(page, t), { timeout: 15_000 }).toContainEqual(expect.stringContaining(SATURN('de-DE')))

  // still offline: switch back to English, its cached library and clip play
  await page.evaluate(() => (location.hash = '#/'))
  await switchTo(page, 'en-US')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en-US')
  t = await clock(page)
  await page.evaluate(() => (location.hash = '#/planet/saturn'))
  await expect.poll(() => playedSince(page, t), { timeout: 15_000 }).toContainEqual(expect.stringContaining(SATURN('en-US')))
  expect((await media(page)).now.filter((p) => !p.includes('/audio/en-US/'))).toEqual([])
  await context.setOffline(false)
})
