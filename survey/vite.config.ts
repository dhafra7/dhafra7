import { readFileSync } from 'node:fs'
import type { Plugin } from 'vite'
import { defineConfig } from 'vitest/config'

const { version } = JSON.parse(readFileSync('package.json', 'utf8')) as { version: string }

/** Preloads both scripts' fonts, since every page shows both. */
const preloadFonts = (): Plugin => ({
  name: 'preload-fonts',
  transformIndexHtml: {
    order: 'post',
    handler(_html, { bundle }) {
      if (!bundle) return []
      const named = (part: string) => Object.keys(bundle).find((file) => file.includes(part) && file.endsWith('.woff2'))
      const latin = named('alexandria-latin-wght')
      const arabic = named('alexandria-arabic-wght')
      if (!latin || !arabic) return []
      return [
        {
          tag: 'script',
          injectTo: 'head',
          children: `;${JSON.stringify([latin, arabic])}.forEach(function(f){var l=document.createElement('link');l.rel='preload';l.as='font';l.type='font/woff2';l.crossOrigin='anonymous';l.href='./'+f;document.head.appendChild(l)})`,
        },
      ]
    },
  },
})

export default defineConfig({
  // Relative, so one build works at dhafra7.com/survey/ and behind a proxy.
  base: './',
  define: { __APP_VERSION__: JSON.stringify(version) },
  oxc: { jsx: { runtime: 'automatic', importSource: 'preact' } },
  plugins: [preloadFonts()],
  build: {
    target: 'es2019',
    // Vite's default, written out: following `target` would turn logical properties into left/right.
    cssTarget: ['chrome111', 'edge111', 'firefox114', 'safari16.4', 'ios16.4'],
    // Laid out as the site serves it.
    outDir: 'dist/survey',
    assetsInlineLimit: 0,
  },
  test: { include: ['tests/unit/**/*.test.ts'] },
})
