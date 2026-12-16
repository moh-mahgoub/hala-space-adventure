import { expect, test, type Page } from '@playwright/test'

/**
 * Untranslated-text sweep: in English and in German, visit every screen and fail if
 * any visible text or accessible name (aria-label, title, alt, placeholder) contains
 * Arabic. Language names shown in their own script (lang="ar-…") are the one exception.
 */

const BODIES = ['sun', 'mercury', 'venus', 'earth', 'moon', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto']
const GAMES = ['find', 'order', 'dayNight', 'explorer', 'shadow', 'size']
const CHAPTERS = Array.from({ length: 11 }, (_, i) => i)
const START = { 'en-US': 'Let’s go!', 'de-DE': 'Los geht’s!' }

async function arabicOnScreen(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const AR = /[؀-ۿ]/
    const own = (el: Element | null) => !!el?.closest('[lang^="ar"]:not(html)')
    const out: string[] = []
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const t = n.textContent ?? ''
      const tag = n.parentElement?.tagName
      if (tag === 'NOSCRIPT' || tag === 'SCRIPT' || tag === 'STYLE') continue // never rendered with JavaScript on
      if (AR.test(t) && !own(n.parentElement)) out.push(`text: ${t.trim().slice(0, 60)}`)
    }
    for (const el of Array.from(document.querySelectorAll('[aria-label],[title],[alt],[placeholder]'))) {
      for (const a of ['aria-label', 'title', 'alt', 'placeholder']) {
        const v = el.getAttribute(a)
        if (v && AR.test(v) && !own(el)) out.push(`${a}: ${v.slice(0, 60)}`)
      }
    }
    if (AR.test(document.title)) out.push(`document.title: ${document.title}`)
    return out
  })
}

for (const locale of ['en-US', 'de-DE'] as const) {
  test(`no Arabic anywhere in ${locale}`, async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'one full sweep is enough')
    test.setTimeout(240_000)
    await page.addInitScript((l) => {
      localStorage.setItem('hala-space:debug-surprises', 'never')
      localStorage.setItem('hala-space:locale', JSON.stringify({ locale: l }))
    }, locale)
    await page.goto('./')
    const found: string[] = []
    const check = async (where: string) => {
      await page.waitForTimeout(500)
      for (const f of await arabicOnScreen(page)) found.push(`${where} → ${f}`)
    }
    await check('start')
    await page.getByRole('button', { name: START[locale] }).click()
    await check('home')
    const routes = [
      'space',
      ...BODIES.map((b) => `planet/${b}`),
      'games',
      ...GAMES.map((g) => `game/${g}`),
      'story',
      ...CHAPTERS.map((c) => `story/${c}`),
      'map',
    ]
    /** proof that the route really rendered, so a broken navigation can't pass silently */
    const screen = (r: string) =>
      r === 'space' ? 'space-screen'
      : r.startsWith('planet/') ? `planet-screen-${r.slice(7)}`
      : r === 'games' ? 'games-screen'
      : r === 'story' ? 'story-menu'
      : r === 'map' ? 'map-screen'
      : null
    for (const r of routes) {
      await page.evaluate((h) => (location.hash = `#/${h}`), r)
      const id = screen(r)
      if (id) await expect(page.getByTestId(id)).toBeVisible()
      else if (r.startsWith('story/')) await expect(page.locator('[data-testid^="story-chapter-"]')).toBeVisible()
      else await expect(page.locator('[data-testid^="game-"]').first()).toBeVisible()
      await check(r)
    }
    // parent settings: both tabs
    await page.evaluate(() => (location.hash = '#/'))
    await page.getByTestId('parent-gate').focus()
    await page.keyboard.down('Enter')
    await page.waitForTimeout(2300)
    await page.keyboard.up('Enter')
    await expect(page.getByRole('dialog')).toBeVisible()
    await check('settings')
    await page.locator('[data-testid^="tab-"]').nth(1).click()
    await check('settings (astronaut tab)')
    expect(found).toEqual([])
  })
}
