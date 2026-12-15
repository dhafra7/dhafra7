import { defineConfig } from '@playwright/test'

/** Set per worktree, so parallel runs don't share ports. */
const base = Number(process.env.E2E_PORT_BASE ?? 4599)

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 45_000,
  fullyParallel: true,
  workers: process.env.CI ? 3 : undefined,
  reporter: 'line',
  use: { baseURL: `http://localhost:${base}` },
  webServer: [
    {
      command: `VITE_SURVEY_CLOSED=false VITE_SUBMIT_URL=http://127.0.0.1:${base + 1}/exec npx vite build --outDir dist-e2e --emptyOutDir && npx vite preview --outDir dist-e2e --port ${base} --strictPort`,
      url: `http://localhost:${base}`,
      reuseExistingServer: false,
      timeout: 60_000,
    },
    {
      command: 'npx tsx tests/redirect-server.ts',
      url: `http://127.0.0.1:${base + 1}/rows`,
      reuseExistingServer: false,
      timeout: 20_000,
    },
  ],
  projects: [
    { name: 'chromium', use: { browserName: 'chromium', viewport: { width: 1280, height: 800 } } },
    { name: 'phone-webkit', use: { browserName: 'webkit', viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } },
  ],
})
