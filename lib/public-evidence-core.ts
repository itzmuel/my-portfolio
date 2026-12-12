import type {
  EvidenceReferenceType,
  PublicEvidenceRecord,
  PublishedCaseStudyDestination,
  PublicMarketingCampaign,
  PublicProfessionalExperience,
  PublicSoftwareProject,
  TypedEvidenceReference,
} from "@/types/portfolio";

export type PublicEvidence = PublicEvidenceRecord;

export interface PublicEvidenceCollections {
  projects: readonly PublicSoftwareProject[];
  campaigns: readonly PublicMarketingCampaign[];
  experience: readonly PublicProfessionalExperience[];
  caseStudies: readonly PublishedCaseStudyDestination[];
}

interface EvidenceReferenceInput {
  type: string;
  id: string;
}

function caseStudyDestination(
  type: EvidenceReferenceType,
  sourceId: string,
  collections: PublicEvidenceCollections,
): string | undefined {
  return collections.caseStudies.find(
    (item) => item.type === type && item.sourceId === sourceId,
  )?.destination;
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
        category: project.category,
        image: project.image,
        imageAlt: project.imageAlt,
        destination:
          caseStudyDestination("project", project.id, collections) ||
          project.liveDemoUrl ||
          project.repository ||
          `/developer/projects#project-${project.id}`,
        technologies: project.technologies,
        projectType: project.projectType,
        lifecycleStatus: project.lifecycleStatus,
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
        category: campaign.category,
        image: campaign.image,
        imageAlt: campaign.imageAlt,
        contributions: campaign.contributions,
        destination:
          caseStudyDestination("campaign", campaign.id, collections) ||
          campaign.externalCampaignUrl ||
          `/marketing#campaign-${campaign.id}`,
        campaignOutcome: campaign.outcomes?.find((outcome) => outcome.featuredMetric),
      };
    }
    case "experience": {
      const experience = collections.experience.find((item) => item.id === reference.id);
      if (!experience) return null;

      return {
        id: experience.id,
        type: "experience",
        title: `${experience.role} · ${experience.organization}`,
        category: "Professional experience",
        summary:
          experience.summary ??
          `${experience.startDate ?? ""}${experience.endDate ? ` – ${experience.endDate}` : ""}`.trim(),
        destination: `/about#experience-${experience.id}`,
        technologies: experience.technologies,
        employmentRole: experience.role,
        organization: experience.organization,
        period: [experience.startDate, experience.endDate].filter(Boolean).join(" – "),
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
