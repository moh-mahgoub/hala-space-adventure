/**
 * Release gate: in EVERY language, every clip in the manifest must be recorded and
 * present in public/ before the site is deployed. (Fails while a library is incomplete.)
 */
import { existsSync, statSync } from 'node:fs'
import path from 'node:path'
import ar from './manifest.json'
import en from './manifest.en-US.json'
import de from './manifest.de-DE.json'
import { buildManifest } from '../../audio-pipeline/build-manifest.mjs'

type Entry = { id: string; file: string; duration?: number; speaker: string; hash: string }
const root = path.resolve(__dirname, '../..')
const LIBS: [string, Entry[]][] = [
  ['ar-EG', ar as Entry[]],
  ['en-US', en as Entry[]],
  ['de-DE', de as Entry[]],
]

describe.each(LIBS)('narration library %s', (locale, entries) => {
  it(`has a recording for every clip, served under audio/${locale}/`, () => {
    const missing = entries.filter((e) => !e.duration || !existsSync(path.join(root, 'public', e.file))).map((e) => e.id)
    expect(missing, `missing ${locale} recordings (${missing.length}): ${missing.slice(0, 10).join(', ')}`).toEqual([])
    for (const e of entries) expect(e.file.startsWith(`audio/${locale}/`)).toBe(true)
  })

  it('recordings are real audio of a sensible length and size', () => {
    for (const e of entries.filter((x) => x.duration)) {
      const size = statSync(path.join(root, 'public', e.file)).size
      expect(size, e.id).toBeGreaterThan(2_000)
      expect(size, e.id).toBeLessThan(400_000)
      expect(e.duration!, e.id).toBeGreaterThan(0.4)
      expect(e.duration!, e.id).toBeLessThan(40)
    }
  })

  it('both voices are in the library', () => {
    expect(new Set(entries.map((e) => e.speaker))).toEqual(new Set(['narrator', 'zizo']))
  })

  it('the committed manifest matches the current script (no stale or missing ids, same text hashes)', () => {
    const fresh = buildManifest(locale) as Entry[]
    expect(entries.map((e) => e.id).sort()).toEqual(fresh.map((e) => e.id).sort())
    const hash = new Map(fresh.map((e) => [e.id, e.hash]))
    const stale = entries.filter((e) => hash.get(e.id) !== e.hash).map((e) => e.id)
    expect(stale, 'run npm run audio:manifest').toEqual([])
  })
})

it('every language has exactly the same clip ids (parity)', () => {
  const ids = LIBS.map(([, e]) => e.map((x) => x.id).sort().join('|'))
  expect(new Set(ids).size).toBe(1)
})
