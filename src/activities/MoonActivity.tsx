import { useRef, useState } from 'react'
import { narrator, say, sfx } from '../audio'
import { AstronautCharacter } from '../components/character/AstronautCharacter'
import { react } from '../profile/reactions'
import { PlanetArt } from '../components/PlanetArt'
import { pack } from '../i18n'
import { fill } from '../content/lines'
import { settingsStore } from '../state/settings'
import { Stage, type ActivityProps } from './common'

const TAU = Math.PI * 2

/** Drag the Moon all the way around the Earth (or use the buttons). */
export function MoonActivity({ onDone }: ActivityProps) {
  const [angle, setAngle] = useState(-Math.PI / 2)
  const [travel, setTravel] = useState(0)
  const svg = useRef<SVGSVGElement>(null)
  const dragging = useRef(false)
  const half = useRef(false)
  const done = useRef(false)
  const [landed, setLanded] = useState(false)

  const advance = (next: number) => {
    let d = next - angle
    while (d > Math.PI) d -= TAU
    while (d < -Math.PI) d += TAU
    const t = travel + Math.abs(d)
    setAngle(next)
    setTravel(t)
    if (!half.current && t > Math.PI) {
      half.current = true
      void say('planets.moon.activity.steps.0')
    }
    if (!done.current && t >= TAU * 0.95) {
      done.current = true
      setLanded(true)
      sfx('success')
      // she lands and plants a little flag, then the mission completes
      void narrator.say(react('moonFlag')).then(() => onDone())
    }
  }

  const fromPointer = (e: React.PointerEvent) => {
    const el = svg.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const x = e.clientX - (r.left + r.width / 2)
    const y = e.clientY - (r.top + r.height / 2)
    advance(Math.atan2(y, x))
  }

  const R = 70
  const mx = Math.cos(angle) * R
  const my = Math.sin(angle) * R
  const progress = Math.min(1, travel / TAU)
  const circ = TAU * R

  return (
    <Stage>
      <div className="flex h-full w-full flex-col items-center justify-center gap-2">
        <svg
          ref={svg}
          viewBox="-100 -100 200 200"
          className="aspect-square touch-none"
          style={{ width: 'min(78%, 64vh, var(--art-cap, 100vh))' }}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId)
            dragging.current = true
            fromPointer(e)
          }}
          onPointerMove={(e) => dragging.current && fromPointer(e)}
          onPointerUp={() => (dragging.current = false)}
          onPointerCancel={() => (dragging.current = false)}
          data-testid="moon-orbit"
          aria-label={pack().text.activities.moonOrbit}
          role="img"
        >
          <circle r={R} fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth={2} strokeDasharray="3 5" />
          <circle
            r={R}
            fill="none"
            stroke="#ffe066"
            strokeWidth={5}
            strokeLinecap="round"
            strokeDasharray={`${circ * progress} ${circ}`}
            transform="rotate(-90)"
            opacity={0.85}
          />
          <g transform="translate(-26 -26)">
            <PlanetArt id="earth" size={52} spin />
          </g>
          <g transform={`translate(${mx - 16} ${my - 16})`} style={{ cursor: 'grab' }}>
            <circle cx={16} cy={16} r={26} fill="transparent" />
            {travel < 0.1 && (
              <circle cx={16} cy={16} r={22} fill="none" stroke="#ffe066" strokeWidth={3} className="anim-twinkle" />
            )}
            <PlanetArt id="moon" size={32} />
          </g>
        </svg>
        <div className="flex gap-6">
          <button
            type="button"
            aria-label={pack().text.activities.moonDrag}
            data-testid="moon-step"
            className="btn-pop glass h-16 rounded-full px-6 text-2xl font-bold"
            onClick={() => {
              sfx('tap')
              advance(angle + TAU / 8)
            }}
          >
            🌙 ↻
          </button>
        </div>
      </div>
      {landed && (
        <div className="anim-fade absolute inset-x-0 bottom-0 h-[46%] overflow-hidden" data-testid="moon-landing" aria-label={fill(pack().text.activities.moonFlag, settingsStore.get().childName)} role="img">
          {/* the Moon's surface */}
          <div className="absolute -bottom-[60%] left-1/2 aspect-square w-[130%] -translate-x-1/2">
            <PlanetArt id="moon" />
          </div>
          <div className="absolute bottom-[18%] left-1/2 -translate-x-1/2" style={{ animation: 'flag-plant 1s ease-out both' }}>
            <AstronautCharacter size={110} pose="flag" />
          </div>
        </div>
      )}
    </Stage>
  )
}
