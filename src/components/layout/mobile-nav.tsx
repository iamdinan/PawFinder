"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Plus } from "lucide-react";

import { isAuthPage } from "@/components/layout/header-auth-links";
import { hidesHeaderReport } from "@/components/layout/header-report-button";
import { NAV_LINKS } from "@/components/layout/nav-links";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

interface MobileNavProps {
  isSignedIn: boolean;
}

/**
 * Slide-over navigation for small screens.
 */
export function MobileNav({ isSignedIn }: MobileNavProps) {
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);
  const close = () => setOpen(false);
  const showReport = !hidesHeaderReport(pathname);
  const showAuthLinks = !isSignedIn && !isAuthPage(pathname);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-label="Open menu"
          />
        }
      >
        <Menu className="size-5" />
      </SheetTrigger>
      <SheetContent side="right" className="w-72">
        <SheetHeader>
          <SheetTitle className="font-heading text-lg">PawFinder</SheetTitle>
        </SheetHeader>
        <nav aria-label="Mobile" className="flex flex-col gap-1 px-4">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={close}
              className="rounded-md px-3 py-2 text-sm font-medium hover:bg-muted"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        {(showReport || showAuthLinks) && (
          <>
            <Separator className="mx-4 w-auto" />
            <div className="flex flex-col gap-2 px-4">
              {showReport && (
                <Button
                  nativeButton={false}
                  render={<Link href="/posts/new" onClick={close} />}
                >
                  <Plus className="size-4" />
                  Report a missing pet
                </Button>
              )}
              {showAuthLinks && (
                <>
                  <Button
                    variant="outline"
                    nativeButton={false}
                    render={<Link href="/sign-up" onClick={close} />}
                  >
                    Create an account
                  </Button>
                  <Button
                    variant="ghost"
                    nativeButton={false}
                    render={<Link href="/sign-in" onClick={close} />}
                  >
                    Sign in
                  </Button>
                </>
              )}
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
