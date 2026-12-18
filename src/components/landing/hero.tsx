import { Suspense, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import {
  ArrowRight,
  HeartHandshake,
  MapPin,
  MessageCircle,
  PawPrint,
  Plus,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getHeroPets } from "@/lib/landing-data";
import { cn } from "@/lib/utils";

/**
 * Landing hero: static copy + CTAs, with a photo collage of the latest
 * missing pets streamed in behind Suspense.
 */
export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60%_60%_at_80%_20%,var(--accent),transparent_70%),radial-gradient(40%_50%_at_0%_100%,var(--secondary),transparent_70%)]"
      />
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-[1.1fr_1fr]">
        <div className="space-y-7">
          <span className="inline-flex items-center gap-2 rounded-full border bg-background/80 px-3 py-1 text-xs font-medium text-muted-foreground shadow-sm">
            <HeartHandshake className="size-3.5 text-primary" />
            Community-powered pet recovery
          </span>
          <h1 className="text-4xl leading-[1.05] font-extrabold sm:text-5xl lg:text-6xl">
            Lost a pet? Your neighbors are{" "}
            <span className="text-primary">looking too.</span>
          </h1>
          <p className="max-w-xl text-lg text-muted-foreground">
            PawFinder turns your neighborhood into a search party. Post a
            missing cat or dog in minutes, and let the community share sightings
            until they&apos;re home.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button
              size="lg"
              className="h-11 px-5 text-base"
              nativeButton={false}
              render={<Link href="/posts/new" />}
            >
              <Plus className="size-4" />
              Report a missing pet
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="h-11 px-5 text-base"
              nativeButton={false}
              render={<Link href="/home" />}
            >
              Browse listings
              <ArrowRight className="size-4" />
            </Button>
          </div>
        </div>

        <Suspense fallback={<CollageSkeleton />}>
          <HeroCollage />
        </Suspense>
      </div>
    </section>
  );
}

/** Tile positions for 1, 2, or 3 photos. */
const TILE_LAYOUTS: Record<number, string[]> = {
  1: ["left-[15%] top-[8%] w-[70%] -rotate-2"],
  2: [
    "left-[2%] top-[6%] w-[58%] -rotate-3 z-10",
    "right-[2%] bottom-[6%] w-[52%] rotate-3 z-20",
  ],
  3: [
    "left-[2%] top-[10%] w-[54%] -rotate-3 z-10",
    "right-[2%] top-[2%] w-[46%] rotate-3",
    "right-[14%] bottom-[2%] w-[48%] -rotate-1 z-20",
  ],
};

const FEATURE_CHIPS = [
  {
    icon: MapPin,
    label: "Pin the last-seen spot",
    className: "left-0 top-[2%] sm:-left-4",
  },
  {
    icon: MessageCircle,
    label: "Neighbors share sightings",
    className: "right-0 top-[46%] sm:-right-6 [animation-delay:1.2s]",
  },
  {
    icon: HeartHandshake,
    label: "Marked found when home",
    className: "left-[2%] bottom-[8%] [animation-delay:2.4s]",
  },
];

async function HeroCollage() {
  await connection();
  const pets = await getHeroPets();
  const tiles = TILE_LAYOUTS[pets.length] ?? [];

  return (
    <HeroStage>
      {pets.length === 0 ? (
        <EmptyIllustration />
      ) : (
        pets.map((pet, index) => (
          <figure
            key={pet.id}
            className={cn(
              "absolute overflow-hidden rounded-2xl border-4 border-background bg-muted shadow-xl transition-transform duration-300 hover:z-30 hover:rotate-0",
              tiles[index],
            )}
          >
            <div className="relative aspect-4/5">
              <Image
                src={pet.imageUrl}
                alt={`${pet.petName}, a ${pet.species}`}
                fill
                sizes="(min-width: 1024px) 300px, 60vw"
                preload={index === 0}
                className="object-cover"
              />
            </div>
            <figcaption className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/70 to-transparent px-3 pt-6 pb-2 text-sm font-semibold text-white">
              {pet.petName}
            </figcaption>
          </figure>
        ))
      )}
    </HeroStage>
  );
}

/**
 * Shared backdrop for the collage and its skeleton: a soft glow, a dotted
 * ring, a trail of paw prints, and floating feature chips.
 */
function HeroStage({ children }: { children: ReactNode }) {
  return (
    <div className="relative isolate mx-auto aspect-square w-full max-w-md">
      <div
        aria-hidden
        className="absolute inset-[8%] rounded-full bg-linear-to-br from-primary/25 via-accent to-secondary blur-2xl"
      />
      <div
        aria-hidden
        className="absolute inset-[4%] rounded-full border-2 border-dashed border-primary/20"
      />
      <PawTrail />
      {children}
      <ul aria-label="What PawFinder helps with">
        {FEATURE_CHIPS.map((chip) => (
          <li
            key={chip.label}
            className={cn(
              "absolute z-40 inline-flex animate-float items-center gap-2 rounded-full border bg-background/95 py-1.5 pr-3.5 pl-1.5 text-xs font-medium shadow-lg backdrop-blur",
              chip.className,
            )}
          >
            <span className="flex size-6 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <chip.icon className="size-3.5" />
            </span>
            {chip.label}
          </li>
        ))}
      </ul>
    </div>
  );
}

const PAW_STEPS = [
  "right-[6%] bottom-[30%] rotate-[-20deg] size-5 opacity-60",
  "right-[2%] bottom-[42%] rotate-[-35deg] size-5 opacity-45",
  "right-[9%] bottom-[53%] rotate-[-25deg] size-4 opacity-35",
  "right-[4%] bottom-[64%] rotate-[-40deg] size-4 opacity-25",
];

function PawTrail() {
  return (
    <div aria-hidden>
      {PAW_STEPS.map((style) => (
        <PawPrint key={style} className={cn("absolute text-primary", style)} />
      ))}
    </div>
  );
}

function CollageSkeleton() {
  return (
    <HeroStage>
      {TILE_LAYOUTS[3].map((style) => (
        <Skeleton
          key={style}
          className={cn("absolute aspect-4/5 rounded-2xl", style)}
        />
      ))}
    </HeroStage>
  );
}

function EmptyIllustration() {
  return (
    <div className="absolute inset-[18%] flex items-center justify-center rounded-full bg-background shadow-xl ring-8 ring-background/60">
      <span className="flex size-28 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg">
        <PawPrint className="size-14" />
      </span>
    </div>
  );
}
