# Design Decisions

Tracks major architectural and design choices made during development.

---

## Milestone 0: UI-Only Prototype

1. **Local SVG placeholders (`public/images/`)**: Used local SVGs instead of external URLs so the prototype works offline without configuring `images.remotePatterns` before Milestone 3 (ImageKit).
2. **Server Components by default**: Kept all pages and UI components as React Server Components since Milestone 0 is read-only and uses `<Link>` for navigation.
3. **Shared `PetStatusBadge` (`components/pet-status-badge.tsx`)**: Extracted `missing`/`found` badge logic to avoid duplication between home cards and the detail page.
4. **`Button` `render` prop for links**: Used `<Button nativeButton={false} render={<Link href="..." />} />` to match the `@base-ui/react` (`base-nova`) preset without nesting interactive HTML elements.
5. **`generateStaticParams` + `<Suspense>` around `params`**: Pre-rendered known mock routes at build time and wrapped `await params` in `<Suspense>` inside `app/posts/[id]/page.tsx` so the static shell streams immediately under `cacheComponents: true`.

## Milestone 1: Interactive UI

1. **Shared `PetsProvider` context (`components/pets-provider.tsx`)**: Wrapped the app in a lightweight React Context initialized with `mockPets` so newly reported pets and "Mark as Found" updates persist across client navigation before Milestone 2 adds a database.
2. **Client leaves inside Server Component pages**: Kept `app/page.tsx`, `app/posts/new/page.tsx`, and `app/posts/[id]/page.tsx` as Server Components, isolating `"use client"` to `PetListWithFilters`, `NewPetForm`, `PetDetailView`, and `PetsProvider`.

## Milestone 2: Database (PostgreSQL + Drizzle ORM)

1. **`pg` Pool singleton (`src/db/index.ts`)**: Cached the `pg` `Pool` on `globalThis` in development so Next.js HMR does not exhaust database connections.
2. **Native `.env.local` loading (`process.loadEnvFile`)**: Used Node's built-in `process.loadEnvFile(".env.local")` in `drizzle.config.ts` and `src/db/seed.ts` instead of adding `dotenv` or `tsx`.
3. **Standard `src/` directory layout**: Consolidated `app/`, `components/`, `lib/`, and `actions/` under `src/` with `@/*` mapped to `./src/*`, keeping `src/app/` strictly for routes and layouts and removing unused Milestone 1 mock files (`data/mock-pets.ts`, `components/pets-provider.tsx`).

## Milestone 3: Image Uploads (ImageKit.io)

1. **Direct browser-to-ImageKit uploads**: Used `getUploadAuthParams` in `src/app/api/upload-auth/route.ts` to issue short-lived upload signatures while uploading files directly from `src/components/image-upload.tsx` to ImageKit (`/pawfinder`), avoiding Next.js server body-size limits.
2. **Require ImageKit host in `createPost`**: Validated that `imageUrl` is a valid URL on `ik.imagekit.io` and `imageFileId` is present before inserting into PostgreSQL.

## Milestone 4: Authentication (Better Auth)

1. **Intentionally nullable `userId` with `onDelete: "set null"`**: Merged Better Auth's generated tables (`user`, `session`, `account`, `verification`) into `src/db/schema.ts` and linked `posts.userId` and `comments.userId` to `user.id` with `onDelete: "set null"`. This preserves community posts, sightings, and seeded records if an account is deleted; all new writes still require an authenticated `session.user.id`, `null` `userId` rows never pass ownership checks, and the UI displays `"Deleted user"` when `userId` is `null`.
2. **Server-side session checks inside `<Suspense>`**: Wrapped `NavbarAuth` (`src/app/layout.tsx`) and `ProtectedNewPetForm` (`src/app/posts/new/page.tsx`) in `<Suspense>` so `auth.api.getSession({ headers: await headers() })` works cleanly with `cacheComponents: true`, paired with `router.refresh()` after client sign-in/sign-up/sign-out.
3. **Server-derived identity and ownership**: `createPost` and `addComment` derive `userId` and `authorName` from `session.user` on the server, and `markPostAsFound` enforces `session.user.id === post.userId` on both the UI and the database update.

## Milestone 5: Rate Limiting

1. **PostgreSQL-backed two-table rate limiting (`rate_limit` + `rate_limits`)**: Used Neon PostgreSQL instead of in-memory counters (which reset on serverless restarts) or Redis (premature external dependency), keeping Better Auth's `rate_limit` table (`storage: "database"`, IP + route scoped) separate from PawFinder's `rate_limits` table (`user.id` + action scoped) so future Better Auth schema updates cannot break app queries.
2. **Atomic SQL windows (`src/lib/rate-limit.ts`)**: Implemented `checkRateLimit` with a single `INSERT ... ON CONFLICT DO UPDATE` using PostgreSQL `NOW()` to avoid race conditions and Node-vs-database clock skew, while keeping a clean seam to swap `src/lib/rate-limit.ts` and Better Auth `secondaryStorage` to Redis later without changing route handlers or Server Actions.

## Milestone 6: Continuous Integration (GitHub Actions)

1. **Dummy build-time env vars in `ci.yml`**: Gave CI fake `DATABASE_URL`, Better Auth, and ImageKit values instead of GitHub Secrets, since `next build` only needs the variables to exist and no page queries the database at build time. CI therefore holds no real credentials.
2. **`next typegen` before `tsc`**: Generated route types explicitly so the standalone type-check runs on a clean checkout, keeping type errors reported as their own CI step before the slower build.
3. **Ruleset on `main` with 0 required approvals and no bypass**: A PR and a green `Type-check, lint, build` check are required to merge, with no bypass actors. Approvals stay at `0` because GitHub does not allow approving your own PR on a solo project; the CI check is the gate.

## Milestone 7: Database Isolation & Migrations (Neon + Drizzle)

1. **Separate Neon branches (`main` and `dev`)**: Production data lives on `main`, while local development and previews use a `dev` branch copied from it. Schema experiments and test data can no longer reach real users.
2. **Versioned migrations instead of `drizzle-kit push`**: Schema changes are generated as SQL files in `drizzle/` and applied with `npm run db:migrate`. This gives a reviewable history in Git and the same repeatable steps for every environment (local, CI, production).
3. **Baseline marked as applied, not run**: The existing databases were built with `push`, so `0000_baseline.sql` is recorded in `drizzle.__drizzle_migrations` (file hash and journal timestamp) instead of being executed. This avoids "already exists" errors without dropping data, and fresh databases still run the baseline normally.

## Milestone 8: Testing (Playwright)

1. **Playwright for both validation and E2E tests**: One runner covers fast browser-less schema tests and real-browser E2E tests, so there is no second tool (Jest/Vitest) to configure. E2E runs against a production build (`npm run build && npm run start` via `webServer`), one test at a time, because tests share one signed-in user and the app's rate limits.
2. **Zod schemas in `src/lib/validation.ts`**: A `"use server"` file can only export async functions, so schemas kept inside `src/actions/posts.ts` could not be imported by tests. Schemas now live in a plain module that both Server Actions and tests import. New Server Actions should follow the same pattern.
3. **Fake ImageKit in E2E tests**: `page.route()` answers the browser's upload request and `/_next/image` requests with a fake URL and a 1x1 PNG. Tests stay fast, need no ImageKit access, and never add files to the real account, while `/api/upload-auth` is still exercised for real.
4. **One fresh user per run, shared via `storageState`**: A `setup` project signs up a unique user once and saves the session; E2E tests reuse it. This avoids clashing emails between runs and keeps tests under the sign-up and post rate limits.
5. **Throwaway Postgres container for CI E2E tests**: The `e2e` job uses a GitHub Actions `postgres:17` service instead of a Neon branch. Every run starts empty, needs no database secrets in GitHub, leaves no test data behind, and also proves the committed migrations can build the schema from scratch.
6. **Migration drift check in CI**: `drizzle-kit generate` only compares `schema.ts` with the last snapshot, so running it in CI and failing on any new `drizzle/` files catches schema edits that were never turned into a migration before they reach production.

## Milestone 9: Continuous Deployment & Production (Vercel)

1. **Migrate during the Production build, not by hand**: `scripts/vercel-build.mjs` runs `drizzle-kit migrate` before `next build` when `VERCEL_ENV === "production"`. Schema and code ship together, and a failing migration stops the deploy so the old version keeps serving.
2. **Guard in a script, not the dashboard**: Vercel has one build command for all environments, so the script checks `VERCEL_ENV`. Preview builds never touch a database, and the logic is versioned in Git.
