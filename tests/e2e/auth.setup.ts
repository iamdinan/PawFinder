import { expect, test as setup } from "@playwright/test";

import { fakeImageKit } from "./fake-imagekit";

const authFile = "playwright/.auth/user.json";

// Signs up a brand-new user and saves the logged-in session so every E2E test
// starts signed in without signing up again (keeps us under auth rate limits).
setup("sign up a test user", async ({ page }) => {
  const runId = Date.now();
  const name = `E2E User ${runId}`;

  // Sign-up lands on the home page, which may show old E2E posts' images.
  await fakeImageKit(page);

  await page.goto("/sign-up");
  await page.getByLabel("Name").fill(name);
  await page.getByLabel("Email").fill(`e2e-${runId}@example.com`);
  await page.getByLabel("Password").fill("e2e-password-123");
  // Scope to the form: the header also has a "Sign up" button-link.
  await page
    .locator("form")
    .getByRole("button", { name: "Sign Up" })
    .click();

  await expect(page).toHaveURL("/home");
  // Signed in: the header shows the account menu instead of Sign in / Sign up.
  await expect(
    page.getByRole("button", { name: "Open account menu" })
  ).toBeVisible();

  await page.context().storageState({ path: authFile });
});
