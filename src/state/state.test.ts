import { readJSON, writeJSON, STORAGE_PREFIX } from './storage'
import { DEFAULT_SETTINGS, MIN_VOLUME, rateFor, sanitizeSettings, setRate, settingsStore, isReducedMotion } from './settings'
import { BADGES, awardStar, markVisited, progressStore, resetProgress, sanitizeProgress, visitedAllPlanets } from './progress'
import { PLANET_IDS } from '../data/planets'

describe('settings', () => {
  beforeEach(() => {
    localStorage.clear()
    settingsStore.replace(DEFAULT_SETTINGS)
  })

  it('defaults the child name to حلا', () => {
    expect(DEFAULT_SETTINGS.childName).toBe('حلا')
    expect(sanitizeSettings({}).childName).toBe('حلا')
    expect(sanitizeSettings({ childName: '   ' }).childName).toBe('حلا')
  })

  it('persists to localStorage', () => {
    settingsStore.set({ childName: 'ليلى', music: true })
    setRate('en-US', 1.1)
    const raw = JSON.parse(localStorage.getItem(STORAGE_PREFIX + 'settings')!)
    expect(raw).toMatchObject({ childName: 'ليلى', music: true, rates: { 'ar-EG': 0.9, 'en-US': 1.1, 'de-DE': 0.9 } })
  })

  it('sanitizes bad values', () => {
    const s = sanitizeSettings({ volume: 7, rates: { 'ar-EG': -2, 'en-US': 'x', 'de-DE': 9 } as never, motion: 'weird' as never, mode: 'x' as never, narration: 'yes' as never })
    expect(s.volume).toBe(1)
    expect(s.rates).toEqual({ 'ar-EG': 0.6, 'en-US': 1, 'de-DE': 1.3 })
    expect(s.motion).toBe('system')
    expect(s.mode).toBe('guided')
    expect(s.narration).toBe(true)
  })

  it('keeps one speed per language; English starts at normal speed', () => {
    expect(DEFAULT_SETTINGS.rates).toEqual({ 'ar-EG': 0.9, 'en-US': 1, 'de-DE': 0.9 })
    setRate('de-DE', 0.75)
    expect(rateFor(settingsStore.get(), 'de-DE')).toBe(0.75)
    expect(rateFor(settingsStore.get(), 'ar-EG')).toBe(0.9)
    expect(rateFor(settingsStore.get(), 'en-US')).toBe(1)
  })

  it('migrates the old single speed: a chosen speed applies to every language, the old default gives way', () => {
    expect(sanitizeSettings({ rate: 1.2 } as never).rates).toEqual({ 'ar-EG': 1.2, 'en-US': 1.2, 'de-DE': 1.2 })
    expect(sanitizeSettings({ rate: 0.9 } as never).rates).toEqual(DEFAULT_SETTINGS.rates)
    expect(sanitizeSettings({ rate: 0.9 } as never)).not.toHaveProperty('rate')
    // a stored file from before the change, read through the store
    localStorage.setItem(STORAGE_PREFIX + 'settings', JSON.stringify({ ...DEFAULT_SETTINGS, rates: undefined, rate: 0.9 }))
    expect(sanitizeSettings(JSON.parse(localStorage.getItem(STORAGE_PREFIX + 'settings')!)).rates['en-US']).toBe(1)
  })

  it('never leaves the child with no voice and no captions', () => {
    expect(sanitizeSettings({ narration: false, captions: false }).captions).toBe(true)
    expect(sanitizeSettings({ narration: true, captions: false }).captions).toBe(false)
    settingsStore.set({ captions: false })
    settingsStore.set({ narration: false })
    expect(settingsStore.get().captions).toBe(true)
  })

  it('volume never reaches 0 (silence is the narration and sound switches)', () => {
    expect(sanitizeSettings({ volume: 0 }).volume).toBe(MIN_VOLUME)
  })

  it('reduced motion: parent override beats the system setting', () => {
    expect(isReducedMotion({ ...DEFAULT_SETTINGS, motion: 'reduce' })).toBe(true)
    expect(isReducedMotion({ ...DEFAULT_SETTINGS, motion: 'full' })).toBe(false)
  })
})

describe('progress', () => {
  beforeEach(() => resetProgress())

  it('awards each star only once', () => {
    expect(awardStar('game:find')).toBe(true)
    expect(awardStar('game:find')).toBe(false)
    expect(progressStore.get().stars).toEqual(['game:find'])
  })

  it('marks visits, awards a visit star and persists', () => {
    expect(markVisited('mars')).toBe(true)
    expect(markVisited('mars')).toBe(false)
    expect(progressStore.get().stars).toContain('visit:mars')
    expect(readJSON<{ visited: string[] }>('progress', { visited: [] }).visited).toEqual(['mars'])
  })

  it('detects when all eight planets are visited and earns the explorer badge', () => {
    PLANET_IDS.slice(0, 7).forEach(markVisited)
    expect(visitedAllPlanets()).toBe(false)
    markVisited('neptune')
    expect(visitedAllPlanets()).toBe(true)
    expect(BADGES.find((b) => b.id === 'explorer')!.earned(progressStore.get())).toBe(true)
  })

  it('reset clears progress', () => {
    markVisited('earth')
    resetProgress()
    expect(progressStore.get()).toEqual({ visited: [], stars: [], celebratedAll: false })
  })

  it('ignores corrupt stored data', () => {
    expect(sanitizeProgress({ visited: ['vulcan', 'earth', 'earth'] as never, stars: [1, 'a'] as never })).toEqual({
      visited: ['earth'],
      stars: ['a'],
      celebratedAll: false,
    })
  })
})

describe('storage', () => {
  it('survives a broken localStorage', () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceeded')
    })
    expect(() => writeJSON('x', { a: 1 })).not.toThrow()
    spy.mockRestore()
    localStorage.setItem(STORAGE_PREFIX + 'bad', '{not json')
    expect(readJSON('bad', 42)).toBe(42)
  })
})
