import { expect, test, type Page } from '@playwright/test'

/** phone and tablet projects, in Chromium and in WebKit (Safari's engine), audit A005-01 */
const LAYOUT_PROJECTS = ['iphone', 'ipad-landscape', 'webkit-iphone', 'webkit-ipad']
const PHONE_PROJECTS = ['iphone', 'webkit-iphone']

/** Design review fixes (narrow phones, German, left-to-right): guards against regressions */
for (const locale of ['ar-EG', 'en-US', 'de-DE'] as const) {
  test(`${locale}: titles fit, header fits, story ship clears the planet`, async ({ page }, info) => {
    test.skip(!LAYOUT_PROJECTS.includes(info.project.name), 'phone and tablet layouts')
    await page.addInitScript((l) => {
      localStorage.setItem('hala-space:debug-surprises', 'never')
      localStorage.setItem('hala-space:locale', JSON.stringify({ locale: l }))
    }, locale)
    await page.goto('./')
    const vw = page.viewportSize()!.width

    // start title stays on screen, even "Weltraumabenteuer" on a phone
    const title = await page.getByTestId('start-screen').locator('h1').boundingBox()
    expect(title!.x).toBeGreaterThanOrEqual(0)
    expect(title!.x + title!.width).toBeLessThanOrEqual(vw)

    // home header: every button (the parent gear included) is fully on screen
    await page.getByTestId('start-screen').locator('button').last().click()
    await expect(page.getByTestId('parent-gate')).toBeVisible()
    for (const b of await page.getByTestId('home-screen').locator('header button').all()) {
      const r = await b.boundingBox()
      if (!r) continue // fullscreen is hidden on phones
      expect(r.x).toBeGreaterThanOrEqual(0)
      expect(r.x + r.width).toBeLessThanOrEqual(vw + 0.5)
    }

    // inner screen titles are not cut to "Sat…"
    await page.evaluate(() => (location.hash = '#/planet/saturn'))
    const h1 = page.getByTestId('planet-screen-saturn').locator('header h1')
    await expect(h1).toBeVisible()
    expect(await h1.evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(true)

    // story: the planet and the ship never overlap, in any reading direction
    await page.evaluate(() => (location.hash = '#/story/1'))
    const body = page.locator('.aspect-square').first()
    const ship = page.locator('.anim-float.absolute').first()
    await expect(body).toBeVisible()
    const a = (await body.boundingBox())!
    const s = (await ship.boundingBox())!
    expect(a.x + a.width <= s.x || s.x + s.width <= a.x).toBe(true)
  })
}

/** Second design review + audit A005-02/A005-03/A004-03: guards against regressions */
const LONG_NAME = 'Maximilianeundalexandra' // 23 letters, one word: the settings allow up to 24

async function boot(page: Page, locale: string, opts: { name?: string; safeBottom?: number; holdCaptions?: boolean } = {}) {
  if (opts.holdCaptions)
    // clips "play" but never end, so each screen's caption stays up long enough to measure
    await page.addInitScript(() => {
      const play = HTMLMediaElement.prototype.play
      HTMLMediaElement.prototype.play = function (this: HTMLMediaElement) {
        this.addEventListener('timeupdate', () => this.currentTime > 0.2 && this.pause())
        return play.call(this)
      }
    })
  await page.addInitScript(
    ({ l, name }) => {
      localStorage.setItem('hala-space:debug-surprises', 'never')
      localStorage.setItem('hala-space:locale', JSON.stringify({ locale: l }))
      if (name) localStorage.setItem('hala-space:settings', JSON.stringify({ childName: name }))
    },
    { l: locale, name: opts.name },
  )
  await page.goto('./')
  // A home-screen web app on a notched iPhone gets env(safe-area-inset-*); browsers under test
  // report 0, so the app's single entry point for it (the --safe-* variables) is set instead.
  if (opts.safeBottom)
    await page.evaluate((b) => {
      document.documentElement.style.setProperty('--safe-bottom', `${b}px`)
      document.documentElement.style.setProperty('--safe-top', '47px')
    }, opts.safeBottom)
}

/** the screen's zoom-in has finished (it scales everything while it runs) */
const settled = (page: Page) =>
  page.locator('main').evaluate((m) => Promise.all(m.getAnimations().map((a) => a.finished.catch(() => {}))))

const go = (page: Page, hash: string) => page.evaluate((h) => (location.hash = h), hash)

/** Text that spills out of its element or off the screen, measured on the text itself. */
function overflowing(page: Page, selector: string) {
  return page.evaluate((sel) => {
    const out: string[] = []
    for (const el of Array.from(document.querySelectorAll<HTMLElement>(sel))) {
      if (!el.checkVisibility()) continue
      const box = el.getBoundingClientRect()
      const name = (el.textContent ?? '').trim().slice(0, 40)
      // clipped (truncate / overflow hidden) text
      if (getComputedStyle(el).overflowX !== 'visible' && el.scrollWidth > el.clientWidth + 1)
        out.push(`${name}: cut short (${el.scrollWidth} > ${el.clientWidth})`)
      // the glyphs themselves, text node by text node (decorations around them don't count)
      const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
      for (let n = w.nextNode(); n; n = w.nextNode()) {
        if (!n.textContent?.trim() || !n.parentElement?.checkVisibility()) continue
        const range = document.createRange()
        range.selectNodeContents(n)
        const t = range.getBoundingClientRect()
        if (t.left < box.left - 1 || t.right > box.right + 1) out.push(`${name}: text wider than its box`)
        if (t.left < -1 || t.right > window.innerWidth + 1) out.push(`${name}: text off screen`)
      }
    }
    return out
  }, selector)
}

/**
 * Scrolls every scroll area of the screen to its end, then lists the buttons (and their
 * labels) that the caption bubble still covers: those could never be seen or tapped.
 */
function coveredByCaption(page: Page) {
  return page.evaluate(async () => {
    const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
    const cap = document.querySelector('[data-testid="caption"]')
    if (!cap) return ['no caption on screen']
    for (const el of Array.from(document.querySelectorAll<HTMLElement>('main *'))) {
      const s = getComputedStyle(el)
      if (/(auto|scroll)/.test(s.overflowY) && el.scrollHeight > el.clientHeight) el.scrollTop = el.scrollHeight
    }
    await frame()
    const c = cap.getBoundingClientRect()
    const out: string[] = []
    for (const b of Array.from(document.querySelectorAll<HTMLElement>('main button, main a, main [role="button"]'))) {
      if (!b.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue
      // the part of the button its scroll areas let through
      let r = b.getBoundingClientRect()
      let { top, bottom, left, right } = r
      for (let a = b.parentElement; a; a = a.parentElement) {
        if (getComputedStyle(a).overflow === 'visible') continue
        r = a.getBoundingClientRect()
        top = Math.max(top, r.top)
        bottom = Math.min(bottom, r.bottom)
        left = Math.max(left, r.left)
        right = Math.min(right, r.right)
      }
      if (bottom - top < 4 || right - left < 4) continue
      if (bottom > c.top + 2 && top < c.bottom && right > c.left && left < c.right)
        out.push(`${(b.getAttribute('aria-label') ?? b.textContent ?? '').trim().slice(0, 30)} (bottom ${Math.round(bottom)} > caption top ${Math.round(c.top)})`)
    }
    return out
  })
}

/** Makes the caption bubble as long as the longest real line can get. */
async function longCaption(page: Page) {
  const cap = page.getByTestId('caption')
  await expect(cap).toBeVisible()
  await page.evaluate(() => {
    const p = document.querySelector('[data-testid="caption"] p')!
    const text = Array.from(p.childNodes).find((n) => n.nodeType === Node.TEXT_NODE)!
    // 180 characters: the longest real line (German, 157) with a long name in it
    text.textContent = `${text.textContent} ${text.textContent} ${text.textContent}`.slice(0, 180)
  })
  // the bubble's new height reaches the layout on the next frames (ResizeObserver → --caption-space)
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r)))))
  // readability is kept: the long line is not shrunk below the phone size (14 px)
  const size = await cap.locator('p').evaluate((e) => parseFloat(getComputedStyle(e).fontSize))
  expect(size).toBeGreaterThanOrEqual(14)
}

const SCREENS: [hash: string, testId: string][] = [
  ['#/', 'home-screen'],
  ['#/space', 'space-screen'],
  ['#/planet/saturn', 'planet-screen-saturn'],
  ['#/planet/mars', 'planet-screen-mars'],
  ['#/games', 'games-screen'],
  ['#/game/order', 'game-order'],
  ['#/game/dayNight', 'game-dayNight'],
  ['#/game/find', 'game-find'],
  ['#/story', 'story-menu'],
  ['#/map', 'map-screen'],
]

for (const locale of ['ar-EG', 'en-US', 'de-DE'] as const) {
  for (const variant of ['device', 'narrow phone 320 px + safe area'] as const) {
    test(`${locale}, ${variant}: long captions never hide a button or its label`, async ({ page }, info) => {
      const narrow = variant !== 'device'
      test.skip(!(narrow ? PHONE_PROJECTS : LAYOUT_PROJECTS).includes(info.project.name), 'phone and tablet layouts')
      test.setTimeout(90_000)
      if (narrow) await page.setViewportSize({ width: 320, height: 568 })
      await boot(page, locale, narrow ? { safeBottom: 34, holdCaptions: true } : { holdCaptions: true })
      await page.getByTestId('start-screen').locator('button').last().click()
      const found: string[] = []
      for (const [hash, id] of SCREENS) {
        if (hash !== '#/') await go(page, hash) // home is where Start leads; re-entering it would stop its hello
        await expect(page.getByTestId(id)).toBeVisible()
        await settled(page)
        await test.step(hash, () => longCaption(page))
        for (const f of await coveredByCaption(page)) found.push(`${hash} → ${f}`)
        // a card's label stays inside its card
        for (const f of await overflowing(page, '[data-testid^="home-"] span, [data-testid^="game-card-"] span')) found.push(`${hash} → ${f}`)
      }
      expect(found).toEqual([])
    })
  }

  test(`${locale}: parent settings sit above the caption`, async ({ page }, info) => {
    test.skip(!LAYOUT_PROJECTS.includes(info.project.name), 'phone and tablet layouts')
    await boot(page, locale)
    await page.getByTestId('start-screen').locator('button').last().click()
    await expect(page.getByTestId('caption')).toBeVisible()
    await page.getByTestId('parent-gate').focus()
    await page.keyboard.down('Enter')
    await page.waitForTimeout(2300)
    await page.keyboard.up('Enter')
    await expect(page.getByRole('dialog')).toBeVisible()
    // opening the panel stops the voice; "Try it" speaks again, under the panel
    await page.getByTestId('settings-try').click()
    await expect(page.getByTestId('caption')).toBeVisible()
    const cap = (await page.getByTestId('caption').boundingBox())!
    const onTop = await page.evaluate(
      ({ x, y }) => {
        // the caption ignores taps (pointer-events: none), which would hide it from elementFromPoint
        for (const e of [document.querySelector<HTMLElement>('[data-testid="caption"]')!, document.querySelector<HTMLElement>('[data-testid="caption"]')!.parentElement!])
          e.style.pointerEvents = 'auto'
        return !!document.elementFromPoint(x, y)?.closest('[role="dialog"]')
      },
      { x: cap.x + cap.width / 2, y: cap.y + cap.height / 2 },
    )
    expect(onTop).toBe(true)
  })

  test(`${locale}: titles fit with a long name, on the device and at 320 px`, async ({ page }, info) => {
    test.skip(!LAYOUT_PROJECTS.includes(info.project.name), 'phone and tablet layouts')
    test.setTimeout(90_000)
    const found: string[] = []
    const sizes = PHONE_PROJECTS.includes(info.project.name)
      ? [page.viewportSize()!, { width: 320, height: 568 }]
      : [page.viewportSize()!, { width: 768, height: 1024 }] // iPad in portrait
    await boot(page, locale, { name: LONG_NAME })
    for (const size of sizes) {
      await page.setViewportSize(size)
      await go(page, '#/')
      await page.reload()
      const at = `${size.width}×${size.height}`
      for (const f of await overflowing(page, '[data-testid="start-screen"] h1, [data-testid="start-screen"] p, [data-testid="start-screen"] button')) found.push(`${at} start → ${f}`)
      await page.getByTestId('start-screen').locator('button').last().click()
      for (const f of await overflowing(page, '[data-testid="home-screen"] h1')) found.push(`${at} home → ${f}`)
      const more: [string, string][] = [['#/planet/mercury', 'planet-screen-mercury'], ['#/game/shadow', 'game-shadow'], ['#/game/size', 'game-size']]
      for (const [hash, id] of [...SCREENS.slice(1), ...more]) {
        await go(page, hash)
        await expect(page.getByTestId(id)).toBeVisible()
        for (const f of await overflowing(page, 'header h1')) found.push(`${at} ${hash} → ${f}`)
      }
    }
    expect(found).toEqual([])
  })

  test(`${locale}: play arrows point forward`, async ({ page }, info) => {
    test.skip(!PHONE_PROJECTS.includes(info.project.name), 'one layout is enough')
    await boot(page, locale)
    const startBtn = page.getByTestId('start-screen').locator('button').last()
    const icon = (await startBtn.locator('svg').last().boundingBox())!
    const btn = (await startBtn.boundingBox())!
    // the icon sits before the label: on the right in Arabic, on the left in English/German
    if (locale === 'ar-EG') expect(icon.x + icon.width / 2).toBeGreaterThan(btn.x + btn.width / 2)
    else expect(icon.x + icon.width / 2).toBeLessThan(btn.x + btn.width / 2)
    // the triangle points left as drawn; it is mirrored exactly in the left-to-right languages
    const flipped = await startBtn.locator('svg').last().evaluate((svg) => getComputedStyle(svg).transform.startsWith('matrix(-1'))
    expect(flipped).toBe(locale !== 'ar-EG')
  })

  test(`${locale}: story chapter cards are all the same size`, async ({ page }, info) => {
    test.skip(!LAYOUT_PROJECTS.includes(info.project.name), 'phone and tablet layouts')
    await boot(page, locale)
    await page.getByTestId('start-screen').locator('button').last().click()
    await go(page, '#/story')
    await expect(page.getByTestId('story-menu')).toBeVisible()
    await settled(page)
    // "Der Anfang", "Erde und Mond", "The Beginning"… wrap to two lines on a phone
    const heights = await page.locator('[data-testid^="chapter-"]').evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().height)))
    expect(heights.length).toBeGreaterThan(1)
    expect(new Set(heights).size).toBe(1)
  })
}
