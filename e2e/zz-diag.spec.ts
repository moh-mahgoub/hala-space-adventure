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


test.use({ serviceWorkers: 'block' })
test('diag', async ({ page }) => {
  await recordRates(page)
  await start(page, 'en-US')
  await openPanel(page)
  expect(await playedRate(page, 'en-US', () => tryIt(page))).toBe(1)
  await page.getByTestId('settings-rate').fill('1.2')
  expect(await playedRate(page, 'en-US', () => tryIt(page))).toBeCloseTo(1.2, 5)
  expect(await playedRate(page, 'de-DE', () => page.getByTestId('settings-lang-de-DE').click())).toBeCloseTo(0.9, 5)
  const log = await page.evaluate(() => new Promise<string[]>((res) => {
    const out: string[] = []; let last = ''; const t0 = performance.now()
    const tick = () => {
      const b = document.querySelector('[data-testid=settings-try]')!
      const sc = b.closest('.overflow-y-auto') as HTMLElement
      const d = document.querySelector('[role=dialog]')!
      const r = b.getBoundingClientRect(), dr = (d.firstElementChild as HTMLElement).getBoundingClientRect()
      const vv = window.visualViewport!
      const s = `btn ${r.x.toFixed(2)},${r.y.toFixed(2)},${r.width.toFixed(2)}x${r.height.toFixed(2)} sc ${sc.scrollLeft},${sc.scrollTop} sw ${sc.scrollWidth}/${sc.clientWidth} sh ${sc.scrollHeight}/${sc.clientHeight} panel ${dr.y.toFixed(1)},${dr.height.toFixed(1)} win ${innerWidth}x${innerHeight} y${scrollY} vv ${vv.scale.toFixed(3)} ${vv.offsetTop.toFixed(1)} ${vv.height.toFixed(1)} cap ${document.documentElement.style.getPropertyValue('--caption-space')} capt ${!!document.querySelector('[data-testid=caption]')} anim ${document.getAnimations().filter(a=>a.playState==='running').map(a=>(a.effect as KeyframeEffect).target?.className?.toString().slice(0,30)+':'+(a as CSSAnimation).animationName).join('|').slice(0,300)}`
      if (s !== last) { out.push(`${Math.round(performance.now() - t0)}ms ${s}`); last = s }
      if (performance.now() - t0 < 4000 && out.length < 60) requestAnimationFrame(tick); else res(out)
    }
    requestAnimationFrame(tick)
  }))
  console.log('DIAG\n' + log.join('\n'))
  await page.getByTestId('settings-try').click({ timeout: 8000 })
})
