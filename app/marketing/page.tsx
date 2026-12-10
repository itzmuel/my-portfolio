import type { Metadata } from "next";
import { ScrollReveal } from "@/components/home/ScrollReveal";
import { MarketingAdvantage } from "@/components/marketing/MarketingAdvantage";
import { MarketingApproach } from "@/components/marketing/MarketingApproach";
import { MarketingCapabilities } from "@/components/marketing/MarketingCapabilities";
import { MarketingContact } from "@/components/marketing/MarketingContact";
import { MarketingEvidenceStrip } from "@/components/marketing/MarketingEvidenceStrip";
import { MarketingExperience } from "@/components/marketing/MarketingExperience";
import { MarketingHero } from "@/components/marketing/MarketingHero";
import { MarketingNavigation } from "@/components/marketing/MarketingNavigation";
import { MarketingWork } from "@/components/marketing/MarketingWork";

export const metadata: Metadata = {
  title: "Marketing & Brand Strategy | Samuel Onyenwe",
  description:
    "Explore Samuel Onyenwe's background in brand strategy, marketing, campaign coordination and digital experiences.",
};

export default function MarketingPage() {
  return (
    <main className="min-h-screen bg-[#110D20] text-[#F5F3FF]">
      <MarketingNavigation />
      <MarketingHero />
      <MarketingEvidenceStrip />
      <ScrollReveal><MarketingCapabilities /></ScrollReveal>
      <ScrollReveal><MarketingWork /></ScrollReveal>
      <ScrollReveal><MarketingApproach /></ScrollReveal>
      <ScrollReveal><MarketingExperience /></ScrollReveal>
      <ScrollReveal><MarketingAdvantage /></ScrollReveal>
      <MarketingContact />
    </main>
  );
}
