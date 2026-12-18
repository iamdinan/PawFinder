import Link from "next/link";

import { Logo } from "@/components/layout/logo";
import { CONTACT_EMAIL, CONTACT_MAILTO } from "@/lib/site";

const FOOTER_LINKS = [
  {
    title: "Explore",
    links: [
      { href: "/home", label: "Browse pets" },
      { href: "/home?status=missing", label: "Missing pets" },
      { href: "/home?status=found", label: "Reunited pets" },
    ],
  },
  {
    title: "Legal & contact",
    links: [
      { href: "/privacy", label: "Privacy policy" },
      { href: CONTACT_MAILTO, label: CONTACT_EMAIL },
    ],
  },
];

/**
 * Static site footer shown on every page.
 */
export function SiteFooter() {
  return (
    <footer className="border-t bg-secondary/40">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 sm:grid-cols-[1.4fr_1fr_1.2fr]">
        <div className="space-y-3">
          <Logo />
          <p className="max-w-xs text-sm text-muted-foreground">
            A neighborhood network for reuniting lost cats and dogs with the
            people who love them.
          </p>
        </div>
        {FOOTER_LINKS.map((group) => (
          <div key={group.title} className="min-w-0 space-y-3">
            <p className="text-sm font-semibold">{group.title}</p>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {group.links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="break-words transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>PawFinder — made with care for pets and their people.</p>
          <p>
            Enchanted by{" "}
            <a
              href="https://github.com/iamdinan"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-foreground underline-offset-4 hover:text-primary hover:underline"
            >
              Dinan
            </a>
            🪄
          </p>
        </div>
      </div>
    </footer>
  );
}
