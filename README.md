# PawFinder

A community web app for posting and finding missing cats and dogs.

## Tech Stack

- **Framework:** Next.js 16 (App Router, TypeScript)
- **UI:** Tailwind CSS + Shadcn UI (`@base-ui/react`, `lucide-react`)
- **Database:** PostgreSQL + Drizzle ORM + Zod
- **Auth:** Better Auth (email & password + database-backed rate limiting)
- **Images:** ImageKit.io (`@imagekit/next`)
- **Testing:** Playwright
- **CI:** GitHub Actions

## Getting Started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create `.env.local` in the project root with the required environment variables:

   ```env
   DATABASE_URL="postgresql://..."
   BETTER_AUTH_SECRET="your-secret"
   BETTER_AUTH_URL="http://localhost:3000"
   NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT="https://ik.imagekit.io/your-imagekit-id"
   NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY="your-imagekit-public-key"
   IMAGEKIT_PRIVATE_KEY="your-imagekit-private-key"
   ```

3. Apply the database migrations:

   ```bash
   npm run db:migrate
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

Open [http://localhost:3000](http://localhost:3000) to view the app.

## Testing

1. Install Chromium for Playwright (once):

   ```bash
   npx playwright install chromium
   ```

2. Run the tests (builds and starts the app automatically):

   ```bash
   npm run test:e2e
   ```

Local runs use the database in `.env.local` and leave a test user, post, and comment there. ImageKit uploads are faked, so no files reach ImageKit.

## Scripts

- `npm run dev` — Start development server
- `npm run build` — Build for production
- `npm run start` — Start the production build
- `npm run lint` — Run ESLint
- `npm run db:migrate` — Apply database migrations from `drizzle/`
- `npm run test:e2e` — Run Playwright tests

## Docs

- `PLAN.md` — Milestone roadmap and tasks
- `docs/ARCHITECTURE.md` — Project structure, rendering model, and data layer
- `docs/DECISIONS.md` — Major architectural and design choices
- `docs/BUG_REPORT.md` — Resolved bugs and root causes
