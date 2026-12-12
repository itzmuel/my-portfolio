import "server-only";

import { aboutProfile, careerInterestCategories } from "@/data/about";
import { publicCertifications, publicEducation, publicRecognition } from "@/lib/public-credentials";
import { publicCaseStudyDestinations, resolvePublicCaseStudy } from "@/data/case-studies";
import { publicProfessionalExperienceData } from "@/data/experience";
import { publicMarketingCampaigns } from "@/data/marketing";
import {
  discoveryDisciplines,
  recruiterCapabilities,
  recruiterRequirements,
  recruiterRoleProfiles,
} from "@/data/recruiter";
import { publicSoftwareProjectData } from "@/data/projects";
import { portfolioProfile } from "@/data/profile";
import type { RecruiterProfileData } from "@/lib/recruiter-profile-core";
import type { PublicEvidenceCollections } from "@/lib/public-evidence-core";
import { buildAssistantKnowledge } from "./knowledge-core";

const publicCollections: PublicEvidenceCollections = {
  projects: publicSoftwareProjectData,
  campaigns: publicMarketingCampaigns,
  experience: publicProfessionalExperienceData,
  caseStudies: publicCaseStudyDestinations,
};

const publicCaseStudies = publicCaseStudyDestinations.flatMap((destination) => {
  const discipline = destination.type === "project"
    ? "Engineering"
    : destination.type === "campaign"
      ? "Marketing"
      : null;
  if (!discipline) return [];

  const slug = destination.destination.slice(destination.destination.lastIndexOf("/") + 1);
  const record = resolvePublicCaseStudy(slug, discipline);
  return record ? [record] : [];
});
const profileData: RecruiterProfileData = {
  identity: {
    name: portfolioProfile.name,
    professionalTitle: portfolioProfile.role,
    location: portfolioProfile.publicLocation?.displayLabel ?? "",
    email: portfolioProfile.email,
    linkedin: portfolioProfile.links.linkedin,
    github: portfolioProfile.links.github,
  },
  roles: recruiterRoleProfiles,
  discoveryDisciplines,
  capabilities: recruiterCapabilities,
  requirements: recruiterRequirements,
  collections: publicCollections,
  experience: publicProfessionalExperienceData,
  education: publicEducation,
  recognition: publicRecognition,
  certifications: publicCertifications,
};

export const assistantKnowledge = buildAssistantKnowledge({
  identity: {
    name: portfolioProfile.name,
    professionalTitle: portfolioProfile.role,
    summary: portfolioProfile.summary,
  },
  profileData,
  careerInterestCategories,
  about: aboutProfile,
  publicCaseStudies,
});
