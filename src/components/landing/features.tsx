import { ImageUp, MessagesSquare, ShieldCheck, Sparkles } from "lucide-react";

import { SectionHeading } from "@/components/landing/section-heading";

const FEATURES = [
  {
    icon: ImageUp,
    title: "Photo-first listings",
    description:
      "Every post leads with a photo, because a picture is what people remember on the street.",
  },
  {
    icon: MessagesSquare,
    title: "Sighting threads",
    description:
      "Tips and sightings live on the listing itself, so nothing gets lost in group chats.",
  },
  {
    icon: ShieldCheck,
    title: "Owner-only updates",
    description:
      "Only the person who posted can mark a pet as found, so listings stay accurate.",
  },
  {
    icon: Sparkles,
    title: "Free for everyone",
    description:
      "No fees, no ads. Create an account and start helping your neighbors today.",
  },
];

export function Features() {
  return (
    <section
      aria-labelledby="features-title"
      className="mx-auto max-w-6xl px-4 py-20 sm:px-6"
    >
      <SectionHeading
        id="features-title"
        eyebrow="Why PawFinder"
        title="Built for the moments that matter"
      />
      <div className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map((feature) => (
          <div key={feature.title} className="space-y-3">
            <span className="flex size-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
              <feature.icon className="size-5" />
            </span>
            <h3 className="text-lg font-semibold">{feature.title}</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {feature.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
