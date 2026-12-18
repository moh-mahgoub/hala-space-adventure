/**
 * Audit finding A002-01: browser (e2e) tests must pass BEFORE the live site is
 * published, and they must test the exact artifact that gets published.
 * These checks read .github/workflows/deploy.yml so the gate can't be removed
 * by accident without a failing test.
 */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { parse } from 'yaml'

type Step = { name?: string; uses?: string; run?: string; if?: string; with?: Record<string, unknown> }
type Job = { needs?: string | string[]; if?: string; steps: Step[]; outputs?: Record<string, string> }
const wf = parse(readFileSync(resolve(__dirname, '../../.github/workflows/deploy.yml'), 'utf8')) as { jobs: Record<string, Job> }
const { build, e2e, deploy } = wf.jobs
const rehearsal = wf.jobs['release-gate-rehearsal']
const needs = (j: Job) => (Array.isArray(j.needs) ? j.needs : j.needs ? [j.needs] : [])
const runs = (j: Job) => j.steps.map((s) => s.run ?? '').join('\n')
const uses = (j: Job) => j.steps.map((s) => s.uses ?? '')

describe('release gate (A002-01)', () => {
  it('deploy waits for BOTH the unit-tested build and the e2e job', () => {
    expect(needs(deploy)).toEqual(expect.arrayContaining(['build', 'e2e']))
  })

  it('deploy only ever runs for pushes to main (never for PRs or other branches)', () => {
    expect(deploy.if).toContain("github.ref == 'refs/heads/main'")
    expect(deploy.if).toContain("github.event_name != 'pull_request'")
    // no always()/failure() escape hatch that would deploy after a failed e2e
    expect(deploy.if ?? '').not.toMatch(/always\(\)|failure\(\)|cancelled\(\)/)
  })

  it('unit tests run before the site is built and packaged', () => {
    const r = build.steps.map((s) => s.run ?? s.uses ?? '')
    expect(r.indexOf('npm test')).toBeGreaterThanOrEqual(0)
    expect(r.indexOf('npm test')).toBeLessThan(r.indexOf('npm run build'))
    expect(uses(build)).toContain('actions/upload-pages-artifact@v3')
  })

  it('e2e tests the published artifact itself: downloads it, verifies its fingerprint, never rebuilds', () => {
    const dl = e2e.steps.find((s) => s.uses?.startsWith('actions/download-artifact'))
    expect(dl?.with?.name).toBe('github-pages')
    expect(runs(e2e)).not.toMatch(/npm run build|vite build/)
    expect(runs(e2e)).toContain('needs.build.outputs.site-sha256')
    expect(build.outputs?.['site-sha256']).toBeTruthy()
    // the fingerprint check comes before the browser tests
    const names = e2e.steps.map((s) => s.name ?? s.run ?? '')
    const check = names.findIndex((n) => /Check it is the artifact/.test(n))
    const tests = names.findIndex((n) => /End-to-end tests/.test(n))
    expect(check).toBeGreaterThan(-1)
    expect(check).toBeLessThan(tests)
  })

  it('deploy publishes the build job\'s artifact and builds nothing itself', () => {
    expect(uses(deploy)).toContain('actions/deploy-pages@v4')
    expect(runs(deploy)).not.toMatch(/npm (ci|run)|vite build/)
  })

  it('the rehearsal job mirrors deploy\'s dependencies but can never run on main', () => {
    expect(needs(rehearsal).sort()).toEqual(needs(deploy).sort())
    expect(rehearsal.if).toBe("github.ref != 'refs/heads/main'")
    expect(uses(rehearsal).join('')).not.toContain('deploy-pages')
  })

  it('the deliberate-failure switch only works in manual runs on non-main branches', () => {
    const step = e2e.steps.find((s) => /fail on purpose/.test(s.name ?? ''))!
    expect(step.if).toContain("github.event_name == 'workflow_dispatch'")
    expect(step.if).toContain("github.ref != 'refs/heads/main'")
  })
})

describe('Safari/WebKit is part of the release gate (A004-01)', () => {
  const config = readFileSync(resolve(__dirname, '../../playwright.config.ts'), 'utf8')

  it('the e2e job installs WebKit and runs every project (no --project filter that could drop it)', () => {
    expect(runs(e2e)).toMatch(/playwright install --with-deps [^\n]*\bwebkit\b/)
    const step = e2e.steps.find((s) => /End-to-end tests/.test(s.name ?? ''))!
    expect(step.run).toMatch(/playwright test/)
    expect(step.run).not.toMatch(/--project|--grep|--shard/)
  })

  it('an iPad and an iPhone run in WebKit, covering audio, touch, language switching and cached audio', () => {
    expect(config).toMatch(/name: 'webkit-ipad'[^\n]*devices\['iPad[^\n]*browserName: 'webkit'/)
    expect(config).toMatch(/name: 'webkit-iphone'[\s\S]*?devices\['iPhone[^\n]*browserName: 'webkit'/)
    const specs = /WEBKIT_SPECS = \[([^\]]*)\]/.exec(config)![1]
    for (const f of ['app.spec.ts', 'audio.spec.ts', 'audio-locales.spec.ts', 'offline-audio.spec.ts', 'i18n.spec.ts'])
      expect(specs, f).toContain(`'${f}'`)
  })

  it('both WebKit devices run the layout checks (A005-01)', () => {
    const specs = /WEBKIT_SPECS = \[([^\]]*)\]/.exec(config)![1]
    expect(specs).toContain(`'layout.spec.ts'`)
    const iphone = /name: 'webkit-iphone',\s*testMatch: \[([^\]]*)\]/.exec(config)![1]
    expect(iphone).toContain(`'layout.spec.ts'`)
    // and the layout tests do not skip themselves there
    const layout = readFileSync(resolve(__dirname, '../../e2e/layout.spec.ts'), 'utf8')
    expect(layout).toMatch(/LAYOUT_PROJECTS = \[[^\]]*'webkit-iphone'[^\]]*'webkit-ipad'/)
    expect(layout).toMatch(/PHONE_PROJECTS = \[[^\]]*'webkit-iphone'/)
  })
})
