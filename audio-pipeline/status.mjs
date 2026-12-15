/**
 * Read-only report: how much of each language's narration library is recorded.
 *   npm run audio:status
 * Reads the committed manifests only — never calls a voice service.
 */
import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { LOCALES } from './build-manifest.mjs'
import { manifestPath } from '../src/audio/manifest.ts'

const ROOT = join(import.meta.dirname, '..')
for (const locale of LOCALES) {
  const p = join(ROOT, manifestPath(locale))
  if (!existsSync(p)) {
    console.log(`${locale}: no manifest (run npm run audio:manifest)`)
    continue
  }
  const m = JSON.parse(readFileSync(p, 'utf8'))
  const missing = m.filter((e) => !e.duration)
  const byS = (s) => missing.filter((e) => e.speaker === s).length
  console.log(
    `${locale.padEnd(6)} ${String(m.length - missing.length).padStart(4)}/${m.length} recorded` +
      (missing.length ? `  — missing ${missing.length} (narrator ${byS('narrator')}, zizo ${byS('zizo')})` : '  ✓ complete'),
  )
}
