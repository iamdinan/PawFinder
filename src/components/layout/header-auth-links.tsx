"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Button } from "@/components/ui/button";

export function isAuthPage(pathname: string) {
  return pathname === "/sign-in" || pathname === "/sign-up";
}

/**
 * Sign in / Sign up links for signed-out visitors (desktop). Hidden on the
 * auth pages, whose forms already link to each other.
 * Client Component: it reads the pathname.
 */
export function HeaderAuthLinks() {
  const pathname = usePathname();
  if (isAuthPage(pathname)) return null;

  return (
    <div className="hidden items-center gap-1 md:flex">
      <Button
        variant="ghost"
        nativeButton={false}
        render={<Link href="/sign-in" />}
      >
        Sign in
      </Button>
      <Button
        variant="outline"
        nativeButton={false}
        render={<Link href="/sign-up" />}
      >
        Sign up
      </Button>
    </div>
  );
}
