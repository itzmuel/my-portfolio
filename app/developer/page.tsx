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
import { certificationRecords, educationRecords, recognitionRecords } from "@/data/developer";
import { publicProfessionalExperience } from "@/data/experience";

export const metadata: Metadata = {
  title: `Software Developer | ${portfolioProfile.name}`,
  description:
    "Selected software projects, engineering capabilities, and contact information for Samuel Onyenwe.",
};

export default function DeveloperPage() {
  const hasPublicCredentials =
    publicProfessionalExperience.some((record) => record.verificationStatus === "verified") ||
    educationRecords.some((record) => record.verificationStatus === "verified") ||
    recognitionRecords.some((record) => record.verificationStatus === "verified") ||
    certificationRecords.some(
      (record) => record.verificationStatus === "verified" && record.publicVisibility,
    );

  return (
    <>
      <DeveloperNavigation hasPublicCredentials={hasPublicCredentials} />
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
