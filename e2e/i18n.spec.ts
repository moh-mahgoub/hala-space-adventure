import { expect, test, type Page } from '@playwright/test'

/** Zizo's Space Translator in a real browser: switching, direction, persistence, layout. */

async function open(page: Page) {
  await page.addInitScript(() => localStorage.setItem('hala-space:debug-surprises', 'never'))
  await page.goto('./')
}

async function switchTo(page: Page, locale: string) {
  await page.getByTestId('translator-toggle').click()
  await page.getByTestId(`translator-${locale}`).click()
}

async function noHorizontalOverflow(page: Page) {
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  expect(over).toBeLessThanOrEqual(1)
}

test('first visit is Arabic even when the browser prefers German', async ({ browser }) => {
  const ctx = await browser.newContext({ locale: 'de-DE' })
  const page = await ctx.newPage()
  await page.goto(new URL('./', test.info().project.use.baseURL!).toString())
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar-EG')
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
  await ctx.close()
})

test('English: left-to-right, translated, remembered after reload', async ({ page }) => {
  await open(page)
  await switchTo(page, 'en-US')
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en-US')
  await expect(page.getByRole('heading', { name: 'Hala’s Space Adventure' })).toBeVisible()
  await expect(page.getByTestId('caption')).toContainText('Beep boop! Zizo speaks English now!')
  await noHorizontalOverflow(page)
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Hala’s Space Adventure' })).toBeVisible()
  await page.getByRole('button', { name: 'Let’s go!' }).click()
  await expect(page.getByTestId('home-screen')).toBeVisible()
  await expect(page.getByTestId('home-explore')).toHaveText('Space')
  await noHorizontalOverflow(page)
})

test('German: long words fit, then back to Arabic right-to-left without losing the screen', async ({ page }) => {
  await open(page)
  await page.getByRole('button', { name: 'يلا نبدأ!' }).click()
  await switchTo(page, 'de-DE')
  await expect(page.locator('html')).toHaveAttribute('lang', 'de-DE')
  await expect(page.getByTestId('home-screen')).toBeVisible()
  await expect(page.getByTestId('caption')).toContainText('Piep, piep!')
  await noHorizontalOverflow(page)
  await page.getByTestId('home-explore').click()
  await expect(page.getByTestId('space-screen')).toBeVisible()
  await noHorizontalOverflow(page)
  await page.goBack()
  await switchTo(page, 'ar-EG')
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
  await expect(page.getByTestId('home-screen')).toBeVisible()
})

test('translator is keyboard operable', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'keyboard flow checked on desktop')
  await open(page)
  await page.getByTestId('translator-toggle').focus()
  await page.keyboard.press('Enter')
  await expect(page.getByTestId('translator-ar-EG')).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByTestId('translator-en-US')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en-US')
  await expect(page.getByTestId('translator-toggle')).toBeFocused()
  await page.keyboard.press('Enter')
  await page.keyboard.press('Escape')
  await expect(page.getByTestId('translator-panel')).toHaveCount(0)
})
