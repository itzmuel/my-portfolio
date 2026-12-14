import { pageMetadata } from "@/lib/site-metadata";
import { ScrollReveal } from "@/components/home/ScrollReveal";
import { MarketingAdvantage } from "@/components/marketing/MarketingAdvantage";
import { MarketingApproach } from "@/components/marketing/MarketingApproach";
import { MarketingCapabilities } from "@/components/marketing/MarketingCapabilities";
import { MarketingContact } from "@/components/marketing/MarketingContact";
import { MarketingEvidenceStrip } from "@/components/marketing/MarketingEvidenceStrip";
import { MarketingExperience } from "@/components/marketing/MarketingExperience";
import { MarketingImpact } from "@/components/marketing/MarketingImpact";
import { MarketingHero } from "@/components/marketing/MarketingHero";
import { MarketingNavigation } from "@/components/marketing/MarketingNavigation";
import { MarketingWork } from "@/components/marketing/MarketingWork";
import { SiteFooter } from "@/components/site-footer";

export const metadata = pageMetadata({
  title: "Marketing & Brand Strategy | Samuel Onyenwe",
  description:
    "Explore Samuel Onyenwe's experience in brand strategy, experiential marketing, sports marketing, consumer engagement and digital brand experiences.",
  path: "/marketing",
  image: "marketing",
});

export default function MarketingPage() {
  return (
    <>
      <MarketingNavigation />
      <main id="main-content" tabIndex={-1} className="min-h-screen bg-marketing-bg text-marketing-foreground">
      <MarketingHero />
      <MarketingEvidenceStrip />
      <ScrollReveal><MarketingImpact /></ScrollReveal>
      <ScrollReveal><MarketingCapabilities /></ScrollReveal>
      <ScrollReveal><MarketingWork /></ScrollReveal>
      <ScrollReveal><MarketingApproach /></ScrollReveal>
      <ScrollReveal><MarketingExperience /></ScrollReveal>
      <ScrollReveal><MarketingAdvantage /></ScrollReveal>
      <MarketingContact />
      </main>
      <footer className="bg-marketing-bg px-6 text-marketing-foreground">
        <div className="site-container">
          <SiteFooter
            label="Marketing Portfolio"
            tone="marketing"
            links={[{ label: "Home", href: "/" }, { label: "About", href: "/about" }, { label: "Developer", href: "/developer" }, { label: "Recruiter profiles", href: "/recruiter" }]}
          />
        </div>
      </footer>
    </>
  );
}
