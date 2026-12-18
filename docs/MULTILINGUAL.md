# Multilingual expansion — design notes and audit handoff

**Baseline:** `main` @ `df806600269a4d301f588d0b2f21f3d684d776a7` (Arabic-only release).
**Branch:** `claude/pensive-dijkstra-6w2jg7`. Same repository, same GitHub Pages URL, same deploy workflow and release gate.

## What changed

| Area | Files | Notes |
|---|---|---|
| Locale core | `src/i18n/locales.ts`, `localeStore.ts`, `index.ts`, `types.ts` | `ar-EG` (default, RTL), `en-US`, `de-DE` (LTR). Stored under `hala-space:locale`; invalid/corrupt → Arabic; never reads `navigator.language`; reset removes the key. |
| Content packs | `src/content/ar-EG/`, `en-US/`, `de-DE/` | Arabic pack re-exports the existing `script.ts`/`story.ts`/`ui.ts` unchanged, plus `text.ts` (component strings moved out of components verbatim). `Localized<T>` forces identical keys/tuples. |
| Translator | `src/components/SpaceTranslator.tsx` | Corner control on Start and Home; three planets; stops narration → switches → `translate` sfx → Zizo greeting (`zizo.translator`). Same language = no greeting. Escape/outside tap closes; focus returns to the trigger; respects reduced motion and mute. Also in Parent settings → Language (the panel stays open; the Arabic chip is the way back to the default). |
| Direction | `App.tsx`, `index.css`, components | `dir`/`lang` on `<html>` and the app root; physical `left/right` replaced with logical `start/end` where layout depends on reading direction; arrow icons flip with `.dir-flip`. Scientific art (orbits, planet order, diagrams) is never mirrored. |
| Audio runtime | `src/audio/index.ts`, `manifest.ts` | Per-locale libraries; en/de manifests are lazy chunks; a locale change stops the narrator. Clip paths are per locale, so SW cache keys never collide. |
| Pipeline | `audio-pipeline/*` | `--locale` on generate/manifest; per-locale voice + direction tables; checkpoint after every take; hard stop on daily quota; `audio:status`. Arabic hashes are byte-identical to the baseline (verified: 375/375 unchanged, +1 new clip). |

Only **one new Arabic line** was added: `zizo.translator` («بيب بيب! زيزو بيتكلم مصري!»). No existing Arabic text, recording or hash changed.

## Tests

- `src/test/i18n.test.tsx` — locale default/persistence/corruption/reset; pack parity (structure, story steps, choices, icons, effects), no empty or Arabic text in en/de, placeholder parity, “Hala”/“حلا” spelling, dwarf planet wording, per-locale clip catalogue; translator behaviour (open, mark current, Escape, switch en/de/ar, greeting, no repeat greeting, narration stopped, progress kept, remembered choice).
- `src/audio/library.test.ts` — release gate per language + manifest-in-sync + id parity across languages.
- `e2e/i18n.spec.ts` — real browser on iPad landscape, iPhone, desktop: Arabic first even with a German browser, English LTR + reload persistence, German layout without horizontal overflow, back to Arabic RTL mid-adventure, keyboard operation.

## Privacy

No new network requests at runtime besides same-origin manifest chunks and clips. No analytics, accounts, or third-party calls. Voice generation (development time only) sends only the line text and voice direction; no names other than “Hala”, no photos, no device data.

## Not verified here

- Physical devices (iPad/iPhone Safari) — only Playwright emulation.
- Listening by a person: every clip was checked automatically (`npm run audio:verify`, an audio model transcribes each clip and compares the words), and faulty takes were re-recorded, but a parent should still listen to a sample in each language.

## Narration status

| Language | Clips | Size | Voices |
|---|---|---|---|
| ar-EG | 376/376 (375 unchanged + `zizo.translator`) | 13 MB | Sulafat / Puck |
| en-US | 376/376 | 15 MB | Sulafat / Puck, General American direction |
| de-DE | 376/376 | 15 MB | Sulafat / Puck, Hochdeutsch direction |

Generation cost ≈ $2.90 at Gemini list prices across all runs (daily limit: 100 requests per project per model, so it was spread over two days). Transcript check: every clip's words match its script, apart from accepted spelling-only differences (“nochmal”/“noch mal”, numerals read as digits, hyphenation).
