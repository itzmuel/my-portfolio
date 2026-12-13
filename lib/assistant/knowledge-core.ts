import type {
  AssistantCaseStudy,
  AssistantCertification,
  AssistantEducation,
  AssistantEvidence,
  AssistantInterest,
  AssistantKnowledge,
  AssistantPhilosophy,
  AssistantRecognition,
  AssistantRole,
} from "@/types/assistant";
import type {
  AboutProfileContent,
  CareerInterestCategory,
  PublicEvidenceRecord,
  PublicSoftwareProject,
  TypedEvidenceReference,
} from "@/types/portfolio";
import type { PublicCaseStudyRecord, CaseStudySection } from "@/types/case-study";
import type { RecruiterProfileData } from "@/lib/recruiter-profile-core";
import { resolveRecruiterProfileCore } from "../recruiter-profile-core.ts";
import { resolveTypedEvidenceMany } from "../public-evidence-core.ts";
import { formatCampaignMetric, formatCampaignMetricWithLabel } from "../campaign-metrics.ts";
import { dualEdgePhilosophy } from "../../data/about.ts";

export interface AssistantKnowledgeInput {
  identity: Pick<RecruiterProfileData["identity"], "name" | "professionalTitle"> & {
    summary: string;
  };
  profileData: RecruiterProfileData;
  careerInterestCategories: readonly CareerInterestCategory[];
  about: Pick<AboutProfileContent, "story" | "philosophyHeading" | "philosophy">;
  publicCaseStudies: readonly PublicCaseStudyRecord[];
}

export function validateAssistantKnowledge(knowledge: AssistantKnowledge): void {
  if (knowledge.schemaVersion !== 1 || !knowledge.contentVersion ||
      !knowledge.name.trim() || !knowledge.evidence.length) {
    throw new Error("The public assistant knowledge schema is invalid.");
  }
  const keys = new Set<string>();
  for (const item of knowledge.evidence) {
    const internalDestination = item.destination.startsWith("/") && !item.destination.startsWith("//");
    const externalDestination = /^https:\/\/[^\s]+$/i.test(item.destination);
    if (!item.key.trim() || keys.has(item.key) || !item.title.trim() ||
        !item.summary.trim() || (!internalDestination && !externalDestination)) {
      throw new Error("A public assistant evidence record is invalid.");
    }
    keys.add(item.key);
  }
}

function knowledgeVersion(knowledge: Omit<AssistantKnowledge, "schemaVersion" | "contentVersion">): string {
  const text = JSON.stringify(knowledge);
  let hash = 2_166_136_261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16_777_619);
  }
  return (hash >>> 0).toString(36);
}

function caseStudySectionDetails(section: CaseStudySection): string[] {
  switch (section.type) {
    case "narrative":
      return [...section.paragraphs];
    case "feature-grid":
      return section.items.map((item) => `${item.title}: ${item.description}`);
    case "workflow":
      return section.steps.map((step) => `${step.title}: ${step.description}`);
    case "architecture":
      return [
        section.textAlternative,
        ...section.groups.map((group) => `${group.title}: ${group.items.join(", ")}`),
      ];
    case "gallery":
      return section.items.flatMap((item) =>
        item.description ? [`${item.title}: ${item.description}`] : [item.title],
      );
    case "metrics":
      return [section.description];
    case "contribution":
      return [`Role: ${section.role}`, section.description, ...section.outcomes];
    case "recognition":
      return [`${section.title}: ${section.description}`];
    case "reflection":
      return [...section.items];
  }
}

function assistantCaseStudies(
  records: readonly PublicCaseStudyRecord[],
  destinations: RecruiterProfileData["collections"]["caseStudies"],
): AssistantCaseStudy[] {
  return records.flatMap((record) => {
    const sourceType = record.discipline === "Engineering"
      ? "project"
      : record.discipline === "Marketing"
        ? "campaign"
        : null;
    if (!sourceType) return [];

    const destination = destinations.find(
      (item) => item.type === sourceType && item.sourceId === record.sourceId,
    )?.destination;
    if (!destination) return [];

    const sourceKey = `${sourceType}:${record.sourceId}` as const;
    return [{
      id: record.id,
      key: `case-study:${record.id}` as const,
      sourceKey,
      title: record.title,
      subtitle: record.subtitle,
      summary: record.overview,
      destination,
      details: record.sections.flatMap((section) =>
        caseStudySectionDetails(section).map((detail) => `${section.heading}: ${detail}`),
      ),
    }];
  });
}

function evidenceDetails(
  record: PublicEvidenceRecord,
  project: PublicSoftwareProject | undefined,
  caseStudyDetails: readonly string[],
): string[] {
  const details = [
    ...(record.technologies ?? []).map((technology) => `Technology: ${technology}`),
    ...(record.contributions ?? []).map((contribution) => `Contribution: ${contribution}`),
    ...(record.projectType ? [`Project type: ${record.projectType}`] : []),
    ...(record.lifecycleStatus ? [`Lifecycle status: ${record.lifecycleStatus}`] : []),
    ...(project?.deploymentStatus ? [`Deployment status: ${project.deploymentStatus}`] : []),
    ...(record.type === "experience"
      ? [record.employmentRole, record.organization, record.period]
      : []),
    ...caseStudyDetails,
  ].filter((item): item is string => Boolean(item?.trim()));

  if (record.campaignOutcome) {
    const formattedMetric = formatCampaignMetric(record.campaignOutcome);
    if (formattedMetric) {
      details.push(
        `Campaign-level outcome reported by the portfolio owner; not attributed solely to Samuel: ${formattedMetric}`,
      );
      const metricLabel = formatCampaignMetricWithLabel(record.campaignOutcome);
      if (metricLabel) details.push(`Campaign metric: ${metricLabel}`);
      if (record.campaignOutcome.metricDefinition) {
        details.push(`Campaign metric definition: ${record.campaignOutcome.metricDefinition}`);
      }
    }
  }
  return [...new Set(details)];
}

function knowledgeEvidence(
  record: PublicEvidenceRecord,
  projects: readonly PublicSoftwareProject[],
  caseStudies: readonly AssistantCaseStudy[],
): AssistantEvidence {
  const reference = { type: record.type, id: record.id } as const;
  const project = record.type === "project"
    ? projects.find((item) => item.id === record.id)
    : undefined;
  const projectCaseStudy = caseStudies.find((item) => item.sourceKey === `${record.type}:${record.id}`);
  const details = evidenceDetails(record, project, projectCaseStudy?.details ?? []);
  return {
    reference,
    key: `${record.type}:${record.id}`,
    title: record.title,
    summary: record.summary,
    destination: record.destination,
    category: record.category,
    projectType: record.projectType,
    lifecycleStatus: record.lifecycleStatus,
    deploymentStatus: project?.deploymentStatus,
    details,
    terms: [
      record.title,
      record.category ?? "",
      ...(record.technologies ?? []),
      ...(record.type === "experience" ? [record.organization ?? "", record.employmentRole ?? ""] : []),
      ...details,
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

function assistantEducation(profile: RecruiterProfileData): AssistantEducation[] {
  return profile.education.map((item) => ({
    id: item.id,
    key: `education:${item.id}`,
    institution: item.institution,
    qualification: item.qualification,
    field: item.field,
    completed: item.completed,
  }));
}

function assistantRecognition(profile: RecruiterProfileData): AssistantRecognition[] {
  return profile.recognition.map((item) => ({
    id: item.id,
    key: `recognition:${item.id}`,
    title: item.title,
    description: item.description,
    awardingBody: item.awardingBody,
    year: item.year,
  }));
}

function assistantCertifications(profile: RecruiterProfileData): AssistantCertification[] {
  return profile.certifications.map((item) => ({
    id: item.id,
    key: `certification:${item.id}`,
    name: item.name,
    issuer: item.issuer,
    status: item.status,
  }));
}

function assistantPhilosophy(about: AssistantKnowledgeInput["about"]): AssistantPhilosophy {
  return {
    story: {
      heading: about.story.heading,
      paragraphs: [...about.story.paragraphs],
    },
    heading: about.philosophyHeading,
    principles: about.philosophy.map(({ id, title, description }) => ({ id, title, description })),
  };
}

export function buildAssistantKnowledge(input: AssistantKnowledgeInput): AssistantKnowledge {
  const { profileData } = input;
  const caseStudies = assistantCaseStudies(input.publicCaseStudies, profileData.collections.caseStudies);
  const allReferences: TypedEvidenceReference[] = [
    ...profileData.collections.projects.map((item) => ({ type: "project" as const, id: item.id })),
    ...profileData.collections.campaigns.map((item) => ({ type: "campaign" as const, id: item.id })),
    ...profileData.collections.experience.map((item) => ({ type: "experience" as const, id: item.id })),
  ];
  const evidence = resolveTypedEvidenceMany(allReferences, profileData.collections)
    .map((record) => knowledgeEvidence(record, profileData.collections.projects, caseStudies));
  const roles = profileData.roles
    .filter((role) => role.publicVisibility)
    .flatMap((role) => {
      const item = assistantRole(role.id, profileData, evidence);
      return item ? [item] : [];
    });
  const interests = assistantInterests(input.careerInterestCategories, profileData.collections);
  const education = assistantEducation(profileData);
  const recognition = assistantRecognition(profileData);
  const certifications = assistantCertifications(profileData);
  const philosophy = assistantPhilosophy(input.about);
  const additionalEvidence: AssistantEvidence[] = [
    {
      reference: { type: "identity", id: "professional" },
      key: "identity:professional",
      title: input.identity.name,
      summary: input.identity.summary,
      destination: "/about#identity",
      category: "Professional identity",
      details: [input.identity.professionalTitle],
      terms: [input.identity.name, input.identity.professionalTitle],
    },
    ...education.map((item): AssistantEvidence => ({
      reference: { type: "education", id: item.id },
      key: item.key,
      title: item.qualification,
      summary: [item.qualification, item.field, item.institution].filter(Boolean).join(" — "),
      destination: "/about#education",
      category: "Education",
      details: item.completed === undefined ? [] : [item.completed ? "Completed" : "Not completed"],
      terms: [item.qualification, item.institution, item.field ?? ""],
    })),
    ...recognition.map((item): AssistantEvidence => ({
      reference: { type: "recognition", id: item.id },
      key: item.key,
      title: item.title,
      summary: item.description ?? item.title,
      destination: "/about#education",
      category: "Recognition",
      details: [item.awardingBody, item.year].filter((value): value is string => Boolean(value)),
      terms: [item.title, item.awardingBody ?? ""],
    })),
    ...certifications.map((item): AssistantEvidence => ({
      reference: { type: "certification", id: item.id },
      key: item.key,
      title: item.name,
      summary: `${item.name}, ${item.issuer} — ${item.status === "in-progress" ? "In progress" : item.status}`,
      destination: "/developer#credentials",
      category: "Certification",
      details: [`Status: ${item.status}`],
      terms: [item.name, item.issuer, item.status],
    })),
    {
      reference: { type: "philosophy", id: "dual-edge" },
      key: "philosophy:dual-edge",
      title: "The Dual Edge",
      summary: dualEdgePhilosophy.meaning,
      destination: "/about#philosophy",
      category: "Professional philosophy",
      details: [dualEdgePhilosophy.quote, ...philosophy.principles.map((item) => `${item.title}: ${item.description}`)],
      terms: ["dual edge", "philosophy", "engineering", "strategy", "sword"],
    },
    {
      reference: { type: "story", id: "professional" },
      key: "story:professional",
      title: philosophy.story.heading,
      summary: philosophy.story.paragraphs.join(" "),
      destination: "/about#story",
      category: "Professional story",
      details: [],
      terms: ["story", "background", "journey", "career"],
    },
    ...caseStudies.map((item): AssistantEvidence => ({
      reference: { type: "case-study", id: item.id },
      key: item.key,
      title: item.title,
      summary: item.summary,
      destination: item.destination,
      category: "Published case study",
      details: item.details,
      terms: [item.title, item.subtitle, item.sourceKey],
    })),
    ...interests.map((item): AssistantEvidence => ({
      reference: { type: "career-interest", id: item.id },
      key: `career-interest:${item.id}`,
      title: item.title,
      summary: item.description,
      destination: "/about#opportunities",
      category: item.category,
      details: [],
      terms: [item.title, item.category, "career interests"],
    })),
    ...roles.map((item): AssistantEvidence => ({
      reference: { type: "recruiter-profile", id: item.id },
      key: `recruiter-profile:${item.id}`,
      title: item.title,
      summary: item.summary,
      destination: `/recruiter?role=${encodeURIComponent(item.id)}`,
      category: "Recruiter profile",
      details: item.capabilities,
      terms: [item.title, item.discipline],
    })),
  ];

  const knowledge = {
    schemaVersion: 1 as const,
    name: input.identity.name,
    identity: input.identity.professionalTitle,
    summary: input.identity.summary,
    roles,
    evidence: [...evidence, ...additionalEvidence],
    interests,
    education,
    recognition,
    certifications,
    caseStudies,
    philosophy,
  };
  const version = knowledgeVersion(knowledge);
  const result: AssistantKnowledge = { ...knowledge, contentVersion: version };
  validateAssistantKnowledge(result);
  return result;
}
