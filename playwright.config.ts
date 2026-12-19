import { defineConfig, devices } from '@playwright/test'

const PORT = 4173
const BASE = '/hala-space-adventure/'
/** what WebKit (Safari, iPad) must pass before a release */
export const WEBKIT_SPECS = ['app.spec.ts', 'audio.spec.ts', 'audio-locales.spec.ts', 'offline-audio.spec.ts', 'i18n.spec.ts', 'i18n-sweep.spec.ts', 'layout.spec.ts', 'settings.spec.ts']

export default defineConfig({
  testDir: './e2e',
  timeout: 45_000,
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list']],
  use: {
    baseURL: `http://localhost:${PORT}${BASE}`,
    trace: 'off',
  },
  webServer: {
    command: `npx vite preview --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}${BASE}`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
  projects: [
    { name: 'ipad-landscape', use: { ...devices['iPad (gen 7) landscape'], browserName: 'chromium' } },
    { name: 'iphone', use: { ...devices['iPhone 13'], browserName: 'chromium' } },
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    // Safari's engine (audit finding A004-01). Hala uses an iPad, so the iPad runs the
    // audio, touch, language and offline checks in WebKit too; the iPhone runs the
    // language and narration checks, both run the layout checks in all three languages
    // (audit A005-01). Part of the release gate (deploy.yml).
    { name: 'webkit-ipad', testMatch: WEBKIT_SPECS, use: { ...devices['iPad (gen 7) landscape'], browserName: 'webkit' } },
    {
      name: 'webkit-iphone',
      testMatch: ['i18n.spec.ts', 'audio-locales.spec.ts', 'layout.spec.ts', 'settings.spec.ts', 'zz-diag.spec.ts'],
      use: { ...devices['iPhone 13'], browserName: 'webkit' },
    },
  ],
})
