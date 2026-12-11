import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : [['list']],
  use: {
    baseURL: 'http://127.0.0.1:4188',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    // E2E は日本語 UI を前提にしている。ブラウザ既定の言語（en-US）で
    // 英語表示に切り替わらないよう、ロケールを固定する。
    locale: 'ja-JP',
  },
  webServer: {
    command: 'npx vite --port 4188 --strictPort --host 127.0.0.1',
    url: 'http://127.0.0.1:4188',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
  projects: [
    {
      name: 'desktop',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 900 },
      },
    },
  ],
});
