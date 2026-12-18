import Link from "next/link";
import { Cat, Dog, PawPrint, SearchX } from "lucide-react";

import { PetCard, type PetWithCommentCount } from "@/components/pets/pet-card";
import { Button } from "@/components/ui/button";
import type { Post } from "@/db/schema";
import { cn } from "@/lib/utils";

export type SpeciesFilter = "all" | Post["species"];
export type StatusFilter = "all" | Post["status"];

const SPECIES_OPTIONS = [
  { value: "all", label: "All pets", icon: PawPrint },
  { value: "dog", label: "Dogs", icon: Dog },
  { value: "cat", label: "Cats", icon: Cat },
] as const satisfies readonly {
  value: SpeciesFilter;
  label: string;
  icon: typeof PawPrint;
}[];

const STATUS_OPTIONS = [
  { value: "all", label: "All" },
  { value: "missing", label: "Missing" },
  { value: "found", label: "Found" },
] as const satisfies readonly { value: StatusFilter; label: string }[];

function buildFilterHref(species: SpeciesFilter, status: StatusFilter): string {
  const params = new URLSearchParams();
  if (species !== "all") params.set("species", species);
  if (status !== "all") params.set("status", status);
  const query = params.toString();
  return query ? `/home?${query}` : "/home";
}

const segmentClass =
  "inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground";
const segmentActiveClass =
  "bg-background text-foreground shadow-sm ring-1 ring-foreground/10";

interface PetListWithFiltersProps {
  pets: PetWithCommentCount[];
  speciesFilter: SpeciesFilter;
  statusFilter: StatusFilter;
}

/**
 * Server-rendered pet grid. Filters are plain links that update the URL
 * searchParams, styled as segmented controls (works without JavaScript).
 */
export function PetListWithFilters({
  pets,
  speciesFilter,
  statusFilter,
}: PetListWithFiltersProps) {
  const hasFilters = speciesFilter !== "all" || statusFilter !== "all";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <div
            role="group"
            aria-label="Filter by species"
            className="inline-flex rounded-lg bg-muted p-1"
          >
            {SPECIES_OPTIONS.map((option) => {
              const isActive = speciesFilter === option.value;
              const Icon = option.icon;
              return (
                <Link
                  key={option.value}
                  href={buildFilterHref(option.value, statusFilter)}
                  aria-current={isActive ? "true" : undefined}
                  className={cn(segmentClass, isActive && segmentActiveClass)}
                >
                  <Icon className="size-4" />
                  {option.label}
                </Link>
              );
            })}
          </div>

          <div
            role="group"
            aria-label="Filter by status"
            className="inline-flex rounded-lg bg-muted p-1"
          >
            {STATUS_OPTIONS.map((option) => {
              const isActive = statusFilter === option.value;
              return (
                <Link
                  key={option.value}
                  href={buildFilterHref(speciesFilter, option.value)}
                  aria-current={isActive ? "true" : undefined}
                  className={cn(segmentClass, isActive && segmentActiveClass)}
                >
                  {option.value !== "all" && (
                    <span
                      aria-hidden
                      className={cn(
                        "size-2 rounded-full",
                        option.value === "missing"
                          ? "bg-destructive"
                          : "bg-success",
                      )}
                    />
                  )}
                  {option.label}
                </Link>
              );
            })}
          </div>
        </div>

        <p className="text-sm text-muted-foreground" aria-live="polite">
          {pets.length} {pets.length === 1 ? "listing" : "listings"}
        </p>
      </div>

      {pets.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed bg-card px-6 py-16 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-accent text-accent-foreground">
            <SearchX className="size-6" />
          </span>
          <div className="space-y-1">
            <p className="font-heading text-lg font-semibold">
              No pets match these filters
            </p>
            <p className="text-sm text-muted-foreground">
              {hasFilters
                ? "Try a different combination of filters."
                : "No pets have been posted yet. Use “Report missing pet” to add the first one."}
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            {hasFilters && (
              <Button
                variant="outline"
                nativeButton={false}
                render={<Link href="/home" />}
              >
                Clear filters
              </Button>
            )}
          </div>
        </div>
      ) : (
        <section
          aria-label="Pet listings"
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {pets.map((pet, index) => (
            <PetCard key={pet.id} pet={pet} eager={index < 3} />
          ))}
        </section>
      )}
    </div>
  );
}
