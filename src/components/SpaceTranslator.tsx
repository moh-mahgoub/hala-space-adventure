import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { loadLibrary, narrator, say, sfx, unlockAudio } from '../audio'
import { getLocale, LOCALE_META, LOCALES, setLocale, useLocale, usePack, type Locale } from '../i18n'
import { useReducedMotion } from '../hooks'

/**
 * Zizo's Space Translator — the child-friendly language switch.
 *
 * Closed it is a small round control in a corner; opened it shows three language
 * planets. Choosing one stops any narration (and its queue), switches the whole app,
 * plays a short translator effect and Zizo's prerecorded greeting in the new language.
 * Nothing blocks: the child can keep tapping while Zizo talks.
 */

type Status = { translating: boolean; offline: boolean }
let status: Status = { translating: false, offline: false }
const listeners = new Set<() => void>()
const setStatus = (s: Partial<Status>) => {
  status = { ...status, ...s }
  listeners.forEach((l) => l())
}
const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => void listeners.delete(l)
}
// The screen re-mounts in the new language; this tells the new trigger to take focus back.
let refocusTrigger = false
let translatingTimer: ReturnType<typeof setTimeout> | undefined

export type SwitchResult = 'same' | 'switched' | 'offline'

/** Switch the app language the way the translator does (also used by the parent panel). */
export async function switchLanguage(locale: Locale): Promise<SwitchResult> {
  if (locale === getLocale()) return 'same' // no repeat greeting
  unlockAudio() // called from a tap: lets the greeting play even before "Start"
  narrator.stop() // the old language never keeps talking
  setLocale(locale)
  sfx('translate')
  clearTimeout(translatingTimer)
  setStatus({ translating: true, offline: false })
  translatingTimer = setTimeout(() => setStatus({ translating: false }), 1400)
  const ok = await loadLibrary(locale)
  if (getLocale() !== locale) return 'switched' // the child already picked another one
  setStatus({ offline: !ok })
  if (!ok) setTimeout(() => setStatus({ offline: false }), 7000)
  void say('zizo.translator') // caption-only when the clip isn't available
  return ok ? 'switched' : 'offline'
}

function Flag({ locale, size = 'text-2xl' }: { locale: Locale; size?: string }) {
  return (
    <span className={`${size} leading-none`} aria-hidden>
      {LOCALE_META[locale].flag}
    </span>
  )
}

export function SpaceTranslator({ className = '' }: { className?: string }) {
  const { text } = usePack()
  const t = text.translator
  const locale = useLocale()
  const reduced = useReducedMotion()
  const { translating, offline } = useSyncExternalStore(subscribe, () => status, () => status)
  const [open, setOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const activeRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  // after a switch (whether or not the screen re-mounted) focus returns to the translator
  useEffect(() => {
    if (refocusTrigger) {
      refocusTrigger = false
      triggerRef.current?.focus()
    }
  }, [locale])

  useEffect(() => {
    if (!open) return
    activeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        triggerRef.current?.focus()
      }
    }
    const onDown = (e: PointerEvent) => {
      const n = e.target as Node
      if (!panelRef.current?.contains(n) && !triggerRef.current?.contains(n)) setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onDown)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onDown)
    }
  }, [open])

  const choose = (l: Locale) => {
    setOpen(false)
    refocusTrigger = l !== locale
    if (l === locale) triggerRef.current?.focus()
    void switchLanguage(l)
  }

  const meta = LOCALE_META[locale]
  return (
    <div className={`relative z-30 ${className}`} data-testid="translator">
      <button
        ref={triggerRef}
        type="button"
        aria-label={t.open}
        aria-expanded={open}
        aria-haspopup="true"
        data-testid="translator-toggle"
        onClick={() => setOpen((o) => !o)}
        className={`btn-pop glass flex h-14 min-w-14 items-center justify-center gap-1 rounded-full border-2 px-2 ${
          translating && !reduced ? 'anim-wiggle' : ''
        }`}
        style={{ borderColor: meta.color, boxShadow: `0 0 14px ${meta.glow}` }}
      >
        <span className="text-2xl leading-none" aria-hidden>
          🛸
        </span>
        <Flag locale={locale} size="text-xl" />
        {translating && (
          <span
            className={`pointer-events-none absolute -inset-2 rounded-full border-2 border-dashed ${reduced ? '' : 'anim-spin-slow'}`}
            style={{ borderColor: meta.color }}
            aria-hidden
          />
        )}
      </button>

      {open && (
        <div
          ref={panelRef}
          role="group"
          aria-label={t.title}
          data-testid="translator-panel"
          className={`glass absolute top-16 start-0 flex flex-col gap-2 rounded-3xl p-3 shadow-2xl ${reduced ? '' : 'anim-pop'}`}
        >
          <p className="px-1 text-sm font-bold whitespace-nowrap text-white/80">{t.title}</p>
          {LOCALES.map((l) => {
            const m = LOCALE_META[l]
            const active = l === locale
            return (
              <button
                key={l}
                ref={active ? activeRef : undefined}
                type="button"
                lang={m.lang}
                dir={m.dir}
                aria-pressed={active}
                aria-label={active ? `${m.nativeName} — ${t.current}` : m.nativeName}
                data-testid={`translator-${l}`}
                onClick={() => choose(l)}
                className="btn-pop flex min-h-16 min-w-52 items-center gap-3 rounded-full border-4 px-3 py-2 text-start text-xl font-extrabold text-white"
                style={{
                  borderColor: active ? m.color : 'rgba(255,255,255,0.15)',
                  background: `radial-gradient(circle at 30% 30%, ${m.glow}, transparent 70%)`,
                }}
              >
                <span
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full shadow-inner"
                  style={{ background: `radial-gradient(circle at 35% 35%, #fff8, ${m.color} 45%, #0006)` }}
                  aria-hidden
                >
                  <Flag locale={l} />
                </span>
                <span className="flex-1">{m.nativeName}</span>
                {active && (
                  <span className="text-2xl" aria-hidden>
                    ✓
                  </span>
                )}
              </button>
            )
          })}
        </div>
      )}

      <p className="sr-only" aria-live="polite">
        {translating ? meta.nativeName : ''}
      </p>
      {offline && (
        <p
          role="status"
          data-testid="translator-offline"
          className="glass absolute top-16 start-0 w-64 rounded-2xl p-3 text-sm font-bold text-amber-100"
          onClick={() => setStatus({ offline: false })}
        >
          {t.offline}
        </p>
      )}
    </div>
  )
}
