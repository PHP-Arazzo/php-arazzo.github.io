const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './e2e',
  timeout: 45_000,
  retries: 0,
  use: {
    baseURL: 'http://localhost:3100',
    headless: true,
    viewport: { width: 1280, height: 800 },
  },
  webServer: {
    command: 'npm run serve -- --port 3100 --no-open',
    port: 3100,
    timeout: 60_000,
    reuseExistingServer: false,
  },
});
