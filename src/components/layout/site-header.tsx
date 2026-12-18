import { Suspense } from "react";
import { headers } from "next/headers";

import { HeaderAuthLinks } from "@/components/layout/header-auth-links";
import { HeaderReportButton } from "@/components/layout/header-report-button";
import { Logo } from "@/components/layout/logo";
import { MobileNav } from "@/components/layout/mobile-nav";
import { NavLinkList, NavLinks } from "@/components/layout/nav-links";
import { UserMenu } from "@/components/layout/user-menu";
import { auth } from "@/lib/auth";

/**
 * Sticky site header. The static shell renders immediately; the
 * session-dependent actions stream in behind a Suspense boundary.
 */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-md supports-backdrop-filter:bg-background/70">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Logo />
          <Suspense fallback={<NavLinkList />}>
            <NavLinks />
          </Suspense>
        </div>
        <Suspense
          fallback={
            <div className="h-8 w-32 animate-pulse rounded-md bg-muted" />
          }
        >
          <HeaderActions />
        </Suspense>
      </div>
    </header>
  );
}

async function HeaderActions() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  return (
    <div className="flex items-center gap-2">
      <HeaderReportButton />

      {session ? (
        <UserMenu name={session.user.name} email={session.user.email} />
      ) : (
        <HeaderAuthLinks />
      )}

      <MobileNav isSignedIn={Boolean(session)} />
    </div>
  );
}
