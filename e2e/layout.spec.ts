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
