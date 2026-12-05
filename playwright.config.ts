import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  // E2E steps share one signed-in user and the app's rate limits, so run in order.
  fullyParallel: false,
  retries: process.env.CI ? 1 : 0,
  reporter: "html",
  // Sign-up and Server Actions hit a remote database, so allow more than the 5s default.
  expect: { timeout: 15_000 },
  use: {
    baseURL: "http://localhost:3000",
    trace: "on-first-retry",
  },
  projects: [
    // Browser-less schema tests.
    { name: "validation", testMatch: /validation\.spec\.ts$/ },
    // Signs up a fresh user once and saves the session for the E2E tests.
    {
      name: "setup",
      testDir: "./tests/e2e",
      testMatch: /.*\.setup\.ts$/,
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "e2e",
      testDir: "./tests/e2e",
      testMatch: /.*\.spec\.ts$/,
      dependencies: ["setup"],
      use: {
        ...devices["Desktop Chrome"],
        storageState: "playwright/.auth/user.json",
      },
    },
  ],
  // Build and start the production app before the tests run.
  webServer: {
    command: "npm run build && npm run start",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
