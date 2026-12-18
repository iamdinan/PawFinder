import { Suspense } from "react";
import type { Metadata } from "next";
import { and, desc, eq, type SQL } from "drizzle-orm";

import {
  PetListWithFilters,
  type SpeciesFilter,
  type StatusFilter,
} from "@/components/pets/pet-list-with-filters";
import { PetGridSkeleton } from "@/components/pets/pet-grid-skeleton";
import { db } from "@/db";
import { posts } from "@/db/schema";

export const metadata: Metadata = {
  title: "Browse missing & found pets",
  description:
    "Browse recent neighborhood alerts for lost and found cats and dogs.",
};

function parseSpeciesFilter(
  value: string | string[] | undefined,
): SpeciesFilter {
  return value === "dog" || value === "cat" ? value : "all";
}

function parseStatusFilter(value: string | string[] | undefined): StatusFilter {
  return value === "missing" || value === "found" ? value : "all";
}

export default function HomePage({ searchParams }: PageProps<"/home">) {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <section className="mb-8 space-y-2">
        <p className="text-sm font-semibold text-primary">Community board</p>
        <h1 className="text-3xl font-bold sm:text-4xl">
          Missing &amp; Found Pets
        </h1>
        <p className="max-w-2xl text-muted-foreground">
          Browse recent neighborhood alerts for lost cats and dogs. Open any
          listing for full details, contact info, and community sightings.
        </p>
      </section>

      <Suspense fallback={<PetGridSkeleton />}>
        <PetListSection searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function PetListSection({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const speciesFilter = parseSpeciesFilter(params.species);
  const statusFilter = parseStatusFilter(params.status);

  const conditions: SQL[] = [];
  if (speciesFilter !== "all") {
    conditions.push(eq(posts.species, speciesFilter));
  }
  if (statusFilter !== "all") {
    conditions.push(eq(posts.status, statusFilter));
  }

  const petListings = await db.query.posts.findMany({
    where: conditions.length > 0 ? and(...conditions) : undefined,
    orderBy: [desc(posts.createdAt)],
    with: {
      comments: {
        columns: { id: true },
      },
    },
  });

  return (
    <PetListWithFilters
      pets={petListings}
      speciesFilter={speciesFilter}
      statusFilter={statusFilter}
    />
  );
}
