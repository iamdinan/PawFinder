import { expect, test } from "@playwright/test";

import { fakeImageKit, tinyPng } from "./fake-imagekit";

test.beforeEach(async ({ page }) => {
  await fakeImageKit(page);
});

test("create a post, see it on the home page, and comment on it", async ({
  page,
}) => {
  const petName = `E2E Buddy ${Date.now()}`;
  const comment = `Spotted near the bakery at ${Date.now()}`;

  // 1. Fill in the report form (species defaults to Dog).
  await page.goto("/posts/new");
  await page.getByLabel("Pet Name").fill(petName);
  await page
    .getByLabel("Last Seen Date")
    .fill(new Date().toLocaleDateString("en-CA"));
  await page.getByLabel("Last Seen Location").fill("Central Park");
  await page.getByLabel("Description").fill("Brown labrador, red collar.");
  await page.getByLabel("Contact Name").fill("E2E Tester");
  await page.getByLabel("Contact Phone (10 digits)").fill("0712345678");

  // 2. "Upload" the photo and wait for the preview.
  await page.getByLabel("Pet Photo").setInputFiles({
    name: "e2e.png",
    mimeType: "image/png",
    buffer: tinyPng,
  });
  await expect(page.getByAltText("Uploaded pet photo preview")).toBeVisible();

  // 3. Submit and land on the new post's page.
  await page.getByRole("button", { name: "Post Missing Pet" }).click();
  await expect(page).toHaveURL(/\/posts\/[0-9a-f-]{36}$/);
  await expect(page.getByRole("heading", { name: petName })).toBeVisible();
  const postUrl = page.url();

  // 4. The post shows up on the home page.
  await page.goto("/home");
  await expect(page.getByText(petName)).toBeVisible();

  // 5. Add a comment and see it on the post.
  await page.goto(postUrl);
  await page.getByLabel("Comment", { exact: true }).fill(comment);
  await page.getByRole("button", { name: "Post Comment" }).click();
  await expect(page.getByText(comment)).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Sightings & Comments (1)" })
  ).toBeVisible();
});
