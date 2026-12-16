/**
 * The three supported language experiences. Arabic (Egyptian) is the default
 * for every first visit — the browser language is never used to override it.
 */
export const LOCALES = ['ar-EG', 'en-US', 'de-DE'] as const
export type Locale = (typeof LOCALES)[number]
export const DEFAULT_LOCALE: Locale = 'ar-EG'

export interface LocaleMeta {
  /** BCP 47 tag used for <html lang> */
  lang: string
  dir: 'rtl' | 'ltr'
  /** the language's own name — what the language planet shows */
  nativeName: string
  /** a small cultural marker shown with the name (never the only cue) */
  flag: string
  /** planet colours for Zizo's Space Translator */
  color: string
  glow: string
}

export const LOCALE_META: Record<Locale, LocaleMeta> = {
  'ar-EG': { lang: 'ar-EG', dir: 'rtl', nativeName: 'العربية', flag: '🇪🇬', color: '#2dd4bf', glow: '#5eead4' },
  'en-US': { lang: 'en-US', dir: 'ltr', nativeName: 'English', flag: '🇺🇸', color: '#3b82f6', glow: '#93c5fd' },
  'de-DE': { lang: 'de-DE', dir: 'ltr', nativeName: 'Deutsch', flag: '🇩🇪', color: '#f59e0b', glow: '#fcd34d' },
}

export function isLocale(v: unknown): v is Locale {
  return typeof v === 'string' && (LOCALES as readonly string[]).includes(v)
}
