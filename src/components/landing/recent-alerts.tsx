import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { ArrowRight } from "lucide-react";

import { SectionHeading } from "@/components/landing/section-heading";
import { PetCard } from "@/components/pets/pet-card";
import { PetGridSkeleton } from "@/components/pets/pet-grid-skeleton";
import { getRecentMissingPets } from "@/lib/landing-data";

export function RecentAlerts() {
  return (
    <section
      aria-labelledby="recent-alerts-title"
      className="border-y bg-secondary/40"
    >
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            id="recent-alerts-title"
            align="left"
            eyebrow="Recent alerts"
            title="Help bring these pets home"
            description="The newest missing pets in the community. Even a quick look could be the clue a family needs."
          />
          <Link
            href="/home"
            className="group inline-flex items-center gap-1 self-start text-sm font-semibold text-primary hover:underline sm:self-auto"
          >
            View all pets
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
        <div className="mt-10">
          <Suspense fallback={<PetGridSkeleton count={3} />}>
            <RecentAlertsGrid />
          </Suspense>
        </div>
      </div>
    </section>
  );
}

async function RecentAlertsGrid() {
  await connection();
  const pets = await getRecentMissingPets();

  if (pets.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed bg-card px-6 py-12 text-center text-muted-foreground">
        No pets are missing right now. 🎉 Every listing has been reunited.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {pets.map((pet) => (
        <PetCard key={pet.id} pet={pet} />
      ))}
    </div>
  );
}
