import type { Metadata } from "next";
import { DeveloperApproach } from "@/components/developer/DeveloperApproach";
import { DeveloperCapabilities } from "@/components/developer/DeveloperCapabilities";
import { DeveloperContact } from "@/components/developer/DeveloperContact";
import { DeveloperCredentials } from "@/components/developer/DeveloperCredentials";
import { DeveloperEvidenceStrip } from "@/components/developer/DeveloperEvidenceStrip";
import { DeveloperHero } from "@/components/developer/DeveloperHero";
import { DeveloperNavigation } from "@/components/developer/DeveloperNavigation";
import { DeveloperSkills } from "@/components/developer/DeveloperSkills";
import { DeveloperWork } from "@/components/developer/DeveloperWork";
import { portfolioProfile } from "@/data/profile";

export const metadata: Metadata = {
  title: `Software Developer | ${portfolioProfile.name}`,
  description:
    "Selected software work, evidence-backed technical capabilities, and contact information for Samuel Onyenwe.",
};

export default function DeveloperPage() {
  return (
    <>
      <DeveloperNavigation />
      <main id="top">
        <DeveloperHero />
        <DeveloperEvidenceStrip />
        <DeveloperWork />
        <DeveloperCapabilities />
        <DeveloperSkills />
        <DeveloperApproach />
        <DeveloperCredentials />
      </main>
      <DeveloperContact />
    </>
  );
}
