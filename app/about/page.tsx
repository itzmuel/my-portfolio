import { pageMetadata } from "@/lib/site-metadata";
import { AboutContact } from "@/components/about/AboutContact";
import { AboutEvidenceStrip } from "@/components/about/AboutEvidenceStrip";
import { AboutFeaturedWork } from "@/components/about/AboutFeaturedWork";
import { AboutHero } from "@/components/about/AboutHero";
import { AboutNavigation } from "@/components/about/AboutNavigation";
import { CrossDisciplinaryStrengths } from "@/components/about/CrossDisciplinaryStrengths";
import { CareerInterests } from "@/components/about/CareerInterests";
import { DualEdgePhilosophy } from "@/components/about/DualEdgePhilosophy";
import { EducationRecognition } from "@/components/about/EducationRecognition";
import { PersonalStory } from "@/components/about/PersonalStory";
import { ProfessionalIdentity } from "@/components/about/ProfessionalIdentity";
import { ProfessionalTimeline } from "@/components/about/ProfessionalTimeline";
import { WorkingPhilosophy } from "@/components/about/WorkingPhilosophy";
import { ScrollReveal } from "@/components/home/ScrollReveal";
import { SiteFooter } from "@/components/site-footer";
import { portfolioProfile } from "@/data/profile";

export const metadata = pageMetadata({
  title: `About ${portfolioProfile.name} | ${portfolioProfile.role}`,
  description:
    `Meet ${portfolioProfile.name}, an ${portfolioProfile.publicLocation?.city}-based software developer and marketing strategist combining technical capabilities, brand strategy and business understanding to create meaningful digital solutions.`,
  path: "/about",
});

export default function AboutPage() {
  return (
    <>
      <AboutNavigation />
      <main id="main-content" tabIndex={-1} className="min-h-screen overflow-x-hidden bg-background text-white">
        <AboutHero />
        <AboutEvidenceStrip />
        <ScrollReveal><PersonalStory /></ScrollReveal>
        <ScrollReveal><DualEdgePhilosophy /></ScrollReveal>
        <ScrollReveal><ProfessionalIdentity /></ScrollReveal>
        <ScrollReveal><ProfessionalTimeline /></ScrollReveal>
        <ScrollReveal><EducationRecognition /></ScrollReveal>
        <ScrollReveal><WorkingPhilosophy /></ScrollReveal>
        <ScrollReveal><CrossDisciplinaryStrengths /></ScrollReveal>
        <ScrollReveal><AboutFeaturedWork /></ScrollReveal>
        <ScrollReveal><CareerInterests /></ScrollReveal>
        <AboutContact />
      </main>
      <footer className="bg-background px-6 text-white">
        <div className="site-container">
          {portfolioProfile.publicLocation ? <p className="border-t border-white/10 pt-6 text-sm text-slate-400">⌖ {portfolioProfile.publicLocation.displayLabel}</p> : null}
          <SiteFooter
            label="About"
            tone="developer"
            links={[
              { label: "Home", href: "/" },
              { label: "Engineering", href: "/developer" },
              { label: "Marketing", href: "/marketing" },
              { label: "Recruiter profiles", href: "/recruiter" },
            ]}
          />
        </div>
      </footer>
    </>
  );
}