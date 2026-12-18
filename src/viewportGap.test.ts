import { describe, expect, it } from 'vitest'
import { measureViewportGap } from './viewportGap'

const probeAt = (top: number) => ({ getBoundingClientRect: () => ({ top }) }) as unknown as HTMLElement
const iphone13 = (innerWidth: number, innerHeight: number) => ({ screen: { width: 390, height: 844 } as Screen, innerWidth, innerHeight })

describe('measureViewportGap (iOS Home-Screen app laid out short)', () => {
  it('finds the band under a short layout on an upright iPhone', () => {
    expect(measureViewportGap(probeAt(800), iphone13(390, 800))).toBe(44)
  })
  it('is 0 when the layout reaches the bottom edge', () => {
    expect(measureViewportGap(probeAt(844), iphone13(390, 844))).toBe(0)
  })
  it('uses the short side of the screen in landscape', () => {
    expect(measureViewportGap(probeAt(370), iphone13(844, 370))).toBe(20)
  })
  it('ignores anything that is not a small band (a browser tab with toolbars)', () => {
    expect(measureViewportGap(probeAt(664), iphone13(390, 664))).toBe(0)
  })
})
