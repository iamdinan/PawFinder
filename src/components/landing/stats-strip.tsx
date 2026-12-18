import { Suspense } from "react";
import { connection } from "next/server";
import { HeartHandshake, MessageCircle, Search } from "lucide-react";

import { Skeleton } from "@/components/ui/skeleton";
import { getCommunityStats } from "@/lib/landing-data";

/**
 * Live community numbers (streamed; the rest of the landing page is static).
 */
export function StatsStrip() {
  return (
    <section
      aria-label="Community stats"
      className="mx-auto max-w-6xl px-4 sm:px-6"
    >
      <div className="grid grid-cols-1 divide-y rounded-2xl border bg-card shadow-sm sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        <Suspense fallback={<StatsSkeleton />}>
          <Stats />
        </Suspense>
      </div>
    </section>
  );
}

async function Stats() {
  await connection();
  const stats = await getCommunityStats();

  const items = [
    { icon: Search, value: stats.missing, label: "Pets still missing" },
    { icon: HeartHandshake, value: stats.found, label: "Pets reunited" },
    { icon: MessageCircle, value: stats.comments, label: "Sightings shared" },
  ];

  return items.map((item) => (
    <div key={item.label} className="flex items-center gap-4 p-6">
      <span className="flex size-11 items-center justify-center rounded-xl bg-accent text-accent-foreground">
        <item.icon className="size-5" />
      </span>
      <div>
        <p className="font-heading text-3xl font-bold tabular-nums">
          {item.value}
        </p>
        <p className="text-sm text-muted-foreground">{item.label}</p>
      </div>
    </div>
  ));
}

function StatsSkeleton() {
  return Array.from({ length: 3 }, (_, i) => (
    <div key={i} className="flex items-center gap-4 p-6">
      <Skeleton className="size-11 rounded-xl" />
      <div className="space-y-2">
        <Skeleton className="h-7 w-12" />
        <Skeleton className="h-3 w-28" />
      </div>
    </div>
  ));
}
