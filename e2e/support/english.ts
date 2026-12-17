import { enPack } from '../../src/content/en-US'
import { dePack } from '../../src/content/de-DE'

/**
 * Audit finding A004-03: what English left on a German screen looks like.
 *
 * 1. Any English on-screen string from the English content pack that German writes
 *    differently (so «Saturn», «Mars», «Zizo», «Zoom» — the same in both — are allowed).
 *    Templates are split at their {placeholders}; fragments of 8+ characters are matched
 *    inside longer text, shorter strings only as a whole text.
 * 2. Common English words that no German UI text uses.
 * Elements marked with an English lang attribute (the language's own name «English»)
 * are the legitimate exception, as for Arabic.
 */
const KEEP = new Set(['id', 'icon', 'type', 'effect', 'speaker', 'backdrop', 'body'])
function strings(v: unknown, out: string[] = [], key = ''): string[] {
  if (typeof v === 'string') !KEEP.has(key) && out.push(v)
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) strings(x, out, Array.isArray(v) ? key : k)
  return out
}
const pack = (p: typeof enPack) => ['script', 'ui', 'text', 'story', 'bodies'].flatMap((k) => strings(p[k as keyof typeof p]))
const german = new Set(pack(dePack).map((s) => s.trim()))
const germanText = [...german].join('\n')

const WHOLE = new Set<string>()
const FRAGMENTS = new Set<string>()
for (const s of pack(enPack)) {
  const t = s.trim()
  if (!/[A-Za-z]{2}/.test(t) || german.has(t)) continue
  for (const part of t.split(/\{\w+\}/).map((x) => x.trim())) {
    if (!/[A-Za-z]{3}/.test(part) || germanText.includes(part)) continue
    if (part.length >= 8) FRAGMENTS.add(part)
    else if (part === t) WHOLE.add(part)
  }
}

export const ENGLISH = { whole: [...WHOLE], fragments: [...FRAGMENTS] }
/** whole English words never used in the German UI */
export const ENGLISH_WORDS =
  '\\b(the|and|you|your|you’re|tap|close|open|back|next|play|again|great|well done|try|sound|settings|loading|please|let’s|yes|no)\\b'
