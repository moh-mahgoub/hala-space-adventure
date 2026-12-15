/**
 * Three languages, one app: locale choice, content-pack parity and Zizo's Space Translator.
 */
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { App } from '../App'
import { narrator } from '../audio'
import { PACKS, LOCALES, localeStore, resetLocale, sanitizeLocale, setLocale, getLocale, withLocale, pack } from '../i18n'
import { allClips } from '../content/clips'
import { progressStore, resetProgress } from '../state/progress'
import { DEFAULT_SETTINGS, settingsStore } from '../state/settings'
import { readJSON } from '../state/storage'

const ARABIC = /[؀-ۿ]/
const OTHERS = ['en-US', 'de-DE'] as const

beforeEach(() => {
  localStorage.clear()
  resetLocale()
  settingsStore.replace(DEFAULT_SETTINGS)
  resetProgress()
  narrator.stop()
  window.location.hash = ''
})
afterAll(() => resetLocale())

describe('language choice', () => {
  it('defaults to Egyptian Arabic and ignores the browser language', () => {
    const spy = vi.spyOn(navigator, 'language', 'get').mockReturnValue('de-DE')
    expect(sanitizeLocale({}).locale).toBe('ar-EG')
    expect(getLocale()).toBe('ar-EG')
    spy.mockRestore()
  })

  it.each([['fr-FR'], [''], [42], [null], [{ x: 1 }], ['EN-us']])('a corrupt stored value (%j) falls back to Arabic', (v) => {
    expect(sanitizeLocale({ locale: v as never }).locale).toBe('ar-EG')
  })

  it('remembers the choice on this device, and reset returns to Arabic', () => {
    setLocale('de-DE')
    expect(readJSON<{ locale: string }>('locale', { locale: '' }).locale).toBe('de-DE')
    resetLocale()
    expect(getLocale()).toBe('ar-EG')
    expect(localStorage.getItem('hala-space:locale')).toBeNull()
  })
})

/** Structure with every translatable string replaced, keeping ids, icons, effects and types. */
const KEEP = new Set(['id', 'icon', 'type', 'effect', 'speaker', 'backdrop', 'body'])
function shape(v: unknown, key = ''): unknown {
  if (typeof v === 'string') return KEEP.has(key) ? v : 'S'
  if (Array.isArray(v)) return v.map((x) => shape(x))
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, shape(x, k)]))
  return v
}
function strings(v: unknown, out: [string, string][] = [], at = ''): [string, string][] {
  if (typeof v === 'string') out.push([at, v])
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) strings(x, out, at ? `${at}.${k}` : k)
  return out
}
const placeholders = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',')

describe.each(OTHERS)('content pack %s', (locale) => {
  const p = PACKS[locale]
  const ar = PACKS['ar-EG']

  it('has exactly the Arabic structure: same keys, tuples, chapters, steps, choices, icons and effects', () => {
    for (const k of ['script', 'ui', 'text', 'story'] as const) expect(shape(p[k]), k).toEqual(shape(ar[k]))
    expect(Object.keys(p.bodies).sort()).toEqual(Object.keys(ar.bodies).sort())
  })

  it('no missing, empty or untranslated (Arabic) text', () => {
    for (const k of ['script', 'ui', 'text', 'story', 'bodies'] as const) {
      const arMap = new Map(strings(ar[k]))
      for (const [at, s] of strings(p[k])) {
        // a pair's second half (the Arabic UI's English subtitle) may be empty in a Latin-script UI
        if (arMap.get(at) !== '' && !(k === 'text' && at.endsWith('.1'))) expect(s.trim(), `${k}.${at}`).not.toBe('')
        expect(ARABIC.test(s), `${k}.${at}: ${s}`).toBe(false)
      }
    }
  })

  it('keeps every {placeholder} of the Arabic line and invents none (only {name} may be added)', () => {
    for (const k of ['script', 'ui', 'text'] as const) {
      const arMap = new Map(strings(ar[k]))
      for (const [at, s] of strings(p[k])) {
        const mine = new Set(placeholders(s).split(',').filter(Boolean))
        const theirs = new Set(placeholders(arMap.get(at)!).split(',').filter(Boolean))
        for (const x of theirs) expect(mine.has(x), `${k}.${at} lost {${x}}`).toBe(true)
        for (const x of mine) expect(theirs.has(x) || x === 'name', `${k}.${at} invents {${x}}`).toBe(true)
      }
    }
  })

  it('calls her Hala and Pluto a dwarf planet', () => {
    expect(p.childName).toBe('Hala')
    const all = JSON.stringify([p.script, p.story, p.ui])
    expect(all).toMatch(/Hala|\{name\}/)
    expect(all).not.toMatch(/Halla|Hallah|Haala/)
    expect(all).toMatch(locale === 'de-DE' ? /Zwergplanet/ : /dwarf planet/)
  })

  it('every narration clip has text in this language', () => {
    const clips = allClips(locale)
    expect(clips.length).toBe(allClips('ar-EG').length)
    for (const c of clips) {
      expect(c.text.trim(), c.id).not.toBe('')
      expect(ARABIC.test(c.text), `${c.id}: ${c.text}`).toBe(false)
    }
  })
})

describe('Arabic pack', () => {
  it('writes the name only as حلا', () => {
    const all = JSON.stringify([PACKS['ar-EG'].script, PACKS['ar-EG'].story, PACKS['ar-EG'].ui, PACKS['ar-EG'].text])
    // the two wrong spellings, written as escapes so this file itself stays clean
    expect(all).not.toMatch(/\u0647\u0627\u0644\u0629|\u0647\u0627\u0644\u0627/)
    expect(PACKS['ar-EG'].childName).toBe('حلا')
  })

  it('withLocale renders text in another language without changing the child’s choice', () => {
    expect(withLocale('de-DE', () => pack().locale)).toBe('de-DE')
    expect(getLocale()).toBe('ar-EG')
  })
})

describe('Zizo’s Space Translator', () => {
  const open = () => fireEvent.click(screen.getByTestId('translator-toggle'))

  it('sits on the start screen, closed, with a labelled button', () => {
    render(<App />)
    const t = screen.getByTestId('translator-toggle')
    expect(t).toHaveAttribute('aria-expanded', 'false')
    expect(t.getAttribute('aria-label')).toMatch(/مترجم زيزو/)
    expect(screen.queryByTestId('translator-panel')).toBeNull()
  })

  it('opens three language planets; the current one is marked', () => {
    render(<App />)
    open()
    for (const l of LOCALES) expect(screen.getByTestId(`translator-${l}`)).toBeInTheDocument()
    expect(screen.getByTestId('translator-ar-EG')).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByTestId('translator-en-US')).toHaveAttribute('aria-pressed', 'false')
    expect(document.activeElement).toBe(screen.getByTestId('translator-ar-EG'))
  })

  it('Escape closes it and returns focus', () => {
    render(<App />)
    open()
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(screen.queryByTestId('translator-panel')).toBeNull()
    expect(document.activeElement).toBe(screen.getByTestId('translator-toggle'))
  })

  it('switches the whole app to English, left-to-right, and Zizo greets in English', async () => {
    const { container } = render(<App />)
    open()
    fireEvent.click(screen.getByTestId('translator-en-US'))
    const root = container.firstElementChild!
    expect(root).toHaveAttribute('dir', 'ltr')
    expect(root).toHaveAttribute('lang', 'en-US')
    expect(document.documentElement).toHaveAttribute('dir', 'ltr')
    expect(screen.getByRole('heading', { name: 'Hala’s Space Adventure' })).toBeInTheDocument()
    await waitFor(() => expect(screen.getByTestId('caption')).toHaveTextContent('Beep boop! Zizo speaks English now!'))
    expect(document.activeElement).toBe(screen.getByTestId('translator-toggle'))
    expect(localeStore.get().locale).toBe('en-US')
  })

  it('German greeting, then back to Arabic right-to-left', async () => {
    const { container } = render(<App />)
    open()
    fireEvent.click(screen.getByTestId('translator-de-DE'))
    await waitFor(() => expect(screen.getByTestId('caption')).toHaveTextContent('Piep, piep! Jetzt spricht Zizo Deutsch!'))
    expect(screen.getByRole('heading', { name: 'Halas Weltraumabenteuer' })).toBeInTheDocument()
    open()
    fireEvent.click(screen.getByTestId('translator-ar-EG'))
    expect(container.firstElementChild).toHaveAttribute('dir', 'rtl')
    await waitFor(() => expect(screen.getByTestId('caption')).toHaveTextContent('بيب بيب! زيزو بيتكلم مصري!'))
  })

  it('choosing the current language does not repeat the greeting', () => {
    render(<App />)
    const say = vi.spyOn(narrator, 'say')
    open()
    fireEvent.click(screen.getByTestId('translator-ar-EG'))
    expect(say).not.toHaveBeenCalled()
    expect(screen.queryByTestId('translator-panel')).toBeNull()
    say.mockRestore()
  })

  it('stops the old narration and keeps progress when switching mid-adventure', async () => {
    progressStore.set({ stars: ['planet:saturn'] } as never)
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'يلا نبدأ!' }))
    expect(screen.getByTestId('home-screen')).toBeInTheDocument()
    const stop = vi.spyOn(narrator, 'stop')
    open()
    fireEvent.click(screen.getByTestId('translator-en-US'))
    expect(stop).toHaveBeenCalled()
    expect(screen.getByTestId('home-screen')).toBeInTheDocument()
    expect(progressStore.get().stars).toContain('planet:saturn')
    await waitFor(() => expect(screen.getByTestId('caption')).toHaveTextContent('Beep boop!'))
    stop.mockRestore()
  })

  it('a stored English choice opens in English on the next visit', () => {
    act(() => setLocale('en-US'))
    render(<App />)
    expect(screen.getByRole('button', { name: 'Let’s go!' })).toBeInTheDocument()
  })
})
