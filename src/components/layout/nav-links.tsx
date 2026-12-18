"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

// Main product sections only. Info pages (How it works, Privacy) live in the footer.
export const NAV_LINKS = [{ href: "/home", label: "Browse pets" }] as const;

/**
 * Desktop navigation links with an active state for the current route.
 * usePathname() is request data, so the header renders this inside
 * <Suspense> with <NavLinkList /> (no active state) as the fallback.
 */
export function NavLinks() {
  const pathname = usePathname();
  return <NavLinkList pathname={pathname} />;
}

export function NavLinkList({ pathname }: { pathname?: string }) {
  return (
    <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
      {NAV_LINKS.map((link) => {
        const isActive = pathname === link.href;
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
              isActive && "bg-accent text-accent-foreground",
            )}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
