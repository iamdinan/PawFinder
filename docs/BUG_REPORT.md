# Bug Report Log

Tracks bugs encountered during development, their root cause, and the resolution.

---

## 1. Top-level `await params` blocking static shell in `app/posts/[id]/page.tsx`
- **Symptom:** Awaiting `params` directly in `PetDetailPage` degraded Partial Prerendering performance under `cacheComponents: true`.
- **Cause:** With Next.js 16 Cache Components enabled, awaiting dynamic `params` at the top level of a page blocks the static shell instead of streaming dynamic content.
- **Resolution:** Kept `PetDetailPage` synchronous for the static shell and moved `await params` into an inner `PetDetailContent` Server Component wrapped in `<Suspense>`.

## 2. `new Date()` in `useState` initializer failing prerender on `/posts/new`
- **Symptom:** `next build` failed on `/posts/new` with `Next.js encountered the unstable value new Date() in a Client Component`, and moving it to `useEffect` triggered `react-hooks/set-state-in-effect`.
- **Cause:** Under `cacheComponents: true`, calling `new Date()` during initial render is flagged during prerendering, and React 19's ESLint rules disallow synchronous `setState` in `useEffect`.
- **Resolution:** Initialized `lastSeenDate` to `""` in `components/new-pet-form.tsx` so the user explicitly selects the date via the required date input.

## 3. `tsc --noEmit` failing on a clean checkout (`PageProps` / `LayoutProps` not found)
- **Symptom:** Simulating CI on a fresh clone, `npx tsc --noEmit` failed with `Cannot find name 'PageProps'` / `'LayoutProps'` in `src/app/layout.tsx`, `src/app/page.tsx`, and `src/app/posts/[id]/page.tsx`.
- **Cause:** These global helper types are generated into `.next/types` by `next dev`, `next build`, or `next typegen`. Locally they already existed; a fresh checkout has no `.next/` folder.
- **Resolution:** Added an `npx next typegen` step before the type-check in `.github/workflows/ci.yml`.

## 4. `upstream image response failed ... 403` during Playwright runs
- **Symptom:** The server log showed `⨯ upstream image response failed for https://ik.imagekit.io/e2e/pawfinder/e2e.png 403` while the tests still passed.
- **Cause:** Earlier E2E posts are saved with a fake ImageKit URL. The `setup` sign-up lands on the home page, and its browser tab had no `page.route()` fakes, so `next/image` made the server fetch that non-existent file from ImageKit.
- **Resolution:** Moved the fakes into a shared `fakeImageKit(page)` helper (`tests/e2e/fake-imagekit.ts`) and called it in both `auth.setup.ts` and `create-post.spec.ts`.

## 5. `npm run lint` failing locally after a Playwright run
- **Symptom:** After running the tests, `npm run lint` printed hundreds of errors and warnings from `playwright-report/trace/assets/*.js`.
- **Cause:** ESLint scanned the generated, minified Playwright HTML report. CI never saw it because the `checks` job has no report folder.
- **Resolution:** Added `playwright-report/**` and `test-results/**` to `globalIgnores` in `eslint.config.mjs`.

## 6. E2E sign-up failing with `password authentication failed` locally
- **Symptom:** `npm run test:e2e` stayed on `/sign-up` and timed out; the server log showed `password authentication failed for user 'neondb_owner'`.
- **Cause:** The password in the local `DATABASE_URL` (`.env.local`) was no longer accepted by Neon.
- **Resolution:** Replaced `DATABASE_URL` with the current connection string from the Neon console; all tests passed.

## 7. CI appearing stuck at `Install Chromium`
- **Symptom:** The Playwright job on `main` sat on `npx playwright install --with-deps chromium` for over 9 minutes; the PR run had finished that step in 15 seconds.
- **Cause:** The Ubuntu package mirror used by the GitHub runner was downloading system dependencies very slowly.
- **Resolution:** Cancelled and re-ran the workflow, which passed. Added `timeout-minutes: 15` to the Playwright job in `.github/workflows/ci.yml` so a hung run fails early.
