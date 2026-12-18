import { Mail } from "lucide-react";

import { Button } from "@/components/ui/button";
import { CONTACT_EMAIL, CONTACT_MAILTO } from "@/lib/site";

/**
 * Landing page contact block (#contact). A mailto link keeps it simple:
 * no form, no storage, no email service.
 */
export function ContactSection() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="mx-auto max-w-6xl scroll-mt-20 px-4 pb-20 sm:px-6"
    >
      <div className="flex flex-col gap-6 rounded-2xl border bg-card p-6 shadow-sm sm:p-8 md:flex-row md:items-center md:justify-between">
        <div className="flex gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
            <Mail className="size-5" />
          </span>
          <div className="space-y-1">
            <h2 id="contact-title" className="text-2xl font-bold">
              Get in touch
            </h2>
            <p className="max-w-xl text-muted-foreground">
              Questions, feedback, or a listing that needs attention? Send an
              email and we&apos;ll get back to you.
            </p>
          </div>
        </div>
        <div className="flex flex-col items-start gap-1.5 md:items-end">
          <Button
            size="lg"
            variant="outline"
            nativeButton={false}
            render={<a href={CONTACT_MAILTO} />}
          >
            <Mail className="size-4" />
            Email us
          </Button>
          <span className="text-xs text-muted-foreground">{CONTACT_EMAIL}</span>
        </div>
      </div>
    </section>
  );
}
