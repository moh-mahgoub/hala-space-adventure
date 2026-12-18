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
