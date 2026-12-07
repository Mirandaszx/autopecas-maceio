import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './testes',
  fullyParallel: true,
  reporter: 'list',
  use: { baseURL: 'http://localhost:5174' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'npm run dev -- --port 5174 --strictPort',
    url: 'http://localhost:5174',
    reuseExistingServer: true,
  },
})
