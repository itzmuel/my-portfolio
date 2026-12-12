import type {
  EvidenceReferenceType,
  PublicMarketingCampaign,
  PublicProfessionalExperience,
  PublicSoftwareProject,
  TypedEvidenceReference,
} from "@/types/portfolio";

export interface PublicEvidence {
  id: string;
  type: EvidenceReferenceType;
  title: string;
  summary: string;
  destination: string;
  technologies?: readonly string[];
}

export interface PublicEvidenceCollections {
  projects: readonly PublicSoftwareProject[];
  campaigns: readonly PublicMarketingCampaign[];
  experience: readonly PublicProfessionalExperience[];
}

interface EvidenceReferenceInput {
  type: string;
  id: string;
}

const publishedCaseStudyPaths = new Set([
  "/developer/fixmycity",
  "/marketing/flying-fish-pool-party",
]);

function isPublishedCaseStudy(path: string | undefined): path is string {
  return path !== undefined && publishedCaseStudyPaths.has(path);
}

export function deduplicateEvidenceReferences(
  references: readonly EvidenceReferenceInput[],
): EvidenceReferenceInput[] {
  const seen = new Set<string>();

  return references.filter((reference) => {
    if (!reference.type || !reference.id) return false;
    const key = `${reference.type}:${reference.id}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function resolveTypedEvidence(
  reference: EvidenceReferenceInput,
  collections: PublicEvidenceCollections,
): PublicEvidence | null {
  if (!reference.type || !reference.id) return null;

  switch (reference.type) {
    case "project": {
      const project = collections.projects.find((item) => item.id === reference.id);
      if (!project) return null;

      return {
        id: project.id,
        type: "project",
        title: project.name,
        summary: project.summary ?? project.category,
        destination:
          (isPublishedCaseStudy(project.caseStudyUrl) && project.caseStudyUrl) ||
          project.liveDemoUrl ||
          project.repository ||
          `/developer/projects#project-${project.id}`,
        technologies: project.technologies,
      };
    }
    case "campaign": {
      const campaign = collections.campaigns.find((item) => item.id === reference.id);
      if (!campaign) return null;

      return {
        id: campaign.id,
        type: "campaign",
        title: campaign.title,
        summary: campaign.summary,
        destination:
          (isPublishedCaseStudy(campaign.caseStudyUrl) && campaign.caseStudyUrl) ||
          campaign.externalCampaignUrl ||
          `/marketing#campaign-${campaign.id}`,
      };
    }
    case "experience": {
      const experience = collections.experience.find((item) => item.id === reference.id);
      if (!experience) return null;

      return {
        id: experience.id,
        type: "experience",
        title: `${experience.role} · ${experience.organization}`,
        summary:
          experience.summary ??
          `${experience.startDate ?? ""}${experience.endDate ? ` – ${experience.endDate}` : ""}`.trim(),
        destination: `/about#experience-${experience.id}`,
        technologies: experience.technologies,
      };
    }
    default:
      return null;
  }
}

export function resolveTypedEvidenceMany(
  references: readonly TypedEvidenceReference[],
  collections: PublicEvidenceCollections,
): PublicEvidence[] {
  return deduplicateEvidenceReferences(references)
    .map((reference) => resolveTypedEvidence(reference, collections))
    .filter((item): item is PublicEvidence => item !== null);
}
