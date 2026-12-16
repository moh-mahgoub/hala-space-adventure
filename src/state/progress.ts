import { ALL_BODY_IDS, PLANET_IDS, isBodyId, type BodyId } from '../data/planets'
import { createPersistedStore, useStore } from './store'
import { pack } from '../i18n'

/**
 * Learning progress. Stars are a finite set of achievements (each earned once),
 * so there is no endless reward loop — but everything stays replayable.
 */
export interface Progress {
  visited: BodyId[]
  /** achievement keys, e.g. "visit:earth", "activity:mars", "game:find", "story:sun" */
  stars: string[]
  /** shown the "all 8 planets" celebration already */
  celebratedAll: boolean
}

export const GAME_IDS = ['find', 'order', 'dayNight', 'explorer', 'shadow', 'size'] as const
export type GameId = (typeof GAME_IDS)[number]

export const EMPTY_PROGRESS: Progress = { visited: [], stars: [], celebratedAll: false }

export function sanitizeProgress(raw: Partial<Progress>): Progress {
  const visited = Array.isArray(raw.visited) ? [...new Set(raw.visited.filter(isBodyId))] : []
  const stars = Array.isArray(raw.stars) ? [...new Set(raw.stars.filter((s) => typeof s === 'string'))] : []
  return { visited, stars, celebratedAll: raw.celebratedAll === true }
}

export const progressStore = createPersistedStore<Progress>('progress', EMPTY_PROGRESS, sanitizeProgress)
export const useProgress = () => useStore(progressStore)

/** Award a star once. Returns true if it is new. */
export function awardStar(key: string): boolean {
  if (progressStore.get().stars.includes(key)) return false
  progressStore.set((p) => ({ stars: [...p.stars, key] }))
  return true
}

/** Mark a body as visited (also awards its visit star). Returns true if newly visited. */
export function markVisited(id: BodyId): boolean {
  const p = progressStore.get()
  if (p.visited.includes(id)) return false
  progressStore.set({ visited: [...p.visited, id] })
  awardStar(`visit:${id}`)
  return true
}

export function visitedAllPlanets(p: Progress = progressStore.get()): boolean {
  return PLANET_IDS.every((id) => p.visited.includes(id))
}

export function resetProgress(): void {
  progressStore.replace(EMPTY_PROGRESS)
}

/** Every star that exists in the app, for "X of Y". */
export function allStarKeys(storyChapterIds: string[]): string[] {
  return [
    ...ALL_BODY_IDS.map((id) => `visit:${id}`),
    ...ALL_BODY_IDS.map((id) => `activity:${id}`),
    ...GAME_IDS.map((g) => `game:${g}`),
    ...storyChapterIds.map((c) => `story:${c}`),
  ]
}

export type BadgeId = 'first' | 'sunmoon' | 'explorer' | 'scientist' | 'gamer' | 'story' | 'pluto'

export interface Badge {
  id: BadgeId
  icon: string
  /** in the active language (the id never changes) */
  readonly title: string
  earned: (p: Progress) => boolean
}

const badge = (id: BadgeId, icon: string, earned: (p: Progress) => boolean): Badge => ({
  id,
  icon,
  get title() {
    return pack().text.badges[id]
  },
  earned,
})

export const BADGES: Badge[] = [
  badge('first', '🚀', (p) => p.visited.length > 0),
  badge('sunmoon', '🌞', (p) => p.visited.includes('sun') && p.visited.includes('moon')),
  badge('explorer', '🪐', (p) => visitedAllPlanets(p)),
  badge('scientist', '🔬', (p) => p.stars.filter((s) => s.startsWith('activity:')).length >= 5),
  badge('gamer', '🎮', (p) => GAME_IDS.every((g) => p.stars.includes(`game:${g}`))),
  badge('story', '📖', (p) => p.stars.includes('story:home')),
  /** the secret mission: found the heart on the dwarf planet Pluto */
  badge('pluto', '🤍', (p) => p.stars.includes('activity:pluto')),
]
