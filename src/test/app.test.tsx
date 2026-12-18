import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { App } from '../App'
import { narrator } from '../audio'
import { navigate } from '../router'
import { progressStore, resetProgress } from '../state/progress'
import { DEFAULT_SETTINGS, settingsStore } from '../state/settings'
import { PlanetScreen } from '../screens/PlanetScreen'
import { ChoiceGame } from '../games/ChoiceGame'
import { HomeScreen } from '../screens/HomeScreen'
import { Caption } from '../components/Caption'
import { resetLocale, setLocale } from '../i18n'

beforeEach(() => {
  localStorage.clear()
  settingsStore.replace(DEFAULT_SETTINGS)
  resetProgress()
  narrator.stop()
  window.location.hash = ''
})

describe('App shell', () => {
  it('renders Arabic, right-to-left, starting with one big start button', () => {
    const { container } = render(<App />)
    const root = container.firstElementChild!
    expect(root).toHaveAttribute('dir', 'rtl')
    expect(root).toHaveAttribute('lang', 'ar-EG')
    expect(screen.getByRole('heading', { name: 'رحلة حلا في الفضاء' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'يلا نبدأ!' }))
    expect(screen.getByTestId('home-screen')).toBeInTheDocument()
  })

  it('shows captions so it still communicates without audio (jsdom has no voices)', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'يلا نبدأ!' }))
    expect(screen.getByTestId('caption')).toHaveTextContent('أهلاً يا حلا')
  })

  it('navigates home → solar system → planet', async () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'يلا نبدأ!' }))
    fireEvent.click(screen.getByTestId('home-explore'))
    await screen.findByTestId('space-screen')
    fireEvent.click(screen.getByTestId('strip-saturn'))
    await act(() => new Promise((r) => setTimeout(r, 450)))
    expect(await screen.findByTestId('planet-screen-saturn')).toBeInTheDocument()
    expect(progressStore.get().visited).toContain('saturn')
  })

  it('applies reduced motion to the document', () => {
    render(<App />)
    act(() => settingsStore.set({ motion: 'reduce' }))
    expect(document.documentElement.dataset.motion).toBe('reduce')
    act(() => settingsStore.set({ motion: 'full' }))
    expect(document.documentElement.dataset.motion).toBe('full')
  })

  it('uses the configured child name', () => {
    settingsStore.set({ childName: 'ليلى' })
    render(<App />)
    expect(screen.getByRole('heading', { name: 'رحلة ليلى في الفضاء' })).toBeInTheDocument()
  })
})

describe('planet scenes', () => {
  it('Earth: name, "planet #3" badge, facts that narrate when tapped', () => {
    render(<PlanetScreen id="earth" tour={false} />)
    expect(screen.getByTestId('planet-name')).toHaveTextContent('الأرض')
    expect(screen.getByTestId('kind-badge')).toHaveTextContent('كوكب رقم ٣')
    fireEvent.click(screen.getByTestId('fact-1'))
    expect(narrator.getState().text).toContain('الليل والنهار')
  })

  it('distinguishes the Sun (star) and the Moon', () => {
    const { unmount } = render(<PlanetScreen id="sun" tour={false} />)
    expect(screen.getByTestId('kind-badge')).toHaveTextContent('نجمة')
    unmount()
    render(<PlanetScreen id="moon" tour={false} />)
    expect(screen.getByTestId('kind-badge')).toHaveTextContent('قمر')
  })

  it('Mercury activity: counting five craters completes it and earns a star', async () => {
    // the activity finishes once «خمسة» has been said
    const say = vi.spyOn(narrator, 'say').mockResolvedValue(true)
    render(<PlanetScreen id="mercury" tour={false} />)
    for (let i = 0; i < 5; i++) await act(async () => void fireEvent.click(screen.getByTestId(`crater-${i}`)))
    say.mockRestore()
    expect(screen.getByText('خلصتي!')).toBeInTheDocument()
    expect(progressStore.get().stars).toContain('activity:mercury')
  })

  it('Sun activity: three taps', () => {
    render(<PlanetScreen id="sun" tour={false} />)
    const t = screen.getByTestId('activity-target')
    fireEvent.click(t)
    fireEvent.click(t)
    expect(screen.queryByText('خلصتي!')).toBeNull()
    fireEvent.click(t)
    expect(screen.getByText('خلصتي!')).toBeInTheDocument()
  })

  it('next/previous navigation follows the tour order', () => {
    render(<PlanetScreen id="earth" tour={false} />)
    expect(screen.getByTestId('nav-next')).toHaveAccessibleName(/القمر/)
    expect(screen.getByTestId('nav-prev')).toHaveAccessibleName(/الزهرة/)
    fireEvent.click(screen.getByTestId('nav-next'))
    expect(window.location.hash).toBe('#/planet/moon')
  })
})

describe('Find the planet game', () => {
  it('wrong answers get a gentle hint (no penalty); the right answer is praised', () => {
    render(<ChoiceGame kind="find" />)
    const choices = screen.getAllByTestId(/^choice-/)
    const target = choices.find((c) => c.dataset.target === 'yes')!
    const wrong = choices.find((c) => c.dataset.target === 'no')!
    const targetName = target.getAttribute('aria-label')!
    expect(screen.getByTestId('question')).toHaveTextContent(targetName)

    fireEvent.click(wrong)
    // composed: «ده/دي <chosen>.» then «يلا ندور تاني على <target>!»
    expect(narrator.getState().text).toMatch(/^(ده|دي) .+\.$/)
    fireEvent.click(choices.filter((c) => c.dataset.target === 'no')[1])
    // after two wrong tries the correct planet glows
    expect(target.querySelector('.anim-pulse-glow')).not.toBeNull()
    expect(narrator.getState().text).toMatch(/^(ده|دي) /)

    fireEvent.click(target)
    expect(narrator.getState().text).toMatch(/شطورة|برافو|هايل|جميل/)
    expect(screen.getByTestId('next-round')).toBeInTheDocument()
  })

  it('finishing 5 rounds earns the game star', () => {
    render(<ChoiceGame kind="find" />)
    for (let i = 0; i < 5; i++) {
      const target = screen.getAllByTestId(/^choice-/).find((c) => c.dataset.target === 'yes')!
      fireEvent.click(target)
      fireEvent.click(screen.getByTestId('next-round'))
    }
    expect(progressStore.get().stars).toContain('game:find')
  })
})

describe('parent settings', () => {
  it('opens only after a 2-second hold, and saves the name', () => {
    vi.useFakeTimers()
    render(<HomeScreen />)
    const gate = screen.getByTestId('parent-gate')
    expect(gate).toHaveTextContent('للكبار')
    fireEvent.pointerDown(gate)
    act(() => void vi.advanceTimersByTime(1000))
    fireEvent.pointerUp(gate) // a quick tap opens nothing…
    act(() => void vi.advanceTimersByTime(2000))
    expect(screen.queryByRole('dialog')).toBeNull()

    fireEvent.pointerDown(gate)
    act(() => void vi.advanceTimersByTime(2100))
    const dialog = screen.getByRole('dialog')
    const input = within(dialog).getByLabelText(/Child's name/)
    expect(input).toHaveValue('حلا')
    fireEvent.change(input, { target: { value: 'ليلى' } })
    fireEvent.blur(input)
    expect(settingsStore.get().childName).toBe('ليلى')
    fireEvent.click(within(dialog).getByRole('switch', { name: /Ambient music/ }))
    expect(settingsStore.get().music).toBe(true)
    vi.useRealTimers()
  })

  it('a quick tap shows a written hint for grown-ups (and nothing is spoken)', () => {
    vi.useFakeTimers()
    const say = vi.spyOn(narrator, 'say')
    render(<HomeScreen />)
    say.mockClear()
    const gate = screen.getByTestId('parent-gate')
    fireEvent.pointerDown(gate)
    fireEvent.pointerUp(gate)
    expect(screen.getByTestId('parent-gate-hint')).toHaveTextContent('للكبار: اضغط مطوّلاً ثانيتين')
    expect(say).not.toHaveBeenCalled()
    act(() => void vi.advanceTimersByTime(4000))
    expect(screen.queryByTestId('parent-gate-hint')).toBeNull()
    say.mockRestore()
    vi.useRealTimers()
  })

  it('a little finger wobble does not cancel the hold; moving away does', () => {
    vi.useFakeTimers()
    render(<HomeScreen />)
    const gate = screen.getByTestId('parent-gate')
    fireEvent.pointerDown(gate, { clientX: 100, clientY: 100 })
    fireEvent.pointerMove(gate, { clientX: 112, clientY: 92 })
    fireEvent.pointerMove(gate, { clientX: 90, clientY: 108 })
    act(() => void vi.advanceTimersByTime(2100))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'إغلاق (Close)' }))

    fireEvent.pointerDown(gate, { clientX: 100, clientY: 100 })
    fireEvent.pointerMove(gate, { clientX: 100, clientY: 160 })
    act(() => void vi.advanceTimersByTime(2100))
    expect(screen.queryByRole('dialog')).toBeNull()
    vi.useRealTimers()
  })

  it('opts out of the iPad gestures that used to steal the long press', () => {
    render(<HomeScreen />)
    const gate = screen.getByTestId('parent-gate')
    expect(gate.style.touchAction).toBe('none')
    expect(gate.style.getPropertyValue('-webkit-touch-callout') || (gate.style as unknown as Record<string, string>).WebkitTouchCallout).toBe('none')
  })
})

describe('parent settings: what the child gets', () => {
  const open = () => {
    vi.useFakeTimers()
    const gate = screen.getByTestId('parent-gate')
    fireEvent.pointerDown(gate)
    act(() => void vi.advanceTimersByTime(2100))
    vi.useRealTimers()
    return screen.getByRole('dialog')
  }
  afterEach(() => resetLocale())

  it('stays open when the language changes inside it, and stops the voice underneath when it opens', () => {
    navigate({ name: 'home' }, { replace: true })
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'يلا نبدأ!' }))
    expect(narrator.getState().text).not.toBeNull() // the home greeting
    open()
    expect(narrator.getState().text).toBeNull()
    act(() => void fireEvent.click(screen.getByTestId('settings-lang-en-US')))
    const dialog = screen.getByRole('dialog')
    expect(within(dialog).getByRole('heading', { name: 'Parent settings' })).toBeInTheDocument()
    expect(screen.queryByTestId('settings-lang-reset')).toBeNull()
  })

  it('shows the default name the way the language writes it, and says what the voice says', () => {
    setLocale('en-US')
    render(<HomeScreen />)
    const dialog = open()
    expect(within(dialog).getByLabelText('Child’s name')).toHaveValue('Hala')
    expect(within(dialog).getByTestId('voice-says')).toHaveTextContent('The voice always says: Hala')
    act(() => setLocale('de-DE'))
    expect(within(dialog).getByLabelText('Name des Kindes')).toHaveValue('Hala')
    act(() => setLocale('ar-EG'))
    expect(within(dialog).getByLabelText(/Child's name/)).toHaveValue('حلا')
    expect(settingsStore.get().childName).toBe('حلا')
  })

  it('narration off keeps captions on, locked, with a warning', () => {
    render(<HomeScreen />)
    const dialog = open()
    fireEvent.click(within(dialog).getByTestId('switch-narration'))
    expect(settingsStore.get().narration).toBe(false)
    expect(within(dialog).getByTestId('narration-warning')).toBeInTheDocument()
    expect(within(dialog).getByTestId('switch-captions')).toBeDisabled()
    expect(within(dialog).getByTestId('switch-captions')).toHaveAttribute('aria-checked', 'true')
  })

  it("the child's mute locks captions on in the panel, and unmuting gives the parent's choice back", () => {
    settingsStore.set({ captions: false, muted: true })
    render(<HomeScreen />)
    const dialog = open()
    const sw = within(dialog).getByTestId('switch-captions')
    expect(sw).toBeDisabled()
    expect(sw).toHaveAttribute('aria-checked', 'true')
    fireEvent.click(within(within(dialog).getByTestId('settings-muted')).getByRole('button'))
    expect(sw).not.toBeDisabled()
    expect(sw).toHaveAttribute('aria-checked', 'false')
  })

  it('shows when the child muted the sound, and can unmute', () => {
    settingsStore.set({ muted: true })
    render(<HomeScreen />)
    const dialog = open()
    fireEvent.click(within(within(dialog).getByTestId('settings-muted')).getByRole('button'))
    expect(settingsStore.get().muted).toBe(false)
    expect(within(dialog).queryByTestId('settings-muted')).toBeNull()
  })

  it('the speed slider changes only the language on screen', () => {
    setLocale('en-US')
    render(<HomeScreen />)
    const dialog = open()
    const slider = within(dialog).getByTestId('settings-rate')
    expect(slider).toHaveValue('1')
    expect(slider).toHaveAccessibleName('Narration speed (English)')
    fireEvent.change(slider, { target: { value: '1.2' } })
    expect(settingsStore.get().rates).toEqual({ 'ar-EG': 0.9, 'en-US': 1.2, 'de-DE': 0.9 })
    expect(within(dialog).getByTestId('settings-rate-value')).toHaveTextContent('120%')
  })

  it('reset progress disarms by itself after 4 seconds', () => {
    render(<HomeScreen />)
    const dialog = open()
    vi.useFakeTimers()
    const btn = within(dialog).getByTestId('settings-reset-progress')
    fireEvent.click(btn)
    expect(btn).toHaveTextContent('متأكد؟')
    act(() => void vi.advanceTimersByTime(4100))
    expect(btn).not.toHaveTextContent('متأكد؟')
    vi.useRealTimers()
  })
})

describe('mute button', () => {
  it('toggles quick mute', () => {
    render(<HomeScreen />)
    fireEvent.click(screen.getByRole('button', { name: 'الصوت شغال' }))
    expect(settingsStore.get().muted).toBe(true)
    navigate({ name: 'home' })
  })
})

describe('captions when the voice is silent (A006-01)', () => {
  const combos = [true, false].flatMap((narration) => [true, false].flatMap((muted) => [true, false].map((captions) => ({ narration, muted, captions }))))
  it.each(combos)('narration $narration, muted $muted, captions $captions', (c) => {
    settingsStore.replace({ ...DEFAULT_SETTINGS, ...c })
    render(<Caption />)
    act(() => void narrator.say({ id: 'start.welcome', template: 'أهلاً يا {name}' }))
    const expected = c.captions || !c.narration || c.muted
    expect(screen.queryByTestId('caption') !== null).toBe(expected)
    act(() => narrator.stop())
  })
})
