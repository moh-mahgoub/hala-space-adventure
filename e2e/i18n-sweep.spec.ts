import { expect, test, type Page } from '@playwright/test'
import { ENGLISH, ENGLISH_WORDS } from './support/english'

/**
 * Untranslated-text sweep: in English and in German, visit every screen and fail if
 * any visible text or accessible name (aria-label, title, alt, placeholder) contains
 * Arabic. Language names shown in their own script (lang="ar-…") are the one exception.
 * In German it also fails on English left behind (A004-03): see support/english.ts.
 */

const BODIES = ['sun', 'mercury', 'venus', 'earth', 'moon', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto']
const GAMES = ['find', 'order', 'dayNight', 'explorer', 'shadow', 'size']
const CHAPTERS = Array.from({ length: 11 }, (_, i) => i)
const START = { 'en-US': 'Let’s go!', 'de-DE': 'Los geht’s!' } as const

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

/** English text or accessible names on a German screen (A004-03). */
async function englishOnScreen(page: Page): Promise<string[]> {
  return page.evaluate(
    ({ whole, fragments, words }) => {
      const WORDS = new RegExp(words, 'i')
      const own = (el: Element | null) => !!el?.closest('[lang^="en"]:not(html)')
      const bad = (t: string) => {
        const s = t.trim()
        if (!s) return false
        return whole.includes(s) || fragments.some((f) => s.includes(f)) || WORDS.test(s)
      }
      const out: string[] = []
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        const tag = n.parentElement?.tagName
        if (tag === 'NOSCRIPT' || tag === 'SCRIPT' || tag === 'STYLE') continue
        if (bad(n.textContent ?? '') && !own(n.parentElement)) out.push(`text: ${(n.textContent ?? '').trim().slice(0, 60)}`)
      }
      for (const el of Array.from(document.querySelectorAll('[aria-label],[title],[alt],[placeholder]')))
        for (const a of ['aria-label', 'title', 'alt', 'placeholder']) {
          const v = el.getAttribute(a)
          if (v && bad(v) && !own(el)) out.push(`${a}: ${v.slice(0, 60)}`)
        }
      if (bad(document.title)) out.push(`document.title: ${document.title}`)
      return out
    },
    { ...ENGLISH, words: ENGLISH_WORDS },
  )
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
      if (locale === 'de-DE') for (const f of await englishOnScreen(page)) found.push(`${where} → English ${f}`)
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

test('the English guard is not blind: English injected into a German screen is caught', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'checks the checker once')
  await page.addInitScript(() => localStorage.setItem('hala-space:locale', JSON.stringify({ locale: 'de-DE' })))
  await page.goto('./')
  await expect(page.locator('html')).toHaveAttribute('lang', 'de-DE')
  expect(await englishOnScreen(page)).toEqual([])
  await page.evaluate(() => {
    const add = (html: string) => document.body.insertAdjacentHTML('beforeend', html)
    add('<p>Listen again</p>') // a whole English UI string
    add('<p>Super, Hala! You did it!</p>') // an English fragment inside German text
    add('<button aria-label="Close the panel"></button>') // an English word in an accessible name
    add('<span lang="en-US">English</span>') // a language's own name: allowed
  })
  const found = await englishOnScreen(page)
  expect(found).toEqual([expect.stringContaining('Listen again'), expect.stringContaining('You did it!'), expect.stringContaining('aria-label: Close')])
})

test('German: game feedback, interaction states and this screen size show no English or Arabic', async ({ page }) => {
  test.setTimeout(120_000)
  await page.addInitScript(() => {
    localStorage.setItem('hala-space:debug-surprises', 'never')
    localStorage.setItem('hala-space:locale', JSON.stringify({ locale: 'de-DE' }))
  })
  const touch = (info: { project: { use: { hasTouch?: boolean } } }) => !!info.project.use.hasTouch
  const tapOrClick = async (l: ReturnType<Page['getByTestId']>) => (touch(test.info()) ? l.tap() : l.click())
  const found: string[] = []
  const check = async (where: string) => {
    await page.waitForTimeout(400)
    for (const f of await arabicOnScreen(page)) found.push(`${where} → ${f}`)
    for (const f of await englishOnScreen(page)) found.push(`${where} → English ${f}`)
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    if (over > 1) found.push(`${where} → ${over}px horizontal overflow`)
  }
  await page.goto('./')
  await tapOrClick(page.getByTestId('translator-toggle'))
  await expect(page.getByTestId('translator-panel')).toBeVisible()
  await check('translator open')
  await page.keyboard.press('Escape')
  await tapOrClick(page.getByRole('button', { name: START['de-DE'] }))
  await expect(page.getByTestId('home-screen')).toBeVisible()
  await check('home (narrating)')
  await tapOrClick(page.getByRole('button', { name: 'Ton ist an' }))
  await expect(page.getByRole('button', { name: 'Ton ist aus' })).toBeVisible()
  await check('home (muted)')
  await tapOrClick(page.getByRole('button', { name: 'Ton ist aus' }))

  // a planet: facts, then the activity to its finished state
  await page.evaluate(() => (location.hash = '#/planet/sun'))
  await expect(page.getByTestId('planet-screen-sun')).toBeVisible()
  await tapOrClick(page.getByTestId('fact-0'))
  await check('planet fact')
  for (let i = 0; i < 3; i++) await tapOrClick(page.getByTestId('activity-target'))
  await expect(page.getByTestId('activity-done-label')).toContainText('Geschafft!')
  await check('planet activity finished')

  // game feedback: a wrong answer, then the right one
  await page.evaluate(() => (location.hash = '#/game/find'))
  await page.locator('[data-target=no]').first().click()
  await expect(page.getByTestId('caption')).not.toBeEmpty({ timeout: 10_000 })
  await check('game: wrong answer')
  await page.locator('[data-target=yes]').first().click()
  await check('game: right answer')
  await page.waitForTimeout(2500)
  await check('game: after the answer')

  await page.evaluate(() => (location.hash = '#/map'))
  await expect(page.getByTestId('map-screen')).toBeVisible()
  await check('map')
  expect(found).toEqual([])
})

/**
 * A004-03, Arabic side: no English left on Arabic screens. Visible text only, on every
 * screen. Excepted on purpose: language names in their own script (lang="en-…"/"de-…"),
 * and the adults-only parent settings panel and parent-gate labels, which keep English
 * secondary lines by design (see the note in src/content/ar-EG/text.ts).
 */
async function latinOnScreen(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const out: string[] = []
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      const el = n.parentElement
      const t = (n.textContent ?? '').trim()
      if (!el || !/[A-Za-z]{2,}/.test(t)) continue
      if (el.closest('[lang^="en"]:not(html),[lang^="de"]:not(html),[role="dialog"],script,style,noscript')) continue
      if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue
      out.push(t.slice(0, 60))
    }
    return out
  })
}

test('no English left on any Arabic screen (A004-03)', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'one full sweep is enough')
  test.setTimeout(240_000)
  await page.addInitScript(() => {
    localStorage.setItem('hala-space:debug-surprises', 'never')
    localStorage.setItem('hala-space:locale', JSON.stringify({ locale: 'ar-EG' }))
  })
  await page.goto('./')
  await expect(page.locator('html')).toHaveAttribute('lang', /^ar/)
  const found: string[] = []
  const check = async (where: string) => {
    await page.waitForTimeout(400)
    for (const f of await latinOnScreen(page)) found.push(`${where} → ${f}`)
  }
  await check('start')
  await page.getByTestId('start-screen').locator('button').last().click()
  await check('home')
  const routes = ['space', ...BODIES.map((b) => `planet/${b}`), 'games', ...GAMES.map((g) => `game/${g}`), 'story', ...CHAPTERS.map((c) => `story/${c}`), 'map']
  for (const r of routes) {
    await page.evaluate((h) => (location.hash = `#/${h}`), r)
    await check(r)
  }
  expect(found).toEqual([])

  // and the check is not blind
  await page.evaluate(() => document.querySelector('main')!.insertAdjacentHTML('beforeend', '<p>Illustration — not to scale</p>'))
  expect(await latinOnScreen(page)).toEqual(['Illustration — not to scale'])
})
