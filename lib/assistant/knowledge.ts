import "server-only";

import { careerInterestCategories } from "@/data/about";
import {
  certificationRecords,
  educationRecords,
  recognitionRecords,
} from "@/data/developer";
import { publicCaseStudyDestinations } from "@/data/case-studies";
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

const publicRecruiterEducation = educationRecords
  .filter(
    (record) =>
      record.verificationStatus === "verified" &&
      record.verificationSources?.some((source) => source.status === "verified") &&
      record.institution &&
      record.qualification,
  )
  .flatMap((record) =>
    record.institution && record.qualification
      ? [{
          id: record.id,
          institution: record.institution,
          qualification: record.qualification,
          field: record.field,
          completed: record.completed,
        }]
      : [],
  );
const publicRecruiterRecognition = recognitionRecords
  .filter(
    (record) =>
      record.verificationStatus === "verified" &&
      record.verificationSources?.some((source) => source.status === "verified"),
  )
  .map((record) => ({
    id: record.id,
    title: record.title,
    description: record.description,
    awardingBody: record.awardingBody,
    year: record.year,
  }));
const publicRecruiterCertifications = certificationRecords
  .filter(
    (record) =>
      record.publicVisibility &&
      record.verificationStatus === "verified" &&
      record.verificationSources?.some((source) => source.status === "verified"),
  )
  .map((record) => ({
    id: record.id,
    name: record.name,
    issuer: record.issuer,
    status: record.status,
  }));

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
  education: publicRecruiterEducation,
  recognition: publicRecruiterRecognition,
  certifications: publicRecruiterCertifications,
};

export const assistantKnowledge = buildAssistantKnowledge({
  identity: {
    name: portfolioProfile.name,
    professionalTitle: portfolioProfile.role,
    summary: portfolioProfile.summary,
  },
  profileData,
  careerInterestCategories,
});
