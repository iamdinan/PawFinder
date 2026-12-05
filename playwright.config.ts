import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  // E2E steps share one signed-in user and the app's rate limits, so run in order.
  fullyParallel: false,
  retries: process.env.CI ? 1 : 0,
  reporter: "html",
  use: {
    baseURL: "http://localhost:3000",
    trace: "on-first-retry",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  // Build and start the production app before the tests run.
  webServer: {
    command: "npm run build && npm run start",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
