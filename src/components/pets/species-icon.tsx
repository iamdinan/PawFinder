import { Cat, Dog } from "lucide-react";

import type { Post } from "@/db/schema";

interface SpeciesIconProps {
  species: Post["species"];
  className?: string;
}

export function SpeciesIcon({ species, className }: SpeciesIconProps) {
  const Icon = species === "cat" ? Cat : Dog;
  return <Icon aria-hidden className={className} />;
}
