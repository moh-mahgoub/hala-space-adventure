/**
 * Helpers that turn a script id (e.g. `planets.earth.intro`) into spoken text.
 */
import { localName, pack } from '../i18n'

export const DEFAULT_CHILD_NAME = 'حلا'

export type Params = Record<string, string | number>

/** A line ready to be narrated. `id` is used to look up recorded audio. */
export interface Line {
  id?: string
  /** Template text (may contain {name} and other placeholders) */
  template: string
  params?: Params
}

function resolvePath(root: unknown, path: string[]): unknown {
  let cur: unknown = root
  for (const key of path) {
    if (cur == null || typeof cur !== 'object') return undefined
    cur = (cur as Record<string, unknown>)[key]
  }
  return cur
}

/** Look up raw template text by dotted id, in the active language. Warns in dev for typos. */
export function templateFor(id: string): string {
  const { script, story } = pack()
  const parts = id.split('.')
  let value: unknown
  if (parts[0] === 'story') {
    const chapter = story.find((c) => c.id === parts[1])
    const step = chapter?.steps[Number(parts[2])]
    if (step) {
      const sub = parts[3]
      if (!sub) value = step.text
      else if (sub === 'done' && 'done' in step) value = step.done
      else if (sub.startsWith('reply') && step.type === 'choice') value = step.options[Number(sub.slice(5))]?.reply
    }
  } else {
    value = resolvePath(script, parts)
  }
  if (typeof value !== 'string') {
    if (import.meta.env.DEV) console.warn(`[narration] missing line: ${id}`)
    return ''
  }
  return value
}

export function line(id: string, params?: Params): Line {
  return { id, template: templateFor(id), params }
}

/**
 * Fill `{name}` and other placeholders. The default name is written the way the
 * active language writes it (حلا / Hala); a filled-in word that starts a
 * sentence gets a capital letter (“the Sun …” → “The Sun …”).
 */
export function fill(template: string, childName: string, params: Params = {}): string {
  const all: Params = { name: localName(childName || DEFAULT_CHILD_NAME), ...params }
  return template.replace(/\{(\w+)\}/g, (m, key: string, offset: number) => {
    if (!(key in all)) return m
    const v = String(all[key])
    const startsSentence = offset === 0 || /[.!?…]\s+$/.test(template.slice(0, offset))
    return startsSentence ? v.charAt(0).toUpperCase() + v.slice(1) : v
  })
}

/** True if the template only uses {name} (or nothing) — safe for a single recording. */
export function isStaticTemplate(template: string): boolean {
  const keys = [...template.matchAll(/\{(\w+)\}/g)].map((m) => m[1])
  return keys.every((k) => k === 'name')
}
