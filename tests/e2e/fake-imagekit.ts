import type { Page } from "@playwright/test";

// A 1x1 transparent PNG, used as the "uploaded" photo and as every image the
// browser is shown, so no real image file or ImageKit request is needed.
export const tinyPng = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=",
  "base64"
);

// Call before visiting any page. page.route() only applies to this one tab.
export async function fakeImageKit(page: Page) {
  // Fake the browser -> ImageKit upload so tests never touch the real account.
  await page.route("https://upload.imagekit.io/**", (route) =>
    route.fulfill({
      json: {
        fileId: "e2e-file-id",
        name: "e2e.png",
        url: "https://ik.imagekit.io/e2e/pawfinder/e2e.png",
      },
    })
  );

  // Serve next/image requests directly, so the server never fetches from
  // ImageKit (e.g. old E2E posts with the fake URL on the home page).
  await page.route("**/_next/image**", (route) =>
    route.fulfill({ contentType: "image/png", body: tinyPng })
  );
}
