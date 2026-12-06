const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './e2e',
  use: {
    baseURL: 'http://localhost:3000',
    headless: true,
    viewport: { width: 1280, height: 720 },
  },
  webServer: {
    command: 'npm start',
    cwd: 'website',
    port: 3000,
    reuseExistingServer: true,
    timeout: 120 * 1000,
  },
});
