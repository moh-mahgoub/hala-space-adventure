/**
 * The chosen language, remembered on this device (localStorage `hala-space:locale`)
 * through the same persisted-store mechanism as the other settings.
 * Missing, unknown or corrupted values always fall back to Arabic.
 */
import { createPersistedStore, useStore } from '../state/store'
import { removeKey } from '../state/storage'
import { DEFAULT_LOCALE, LOCALE_META, isLocale, type Locale } from './locales'

export interface LocaleState {
  locale: Locale
}

export const sanitizeLocale = (raw: Partial<LocaleState> | null | undefined): LocaleState => ({
  locale: raw && isLocale(raw.locale) ? raw.locale : DEFAULT_LOCALE,
})

export const localeStore = createPersistedStore<LocaleState>('locale', { locale: DEFAULT_LOCALE }, sanitizeLocale)

export const getLocale = (): Locale => localeStore.get().locale
export const useLocale = (): Locale => useStore(localeStore).locale

export function setLocale(locale: Locale): void {
  if (!isLocale(locale) || locale === getLocale()) return
  localeStore.set({ locale })
}

/** Forget the choice: back to the Arabic default. */
export function resetLocale(): void {
  localeStore.replace({ locale: DEFAULT_LOCALE })
  removeKey('locale')
}

/** Keep <html lang/dir> in step with the language (screen readers, text direction). */
export function applyDocumentLocale(locale: Locale = getLocale()): void {
  if (typeof document === 'undefined') return
  const m = LOCALE_META[locale]
  document.documentElement.lang = m.lang
  document.documentElement.dir = m.dir
}
