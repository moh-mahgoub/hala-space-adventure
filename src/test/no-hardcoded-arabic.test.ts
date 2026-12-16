/**
 * Guard against untranslated text: Arabic may appear only in the Arabic content
 * pack and in data the packs read from. Any other source file that puts Arabic on
 * screen would show it in English and German too (bug: the Solar System title).
 */
import { readFileSync, readdirSync, statSync } from 'node:fs'
import path from 'node:path'

const SRC = path.resolve(__dirname, '..')
const ARABIC = /[؀-ۿ]/
/** where Arabic belongs */
const ALLOWED = [
  /^content\//, // the Arabic pack (script, story, ui, ar-EG/) and the shared catalogue
  /^data\/planets\.ts$/, // nameAr/colorAr, read only by the Arabic pack
  /^i18n\/locales\.ts$/, // the language's own name, «العربية», shown in every language on purpose
  /^test\//,
  /\.test\.tsx?$/,
]

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = path.join(dir, f)
    return statSync(p).isDirectory() ? files(p) : /\.(tsx?|css)$/.test(f) ? [p] : []
  })
}

/** drop comments so documentation may quote Arabic */
const code = (s: string) =>
  s
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:'"`])\/\/.*$/gm, '$1')

it('no Arabic text outside the Arabic content (would leak into English and German)', () => {
  const leaks: string[] = []
  for (const f of files(SRC)) {
    const rel = path.relative(SRC, f).split(path.sep).join('/')
    if (ALLOWED.some((r) => r.test(rel))) continue
    code(readFileSync(f, 'utf8'))
      .split('\n')
      .forEach((line, i) => ARABIC.test(line) && leaks.push(`src/${rel}:${i + 1}: ${line.trim().slice(0, 80)}`))
  }
  expect(leaks).toEqual([])
})
