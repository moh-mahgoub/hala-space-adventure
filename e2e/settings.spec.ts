import { expect, test, type Page } from '@playwright/test'

/**
 * Parent settings in a real browser, in all three languages: the panel survives a
 * language change, the name and speed follow the language on screen, and no setting
 * can leave the child with neither voice nor captions.
 */

type Locale = 'ar-EG' | 'en-US' | 'de-DE'
const LOCALES: Locale[] = ['ar-EG', 'en-US', 'de-DE']
const NAME: Record<Locale, string> = { 'ar-EG': 'حلا', 'en-US': 'Hala', 'de-DE': 'Hala' }
const TITLE: Record<Locale, RegExp> = { 'ar-EG': /إعدادات الكبار/, 'en-US': /Parent settings/, 'de-DE': /Elternbereich/ }

/**
 * Record the playbackRate each narration clip REALLY plays at (A007-01): read on the element
 * itself once its position has advanced, not from the slider or the stored settings.
 */
async function recordRates(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { __rates: { path: string; rate: number }[] }
    w.__rates = []
    const seen = new WeakSet<HTMLMediaElement>()
    const orig = HTMLMediaElement.prototype.play
    const logged = new WeakMap<HTMLMediaElement, boolean>()
    HTMLMediaElement.prototype.play = function (this: HTMLMediaElement) {
      logged.set(this, false) // every play() is a new take, even of the same clip
      if (!seen.has(this)) {
        seen.add(this)
        this.addEventListener('timeupdate', () => {
          const path = new URL(this.currentSrc || this.src, location.href).pathname
          if (this.currentTime > 0.15 && path.endsWith('.mp3') && !logged.get(this)) {
            logged.set(this, true)
            w.__rates.push({ path, rate: this.playbackRate })
          }
        })
      }
      return orig.call(this)
    }
  })
}

/** Forget what was recorded so far, run `act`, and return the rate of the next clip of `locale` that really played. */
async function playedRate(page: Page, locale: Locale, act: () => Promise<unknown>): Promise<number> {
  await page.evaluate(() => ((window as unknown as { __rates: unknown[] }).__rates = []))
  await act()
  let rate = NaN
  await expect
    .poll(
      async () => {
        const r = await page.evaluate((l) => (window as unknown as { __rates: { path: string; rate: number }[] }).__rates.find((x) => x.path.includes(`/audio/${l}/`)), locale)
        if (r) rate = r.rate
        return Boolean(r)
      },
      { timeout: 15_000 },
    )
    .toBe(true)
  return rate
}

const tryIt = (page: Page) => page.getByTestId('settings-try').click()

async function start(page: Page, locale: Locale, settings?: object) {
  await page.addInitScript(
    ([l, s]) => {
      if (sessionStorage.getItem('seeded')) return
      sessionStorage.setItem('seeded', '1')
      localStorage.setItem('hala-space:debug-surprises', 'never')
      localStorage.setItem('hala-space:locale', JSON.stringify({ locale: l }))
      if (s) localStorage.setItem('hala-space:settings', JSON.stringify(s))
    },
    [locale, settings ?? null] as const,
  )
  await page.goto('./')
  await page.getByTestId('start-screen').locator('button').last().click()
  await expect(page.getByTestId('home-screen')).toBeVisible()
}

async function openPanel(page: Page) {
  const gate = page.getByTestId('parent-gate')
  await gate.dispatchEvent('pointerdown', { pointerId: 1, pointerType: 'touch', isPrimary: true })
  await page.waitForTimeout(2300)
  await gate.dispatchEvent('pointerup', { pointerId: 1, pointerType: 'touch', isPrimary: true })
  await expect(page.getByRole('dialog')).toBeVisible()
}

/** what the narrator would use right now (the panel shows the same value) */
const narratorRate = (page: Page) => page.getByTestId('settings-rate').inputValue().then(Number)

for (const locale of LOCALES) {
  test(`${locale}: name field and the voice note follow the language`, async ({ page }) => {
    await start(page, locale)
    await openPanel(page)
    const dialog = page.getByRole('dialog')
    await expect(dialog.locator('#settings-title')).toHaveText(TITLE[locale])
    await expect(dialog.locator('input:not([type])').first()).toHaveValue(NAME[locale])
    await expect(page.getByTestId('voice-says')).toContainText(NAME[locale])
    await expect(page.getByTestId('settings-lang-reset')).toHaveCount(0)
  })
}

test('changing language inside the panel keeps it open, in every direction', async ({ page }) => {
  await start(page, 'ar-EG')
  await openPanel(page)
  for (const next of ['en-US', 'de-DE', 'ar-EG'] as const) {
    await page.getByTestId(`settings-lang-${next}`).click()
    await expect(page.locator('html')).toHaveAttribute('lang', next)
    await expect(page.getByRole('dialog')).toBeVisible()
    await expect(page.locator('#settings-title')).toHaveText(TITLE[next])
    await expect(page.getByTestId(`settings-lang-${next}`)).toHaveAttribute('aria-checked', 'true')
  }
})

test('each language keeps its own speed; English starts at 100%', async ({ page }) => {
  await start(page, 'en-US')
  await openPanel(page)
  expect(await narratorRate(page)).toBe(1)
  await expect(page.getByTestId('settings-rate-value')).toHaveText('100%')
  await page.getByTestId('settings-rate').fill('1.2')
  await expect(page.getByTestId('settings-rate-value')).toHaveText('120%')
  await page.getByTestId('settings-lang-de-DE').click()
  await expect(page.locator('#settings-title')).toHaveText(TITLE['de-DE'])
  expect(await narratorRate(page)).toBe(0.9)
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('hala-space:settings')!).rates)
  expect(stored).toEqual({ 'ar-EG': 0.9, 'en-US': 1.2, 'de-DE': 0.9 })
})

test('a device that kept the old shared default speed gets English at 100%', async ({ page }) => {
  await start(page, 'en-US', { narration: true, captions: true, sfx: true, music: false, muted: false, volume: 0.85, rate: 0.9, motion: 'system', mode: 'guided', childName: 'حلا' })
  await openPanel(page)
  expect(await narratorRate(page)).toBe(1)
})

test('narration off keeps captions on, so the child still gets the instructions', async ({ page }) => {
  await start(page, 'de-DE')
  await openPanel(page)
  await page.getByTestId('switch-captions').click()
  await expect(page.getByTestId('switch-captions')).toHaveAttribute('aria-checked', 'false')
  await page.getByTestId('switch-narration').click()
  await expect(page.getByTestId('narration-warning')).toBeVisible()
  await expect(page.getByTestId('switch-captions')).toHaveAttribute('aria-checked', 'true')
  await expect(page.getByTestId('switch-captions')).toBeDisabled()
  await page.getByRole('button', { name: 'Schließen' }).click()
  await page.evaluate(() => (location.hash = '#/space'))
  await expect(page.getByTestId('caption')).toBeVisible()
})

test('a stored "no voice, no captions" from before is repaired on load', async ({ page }) => {
  await start(page, 'en-US', { narration: false, captions: false })
  await page.evaluate(() => (location.hash = '#/space'))
  await expect(page.getByTestId('caption')).toBeVisible()
})

test("the child's mute shows at the top of the panel and can be undone there", async ({ page }) => {
  await start(page, 'ar-EG', { muted: true })
  await openPanel(page)
  const strip = page.getByTestId('settings-muted')
  await expect(strip).toBeVisible()
  await strip.getByRole('button').click()
  await expect(strip).toHaveCount(0)
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('hala-space:settings')!).muted)).toBe(false)
})

test.describe('A007-01: the voice really plays at the chosen speed', () => {
  // a service worker would answer clip requests itself; audio checks run without it (as in audio-locales.spec.ts)
  test.use({ serviceWorkers: 'block' })
  test('per language, across a language switch and a reload', async ({ page }) => {
    await recordRates(page)
    await start(page, 'en-US')
    await openPanel(page)
    expect(await playedRate(page, 'en-US', () => tryIt(page))).toBe(1)
    await page.getByTestId('settings-rate').fill('1.2')
    expect(await playedRate(page, 'en-US', () => tryIt(page))).toBeCloseTo(1.2, 5)
    // German keeps its own speed (Zizo's greeting plays in German after the switch)
    expect(await playedRate(page, 'de-DE', () => page.getByTestId('settings-lang-de-DE').click())).toBeCloseTo(0.9, 5)
    expect(await playedRate(page, 'de-DE', () => tryIt(page))).toBeCloseTo(0.9, 5)
    expect(await playedRate(page, 'en-US', () => page.getByTestId('settings-lang-en-US').click())).toBeCloseTo(1.2, 5)
    // a reload keeps both
    await page.reload()
    await page.getByTestId('start-screen').locator('button').last().click()
    await expect(page.getByTestId('home-screen')).toBeVisible()
    await openPanel(page)
    expect(await playedRate(page, 'en-US', () => tryIt(page))).toBeCloseTo(1.2, 5)
  })

  test('legacy single speed: a chosen speed carries to every language', async ({ page }) => {
    await recordRates(page)
    await start(page, 'ar-EG', { rate: 1.2 })
    await openPanel(page)
    expect(await playedRate(page, 'ar-EG', () => tryIt(page))).toBeCloseTo(1.2, 5)
    expect(await playedRate(page, 'en-US', () => page.getByTestId('settings-lang-en-US').click())).toBeCloseTo(1.2, 5)
  })

  test('legacy untouched default: English plays at 100%, Arabic at 90%', async ({ page }) => {
    await recordRates(page)
    await start(page, 'en-US', { rate: 0.9 })
    await openPanel(page)
    expect(await playedRate(page, 'en-US', () => tryIt(page))).toBe(1)
    expect(await playedRate(page, 'ar-EG', () => page.getByTestId('settings-lang-ar-EG').click())).toBeCloseTo(0.9, 5)
  })

  test('restoring defaults brings the default speed back', async ({ page }) => {
    await recordRates(page)
    await start(page, 'de-DE')
    await openPanel(page)
    await page.getByTestId('settings-rate').fill('0.7')
    expect(await playedRate(page, 'de-DE', () => tryIt(page))).toBeCloseTo(0.7, 5)
    await page.getByTestId('settings-data').locator('summary').click()
    await page.getByTestId('settings-defaults').click()
    await expect(page.getByTestId('settings-rate-value')).toHaveText('90%')
    expect(await playedRate(page, 'de-DE', () => tryIt(page))).toBeCloseTo(0.9, 5)
  })
})

/**
 * A006-01: on an upright phone the planet facts are picture tiles; their words reach the
 * child only by voice or caption. With the voice silent, the caption must carry them,
 * whatever the parent chose for captions.
 */
test.describe('A006-01: picture-only fact tiles when the voice is silent', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, serviceWorkers: 'block' })
  const silent = { muted: { muted: true, captions: false }, 'narration off': { narration: false, captions: false } }
  for (const locale of LOCALES)
    for (const [how, settings] of Object.entries(silent)) {
      test(`${locale}, ${how}, captions off: tapping a picture tile shows its words`, async ({ page }) => {
        await start(page, locale, settings)
        await page.evaluate(() => (location.hash = '#/planet/saturn'))
        const tile = page.getByTestId('fact-0')
        await expect(tile).toBeVisible()
        const words = (await tile.locator('.fact-text').textContent())!.trim()
        // picture only: the words are visually hidden (1 px, for screen readers). Layout width,
        // not boundingBox: while the screen's entry animation scales it, the box can read 1.003 px
        expect(await tile.locator('.fact-text').evaluate((el) => (el as HTMLElement).offsetWidth)).toBeLessThanOrEqual(1)
        await tile.click()
        await expect(page.getByTestId('caption')).toContainText(words.slice(0, 12))
      })
    }

  test('voice on, captions off: the tile is spoken and no caption shows (the parent’s choice holds)', async ({ page }) => {
    await recordRates(page)
    await start(page, 'en-US', { captions: false })
    await page.evaluate(() => (location.hash = '#/planet/saturn'))
    await playedRate(page, 'en-US', () => page.getByTestId('fact-0').click())
    await expect(page.getByTestId('caption')).toHaveCount(0)
  })

  test('unmuting restores the parent’s "captions off"', async ({ page }) => {
    await start(page, 'de-DE', { muted: true, captions: false })
    await page.evaluate(() => (location.hash = '#/planet/saturn'))
    await page.getByTestId('fact-0').click()
    await expect(page.getByTestId('caption')).toBeVisible()
    await page.getByRole('button', { name: /Ton/ }).last().click() // the child's speaker button
    await page.getByTestId('fact-1').click()
    await expect(page.getByTestId('caption')).toHaveCount(0)
  })
})
