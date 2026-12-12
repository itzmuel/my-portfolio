import "server-only";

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
import type {
  RecruiterCertification,
  RecruiterEducation,
  RecruiterRecognition,
  RecruiterRoleOption,
} from "@/types/recruiter";
import type { PublicEvidenceCollections } from "@/lib/public-evidence-core";
import {
  resolveRecruiterProfileOrGeneralCore,
  resolveRecruiterProfileCore,
} from "@/lib/recruiter-profile-core";
import { resolveTypedEvidenceMany } from "@/lib/public-evidence-core";

const publicEducation: readonly RecruiterEducation[] = educationRecords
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

const publicRecognition: readonly RecruiterRecognition[] = recognitionRecords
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

const publicCertifications: readonly RecruiterCertification[] = certificationRecords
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

const collections: PublicEvidenceCollections = {
  projects: publicSoftwareProjectData,
  campaigns: publicMarketingCampaigns,
  experience: publicProfessionalExperienceData,
  caseStudies: publicCaseStudyDestinations,
};

const resolverData = {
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
  collections,
  experience: publicProfessionalExperienceData,
  education: publicEducation,
  recognition: publicRecognition,
  certifications: publicCertifications,
} as const;

export const recruiterRoleOptions: readonly RecruiterRoleOption[] =
  recruiterRoleProfiles
    .filter((role) => role.publicVisibility)
    .map(({ id, title, discipline, displayOrder }) => ({
      id,
      title,
      discipline,
      displayOrder,
    }));

export function resolveRecruiterProfile(roleId?: string | null) {
  return resolveRecruiterProfileCore(roleId, resolverData);
}

export function resolveRecruiterProfileOrGeneral(roleId?: string | null) {
  return resolveRecruiterProfileOrGeneralCore(roleId, resolverData);
}

export function isPublicRecruiterRole(roleId: string | null | undefined) {
  return recruiterRoleProfiles.some((role) => role.id === roleId && role.publicVisibility);
}

export function resolveRecruiterRoleOptions() {
  return recruiterRoleOptions;
}

export function resolveRecruiterDiscoveryData() {
  const requirementsById = new Map(recruiterRequirements.map((requirement) => [requirement.id, requirement]));
  const capabilities = recruiterCapabilities.map((capability) => ({
    id: capability.id,
    evidence: resolveTypedEvidenceMany(capability.evidenceReferences, collections),
  }));
  return {
    requirements: recruiterRequirements,
    roles: recruiterRoleProfiles
      .filter((role) => role.publicVisibility && role.id !== "general")
      .map(({ id, title, discipline, displayOrder, capabilityIds, publicVisibility }) => ({
        id,
        title,
        discipline,
        displayOrder,
        capabilityIds,
        publicVisibility,
      })),
    capabilities,
    disciplines: discoveryDisciplines.map((discipline) => ({
      id: discipline.id,
      label: discipline.label,
      requirements: discipline.requirementIds.flatMap((id) => {
        const requirement = requirementsById.get(id);
        return requirement ? [requirement] : [];
      }),
    })),
  };
}
