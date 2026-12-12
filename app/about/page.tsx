import type { Metadata } from "next";
import { AboutContact } from "@/components/about/AboutContact";
import { AboutEvidenceStrip } from "@/components/about/AboutEvidenceStrip";
import { AboutFeaturedWork } from "@/components/about/AboutFeaturedWork";
import { AboutHero } from "@/components/about/AboutHero";
import { AboutNavigation } from "@/components/about/AboutNavigation";
import { CrossDisciplinaryStrengths } from "@/components/about/CrossDisciplinaryStrengths";
import { EducationRecognition } from "@/components/about/EducationRecognition";
import { PersonalStory } from "@/components/about/PersonalStory";
import { ProfessionalIdentity } from "@/components/about/ProfessionalIdentity";
import { ProfessionalTimeline } from "@/components/about/ProfessionalTimeline";
import { WorkingPhilosophy } from "@/components/about/WorkingPhilosophy";
import { ScrollReveal } from "@/components/home/ScrollReveal";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: "About Samuel Onyenwe | Software Developer & Marketing Strategist",
  description:
    "Learn about Samuel Onyenwe's multidisciplinary background in software development, brand strategy, business automation and digital product development.",
};

export default function AboutPage() {
  return (
    <>
      <AboutNavigation />
      <main className="min-h-screen overflow-x-hidden bg-background text-white">
        <AboutHero />
        <AboutEvidenceStrip />
        <ScrollReveal><PersonalStory /></ScrollReveal>
        <ScrollReveal><ProfessionalIdentity /></ScrollReveal>
        <ScrollReveal><ProfessionalTimeline /></ScrollReveal>
        <ScrollReveal><EducationRecognition /></ScrollReveal>
        <ScrollReveal><WorkingPhilosophy /></ScrollReveal>
        <ScrollReveal><CrossDisciplinaryStrengths /></ScrollReveal>
        <ScrollReveal><AboutFeaturedWork /></ScrollReveal>
        <AboutContact />
      </main>
      <footer className="bg-background px-6 text-white">
        <div className="site-container">
          <SiteFooter
            label="About"
            tone="developer"
            links={[
              { label: "Home", href: "/" },
              { label: "Engineering", href: "/developer" },
              { label: "Marketing", href: "/marketing" },
            ]}
          />
        </div>
      </footer>
    </>
  );
}