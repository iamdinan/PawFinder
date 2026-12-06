// Vercel build entry point.
// Production deployments migrate the database first; Preview builds only build the app.
import { execSync } from "node:child_process";

const run = (cmd) => execSync(cmd, { stdio: "inherit" });

if (process.env.VERCEL_ENV === "production") {
  console.log("Production deploy: running database migrations...");
  run("npm run db:migrate");
}

run("npm run build");
