import { Suspense } from "react";
import Link from "next/link";
import { headers } from "next/headers";
import { PawPrint } from "lucide-react";

import { Button } from "@/components/ui/button";
import { auth } from "@/lib/auth";

/**
 * Closing call to action. The hero already offers "Report" and "Browse",
 * so this section has one different job: inviting people to join.
 * It is only for signed-out visitors, so the session check streams in
 * behind Suspense (no fallback) and the rest of the page stays static.
 */
export function FinalCta() {
  return (
    <Suspense fallback={null}>
      <SignUpBanner />
    </Suspense>
  );
}

async function SignUpBanner() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (session) return null;

  return (
    <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
      <div className="relative overflow-hidden rounded-3xl bg-primary px-6 py-14 text-center text-primary-foreground shadow-xl sm:px-12">
        <PawPrint
          aria-hidden
          className="absolute -top-6 -left-6 size-40 -rotate-12 opacity-10"
        />
        <PawPrint
          aria-hidden
          className="absolute -right-8 -bottom-8 size-48 rotate-12 opacity-10"
        />
        <h2 className="relative text-3xl font-bold sm:text-4xl">
          Be the neighbor who helps a pet get home.
        </h2>
        <p className="relative mx-auto mt-3 max-w-xl text-primary-foreground/85 sm:text-lg">
          Create a free account to share sightings, and you&apos;ll be ready to
          post in seconds if your own pet ever goes missing.
        </p>
        <Button
          size="lg"
          variant="secondary"
          className="relative mt-8 h-11 px-6 text-base"
          nativeButton={false}
          render={<Link href="/sign-up" />}
        >
          Create a free account
        </Button>
      </div>
    </section>
  );
}
