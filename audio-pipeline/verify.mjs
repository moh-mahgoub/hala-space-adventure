/**
 * Automatic listening check (DEVELOPMENT TIME ONLY): an audio-capable Gemini model
 * transcribes each recorded clip and compares it with the script.
 *
 *   npm run audio:verify -- --locale en-US                 # every recorded clip
 *   npm run audio:verify -- --locale de-DE --only a,b      # specific clips
 *
 * Writes audition/out/verify-<locale>.json (git-ignored) and prints the clips that
 * don't match, so they can be redone with `audio:generate -- --only … --force --single`.
 * Sends only the clip audio and its script line. It is a helper, not a substitute for
 * a person listening.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { loadEnv, env } from './lib/env.mjs'
import { manifestPath } from '../src/audio/manifest.ts'

const ROOT = join(import.meta.dirname, '..')
const MODEL = process.env.GEMINI_VERIFY_MODEL || 'gemini-3.5-flash-lite'

function args(argv) {
  const a = { locale: 'ar-EG', only: null, concurrency: 4 }
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--locale') a.locale = argv[++i]
    else if (argv[i] === '--only') a.only = new Set(argv[++i].split(','))
    else if (argv[i] === '--concurrency') a.concurrency = Number(argv[++i])
  }
  return a
}

/** Normalised word sequence for comparison. */
export const words = (t = '') =>
  t
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[’‘`´]/g, "'")
    .replace(/[\u064B-\u0652]/g, '') // Arabic vowel marks
    .replace(/[^\p{L}\p{N}' ]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()

async function check(e) {
  const data = readFileSync(join(ROOT, 'public', e.file)).toString('base64')
  const prompt =
    `Expected script: "${e.text}"\n` +
    'Listen to the recording. Return JSON only: {"transcript": the exact words heard, ' +
    '"matches": true if every word of the script is spoken and nothing is added or cut off (ignore punctuation), ' +
    '"issues": audible glitches, mispronunciations, wrong language or accent, cut-offs, or "none"}'
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': env('GEMINI_API_KEY') },
      body: JSON.stringify({
        contents: [{ parts: [{ inline_data: { mime_type: 'audio/mpeg', data } }, { text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0 },
      }),
    })
    if (res.status === 429 || res.status >= 500) {
      await new Promise((r) => setTimeout(r, 5000 * (attempt + 1)))
      continue
    }
    const j = await res.json()
    if (!res.ok) return { id: e.id, error: j.error?.message ?? String(res.status) }
    try {
      return { id: e.id, ...JSON.parse(j.candidates[0].content.parts[0].text) }
    } catch {
      return { id: e.id, error: 'unparseable answer' }
    }
  }
  return { id: e.id, error: 'rate limited' }
}

async function main() {
  loadEnv(ROOT)
  const a = args(process.argv.slice(2))
  if (!env('GEMINI_API_KEY')) throw new Error('GEMINI_API_KEY is not set')
  const manifest = JSON.parse(readFileSync(join(ROOT, manifestPath(a.locale)), 'utf8'))
  const todo = manifest.filter((e) => e.duration && (!a.only || a.only.has(e.id)))
  const out = []
  let next = 0
  await Promise.all(
    Array.from({ length: a.concurrency }, async () => {
      while (next < todo.length) {
        const e = todo[next++]
        out.push({ text: e.text, ...(await check(e)) })
      }
    }),
  )
  // judge by the words themselves (punctuation, case and apostrophe styles ignored);
  // the model's own remarks are kept in the JSON for a person to skim
  const bad = out.filter((r) => r.error || words(r.transcript) !== words(r.text))
  mkdirSync(join(ROOT, 'audition/out'), { recursive: true })
  writeFileSync(join(ROOT, `audition/out/verify-${a.locale}.json`), JSON.stringify(out, null, 1))
  console.log(`[${a.locale}] checked ${out.length}; flagged ${bad.length}`)
  for (const r of bad) console.log(`  ⚑ ${r.id}: ${r.error ?? 'words differ'}\n     heard: ${r.transcript ?? '—'}\n     text:  ${r.text}`)
}

main().catch((e) => {
  console.error(e.message)
  process.exit(1)
})
