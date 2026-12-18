import { line, narrator, sfx, unlockAudio } from '../audio'
import { HalaAvatar } from '../components/HalaAvatar'
import { PlayIcon } from '../components/Icons'
import { Zizo } from '../components/Zizo'
import { PlanetArt } from '../components/PlanetArt'
import { useSettings } from '../state/settings'
import { localName, tf, usePack } from '../i18n'
import { SpaceTranslator } from '../components/SpaceTranslator'

/**
 * First screen: one giant button. The tap unlocks audio on iOS/Chrome
 * (no sound ever plays before this), then the storyteller and Zizo say hello.
 */
export function StartScreen({ onStart }: { onStart: () => void }) {
  const { ui, text } = usePack()
  const childName = localName(useSettings().childName)
  const start = () => {
    unlockAudio()
    sfx('whoosh')
    // the storyteller welcomes حلا, then Zizo introduces himself
    void narrator.say([line('start.welcome'), line('zizo.intro')])
    onStart()
  }
  return (
    <div className="screen items-center justify-center gap-4 text-center" data-testid="start-screen">
      <div className="pointer-events-none absolute -top-16 -left-20 w-72 opacity-90 sm:w-96" aria-hidden>
        <PlanetArt id="saturn" spin />
      </div>
      <div className="pointer-events-none absolute -right-10 -bottom-12 w-56 opacity-80 sm:w-72" aria-hidden>
        <PlanetArt id="earth" spin />
      </div>
      <SpaceTranslator className="!absolute top-3 start-3" />
      <div className="relative flex items-end gap-2">
        <HalaAvatar size={120} pose="wave" className="anim-float" />
        <Zizo size={110} className="anim-float" talking={false} />
      </div>
      <h1 className="relative max-w-full text-[min(3rem,9.5vw)] leading-tight font-extrabold text-balance text-yellow-200 hyphens-auto text-shadow [overflow-wrap:anywhere] sm:text-7xl">
        {tf(text.app.title, { name: childName })}
      </h1>
      <p className="relative max-w-full text-2xl font-bold text-white/90 [overflow-wrap:anywhere] sm:text-3xl">{ui.tagline.replace('{name}', childName)}</p>
      <button
        type="button"
        onClick={start}
        aria-label={ui.start}
        className="btn-pop relative mt-4 flex items-center gap-4 rounded-full bg-gradient-to-b from-amber-300 to-orange-500 px-8 py-5 text-[clamp(1.75rem,9vw,2.25rem)] font-extrabold whitespace-nowrap sm:px-12 text-night-900 shadow-2xl shadow-orange-900/50"
      >
        <span className="anim-pulse-glow absolute inset-[-8px] rounded-full border-4 border-yellow-200" aria-hidden />
        <PlayIcon className="text-5xl" />
        {ui.start}
      </button>
      <p className="relative mt-2 text-sm text-white/60">
        {text.app.startHint}
      </p>
    </div>
  )
}
