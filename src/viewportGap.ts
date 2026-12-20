/**
 * iOS Home-Screen app (standalone) with the black-translucent status bar: some iOS versions
 * lay the page out in a viewport that stops ~44pt short of the screen's bottom edge, leaving a
 * flat dark band under the starfield (seen on an iPhone 13 Pro, Dec 2026). Measure where
 * fixed-position content really ends, compare with the screen, and publish the difference as
 * --vgap. Nothing the page draws can reach into that band (a 19 Dec recording showed content
 * pushed into it simply cut off), so instead index.css takes the gap off --safe-bottom: the page
 * already stops above the home indicator, and the caption sits just above the band.
 * Anywhere else (browser tab, Android, desktop, a fixed iOS) the gap is 0 and nothing changes.
 */
const MAX_GAP = 100

function standalone(): boolean {
  return (navigator as Navigator & { standalone?: boolean }).standalone === true || matchMedia('(display-mode: standalone)').matches
}

export function measureViewportGap(probe: HTMLElement, win: Pick<Window, 'screen' | 'innerWidth' | 'innerHeight'> = window): number {
  const { width, height } = win.screen
  // iOS reports the screen in portrait whatever the orientation
  const full = win.innerWidth > win.innerHeight ? Math.min(width, height) : Math.max(width, height)
  const gap = Math.round(full - probe.getBoundingClientRect().top)
  return gap > 0 && gap <= MAX_GAP ? gap : 0
}

export function watchViewportGap(): void {
  const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  if (!isIOS || !standalone()) return
  const probe = document.createElement('div')
  probe.setAttribute('aria-hidden', 'true')
  probe.style.cssText = 'position:fixed;left:0;bottom:0;width:0;height:0;pointer-events:none;visibility:hidden'
  document.body.appendChild(probe)
  const root = document.documentElement
  const update = () => {
    const gap = measureViewportGap(probe)
    if (gap) root.style.setProperty('--vgap', `${gap}px`)
    else root.style.removeProperty('--vgap')
  }
  update()
  window.addEventListener('resize', update)
  window.addEventListener('orientationchange', () => setTimeout(update, 300))
}
