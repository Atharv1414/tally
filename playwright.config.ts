import { defineConfig, devices } from '@playwright/test'

const base = process.env.BASE_PATH || '/'

export default defineConfig({
  testDir: 'e2e',
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  use: { channel: process.env.PW_CHANNEL, baseURL: `http://localhost:4173${base}`, trace: 'retain-on-failure' },
  webServer: { command: 'npm run build && npx vite preview --port 4173 --strictPort', port: 4173, reuseExistingServer: false, timeout: 120000 },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'phone', use: { ...devices['Pixel 7'] } },
  ],
})
