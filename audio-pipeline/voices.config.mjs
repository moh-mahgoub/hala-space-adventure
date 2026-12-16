// APPROVED VOICES (Stage A decision). Changing anything here changes every clip's
// hash, so the next `npm run audio:generate` regenerates the affected clips.
export const VOICES = {
  narrator: {
    provider: 'gemini',
    model: 'gemini-3.1-flash-tts-preview',
    voice: 'Sulafat',
    fx: 'none',
  },
  zizo: {
    provider: 'gemini',
    model: 'gemini-3.1-flash-tts-preview',
    voice: 'Puck',
    fx: 'zizo-light',
  },
}

/**
 * Voices per language. The same two Gemini voices keep the characters
 * recognisable across languages (Gemini voices are multilingual); Arabic is the
 * approved set above, untouched. Change a language's entry only if that
 * language's evaluation shows a real problem.
 */
export const VOICES_BY_LOCALE = {
  'ar-EG': VOICES,
  'en-US': VOICES,
  'de-DE': VOICES,
}

export function voicesFor(locale = 'ar-EG') {
  const v = VOICES_BY_LOCALE[locale]
  if (!v) throw new Error(`no voices configured for ${locale}`)
  return v
}
