import { useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { recordedClipCount, say, totalClipCount } from '../audio'
import { LOCALES, LOCALE_META, getLocale, localName, tf, useLocale, usePack } from '../i18n'
import { switchLanguage } from './SpaceTranslator'
import { resetProgress, useProgress } from '../state/progress'
import { DEFAULT_SETTINGS, MIN_VOLUME, captionsShown, rateFor, setRate, updateSettings, useSettings, voiceOff, type Settings } from '../state/settings'
import { CloseIcon } from './Icons'
import { PersonalizePanel } from './character/PersonalizePanel'
import { SoundCheck } from './SoundCheck'

/** [main label, small secondary line] — Arabic keeps its English second line */
type Pair = readonly [string, string]

function Row({ pair, sub, children }: { pair: Pair; sub?: string; children: ReactNode }) {
  const [label, en] = pair
  const second = sub ?? en
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 py-3">
      <div>
        <div className="text-xl font-bold">{label}</div>
        {second && (
          <div className="text-sm text-white/60" dir={getLocale() === 'ar-EG' ? 'ltr' : undefined}>
            {second}
          </div>
        )}
      </div>
      <div className="flex items-center gap-2">{children}</div>
    </div>
  )
}

function Toggle({ k, pair, sub, disabled, shown }: { k: keyof Settings; pair: Pair; sub?: string; disabled?: boolean; shown?: boolean }) {
  const s = useSettings()
  /** `shown` overrides what the switch displays (a locked setting); the stored choice is untouched */
  const on = shown ?? (s[k] as boolean)
  const [label, en] = pair
  return (
    <Row pair={pair} sub={sub}>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={en && getLocale() === 'ar-EG' ? `${label} (${en})` : label}
        disabled={disabled}
        data-testid={`switch-${k}`}
        onClick={() => updateSettings({ [k]: !on } as Partial<Settings>)}
        className={`relative h-10 w-20 rounded-full transition-colors disabled:opacity-50 ${on ? 'bg-emerald-400' : 'bg-white/20'}`}
      >
        <span
          className={`absolute top-1 h-8 w-8 rounded-full bg-white shadow transition-all ${on ? 'end-1' : 'end-11'}`}
        />
      </button>
    </Row>
  )
}

function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T
  options: { v: T; label: string }[]
  onChange: (v: T) => void
  label: string
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex overflow-hidden rounded-full border-2 border-white/20">
      {options.map((o) => (
        <button
          key={o.v}
          type="button"
          role="radio"
          aria-checked={value === o.v}
          onClick={() => onChange(o.v)}
          className={`px-4 py-2 text-base font-bold ${value === o.v ? 'bg-violet-500' : 'bg-transparent'}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

/** A group heading inside the settings tab. */
function Group({ children }: { children: ReactNode }) {
  return <h3 className="mt-5 text-sm font-extrabold tracking-wide text-yellow-300">{children}</h3>
}

/** A folded section: what parents rarely need stays one tap away. */
function Fold({ title, testId, children }: { title: string; testId: string; children: ReactNode }) {
  return (
    <details className="group border-b border-white/10" data-testid={testId}>
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-3 text-lg font-bold text-white/85 [&::-webkit-details-marker]:hidden">
        <span>{title}</span>
        <span aria-hidden className="transition-transform group-open:rotate-180">
          ▾
        </span>
      </summary>
      <div className="pb-3">{children}</div>
    </details>
  )
}

/** How long the red "Sure?" button stays armed. */
const CONFIRM_MS = 4000

export function SettingsPanel({ onClose, initialTab = 'settings' }: { onClose: () => void; initialTab?: 'settings' | 'astronaut' }) {
  const [tab, setTab] = useState<'settings' | 'astronaut'>(initialTab)
  const s = useSettings()
  const progress = useProgress()
  const pk = usePack()
  const { text } = pk
  const p = text.parent
  const locale = useLocale()
  const ar = locale === 'ar-EG'
  // the default name is shown the way this language writes it (حلا / Hala); a custom name as typed
  const [name, setName] = useState(() => localName(s.childName))
  useEffect(() => setName((n) => localName(n)), [locale])
  const [confirmReset, setConfirmReset] = useState(false)
  useEffect(() => {
    if (!confirmReset) return
    const t = window.setTimeout(() => setConfirmReset(false), CONFIRM_MS)
    return () => clearTimeout(t)
  }, [confirmReset])
  const rate = rateFor(s, locale)
  const languageName = LOCALE_META[locale].nativeName

  const saveName = () => updateSettings({ childName: name })

  // Rendered on <body>: inside the screen (an animated, transformed <main>) its z-index could
  // not rise above the caption bubble, which then covered the bottom of the panel.
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
      className="anim-fade fill-gap fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-3"
    >
      <div className="flex max-h-full w-full max-w-2xl flex-col overflow-hidden rounded-3xl border-2 border-white/15 bg-night-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3">
          <h2 id="settings-title" className="text-2xl font-extrabold">
            {p.title[0]} {p.title[1] && <span className="text-base font-medium text-white/60">{p.title[1]}</span>}
          </h2>
          <button
            type="button"
            aria-label={p.close}
            onClick={() => {
              saveName()
              onClose()
            }}
            className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-2xl"
          >
            <CloseIcon />
          </button>
        </div>
        <div role="tablist" className="flex gap-2 border-b border-white/10 px-5 pt-3">
          {(
            [
              ['settings', p.tabSettings[0], p.tabSettings[1]],
              ['astronaut', p.tabAstronaut[0], p.tabAstronaut[1]],
            ] as const
          ).map(([id, ar, en]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              data-testid={`tab-${id}`}
              onClick={() => setTab(id)}
              className={`rounded-t-2xl px-4 py-2 text-lg font-bold ${tab === id ? 'bg-violet-500' : 'bg-white/5'}`}
            >
              {ar} {en && <span className="text-sm font-medium opacity-70">{en}</span>}
            </button>
          ))}
        </div>
        {/* overflow-anchor: none: in Safari's engine, scroll anchoring could nudge this list
            1px up and down every few hundred ms, forever (seen on an iPhone-sized panel after a
            language switch), so the controls never held still */}
        {tab === 'astronaut' ? (
          <div className="overflow-y-auto [overflow-anchor:none] px-5 pb-6">
            <PersonalizePanel />
          </div>
        ) : (
        <div className="overflow-y-auto [overflow-anchor:none] px-5 pb-6">
          {s.muted && (
            <div
              role="status"
              data-testid="settings-muted"
              className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-300/50 bg-amber-300/15 px-3 py-2 font-bold text-amber-100"
            >
              <span>{p.mutedStatus}</span>
              <button type="button" className="rounded-xl bg-amber-300 px-3 py-1.5 text-night-900" onClick={() => updateSettings({ muted: false })}>
                {p.unmute}
              </button>
            </div>
          )}

          <Group>{p.groupChild}</Group>
          <Row pair={p.childName}>
            <input
              value={name}
              maxLength={24}
              onChange={(e) => setName(e.target.value)}
              onBlur={saveName}
              aria-label={p.childNameAria}
              className="w-44 rounded-xl border-2 border-white/20 bg-white/10 px-3 py-2 text-xl"
              dir="auto"
            />
            <button
              type="button"
              className="rounded-xl bg-violet-500 px-3 py-2 font-bold"
              onClick={() => {
                saveName()
                void say('home.hello')
              }}
            >
              {p.saveTry}
            </button>
          </Row>
          <p className="pt-2 text-sm text-white/70" data-testid="voice-says">
            {tf(p.voiceSays, { name: pk.childName })}
          </p>

          <Group>{p.language[0]}</Group>
          <div className="border-b border-white/10 pt-1 pb-3">
            {p.language[1] && (
              <div className="pb-2 text-sm text-white/60" dir={ar ? 'ltr' : undefined}>
                {p.language[1]}
              </div>
            )}
            <div role="radiogroup" aria-label={p.language[0]} className="flex flex-wrap gap-2" data-testid="settings-language">
              {LOCALES.map((l) => (
                <button
                  key={l}
                  type="button"
                  role="radio"
                  aria-checked={locale === l}
                  data-testid={`settings-lang-${l}`}
                  lang={LOCALE_META[l].lang}
                  onClick={() => switchLanguage(l)}
                  className={`rounded-full border-2 px-3 py-2 text-base font-bold ${locale === l ? 'border-yellow-300 bg-yellow-300/15' : 'border-white/20'}`}
                >
                  <span aria-hidden>{LOCALE_META[l].flag}</span> {LOCALE_META[l].nativeName}
                </button>
              ))}
            </div>
          </div>

          <Group>{p.groupSound}</Group>
          <Toggle k="narration" pair={p.narration} />
          {!s.narration && (
            <p role="note" data-testid="narration-warning" className="mt-2 rounded-xl border border-red-400/50 bg-red-400/15 px-3 py-2 text-sm font-bold text-red-100">
              {p.narrationOffWarning}
            </p>
          )}
          <Toggle
            k="captions"
            pair={p.captions}
            shown={captionsShown(s)}
            disabled={voiceOff(s)}
            sub={!s.narration ? p.captionsLocked : s.muted ? p.captionsLockedMuted : undefined}
          />
          <Row pair={p.rate} sub={tf(p.rateSub, { language: languageName })}>
            <span aria-hidden title={p.rateSlow}>
              🐢
            </span>
            <input
              type="range"
              min={0.6}
              max={1.3}
              step={0.05}
              value={rate}
              aria-label={tf(p.rateAria, { language: languageName })}
              aria-valuetext={`${Math.round(rate * 100)}%`}
              data-testid="settings-rate"
              onChange={(e) => setRate(locale, Number(e.target.value))}
              className="w-36 accent-violet-400"
            />
            <span aria-hidden title={p.rateFast}>
              🐇
            </span>
            <span className="w-12 text-center font-bold tabular-nums" data-testid="settings-rate-value">
              {pk.num(Math.round(rate * 100))}%
            </span>
            <button type="button" data-testid="settings-try" className="rounded-xl bg-white/10 px-3 py-2 font-bold" onClick={() => void say('start.welcome')}>
              {p.tryIt}
            </button>
          </Row>
          <Fold title={p.moreSound} testId="settings-more-sound">
            <Toggle k="sfx" pair={p.sfx} />
            <Toggle k="music" pair={p.music} />
            <Row pair={p.volume}>
              <input
                type="range"
                min={MIN_VOLUME}
                max={1}
                step={0.05}
                value={s.volume}
                aria-label={p.volumeAria}
                onChange={(e) => updateSettings({ volume: Number(e.target.value) })}
                className="w-44 accent-violet-400"
              />
            </Row>
            <div className="pt-3">
              <SoundCheck />
            </div>
          </Fold>

          <Group>{p.groupLearning}</Group>
          <Row pair={p.mode}>
            <Segmented
              label={p.modeAria}
              value={s.mode}
              onChange={(mode) => updateSettings({ mode })}
              options={[
                { v: 'guided', label: p.modeGuided },
                { v: 'free', label: p.modeFree },
              ]}
            />
          </Row>
          <Row pair={p.motion}>
            <Segmented
              label={p.motionAria}
              value={s.motion}
              onChange={(motion) => updateSettings({ motion })}
              options={[
                { v: 'system', label: p.motionSystem },
                { v: 'reduce', label: p.motionReduce },
                { v: 'full', label: p.motionFull },
              ]}
            />
          </Row>

          <div className="mt-5">
            <Fold title={p.groupData} testId="settings-data">
              <Row pair={p.progress} sub={tf(p.progress[1], { visited: progress.visited.length, stars: progress.stars.length })}>
                <button
                  type="button"
                  data-testid="settings-reset-progress"
                  className={`rounded-xl px-4 py-2 font-bold ${confirmReset ? 'bg-red-500' : 'bg-white/10'}`}
                  onClick={() => {
                    if (confirmReset) {
                      resetProgress()
                      setConfirmReset(false)
                    } else setConfirmReset(true)
                  }}
                >
                  {confirmReset ? p.resetConfirm : p.reset}
                </button>
              </Row>
              <Row pair={p.defaults}>
                <button
                  type="button"
                  data-testid="settings-defaults"
                  className="rounded-xl bg-white/10 px-4 py-2 font-bold"
                  onClick={() => {
                    updateSettings(DEFAULT_SETTINGS)
                    setName(localName(DEFAULT_SETTINGS.childName))
                  }}
                >
                  {p.defaultsButton}
                </button>
              </Row>
              <div className="mt-4 space-y-2 rounded-2xl bg-white/5 p-4 text-sm leading-relaxed text-white/80" dir="ltr" lang={ar ? 'en' : undefined}>
                <p>
                  <b>{p.voicesTitle}</b> {tf(p.voices, { recorded: recordedClipCount(), total: totalClipCount() })}
                </p>
                <p>
                  <b>{p.noteTitle}</b> {p.note}
                </p>
                <p>
                  <b>{p.privacyTitle}</b> {p.privacy}
                </p>
                <p>
                  <b>{p.tipTitle}</b> {p.tip}
                </p>
              </div>
            </Fold>
          </div>
        </div>
        )}
      </div>
    </div>,
    document.body,
  )
}
