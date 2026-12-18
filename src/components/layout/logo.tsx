import Link from "next/link";
import { PawPrint } from "lucide-react";

import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
}

/**
 * PawFinder wordmark linking back to the landing page.
 */
export function Logo({ className }: LogoProps) {
  return (
    <Link
      href="/"
      className={cn(
        "inline-flex items-center gap-2 font-heading text-lg font-bold tracking-tight",
        className,
      )}
    >
      <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
        <PawPrint className="size-4.5" />
      </span>
      <span>PawFinder</span>
    </Link>
  );
}
