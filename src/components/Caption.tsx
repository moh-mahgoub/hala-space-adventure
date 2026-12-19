import { useLayoutEffect, useRef } from 'react'
import { useNarrator } from '../audio'
import { captionsShown, useSettings } from '../state/settings'
import { Zizo } from './Zizo'
import { LOCALE_META, usePack } from '../i18n'

/** The storyteller's small badge: a warm moon and star (she is heard, not seen). */
function StorytellerBadge({ size = 44 }: { size?: number }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden className="shrink-0">
      <circle cx="24" cy="24" r="23" fill="#ffe7b8" />
      <path d="M28 10a14 14 0 1 0 10 24A11 11 0 0 1 28 10z" fill="#ffb347" />
      <path d="M34 12l1.6 3.4 3.7.5-2.7 2.6.7 3.7-3.3-1.8-3.3 1.8.7-3.7-2.7-2.6 3.7-.5z" fill="#8b5cf6" />
    </svg>
  )
}

/**
 * Subtitle bubble: shows what is being said and WHO says it (storyteller or
 * Zizo). Always available, so the app still communicates with sound off.
 */
export function Caption() {
  const { text, speaker } = useNarrator()
  const settings = useSettings()
  const { text: t, locale } = usePack()
  const box = useRef<HTMLDivElement>(null)
  // with the voice silent (switched off or muted) captions always show (A006-01)
  const shown = captionsShown(settings) && !!text
  // Publish how much of the screen's bottom the bubble takes (its top edge to the bottom of
  // the viewport), so .pb-caption (index.css) can keep every screen's last row clear of it,
  // however long the line, however narrow the phone, whatever the safe area.
  useLayoutEffect(() => {
    const el = box.current
    const root = document.documentElement
    if (!shown || !el) {
      root.style.removeProperty('--caption-space')
      return
    }
    // --vgap: the iOS Home-Screen app's layout reaches below the reported viewport (viewportGap.ts)
    const update = () => {
      const gap = parseFloat(getComputedStyle(root).getPropertyValue('--vgap')) || 0
      root.style.setProperty('--caption-space', `${Math.ceil(window.innerHeight + gap - el.getBoundingClientRect().top)}px`)
    }
    update()
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update)
    ro?.observe(el)
    window.addEventListener('resize', update)
    return () => {
      ro?.disconnect()
      window.removeEventListener('resize', update)
      root.style.removeProperty('--caption-space')
    }
  }, [shown])
  if (!shown) return null
  const zizo = speaker === 'zizo'
  /** German runs ~25% longer: long lines get a smaller size so they stay at 2 lines on an iPad */
  const long = text.length > 100
  return (
    <div
      className="pointer-events-none fixed inset-x-0 z-40 flex justify-center px-3"
      style={{ bottom: 'calc(var(--safe-bottom) + 0.6rem - var(--vgap, 0px))' }}
    >
      <div
        ref={box}
        role="status"
        aria-live="polite"
        data-testid="caption"
        data-speaker={speaker ?? ''}
        className={`anim-slide-up flex ${long ? 'max-w-4xl' : 'max-w-3xl'} items-center gap-2 sm:gap-3 rounded-[2rem] border-2 bg-night-900/90 px-4 py-2 shadow-2xl ${
          zizo ? 'border-emerald-300/70' : 'border-amber-200/40'
        }`}
      >
        {zizo ? <Zizo size={44} talking className="shrink-0" /> : <StorytellerBadge />}
        <p className={`leading-snug font-bold ${long ? 'text-sm sm:text-xl' : 'text-base sm:text-2xl'}`} dir={LOCALE_META[locale].dir}>
          <span className="sr-only">{zizo ? t.app.zizo : t.app.storyteller}</span>
          {text}
        </p>
      </div>
    </div>
  )
}
