import { expect, test } from '@playwright/test'

/** Design review fixes (narrow phones, German, left-to-right): guards against regressions */
for (const locale of ['ar-EG', 'en-US', 'de-DE'] as const) {
  test(`${locale}: titles fit, header fits, story ship clears the planet`, async ({ page }, info) => {
    test.skip(!['iphone', 'ipad-landscape'].includes(info.project.name), 'phone and tablet layouts')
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

/** Second design review (all screens, 3 languages): guards against regressions */
const start = (locale: string) => async ({ page }: { page: import('@playwright/test').Page }) => {
  await page.addInitScript((l) => {
    localStorage.setItem('hala-space:debug-surprises', 'never')
    localStorage.setItem('hala-space:locale', JSON.stringify({ locale: l }))
  }, locale)
  await page.goto('./')
}

/** the caption bubble's top edge, once it shows */
async function captionTop(page: import('@playwright/test').Page) {
  const c = page.getByTestId('caption')
  await expect(c).toBeVisible()
  return (await c.boundingBox())!.y
}

for (const locale of ['ar-EG', 'en-US', 'de-DE'] as const) {
  test(`${locale}: the caption never covers a screen's buttons; settings sit above it`, async ({ page }, info) => {
    test.skip(!['iphone', 'ipad-landscape'].includes(info.project.name), 'phone and tablet layouts')
    await start(locale)({ page })
    await page.getByTestId('start-screen').locator('button').last().click()

    // home: both rows of cards stay above the caption
    const top = await captionTop(page)
    for (const id of ['home-explore', 'home-story', 'home-games', 'home-map']) {
      const r = (await page.getByTestId(id).boundingBox())!
      expect(r.y + r.height, `${id} bottom`).toBeLessThanOrEqual(top + 2)
    }

    // solar system: the planet strip stays above the caption
    await page.evaluate(() => (location.hash = '#/space'))
    await expect(page.getByTestId('space-screen')).toBeVisible()
    const strip = (await page.getByTestId('space-screen').locator('nav ol').boundingBox())!
    expect(strip.y + strip.height).toBeLessThanOrEqual((await captionTop(page)) + 2)

    // parent settings: the panel is on top of the caption, not under it
    await page.evaluate(() => (location.hash = '#/'))
    await page.getByTestId('parent-gate').focus()
    await page.keyboard.down('Enter')
    await page.waitForTimeout(2300)
    await page.keyboard.up('Enter')
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    const cap = (await page.getByTestId('caption').boundingBox())!
    const onTop = await page.evaluate(
      ({ x, y }) => {
        // the caption ignores taps (pointer-events: none), which would hide it from elementFromPoint
        const c = document.querySelector<HTMLElement>('[data-testid="caption"]')!.parentElement!
        c.style.pointerEvents = 'auto'
        c.querySelector<HTMLElement>('[data-testid="caption"]')!.style.pointerEvents = 'auto'
        return !!document.elementFromPoint(x, y)?.closest('[role="dialog"]')
      },
      { x: cap.x + cap.width / 2, y: cap.y + cap.height / 2 },
    )
    expect(onTop).toBe(true)
  })

  test(`${locale}: play arrows point forward; no English on Arabic screens`, async ({ page }, info) => {
    test.skip(info.project.name !== 'iphone', 'one layout is enough')
    await start(locale)({ page })
    const startBtn = page.getByTestId('start-screen').locator('button').last()
    const icon = await startBtn.locator('svg').last().boundingBox()
    const label = await startBtn.boundingBox()
    // forward = towards the end of the line: right in English/German, left in Arabic
    const iconCenter = icon!.x + icon!.width / 2
    const btnCenter = label!.x + label!.width / 2
    if (locale === 'ar-EG') expect(iconCenter).toBeGreaterThan(btnCenter)
    else expect(iconCenter).toBeLessThan(btnCenter)
    const mirrored = await startBtn.locator('svg').last().evaluate((e) => getComputedStyle(e).transform)
    expect(mirrored === 'none' || mirrored === 'matrix(1, 0, 0, 1, 0, 0)').toBe(locale === 'ar-EG')

    if (locale !== 'ar-EG') return
    const latin = () =>
      page.evaluate(() => {
        const out: string[] = []
        const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
        for (let n = w.nextNode(); n; n = w.nextNode()) {
          const t = n.textContent ?? ''
          const el = n.parentElement
          if (!el || el.closest('[lang^="en"],[lang^="de"],script,style,noscript')) continue
          if (!el.checkVisibility()) continue
          if (/[A-Za-z]{3,}/.test(t)) out.push(t.trim())
        }
        return out
      })
    expect(await latin(), 'start screen').toEqual([])
    await startBtn.click()
    await page.evaluate(() => (location.hash = '#/space'))
    await expect(page.getByTestId('space-screen')).toBeVisible()
    expect(await latin(), 'solar system').toEqual([])
  })
}

test('portrait iPad: screen titles are not cut short', async ({ page }, info) => {
  test.skip(info.project.name !== 'ipad-landscape', 'tablet layout')
  await page.setViewportSize({ width: 768, height: 1024 })
  await start('de-DE')({ page })
  await page.getByTestId('start-screen').locator('button').last().click()
  for (const [hash, id] of [
    ['#/space', 'space-screen'],
    ['#/game/order', 'game-order'],
    ['#/story', 'story-menu'],
  ]) {
    await page.evaluate((h) => (location.hash = h), hash)
    const h1 = page.getByTestId(id).locator('header h1')
    await expect(h1).toBeVisible()
    expect(await h1.evaluate((e) => e.scrollWidth <= e.clientWidth), hash).toBe(true)
  }
})
