import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock, MapPin, MessageCircle } from "lucide-react";

import { PetStatusBadge } from "@/components/pets/pet-status-badge";
import { SpeciesIcon } from "@/components/pets/species-icon";
import { Card } from "@/components/ui/card";
import type { Post } from "@/db/schema";
import { formatRelativeDate } from "@/lib/format";

export type PetWithCommentCount = Post & {
  comments: { id: string }[];
};

interface PetCardProps {
  pet: PetWithCommentCount;
  eager?: boolean;
}

/**
 * Summary card for a missing or found pet. The whole card is clickable via
 * the title link's stretched ::after overlay.
 */
export function PetCard({ pet, eager = false }: PetCardProps) {
  const commentCount = pet.comments.length;

  return (
    <Card className="group relative gap-0 py-0 transition-all duration-200 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/5 hover:ring-primary/30">
      <div className="relative aspect-4/3 w-full overflow-hidden bg-muted">
        <Image
          src={pet.imageUrl}
          alt={
            pet.breed
              ? `${pet.petName}, a ${pet.breed}`
              : `${pet.petName}, a ${pet.species}`
          }
          fill
          sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
          loading={eager ? "eager" : undefined}
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-x-3 top-3 flex items-center justify-between">
          <PetStatusBadge status={pet.status} />
          <span className="inline-flex items-center gap-1 rounded-full bg-background/90 px-2 py-0.5 text-xs font-medium capitalize shadow-sm backdrop-blur">
            <SpeciesIcon species={pet.species} className="size-3.5" />
            {pet.species}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <h3 className="text-lg leading-tight font-semibold">
            <Link
              href={`/posts/${pet.id}`}
              className="outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-3 focus-visible:after:ring-ring/50"
            >
              {pet.petName}
            </Link>
          </h3>
          {pet.breed && (
            <p className="mt-0.5 text-sm text-muted-foreground">{pet.breed}</p>
          )}
        </div>

        <p className="line-clamp-2 text-sm text-foreground/80">
          {pet.description}
        </p>

        <div className="mt-auto space-y-1.5 text-xs text-muted-foreground">
          <p className="flex items-center gap-1.5">
            <MapPin className="size-3.5 shrink-0 text-primary" />
            <span className="truncate">{pet.lastSeenLocation}</span>
          </p>
          <p className="flex items-center gap-1.5">
            <Clock className="size-3.5 shrink-0 text-primary" />
            Last seen {formatRelativeDate(pet.lastSeenDate)}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between border-t px-4 py-3 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <MessageCircle className="size-3.5" />
          {commentCount} {commentCount === 1 ? "comment" : "comments"}
        </span>
        <span className="inline-flex items-center gap-1 font-medium text-primary">
          View details
          <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </Card>
  );
}
