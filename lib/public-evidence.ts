import "server-only";

import { publicCaseStudyDestinations } from "@/data/case-studies";
import { publicProfessionalExperienceData } from "@/data/experience";
import { publicMarketingCampaigns } from "@/data/marketing";
import { publicSoftwareProjectData } from "@/data/projects";
import type { TypedEvidenceReference } from "@/types/portfolio";
import type { PublicEvidence } from "./public-evidence-core";
import {
  deduplicateEvidenceReferences,
  resolveTypedEvidence,
  resolveTypedEvidenceMany,
} from "./public-evidence-core";

export type { PublicEvidence };

export function resolvePublicEvidence(reference: TypedEvidenceReference): PublicEvidence | null {
  return resolveTypedEvidence(reference, {
    projects: publicSoftwareProjectData,
    campaigns: publicMarketingCampaigns,
    experience: publicProfessionalExperienceData,
    caseStudies: publicCaseStudyDestinations,
  });
}

export function resolvePublicEvidenceMany(references: readonly TypedEvidenceReference[]): readonly PublicEvidence[] {
  return resolveTypedEvidenceMany(references, {
    projects: publicSoftwareProjectData,
    campaigns: publicMarketingCampaigns,
    experience: publicProfessionalExperienceData,
    caseStudies: publicCaseStudyDestinations,
  });
}

export function deduplicatePublicEvidenceReferences(references: readonly TypedEvidenceReference[]) {
  return deduplicateEvidenceReferences(references);
}
