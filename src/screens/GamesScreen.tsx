import { say } from '../audio'
import { PlanetArt } from '../components/PlanetArt'
import { TopBar } from '../components/TopBar'
import { usePack } from '../i18n'
import { useOnce } from '../hooks'
import { navigate } from '../router'
import { GAME_IDS, useProgress, type GameId } from '../state/progress'
import type { ReactNode } from 'react'

const CARDS: Record<GameId, { art: ReactNode; tone: string }> = {
  find: { art: <span className="text-6xl">🔍</span>, tone: 'from-sky-400/80 to-indigo-700/90' },
  order: { art: <span className="text-6xl">🪐</span>, tone: 'from-violet-400/80 to-purple-800/90' },
  dayNight: { art: <span className="text-6xl">🌗</span>, tone: 'from-amber-400/80 to-orange-700/90' },
  explorer: { art: <span className="text-6xl">🚀</span>, tone: 'from-pink-400/80 to-fuchsia-800/90' },
  shadow: { art: <div className="w-16"><PlanetArt id="saturn" silhouette /></div>, tone: 'from-slate-400/80 to-slate-700/90' },
  size: { art: <span className="text-6xl">🐘</span>, tone: 'from-emerald-400/80 to-teal-800/90' },
}

export function GamesScreen() {
  const progress = useProgress()
  const { script, ui, text } = usePack()
  useOnce(() => void say('games.hub'))
  return (
    <div className="screen" data-testid="games-screen">
      <TopBar title={ui.games} onReplay={() => void say('games.hub')} />
      {/* scrolls only when the cards (7rem minimum) do not fit; the bottom padding (room for
          the caption) scrolls into view with them */}
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto pt-3 pb-caption">
        <div className="mx-auto grid min-h-[22.5rem] w-full max-w-5xl flex-1 auto-rows-[minmax(7rem,1fr)] grid-cols-2 gap-3 sm:min-h-[23.5rem] sm:gap-5 lg:min-h-[15.25rem] lg:grid-cols-3">
          {GAME_IDS.map((id) => {
            const earned = progress.stars.includes(`game:${id}`)
            return (
              <button
                key={id}
                type="button"
                data-testid={`game-card-${id}`}
                aria-label={script.games.names[id]}
                onClick={() => navigate({ name: 'game', id })}
                className={`btn-pop relative flex min-h-28 flex-col overflow-hidden items-center justify-center gap-2 rounded-[2rem] border-4 border-white/20 bg-gradient-to-b p-3 shadow-2xl ${CARDS[id].tone}`}
              >
                {CARDS[id].art}
                <span className="text-2xl font-extrabold text-shadow sm:text-3xl">{script.games.names[id]}</span>
                {earned && (
                  <span className="absolute top-2 end-3 text-3xl" aria-label={text.games.earnedStar}>
                    ⭐
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
