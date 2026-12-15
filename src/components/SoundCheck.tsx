/**
 * Parent "Sound check": plays a chime and a recorded line, then explains in
 * plain words why there might be no sound on this particular device.
 */
import { useState } from 'react'
import { narrator, recordedClipCount, say, sfx, sound, totalClipCount, unlockAudio } from '../audio'
import { audioSessionMode } from '../audio/iosAudioSession'
import { useSettings } from '../state/settings'
import { LOCALE_META, tf, usePack } from '../i18n'

interface Report {
  effects: string
  session: string
  backend: string
}

export function SoundCheck() {
  const s = useSettings()
  const { text, locale } = usePack()
  const c = text.soundCheck
  const [report, setReport] = useState<Report | null>(null)

  const run = () => {
    unlockAudio() // inside this tap
    sfx('chime')
    void say('start.welcome')
    window.setTimeout(
      () =>
        setReport({
          effects: sound.state,
          session: audioSessionMode(),
          backend: narrator.getState().backend ?? 'finished',
        }),
      1200,
    )
  }

  const tips: string[] = []
  if (s.muted) tips.push(c.muted)
  if (!s.narration) tips.push(c.narrationOff)
  if (!s.sfx) tips.push(c.sfxOff)
  if (s.volume === 0) tips.push(c.volumeZero)
  if (report) {
    if (report.backend === 'captions')
      tips.push(c.captionsOnly)
    if (report.effects !== 'running') tips.push(tf(c.effectsState, { state: report.effects }))
    if (report.session === 'none') tips.push(c.silentMode)
  }
  tips.push(c.hardware)

  return (
    <div className="rounded-2xl bg-white/5 p-3" dir="ltr" data-testid="sound-check">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xl font-bold" dir={LOCALE_META[locale].dir}>
            {c.title[0]}
          </div>
          <div className="text-sm text-white/60">{locale === 'ar-EG' ? `Sound check — ${c.title[1].charAt(0).toLowerCase()}${c.title[1].slice(1)}` : c.title[1]}</div>
        </div>
        <button type="button" onClick={run} className="rounded-xl bg-violet-500 px-4 py-2 font-bold" data-testid="sound-check-run">
          {c.run}
        </button>
      </div>
      {report && (
        <ul className="mt-3 space-y-1 text-sm" data-testid="sound-report">
          <li>
            {c.effects} <b>{report.effects}</b> · {c.silentOverride} <b>{report.session === 'none' ? c.notAvailable : c.on}</b>
          </li>
          <li>
            {c.narration} <b>{report.backend === 'recorded' ? c.playing : report.backend === 'captions' ? c.captionsOnlyShort : report.backend}</b> ·{' '}
            {c.recordedClips} <b>{recordedClipCount()} / {totalClipCount()}</b>
          </li>
        </ul>
      )}
      <ul className="mt-2 list-disc space-y-1 ps-5 text-sm text-white/80" data-testid="sound-tips">
        {tips.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </div>
  )
}
