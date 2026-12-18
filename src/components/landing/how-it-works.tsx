import { Camera, HeartHandshake, MessagesSquare } from "lucide-react";

import { SectionHeading } from "@/components/landing/section-heading";

const STEPS = [
  {
    icon: Camera,
    title: "Post with a photo",
    description:
      "Share a clear photo, where and when your pet was last seen, and how to reach you. It takes about two minutes.",
  },
  {
    icon: MessagesSquare,
    title: "Neighbors share sightings",
    description:
      "People nearby browse the board and leave sightings or tips right on your listing, so every clue stays in one place.",
  },
  {
    icon: HeartHandshake,
    title: "Mark them as found",
    description:
      "Once your pet is safely home, mark the listing as found so the community can celebrate and stop searching.",
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-title"
      className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6"
    >
      <SectionHeading
        id="how-it-works-title"
        eyebrow="How it works"
        title="From “missing” to “home” in three steps"
        description="Simple enough to use in a stressful moment, built so the right people see your post fast."
      />
      <ol className="mt-12 grid gap-6 md:grid-cols-3">
        {STEPS.map((step, index) => (
          <li
            key={step.title}
            className="relative rounded-2xl border bg-card p-6 shadow-sm"
          >
            <span
              aria-hidden
              className="absolute top-6 right-6 flex size-8 items-center justify-center rounded-full bg-accent font-heading text-sm font-bold text-accent-foreground ring-1 ring-primary/20"
            >
              {index + 1}
            </span>
            <span
              aria-hidden
              className="flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm"
            >
              <step.icon className="size-6" />
            </span>
            <h3 className="mt-5 text-xl font-semibold">{step.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {step.description}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
