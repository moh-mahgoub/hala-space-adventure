// Release-gate check for audit finding A004-04: every recorded clip, in every language,
// must carry `audioSha` = the first 12 hex digits of SHA-256 of its MP3 bytes, and that
// value must match the file that will actually be published. Replacing a recording
// without updating the manifest (npm run audio:manifest) is reported here.
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'

export const AUDIO_SHA = /^[0-9a-f]{12}$/

/** Fingerprint of a recording's bytes (same formula as audioDigest in build-manifest.mjs). */
export const fingerprint = (bytes) => createHash('sha256').update(bytes).digest('hex').slice(0, 12)

/**
 * Problems with a manifest's fingerprints, as readable lines (empty = all good).
 * @param {{ id: string, file: string, duration?: number, audioSha?: string }[]} entries
 * @param {string} publicDir the folder clips are served from (…/public)
 */
export function fingerprintProblems(entries, publicDir) {
  const out = []
  for (const e of entries) {
    if (!e.duration) {
      out.push(`${e.id}: not recorded`)
      continue
    }
    if (!e.audioSha) {
      out.push(`${e.id}: no audioSha`)
      continue
    }
    if (!AUDIO_SHA.test(e.audioSha)) {
      out.push(`${e.id}: malformed audioSha "${e.audioSha}"`)
      continue
    }
    const file = path.join(publicDir, e.file)
    if (!existsSync(file)) {
      out.push(`${e.id}: file missing (${e.file})`)
      continue
    }
    const actual = fingerprint(readFileSync(file))
    if (actual !== e.audioSha) out.push(`${e.id}: manifest ${e.audioSha} ≠ file ${actual}`)
  }
  return out
}
