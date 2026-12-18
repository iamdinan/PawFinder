import { ContactSection } from "@/components/landing/contact-section";
import { Features } from "@/components/landing/features";
import { FinalCta } from "@/components/landing/final-cta";
import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { RecentAlerts } from "@/components/landing/recent-alerts";
import { StatsStrip } from "@/components/landing/stats-strip";

/**
 * Public landing page. The shell is static; live numbers and recent pets
 * stream in through Suspense boundaries inside each section.
 */
export default function LandingPage() {
  return (
    <main>
      <Hero />
      <StatsStrip />
      <HowItWorks />
      <RecentAlerts />
      <Features />
      <FinalCta />
      <ContactSection />
    </main>
  );
}
