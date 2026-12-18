import type { Metadata } from "next";
import Link from "next/link";

import { CONTACT_EMAIL, CONTACT_MAILTO } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "What PawFinder collects, what is public, and how to reach us.",
};

const LAST_UPDATED = "December 18, 2026";

const SECTIONS = [
  { id: "collect", title: "What we collect" },
  { id: "use", title: "How we use it" },
  { id: "public", title: "What is public" },
  { id: "services", title: "Services we use" },
  { id: "cookies", title: "Cookies" },
  { id: "retention", title: "Keeping and deleting data" },
  { id: "changes", title: "Changes to this policy" },
  { id: "contact", title: "Contact" },
];

/**
 * Static Server Component: plain content, no data or interactivity.
 */
export default function PrivacyPage() {
  return (
    <main className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[220px_1fr]">
      <aside className="hidden lg:block">
        <nav
          aria-label="On this page"
          className="sticky top-24 space-y-1 text-sm"
        >
          <p className="mb-2 font-semibold">On this page</p>
          {SECTIONS.map((section) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className="block rounded-md px-2 py-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              {section.title}
            </a>
          ))}
        </nav>
      </aside>

      <article className="max-w-3xl space-y-10 leading-relaxed [&_a]:font-medium [&_a]:text-primary [&_a]:underline-offset-4 [&_a:hover]:underline [&_h2]:scroll-mt-24 [&_h2]:text-2xl [&_h2]:font-bold [&_li]:pl-1 [&_section]:space-y-3 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5 [&_ul]:text-foreground/90">
        <header className="space-y-3">
          <p className="text-sm font-semibold text-primary">Legal</p>
          <h1 className="text-4xl font-bold">Privacy policy</h1>
          <p className="text-muted-foreground">
            Last updated {LAST_UPDATED}. PawFinder is a small community project.
            This page explains, in plain language, what we collect, what other
            people can see, and how to reach us.
          </p>
        </header>

        <section aria-labelledby="collect">
          <h2 id="collect">What we collect</h2>
          <ul>
            <li>
              <strong>Account details:</strong> your name, email address, and
              password. Passwords are stored as a secure hash, never as plain
              text.
            </li>
            <li>
              <strong>Sign-in sessions:</strong> while you are signed in, we
              store your IP address and browser information (user agent) with
              your session.
            </li>
            <li>
              <strong>Abuse protection:</strong> to limit repeated sign-in and
              sign-up attempts, we keep short-lived counters keyed by IP
              address, and counters for posting, commenting, and uploading keyed
              by your account.
            </li>
            <li>
              <strong>What you post:</strong> pet listings (name, species,
              breed, description, last-seen place and date, a contact name and
              phone number, and a photo) and the comments you write.
            </li>
          </ul>
        </section>

        <section aria-labelledby="use">
          <h2 id="use">How we use it</h2>
          <p>
            We use this information only to run PawFinder: to sign you in, show
            listings and sightings, let you manage your own posts, and keep the
            site safe from spam and abuse. We don&apos;t sell your data, show
            ads, or use analytics or tracking tools.
          </p>
        </section>

        <section aria-labelledby="public">
          <h2 id="public">What is public</h2>
          <p>
            PawFinder exists to help people find pets, so listings are public.
            Anyone who visits the site, signed in or not, can see:
          </p>
          <ul>
            <li>
              Everything in a pet listing, including the contact name and phone
              number you enter and the photo you upload.
            </li>
            <li>Comments, along with the name of the person who wrote them.</li>
          </ul>
          <p>
            Your email address and password are never shown to other people.
            Only share contact details you are comfortable making public.
          </p>
        </section>

        <section aria-labelledby="services">
          <h2 id="services">Services we use</h2>
          <ul>
            <li>
              <strong>Vercel</strong> hosts the website.
            </li>
            <li>
              <strong>Neon</strong> hosts the database that stores accounts,
              listings, and comments.
            </li>
            <li>
              <strong>ImageKit</strong> stores and delivers pet photos.
            </li>
          </ul>
          <p>These providers process data on our behalf to run the service.</p>
        </section>

        <section aria-labelledby="cookies">
          <h2 id="cookies">Cookies</h2>
          <p>
            We use one essential cookie to keep you signed in. It is removed
            when you sign out or your session expires. There are no advertising
            or analytics cookies.
          </p>
        </section>

        <section aria-labelledby="retention">
          <h2 id="retention">Keeping and deleting data</h2>
          <p>
            We keep your account and posts until you ask us to remove them. If
            your account is deleted, your listings and comments stay on the site
            so ongoing searches aren&apos;t lost, and they show as
            &ldquo;Deleted user&rdquo;. If you want a listing or comment removed
            as well, just say so in your request.
          </p>
          <p>
            To delete your account, remove a listing, or get a copy of your
            data, email <a href={CONTACT_MAILTO}>{CONTACT_EMAIL}</a> from the
            address you signed up with.
          </p>
        </section>

        <section aria-labelledby="changes">
          <h2 id="changes">Changes to this policy</h2>
          <p>
            If we change how PawFinder handles data, we&apos;ll update this page
            and the date at the top.
          </p>
        </section>

        <section aria-labelledby="contact">
          <h2 id="contact">Contact</h2>
          <p>
            Questions about privacy or anything else? Email{" "}
            <a href={CONTACT_MAILTO}>{CONTACT_EMAIL}</a>, or go back to{" "}
            <Link href="/home">browsing pets</Link>.
          </p>
        </section>
      </article>
    </main>
  );
}
