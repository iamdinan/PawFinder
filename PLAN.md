# PawFinder - Development Plan

## Current Milestone: None (Milestones 0-12 complete)

### Milestone 0: UI-Only Prototype (Completed)

- [x] Create `data/mock-pets.ts` with 4 sample missing pets and comments
- [x] Install Shadcn `card`, `badge`, and `button` components
- [x] Build Home Page (`app/page.tsx`) with a responsive grid of pet cards
- [x] Build Pet Detail Page (`app/posts/[id]/page.tsx`) showing details and comments

### Milestone 1: Interactive UI (Completed)

- [x] Add a "Report Missing Pet" form page (`/posts/new`)
- [x] Add a "Mark as Found" button (local state/mocked)
- [x] Add species/status filter buttons on the home page

### Milestone 2: Database (PostgreSQL + Drizzle ORM) (Completed)

#### Data Model Spec

- **Enums:**
  - `species`: `'dog' | 'cat'`
  - `post_status`: `'missing' | 'found'`
- **Table `posts`:**
  - `id`: `uuid` (PK, default random)
  - `pet_name`: `text` (not null)
  - `species`: `species` enum (not null)
  - `breed`: `text` (nullable)
  - `description`: `text` (not null)
  - `last_seen_location`: `text` (not null)
  - `last_seen_date`: `timestamp` (not null)
  - `contact_info`: `text` (not null)
  - `image_url`: `text` (not null)
  - `image_file_id`: `text` (nullable — reserved for ImageKit in M3)
  - `status`: `post_status` enum (not null, default `'missing'`)
  - `user_id`: `text` (nullable — reserved for Better Auth `user.id` in M4)
  - `created_at`: `timestamp` (not null, default now)
  - `updated_at`: `timestamp` (not null, default now)
- **Table `comments`:**
  - `id`: `uuid` (PK, default random)
  - `post_id`: `uuid` (FK -> `posts.id`, `onDelete: 'cascade'`, not null)
  - `user_id`: `text` (nullable — reserved for Better Auth `user.id` in M4)
  - `author_name`: `text` (not null — temporary until Auth in M4)
  - `content`: `text` (not null)
  - `created_at`: `timestamp` (not null, default now)

#### Tasks

- [x] Install Drizzle ORM (`drizzle-orm`, `pg`, `@types/pg`, `drizzle-kit`) and `zod` for validation
- [x] Configure `drizzle.config.ts`, `src/db/index.ts`, and `src/db/schema.ts` using `DATABASE_URL` from `.env.local`
- [x] Push schema to PostgreSQL (`npx drizzle-kit push`) and create a seed script (`src/db/seed.ts`) to insert 4 sample pets with comments
- [x] Replace `mock-pets.ts` on the Home Page (`app/page.tsx`) with direct Server Component DB queries (including `species` and `status` filtering via `searchParams`)
- [x] Replace `mock-pets.ts` on the Detail Page (`app/posts/[id]/page.tsx`) with a DB query for the post and its comments
- [x] Create Server Actions (`src/actions/posts.ts`) for:
  - Creating a new missing pet post (validated with Zod, then `revalidatePath('/')` and redirect)
  - Marking a post as `'found'` (`revalidatePath`)
  - Adding a comment to a post (`revalidatePath`)

### Milestone 3: Image Uploads (ImageKit.io) (Completed)

- [x] Install `@imagekit/next`
- [x] Add `ik.imagekit.io` to `images.remotePatterns` in `next.config.ts`
- [x] Create a Route Handler (`src/app/api/upload-auth/route.ts`) that uses `getUploadAuthParams` from `@imagekit/next/server` to return short-lived upload credentials (`token`, `expire`, `signature`, `publicKey`)
- [x] Build a Client Component (`src/components/image-upload.tsx`) that uploads the selected file directly from the browser to ImageKit (folder: `/pawfinder`), shows a loading state and preview, and returns `url` and `fileId`
- [x] Update `/posts/new` and the `createPost` Server Action to accept and save `image_url` and `image_file_id` (validating that an image was uploaded before submitting)

### Milestone 4: Authentication (Better Auth) (Completed)

- [x] Install `better-auth` and configure `src/lib/auth.ts` with the Drizzle PostgreSQL adapter (`emailAndPassword: { enabled: true }`)
- [x] Generate Better Auth's Drizzle tables (`user`, `session`, `account`, `verification`) via `npx auth@latest generate`, merge them into `src/db/schema.ts`, link `posts.userId` and `comments.userId` to `user.id`, and push to Neon (`npx drizzle-kit push`)
- [x] Create the catch-all Route Handler (`src/app/api/auth/[...all]/route.ts`) using `toNextJsHandler(auth)` and client helper (`src/lib/auth-client.ts`)
- [x] Build Sign Up (`/sign-up`) and Sign In (`/sign-in`) pages using Shadcn UI, plus a Navbar showing the user's name + Sign Out button (or Sign In link)
- [x] Protect routes and endpoints:
  - Redirect unauthenticated users from `/posts/new` to `/sign-in`
  - Require a valid session in `/api/upload-auth`, `createPost`, and `createComment`
  - Pull `userId` and `authorName` from `session.user` on the server instead of form inputs
- [x] Enforce ownership on "Mark as Found": only show the button to the post owner and verify `session.user.id === post.userId` inside `markPostFound`

### Milestone 5: Rate Limiting (Completed)

- [x] Enable Better Auth built-in rate limiting in `src/lib/auth.ts` (`enabled: true`, `storage: "database"`, stricter `customRules` on `/sign-in/email` and `/sign-up/email`, and `"/get-session": false`)
- [x] Run `npx auth@latest generate` to add the `rateLimit` table to `src/db/schema.ts`, add an app `rate_limits` table (`key`, `count`, `reset_at`), and push to Neon (`npx drizzle-kit push`)
- [x] Create `src/lib/rate-limit.ts` with an atomic PostgreSQL `checkRateLimit(key, max, windowSeconds)` helper
- [x] Apply `checkRateLimit` to:
  - `src/app/api/upload-auth/route.ts` (10 requests / 10 min per user, returning `429` on limit)
  - `createPost` in `src/actions/posts.ts` (5 posts / 1 hour per user)
  - `addComment` in `src/actions/posts.ts` (10 comments / 5 min per user)
- [x] Show clear, user-friendly error messages in the UI when rate limits are hit (both on auth forms and post/comment forms)

### Milestone 6: Continuous Integration (GitHub Actions) (Completed)

- [x] Add `.github/workflows/ci.yml` triggered on pushes and Pull Requests targeting `main`
- [x] Run `npm ci`, `npx tsc --noEmit`, `npm run lint`, and `npm run build` using safe dummy build-time env vars
- [x] Push a deliberate type error on a branch to see CI fail, then fix it and see CI pass
- [x] Enable GitHub Branch Protection on `main` requiring the CI check to pass before merging

### Milestone 7: Database Isolation & Migrations (Neon + Drizzle) (Completed)

- [x] Separate Neon into `main` (production) and `dev` (local/preview) database branches
- [x] Transition from `drizzle-kit push` to versioned SQL migrations (`drizzle-kit generate` + `drizzle-kit migrate`) and commit the baseline `drizzle/` migration folder
- [x] Add a `db:migrate` script to `package.json`

### Milestone 8: Testing (Playwright) (Completed)

- [x] Install `@playwright/test` (dev dependency) and Chromium (`npx playwright install chromium`)
- [x] Add `playwright.config.ts` using `webServer` to build and start the app, add a `test:e2e` script, and gitignore `playwright-report/` and `test-results/`
- [x] Move Zod schemas from `src/actions/posts.ts` into `src/lib/validation.ts` (a `"use server"` file can only export async functions, so the schemas cannot be imported by tests)
- [x] Write browser-less tests (`tests/validation.spec.ts`) for `createPostSchema` and `addCommentSchema` (valid post, invalid phone, future date, non-ImageKit image URL, empty comment)
- [x] Write one E2E test (`tests/e2e/create-post.spec.ts`): sign up → create a post → see it on the home page → add a comment
  - Fake the ImageKit upload with `page.route()` so tests never hit the real ImageKit account
  - Reuse one signed-in session (`storageState`) so tests do not trip the sign-up/post rate limits
- [x] Add a migration drift check to the `checks` job in `ci.yml`: run `npx drizzle-kit generate` and fail if it creates new files in `drizzle/` (catches `schema.ts` changes without a committed migration)
- [x] Add a Playwright job to `ci.yml`: start a throwaway Postgres service container, run `npm run db:migrate`, install Chromium, run `npm run test:e2e`, and upload the HTML report as an artifact on failure

### Milestone 9: Continuous Deployment & Production (Vercel) (Completed)

- [x] Connect the GitHub repo to Vercel with automatic Preview deployments on PRs and Production deployments on `main`
- [x] Configure scoped Production and Preview environment variables (`DATABASE_URL`, ImageKit keys, fresh `BETTER_AUTH_SECRET`, and live `BETTER_AUTH_URL`)
- [x] Automate `drizzle-kit migrate` on Production deployments
- [x] **End-to-End Pipeline Verification:** Open a test PR from `dev` → `main`, verify CI (checks + Playwright) passes and the Vercel Preview URL works, merge to `main`, and smoke-test sign-up, ImageKit upload, commenting, and rate limiting on the live production URL

### Milestone 10: Landing Page & UI Revamp (Completed)

#### Decisions

- `/` becomes a public marketing landing page; the listings move to `/home`. Signed-in users still see the landing page at `/` (keeps it static).
- Brand: warm amber/orange primary, warm-tinted neutrals, rose for "Missing", emerald for "Found". All via shadcn CSS tokens in `globals.css`.
- Fonts: Geist for UI text + Bricolage Grotesque (`next/font/google`, no npm install) for headings.
- Toasts: add `sonner` via shadcn. Dark mode toggle is skipped (no `next-themes`); `.dark` tokens are kept in sync for later.
- UI structure: `(auth)` route group with a shared split-panel layout (URLs unchanged); feature components grouped into `components/layout/`, `components/landing/`, and `components/pets/`.

#### 10a: Foundation (theme, fonts, shell)

- [x] Fix the font bug (`--font-sans` referenced itself, so the app fell back to Times New Roman) and add the heading font
- [x] Replace the neutral palette in `:root` and `.dark` with the brand tokens (plus a `--success` token); bump `--radius` slightly
- [x] Add Shadcn `skeleton`, `separator`, `avatar`, `dropdown-menu`, `sheet`, and `sonner` (stripped `next-themes` from the generated `sonner.tsx`; `sonner` is the only new package)
- [x] Build `components/layout/` (`site-header.tsx`, `user-menu.tsx` replacing `navbar-auth.tsx` + `sign-out-button.tsx`, `mobile-nav.tsx`, `site-footer.tsx` with the "Enchanted by Dinan🪄" credit)
- [x] Mount `<Toaster />` in the root layout

#### 10b: Move listings to `/home`

- [x] Move `src/app/page.tsx` → `src/app/home/page.tsx`
- [x] Update filter hrefs, Back/Cancel links, post-auth redirects (`/home`; sign-out → `/`), and add `revalidatePath("/home")` in `src/actions/posts.ts`
- [x] Move pet components into `components/pets/` and fix imports
- [x] Update E2E tests (`auth.setup.ts`, `create-post.spec.ts`) to expect `/home` and the new account menu

#### 10c: Landing page (`/`)

- [x] Server Component page composed of `components/landing/` sections: Hero (headline, two CTAs, 1–3 pet photo collage with feature chips), Stats strip, How it works, Recent alerts, Features, final sign-up CTA — live data in `<Suspense>`
- [x] Page-specific `metadata` for `/home`, `/posts/new`, `/sign-in`, and `/sign-up` (title template in the root layout)

#### 10d: Page revamp

- [x] `/home`: page header, link-based segmented filters (instead of `toggle-group`, to stay a Server Component), result count, skeleton grid fallback, friendlier empty state
- [x] `PetCard`: status badge over the photo, species icon, relative "last seen" time, hover lift/zoom, whole-card link, `sizes` prop
- [x] `/posts/[id]`: two-column layout (photo + description/sightings | sticky facts + contact card with "Call owner"), sightings timeline with avatars, toasts
- [x] `/posts/new`: grouped form sections (Pet · Last seen · Contact · Photo), drop-zone style upload
- [x] `(auth)` group: split layout (brand panel + form card) for `/sign-in` and `/sign-up`
- [x] Custom `src/app/not-found.tsx`

#### 10e: Verify & document

- [x] `npx tsc --noEmit`, `npm run lint`, `npm run build`, `npm run test:e2e` pass
- [x] Manual check on mobile and desktop widths in the browser
- [x] Update `docs/ARCHITECTURE.md`, `docs/DECISIONS.md`, and `docs/BUG_REPORT.md`

### Milestone 11: Privacy Policy & Contact (Completed)

#### Decisions

- Contact email: `dinan.mirror@gmail.com` (in `src/lib/site.ts`), shown as `mailto:` links. No contact form, so no new storage, rate limits, or email service.
- The privacy policy describes only what the app really does: account data (name, email, hashed password), session IP + user agent, rate-limit counters, public post/comment data, photos on ImageKit, hosting on Vercel + Neon, one essential session cookie, no analytics or ads.

#### Tasks

- [x] Add `src/app/privacy/page.tsx` (static Server Component, `metadata`): What we collect · How we use it · What is public · Services we use · Cookies · Keeping and deleting data · Changes · Contact, with a "Last updated" date and an "On this page" sidebar on desktop
- [x] Add a "Get in touch" contact section (`#contact`) at the end of the landing page with an "Email us" `mailto:` button
- [x] Footer: add a "Legal & contact" column (Privacy policy, contact email). The planned extra Privacy link in the bottom bar was dropped, since it would repeat the column
- [x] Sign-up form: add a short Privacy Policy note under the button
- [x] Remove repeated calls to action:
  - `/home`: removed the page-level Report button (it duplicated the header's and sat awkwardly beside the intro text at mid widths)
  - Header Report button: icon-only on phones, hidden on `/`, `/posts/new`, `/sign-in`, and `/sign-up`; Sign in / Sign up hidden on the auth pages (`HeaderAuthLinks`); `MobileNav` follows the same rules
  - Account menu: dropped "Browse pets" and "Report a missing pet" (already in the header)
  - `/posts/new`: dropped the "Back to all pets" link (the form's Cancel button does the same)
  - `/home` empty state: Report button removed; it now offers "Clear filters" only when filters are active
  - Footer: removed the "Get involved" column (it offered "Create an account" to signed-in users and repeated header actions)
  - Landing sign-up banner (`FinalCta`): shown only to signed-out visitors
- [x] Verify (`tsc`, lint, build, `test:e2e`, browser check) and update `docs/ARCHITECTURE.md` and `docs/DECISIONS.md`

### Milestone 12: Navigation & Contact Polish (Completed)

#### Decisions

- The navbar holds only main product sections (Browse pets now; Adoption and similar tabs later). "How it works" stays only as a landing page section.
- The contact email appears only on the privacy page; elsewhere the "Email us" button is enough.

#### Tasks

- [x] Landing "Get in touch": remove the email text under the "Email us" button
- [x] Footer: drop the email link and rename "Legal & contact" to "Legal" (Privacy policy only)
- [x] Privacy page Contact section: formal wording, no "go back to browsing pets" link
- [x] Footer credit: "Dinan" links to `https://iamdinan.github.io`
- [x] Remove "How it works" from the navbar (a `/how-it-works` page and footer links were tried, then dropped)
- [x] Verify (`tsc`, lint, browser check) and update `docs/ARCHITECTURE.md` and `docs/DECISIONS.md`
