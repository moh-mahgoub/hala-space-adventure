import { useEffect, useRef, useState } from 'react'
import { line, narrator, say, sfx, useNarrator } from '../audio'
import { ACTIVITIES } from '../activities'
import { CheckIcon, NextIcon, BackIcon } from '../components/Icons'
import { PlanetArt } from '../components/PlanetArt'
import { TopBar } from '../components/TopBar'
import { PlutoInvite } from '../components/PlutoInvite'
import { Celebration } from '../components/Celebration'
import { MissionBadge } from '../components/character/MissionBadge'
import { bodyName, num, pack, tf, usePack } from '../i18n'
import { BODIES, neighbours, type BodyId } from '../data/planets'
import { navigate } from '../router'
import { BADGES, markVisited, useProgress } from '../state/progress'
import { earn } from '../state/rewards'
import { useSettings } from '../state/settings'
import { react } from '../profile/reactions'
import { PHONE_PORTRAIT, useMediaQuery } from '../hooks'

/** Zizo's planet joke is a first-visit treat (per session), so it stays funny. */
const zizoJoked = new Set<string>()
let celebrateIdx = 0

function KindBadge({ id, compact, doneBefore }: { id: BodyId; compact?: boolean; doneBefore?: boolean }) {
  const b = BODIES[id]
  const t = usePack().text.planet
  const text =
    b.kind === 'star' ? t.star : b.kind === 'moon' ? t.moon : b.kind === 'dwarf' ? t.dwarf : tf(t.planetN, { n: num(b.order ?? 0) })
  const icon = b.kind === 'star' ? '⭐' : b.kind === 'moon' ? '🌙' : b.kind === 'dwarf' ? '✨' : '🪐'
  return (
    <span
      data-testid="kind-badge"
      className={`relative inline-flex items-center gap-1 rounded-full bg-white/15 font-bold ${
        compact ? 'min-w-0 px-2.5 py-1 text-base leading-tight' : 'px-3 py-1 text-lg'
      }`}
    >
      <span aria-hidden>{icon}</span>
      {/* one line wherever it fits; on the narrowest phones a long name wraps, centred, instead of pushing the buttons off screen */}
      <span className={compact ? 'text-center [text-wrap:balance]' : undefined}>{text}</span>
      {/* finished this planet's game before: a gold star sticker on the badge (not a lone pill) */}
      {doneBefore && (
        <span
          data-testid="done-before"
          role="img"
          aria-label={t.doneBefore}
          className="absolute -top-4 -end-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-night-900 text-sm shadow-md ring-1 ring-white/25"
        >
          ⭐
        </span>
      )}
    </span>
  )
}

/** The last stop (Pluto): a clear way out of the journey, back to the solar system. */
function EndButton({ pulse }: { pulse?: boolean }) {
  const t = usePack().text.planet
  return (
    <button
      type="button"
      data-testid="nav-end"
      data-pulse={pulse ? 'yes' : 'no'}
      aria-label={t.solarSystem}
      onClick={() => {
        sfx('whoosh')
        navigate({ name: 'space' })
      }}
      className={`btn-pop glass relative flex h-16 shrink-0 sm:shrink items-center gap-1.5 rounded-full px-3 text-base font-bold sm:gap-2 sm:px-4 sm:text-xl ${pulse ? 'ring-4 ring-yellow-300' : ''}`}
    >
      {pulse && <span className="anim-pulse-glow absolute inset-[-4px] rounded-full border-4 border-yellow-300" aria-hidden />}
      <span className="text-2xl sm:text-3xl" aria-hidden>
        🌌
      </span>
      {/* phones: the picture and an arrow, like the next-planet button (the name stays in aria-label) */}
      <span className="hidden sm:inline">{t.solarSystem}</span>
      <span className="flex sm:hidden">
        <NextIcon className="text-3xl" />
      </span>
    </button>
  )
}

function NavButton({ id, dir, pulse, tour }: { id?: BodyId; dir: 'prev' | 'next'; pulse?: boolean; tour: boolean }) {
  if (!id) return <span className="w-28" />
  const { ui } = pack()
  return (
    <button
      type="button"
      data-testid={`nav-${dir}`}
      data-pulse={pulse ? 'yes' : 'no'}
      aria-label={`${dir === 'next' ? ui.next : ui.prev}: ${bodyName(id)}`}
      onClick={() => {
        sfx('whoosh')
        navigate({ name: 'planet', id, tour }, { replace: true })
      }}
      className={`btn-pop glass relative flex h-16 shrink-0 sm:shrink items-center gap-1 rounded-full px-2 sm:gap-2 sm:px-3 ${pulse ? 'ring-4 ring-yellow-300' : ''}`}
    >
      {pulse && <span className="anim-pulse-glow absolute inset-[-4px] rounded-full border-4 border-yellow-300" aria-hidden />}
      {dir === 'prev' && <BackIcon className="text-3xl" />}
      <PlanetArt id={id} size={40} />
      <span className="hidden text-xl font-bold sm:inline">{bodyName(id)}</span>
      {dir === 'next' && <NextIcon className="text-3xl" />}
    </button>
  )
}

export function PlanetScreen({ id, tour }: { id: BodyId; tour: boolean }) {
  const { script, ui, text, locale } = usePack()
  const content = script.planets[id]
  const Activity = ACTIVITIES[id]
  const { prev, next } = neighbours(id)
  const progress = useProgress()
  const { mode } = useSettings()
  /**
   * Upright phone from 360 px wide (facts are picture tiles there, see .facts-list): the kind
   * badge moves between the prev/next buttons and the facts take only the room they need.
   */
  const badgeInNav = useMediaQuery(`${PHONE_PORTRAIT} and (min-width: 360px)`)
  const [heard, setHeard] = useState<number[]>([])
  const [done, setDone] = useState(false)
  const [round, setRound] = useState(0)
  /** Neptune → the secret mission to Pluto */
  const [invite, setInvite] = useState(false)
  /** first time Pluto's heart is found: the Pluto explorer badge */
  const [plutoBadge, setPlutoBadge] = useState(false)
  const swipe = useRef<{ x: number; y: number } | null>(null)
  const mounted = useRef(true)
  useEffect(() => {
    mounted.current = true
    return () => void (mounted.current = false)
  }, [])
  const activityDoneBefore = progress.stars.includes(`activity:${id}`)
  /**
   * What gently glows (guided mode / tour): after the activity, the first fact she
   * hasn't heard yet — one at a time — and only once every fact has been heard,
   * the next-planet button. Nothing is ever blocked; the glow only suggests.
   */
  const guiding = tour || mode === 'guided'
  const allFactsHeard = content.facts.every((_, i) => heard.includes(i))
  const suggestedFact = guiding && done ? content.facts.findIndex((_, i) => !heard.includes(i)) : -1

  /**
   * Neptune → the secret mission to Pluto: the card and the invitation come only
   * once the activity is done AND all of Neptune's facts have been heard (and
   * nothing is being said), so the facts are never skipped. Pluto stays
   * reachable from the next-planet button at any time.
   */
  const { speaking } = useNarrator()
  const invited = useRef(false)
  useEffect(() => {
    if (id !== 'neptune' || !done || !allFactsHeard || speaking || invited.current) return
    invited.current = true
    setInvite(true)
    void narrator.say([line('planets.neptune.invite'), line('zizo.pluto.jacket')])
  }, [id, done, allFactsHeard, speaking])

  /** Storyteller introduces the planet; on the first visit Zizo chips in with a joke. */
  const intro = (withZizo = false, withPrompt = true) => {
    const lines = [line(`planets.${id}.intro`)]
    if (withZizo) lines.push(line(`zizo.planets.${id}`))
    // once the activity is finished, don't ask her to do it again («نلعب تاني» restarts it)
    if (withPrompt) lines.push(line(`planets.${id}.activity.prompt`))
    if (tour && id === 'sun') lines.unshift(line('space.tour'))
    return narrator.say(lines)
  }

  useEffect(() => {
    markVisited(id)
    const firstTime = !zizoJoked.has(id)
    zizoJoked.add(id)
    void intro(firstTime)
    // likely next: the facts and the mission's ending
    narrator.preload([...content.facts.map((_, i) => line(`planets.${id}.facts.${i}`)), line(`planets.${id}.activity.done`)])
    return () => narrator.stop()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const onDone = () => {
    setDone(true)
    const firstTime = earn(`activity:${id}`)
    sfx('success')
    const doneLine = line(`planets.${id}.activity.done`)
    react('mission', { line: doneLine })
    const zizoCheer = line(`zizo.celebrate.${celebrateIdx++ % script.zizo.celebrate.length}`)

    if (id === 'neptune') {
      // the last planet: the invitation to Pluto waits until her facts are heard (see below)
      void narrator.say(doneLine)
      return
    }
    if (id === 'pluto') {
      // Zizo already cheered when she found the heart (see PlutoActivity)
      const lines = [doneLine]
      if (!firstTime) lines.push(zizoCheer)
      if (tour) lines.push(react('journey'))
      // the badge arrives after the Moon comparison — even if a line was skipped
      void narrator.say(lines).then(() => {
        if (firstTime && mounted.current) {
          setPlutoBadge(true)
          void narrator.say(line('map.badgePluto'))
        }
      })
      return
    }
    // storyteller celebrates, then Zizo cheers (rotating lines)
    const lines = [doneLine, zizoCheer]
    if (tour) lines.push(next ? line('space.tourNext') : react('journey'))
    void narrator.say(lines)
  }

  const badges = (
    <div className="flex min-w-0 flex-wrap items-center justify-center gap-2">
      <KindBadge id={id} compact={badgeInNav} doneBefore={activityDoneBefore} />
    </div>
  )

  const playAgain = () => {
    setDone(false)
    setInvite(false)
    invited.current = false
    setRound((r) => r + 1)
    void say(`planets.${id}.activity.prompt`)
  }
  /**
   * Finished: a status (not a button) and «play again». On an upright phone they are pictures only,
   * in one small bar that takes the planet badge's place between back and next: a pre-reader gets
   * the tick and 🔁 next to the glowing next button, as one row of choices; the gold stars already say
   * "done". Words stay for screen readers. The badge comes back with «play again».
   */
  const doneRow = badgeInNav ? (
    /* one control in the middle of the bottom row: back · done/again · next */
    <div className="anim-pop flex min-w-0 justify-center">
      <div data-testid="done-bar" className="glass flex h-16 items-center gap-1.5 rounded-full p-1.5">
        <span data-testid="activity-done-label" className="flex h-13 w-13 items-center justify-center rounded-full bg-emerald-400 text-2xl text-night-900 select-none">
          <CheckIcon />
          <span className="sr-only">{ui.activityDone}</span>
        </span>
        <button
          type="button"
          data-testid="play-again"
          aria-label={ui.playAgain}
          className="btn-pop flex h-13 w-13 items-center justify-center rounded-full bg-white/15 text-2xl"
          onClick={playAgain}
        >
          <span aria-hidden>🔁</span>
        </button>
      </div>
    </div>
  ) : (
    <div className="anim-pop absolute top-3 start-3 z-10 flex items-center gap-2">
      {/* a status label, deliberately NOT shaped like a button: plain text with a small ✓ */}
      <span
        data-testid="activity-done-label"
        className="pointer-events-none flex items-center gap-1.5 text-xl font-extrabold text-emerald-300 text-shadow select-none"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-400 text-base text-night-900" aria-hidden>
          <CheckIcon />
        </span>
        {ui.activityDone}
      </span>
      <button type="button" data-testid="play-again" className="btn-pop rounded-full bg-white/15 px-4 py-2 text-xl font-bold" onClick={playAgain}>
        🔁 {ui.playAgain}
      </button>
    </div>
  )

  const goNextBySwipe = (dx: number) => {
    // RTL: "next" lives on the left, so dragging content to the right reveals it (mirrored in LTR)
    const target = (locale === 'ar-EG' ? dx > 0 : dx < 0) ? next : prev
    if (target) {
      sfx('whoosh')
      navigate({ name: 'planet', id: target, tour }, { replace: true })
    }
  }

  return (
    <div className="screen" data-testid={`planet-screen-${id}`}>
      <TopBar
        back={{ name: 'space' }}
        inlineTitle
        title={<span data-testid="planet-name">{bodyName(id)}</span>}
        onReplay={() => void intro(false, !done)}
      />

      <div className="flex min-h-0 flex-1 flex-col gap-3 pt-2 pb-caption landscape:flex-row">
        {/* Activity / big planet */}
        <section
          aria-label={tf(text.planet.activityOf, { planet: bodyName(id) })}
          className="relative flex min-h-0 flex-[3] flex-col overflow-hidden rounded-[2rem]"
          key={round}
        >
          <div className="stage-box relative min-h-0 flex-1">
            <Activity onDone={onDone} />
          </div>
          {invite && <PlutoInvite tour={tour} onClose={() => setInvite(false)} />}
          {done && !badgeInNav && doneRow}
        </section>

        {/* Facts panel (also the swipe area) */}
        <aside
          className={`flex min-h-0 flex-col gap-2 landscape:max-w-md ${badgeInNav ? 'flex-none overflow-visible' : 'flex-[2] overflow-y-auto'}`}
          onPointerDown={(e) => (swipe.current = { x: e.clientX, y: e.clientY })}
          onPointerUp={(e) => {
            const s = swipe.current
            swipe.current = null
            if (!s) return
            const dx = e.clientX - s.x
            const dy = e.clientY - s.y
            if (Math.abs(dx) > 90 && Math.abs(dx) > Math.abs(dy) * 1.5) goNextBySwipe(dx)
          }}
        >
          {!badgeInNav && badges}
          <h2 className="sr-only">{ui.facts}</h2>
          <ul className="facts-list flex flex-col gap-2" data-testid="facts">
            {content.facts.map((fact, i) => (
              <li key={i}>
                <button
                  type="button"
                  data-testid={`fact-${i}`}
                  data-suggested={suggestedFact === i ? 'yes' : 'no'}
                  onClick={() => {
                    sfx('pop')
                    setHeard((h) => (h.includes(i) ? h : [...h, i]))
                    void say(`planets.${id}.facts.${i}`)
                  }}
                  className={`fact-card btn-pop relative flex w-full items-center gap-3 rounded-3xl border-2 p-3 text-start transition-colors ${
                    heard.includes(i) ? 'border-emerald-300/60 bg-emerald-400/15' : 'border-white/15 bg-white/10'
                  }`}
                >
                  {suggestedFact === i && (
                    <span className="anim-pulse-glow pointer-events-none absolute inset-[-5px] rounded-3xl border-4 border-yellow-300" aria-hidden />
                  )}
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white/15 text-3xl" aria-hidden>
                    {content.factIcons[i]}
                  </span>
                  <span className="fact-text text-lg leading-snug font-bold sm:text-xl">{fact}</span>
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-auto flex items-center justify-between gap-2 pt-2">
            <NavButton id={prev} dir="prev" tour={tour} />
            {badgeInNav && (done ? doneRow : badges)}
            {next ? (
              <NavButton id={next} dir="next" tour={tour} pulse={guiding && done && allFactsHeard} />
            ) : (
              <EndButton pulse={guiding && done && allFactsHeard} />
            )}
          </div>
        </aside>
      </div>
      {plutoBadge && (
        <Celebration title={text.badges.pluto} icon="✨" onClose={() => setPlutoBadge(false)}>
          <div data-testid="pluto-badge-celebration">
            <MissionBadge icon={PLUTO_BADGE.icon} title={text.badges.pluto} earned size={130} />
          </div>
        </Celebration>
      )}
    </div>
  )
}

const PLUTO_BADGE = BADGES.find((b) => b.id === 'pluto')!
