"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus } from "lucide-react";

import { isAuthPage } from "@/components/layout/header-auth-links";
import { Button } from "@/components/ui/button";

/**
 * Pages where the header and mobile menu skip their Report button:
 * - `/` already has it in the hero
 * - `/posts/new` is the report form itself
 * - `/sign-in` and `/sign-up`: visitors there are signed out, and Report
 *   would only send them back to sign in
 */
export function hidesHeaderReport(pathname: string) {
  return pathname === "/" || pathname === "/posts/new" || isAuthPage(pathname);
}

/**
 * Header "Report" button: icon-only on phones, labelled from `sm` up.
 * Client Component: it reads the pathname.
 */
export function HeaderReportButton() {
  const pathname = usePathname();
  if (hidesHeaderReport(pathname)) return null;

  return (
    <Button
      nativeButton={false}
      render={<Link href="/posts/new" aria-label="Report a missing pet" />}
      className="w-8 px-0 sm:w-auto sm:px-2.5"
    >
      <Plus className="size-4" />
      <span className="hidden sm:inline">Report missing pet</span>
    </Button>
  );
}
