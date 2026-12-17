/**
 * Audit findings A002-03 / A004-04: every recorded clip, in EVERY language, is
 * addressed by the fingerprint of its actual MP3, and the fingerprint in the
 * manifest must match the file on disk. If a recording is replaced without
 * updating the manifest, this fails — and the release gate stops the deploy.
 */
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import ar from './manifest.json'
import en from './manifest.en-US.json'
import de from './manifest.de-DE.json'
import { clipAddress } from '.'
import { fingerprint, fingerprintProblems } from '../../audio-pipeline/lib/fingerprints.mjs'

type Entry = { id: string; file: string; duration?: number; audioSha?: string; hash: string }
const PUBLIC = resolve(__dirname, '../../public')
const LIBS: [string, Entry[]][] = [
  ['ar-EG', ar as Entry[]],
  ['en-US', en as Entry[]],
  ['de-DE', de as Entry[]],
]

describe.each(LIBS)('content-addressed clips: %s (A002-03, A004-04)', (locale, entries) => {
  it('every clip is recorded and carries the valid fingerprint of its MP3 file', () => {
    expect(entries.length).toBeGreaterThan(300)
    const problems = fingerprintProblems(entries, PUBLIC)
    expect(problems, `${locale}: recordings and manifest disagree — run npm run audio:manifest`).toEqual([])
  })

  it('the fingerprint is of the AUDIO, not of the text (a re-take of the same line still gets a new address)', () => {
    for (const e of entries) expect(e.audioSha, e.id).not.toBe(e.hash)
  })

  it('clip addresses are …/file.mp3?v=<fingerprint>', () => {
    const e = entries.find((x) => x.id === 'home.hello')!
    expect(e.file.startsWith(`audio/${locale}/`)).toBe(true)
    expect(clipAddress(e, '/hala-space-adventure/')).toBe(`/hala-space-adventure/${e.file}?v=${e.audioSha}`)
    // a different recording at the same path = a different address
    expect(clipAddress({ ...e, audioSha: '000000000000' }, '/x/')).not.toBe(clipAddress(e, '/x/'))
  })
})

/** Negative regression tests: the gate really catches a bad library (A004-04). */
describe('fingerprint gate rejects a library that does not match its recordings', () => {
  let dir: string
  const sample = (en as Entry[]).find((e) => e.id === 'home.hello')!
  const other = (en as Entry[]).find((e) => e.id === 'start.welcome')!
  const place = (from: Entry, as: Entry) => {
    const to = join(dir, as.file)
    mkdirSync(dirname(to), { recursive: true })
    copyFileSync(join(PUBLIC, from.file), to)
  }
  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'hala-fp-'))
    place(sample, sample)
  })
  afterEach(() => rmSync(dir, { recursive: true, force: true }))

  it('accepts the untouched recording', () => {
    expect(fingerprintProblems([sample], dir)).toEqual([])
  })

  it('a recording replaced by another take, manifest not updated → fails', () => {
    place(other, sample) // same path, different audio
    expect(fingerprintProblems([sample], dir)).toEqual([expect.stringMatching(/^home\.hello: manifest [0-9a-f]{12} ≠ file [0-9a-f]{12}$/)])
  })

  it('a recording changed by a single byte → fails', () => {
    const f = join(dir, sample.file)
    const bytes = readFileSync(f)
    bytes[bytes.length - 1] ^= 1
    writeFileSync(f, bytes)
    expect(fingerprintProblems([sample], dir)).toHaveLength(1)
  })

  it('updating the manifest to the new recording makes it pass again', () => {
    place(other, sample)
    const updated = { ...sample, audioSha: fingerprint(readFileSync(join(dir, sample.file))) }
    expect(fingerprintProblems([updated], dir)).toEqual([])
  })

  it.each([
    ['missing fingerprint', { audioSha: undefined }, /no audioSha/],
    ['malformed fingerprint', { audioSha: 'XYZ' }, /malformed audioSha/],
    ['the text hash used instead', { audioSha: 'not-hex-12ch' }, /malformed audioSha/],
    ['a clip that was never recorded', { duration: undefined }, /not recorded/],
    ['a file that is not published', { file: 'audio/en-US/narrator/welcome/nope.mp3' }, /file missing/],
  ])('%s → fails', (_, patch, message) => {
    expect(fingerprintProblems([{ ...sample, ...patch }], dir)).toEqual([expect.stringMatching(message)])
  })
})
