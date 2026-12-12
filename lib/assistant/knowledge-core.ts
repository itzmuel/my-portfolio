import type {
  AssistantEvidence,
  AssistantInterest,
  AssistantKnowledge,
  AssistantRole,
} from "@/types/assistant";
import type {
  CareerInterestCategory,
  PublicEvidenceRecord,
  TypedEvidenceReference,
} from "@/types/portfolio";
import type { RecruiterProfileData } from "@/lib/recruiter-profile-core";
import { resolveRecruiterProfileCore } from "../recruiter-profile-core.ts";
import { resolveTypedEvidenceMany } from "../public-evidence-core.ts";
import { formatCampaignMetric } from "../campaign-metrics.ts";

export interface AssistantKnowledgeInput {
  identity: Pick<RecruiterProfileData["identity"], "name" | "professionalTitle"> & {
    summary: string;
  };
  profileData: RecruiterProfileData;
  careerInterestCategories: readonly CareerInterestCategory[];
}

function evidenceDetails(record: PublicEvidenceRecord): string[] {
  const details = [
    ...(record.technologies ?? []),
    ...(record.contributions ?? []),
    ...(record.type === "experience"
      ? [record.employmentRole, record.organization, record.period]
      : []),
  ].filter((item): item is string => Boolean(item?.trim()));

  if (record.campaignOutcome) {
    const formattedMetric = formatCampaignMetric(record.campaignOutcome);
    if (formattedMetric) {
      details.push(
        `Campaign-level outcome reported by the portfolio owner; not attributed solely to Samuel: ${formattedMetric}`,
      );
    }
  }
  return [...new Set(details)];
}

function knowledgeEvidence(record: PublicEvidenceRecord): AssistantEvidence {
  const reference = { type: record.type, id: record.id } as const;
  return {
    reference,
    key: `${record.type}:${record.id}`,
    title: record.title,
    summary: record.summary,
    destination: record.destination,
    category: record.category,
    details: evidenceDetails(record),
    terms: [
      record.title,
      record.category ?? "",
      ...(record.technologies ?? []),
      ...(record.type === "experience" ? [record.organization ?? "", record.employmentRole ?? ""] : []),
    ],
  };
}

function roleEvidenceReferences(
  profile: NonNullable<ReturnType<typeof resolveRecruiterProfileCore>>,
): TypedEvidenceReference[] {
  return [
    ...profile.featuredEvidence,
    ...profile.supportingEvidence,
    ...profile.resumeEvidence,
    ...profile.experience.map((item) => item.evidence),
  ].map((item) => ({ type: item.type, id: item.id }));
}

function assistantRole(
  roleId: string,
  data: RecruiterProfileData,
  evidence: readonly AssistantEvidence[],
): AssistantRole | null {
  const profile = resolveRecruiterProfileCore(roleId, data);
  if (!profile) return null;
  return {
    id: profile.role.id,
    title: profile.role.title,
    discipline: profile.role.discipline,
    summary: profile.professionalSummary,
    capabilities: profile.capabilities.map((item) => `${item.title}: ${item.description}`),
    experienceIds: profile.experience.map((item) => item.id),
    evidenceIds: roleEvidenceReferences(profile).flatMap((reference) => {
      const key = `${reference.type}:${reference.id}`;
      return evidence.some((item) => item.key === key) ? [key] : [];
    }),
  };
}

function assistantInterests(
  categories: readonly CareerInterestCategory[],
  collections: RecruiterProfileData["collections"],
): AssistantInterest[] {
  return categories
    .slice()
    .sort((left, right) => left.displayOrder - right.displayOrder)
    .flatMap((category) =>
      category.interests
        .filter((interest) => interest.publicVisibility)
        .slice()
        .sort((left, right) => left.displayOrder - right.displayOrder)
        .map((interest) => ({
          id: interest.id,
          category: category.title,
          title: interest.title,
          description: interest.description,
          evidenceIds: resolveTypedEvidenceMany(interest.evidence ?? [], collections)
            .map((item) => `${item.type}:${item.id}`),
        })),
    );
}

export function buildAssistantKnowledge(input: AssistantKnowledgeInput): AssistantKnowledge {
  const { profileData } = input;
  const allReferences: TypedEvidenceReference[] = [
    ...profileData.collections.projects.map((item) => ({ type: "project" as const, id: item.id })),
    ...profileData.collections.campaigns.map((item) => ({ type: "campaign" as const, id: item.id })),
    ...profileData.collections.experience.map((item) => ({ type: "experience" as const, id: item.id })),
  ];
  const evidence = resolveTypedEvidenceMany(allReferences, profileData.collections).map(knowledgeEvidence);
  const roles = profileData.roles
    .filter((role) => role.publicVisibility)
    .flatMap((role) => {
      const item = assistantRole(role.id, profileData, evidence);
      return item ? [item] : [];
    });

  return {
    name: input.identity.name,
    identity: input.identity.professionalTitle,
    summary: input.identity.summary,
    roles,
    evidence,
    interests: assistantInterests(input.careerInterestCategories, profileData.collections),
  };
}
