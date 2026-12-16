/** Types for the parts of build-manifest.mjs used by the test suite. */
export interface ManifestEntry {
  id: string
  speaker: 'narrator' | 'zizo'
  category: string
  text: string
  emotion?: string
  file: string
  hash: string
  duration?: number
  audioSha?: string
}
export const LOCALES: readonly string[]
export function buildManifest(locale?: string): ManifestEntry[]
