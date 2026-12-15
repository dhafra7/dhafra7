import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, normalize } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import viteConfig from '../../vite.config'

const work = mkdtempSync(join(tmpdir(), 'survey-release-'))
afterAll(() => rmSync(work, { recursive: true, force: true }))

const assetText = (root: string, extension: string) =>
  readdirSync(join(root, 'assets'))
    .filter((file) => file.endsWith(extension))
    .map((file) => readFileSync(join(root, 'assets', file), 'utf8'))
    .join('\n')

describe('the production bundle', () => {
  const production = join(work, 'production')
  beforeAll(() => {
    execFileSync(process.execPath, ['node_modules/vite/bin/vite.js', 'build', '--outDir', production, '--emptyOutDir'], {
      env: { ...process.env, NODE_ENV: 'production', VITE_SURVEY_CLOSED: 'false' },
      stdio: 'pipe',
    })
  }, 60_000)

  it('parses on older phones, and keeps the logical properties the right-to-left layout depends on', () => {
    expect(assetText(production, '.js')).not.toMatch(/&&=|\|\|=|\?\?=/)
    const css = assetText(production, '.css')
    expect(css).toContain('inset-inline')
    expect(css).toContain('margin-inline-start')
    expect(css).not.toContain(':lang(')
  })

  it('loads everything relative to the page, so it works under /survey/ and behind a proxy', () => {
    const html = readFileSync(join(production, 'index.html'), 'utf8')
    const local = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((match) => match[1]).filter((url) => !/^https?:/.test(url))
    expect(local.length).toBeGreaterThan(0)
    for (const url of local) {
      expect(url.startsWith('/')).toBe(false)
      expect(existsSync(join(production, url))).toBe(true)
    }
    const css = assetText(production, '.css')
    expect(css).toMatch(/url\(\.?\/?alexandria-[^)]+\.woff2\)/)
    expect(css).not.toMatch(/url\(\//)
  })
})

describe('the Vercel project', () => {
  const vercel = JSON.parse(readFileSync('vercel.json', 'utf8')) as {
    outputDirectory: string
    redirects: { source: string; destination: string }[]
  }

  it('serves the build at /survey/, and sends / and /survey there', () => {
    expect(normalize(viteConfig.build!.outDir!)).toBe(join(vercel.outputDirectory, 'survey'))
    for (const source of ['/', '/survey']) {
      expect(vercel.redirects.find((redirect) => redirect.source === source)?.destination).toBe('/survey/')
    }
  })
})
