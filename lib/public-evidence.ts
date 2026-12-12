import "server-only";

import { publicProfessionalExperience } from "@/data/experience";
import { publicMarketingCampaigns } from "@/data/marketing";
import { publicSoftwareProjects } from "@/data/projects";
import type { TypedEvidenceReference } from "@/types/portfolio";
import {
  deduplicateEvidenceReferences,
  resolveTypedEvidenceMany,
} from "./public-evidence-core.mjs";

export type PublicEvidenceType = "project" | "campaign" | "experience";

export interface PublicEvidence {
  id: string;
  type: PublicEvidenceType;
  title: string;
  summary: string;
  destination: string;
  technologies?: readonly string[];
  capabilities?: readonly string[];
}

export function resolvePublicEvidence(reference: TypedEvidenceReference): PublicEvidence | null {
  const [item] = resolveTypedEvidenceMany([reference], {
    projects: publicSoftwareProjects,
    campaigns: publicMarketingCampaigns,
    experience: publicProfessionalExperience,
  }) as readonly PublicEvidence[];
  return item ?? null;
}

export function resolvePublicEvidenceMany(references: readonly TypedEvidenceReference[]): readonly PublicEvidence[] {
  return resolveTypedEvidenceMany(references, {
    projects: publicSoftwareProjects,
    campaigns: publicMarketingCampaigns,
    experience: publicProfessionalExperience,
  }) as readonly PublicEvidence[];
}

export function deduplicatePublicEvidenceReferences(references: readonly TypedEvidenceReference[]) {
  return deduplicateEvidenceReferences(references);
}
