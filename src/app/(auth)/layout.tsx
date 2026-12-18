import type { ReactNode } from "react";
import { CheckCircle2, PawPrint } from "lucide-react";

const POINTS = [
  "Post a missing pet with a photo in minutes",
  "Share sightings to help your neighbors",
  "Mark your pet as found when they're home",
];

/**
 * Shared split layout for /sign-in and /sign-up (the (auth) route group does
 * not change their URLs). Server Component: static markup only.
 */
export default function AuthLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="grid min-h-[calc(100vh-4rem)] lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-primary text-primary-foreground lg:flex lg:flex-col lg:justify-center lg:px-16">
        <PawPrint
          aria-hidden
          className="absolute -top-10 -right-10 size-64 rotate-12 opacity-10"
        />
        <PawPrint
          aria-hidden
          className="absolute bottom-10 -left-12 size-48 -rotate-12 opacity-10"
        />
        <div className="relative max-w-md space-y-6">
          <h2 className="text-4xl leading-tight font-bold">
            Every pet deserves a way home.
          </h2>
          <p className="text-lg text-primary-foreground/85">
            Join a community of neighbors who keep an eye out for lost cats and
            dogs.
          </p>
          <ul className="space-y-3">
            {POINTS.map((point) => (
              <li key={point} className="flex items-center gap-3">
                <CheckCircle2 className="size-5 shrink-0" />
                {point}
              </li>
            ))}
          </ul>
        </div>
      </aside>
      <main className="flex items-center justify-center px-4 py-12 sm:px-6">
        {children}
      </main>
    </div>
  );
}
