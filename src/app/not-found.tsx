import Link from "next/link";
import { ArrowLeft, PawPrint } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center gap-6 px-4 py-20 text-center">
      <span className="flex size-16 items-center justify-center rounded-2xl bg-accent text-primary">
        <PawPrint className="size-8" />
      </span>
      <div className="space-y-2">
        <p className="text-sm font-semibold text-primary">404</p>
        <h1 className="text-3xl font-bold sm:text-4xl">
          This page wandered off
        </h1>
        <p className="text-muted-foreground">
          We couldn&apos;t find what you were looking for. The listing may have
          been removed, or the link might be wrong.
        </p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button size="lg" nativeButton={false} render={<Link href="/home" />}>
          <ArrowLeft className="size-4" />
          Browse pets
        </Button>
        <Button
          size="lg"
          variant="outline"
          nativeButton={false}
          render={<Link href="/" />}
        >
          Go to homepage
        </Button>
      </div>
    </main>
  );
}
