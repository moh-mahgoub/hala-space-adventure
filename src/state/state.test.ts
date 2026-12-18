import { readJSON, writeJSON, STORAGE_PREFIX } from './storage'
import { DEFAULT_SETTINGS, MIN_VOLUME, captionsShown, rateFor, sanitizeSettings, setRate, settingsStore, isReducedMotion, voiceOff } from './settings'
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

  // A006-01: every combination of the narration switch, the child's mute and the caption choice
  const combos = [true, false].flatMap((narration) => [true, false].flatMap((muted) => [true, false].map((captions) => ({ narration, muted, captions }))))
  it.each(combos)('narration $narration, muted $muted, captions $captions: captions show unless the voice is heard and captions are off', (c) => {
    const s = sanitizeSettings(c)
    const voiceHeard = c.narration && !c.muted
    expect(voiceOff(s)).toBe(!voiceHeard)
    expect(captionsShown(s)).toBe(c.captions || !voiceHeard)
    // the parent's choice itself is never rewritten
    expect(s.captions).toBe(c.captions)
  })

  it("muting and unmuting keeps the parent's caption choice", () => {
    settingsStore.set({ captions: false })
    settingsStore.set({ muted: true })
    expect(captionsShown(settingsStore.get())).toBe(true)
    settingsStore.set({ muted: false })
    expect(settingsStore.get().captions).toBe(false)
    expect(captionsShown(settingsStore.get())).toBe(false)
  })

  it('migrates settings stored by every earlier version', () => {
    // before PR 7: one shared speed, captions could be off with narration off
    const v1 = sanitizeSettings({ childName: 'حلا', narration: false, captions: false, sfx: true, music: false, muted: false, volume: 0, rate: 0.9, motion: 'system', mode: 'guided' } as never)
    expect(v1.rates).toEqual(DEFAULT_SETTINGS.rates)
    expect(v1.volume).toBe(MIN_VOLUME)
    expect(v1.captions).toBe(false)
    expect(captionsShown(v1)).toBe(true)
    // PR 7: captions were forced on with narration off; that stays a valid choice
    const v2 = sanitizeSettings({ narration: false, captions: true, rates: { 'ar-EG': 0.9, 'en-US': 1.15, 'de-DE': 0.8 } })
    expect(v2.rates).toEqual({ 'ar-EG': 0.9, 'en-US': 1.15, 'de-DE': 0.8 })
    expect(captionsShown(v2)).toBe(true)
    // nothing stored at all
    expect(sanitizeSettings({})).toEqual(DEFAULT_SETTINGS)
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
