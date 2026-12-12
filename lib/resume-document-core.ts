import type { RecruiterProfileDTO } from "@/types/recruiter";
import { formatCampaignMetric } from "./campaign-metrics.ts";

function formatEmploymentPeriod(startDate?: string, endDate?: string): string {
  if (!startDate) return endDate ?? "";
  return `${startDate} – ${endDate ?? "Present"}`;
}

function isRepeatedResponsibility(summary: string | undefined, responsibility: string): boolean {
  return Boolean(summary?.toLocaleLowerCase().includes(responsibility.trim().toLocaleLowerCase()));
}

export interface ResumeDocument {
  identity: string;
  professionalTitle: string;
  targetRole: string;
  location: string;
  contact: readonly { label: string; value: string }[];
  professionalSummary: string;
  skillGroups: readonly { title: string; items: readonly string[] }[];
  employmentSections: readonly {
    role: string;
    organization: string;
    period: string;
    summary?: string;
    responsibilities: readonly string[];
  }[];
  projectSections: readonly {
    title: string;
    category: string;
    projectType?: string;
    lifecycleStatus?: string;
    summary: string;
    technologies: readonly string[];
  }[];
  campaignSections: readonly {
    title: string;
    category: string;
    summary: string;
    contributions: readonly string[];
    campaignOutcome?: string;
  }[];
  education: readonly {
    institution: string;
    qualification: string;
    field?: string;
  }[];
  recognition: readonly {
    title: string;
    awardingBody?: string;
    description?: string;
  }[];
  certifications: readonly {
    name: string;
    issuer: string;
    status: string;
  }[];
}

export function buildResumeDocument(profile: RecruiterProfileDTO): ResumeDocument {
  const projectSections = profile.resumeEvidence
    .filter((item) => item.type === "project")
    .map((item) => ({
      title: item.title,
      category: item.category ?? "Software project",
      projectType: item.projectType,
      lifecycleStatus: item.lifecycleStatus,
      summary: item.summary,
      technologies: item.technologies ?? [],
    }));
  const campaignSections = profile.resumeEvidence
    .filter((item) => item.type === "campaign")
    .map((item) => ({
      title: item.title,
      category: item.category ?? "Marketing campaign",
      summary: item.summary,
      contributions: item.contributions ?? [],
      campaignOutcome: item.campaignOutcome && formatCampaignMetric(item.campaignOutcome)
        ? `${formatCampaignMetric(item.campaignOutcome)} — campaign-level outcome reported by the portfolio owner; not attributed solely to Samuel.`
        : undefined,
    }));

  return {
    identity: profile.name,
    professionalTitle: profile.professionalIdentity,
    targetRole: profile.role.title,
    location: profile.location,
    contact: [
      { label: "Email", value: profile.email },
      { label: "LinkedIn", value: profile.linkedin },
      { label: "GitHub", value: profile.github },
    ],
    professionalSummary: profile.professionalSummary,
    skillGroups: profile.skillKeywords.map((group) => ({ ...group, items: [...group.items] })),
    employmentSections: profile.experience.map((item) => ({
      role: item.role,
      organization: item.organization,
      period: formatEmploymentPeriod(item.startDate, item.endDate),
      summary: item.summary,
      responsibilities: item.responsibilities.filter(
        (responsibility) => !isRepeatedResponsibility(item.summary, responsibility),
      ),
    })),
    projectSections,
    campaignSections,
    education: profile.education.map((item) => ({
      institution: item.institution,
      qualification: item.qualification,
      field: item.field,
    })),
    recognition: profile.recognition.map((item) => ({
      title: item.title,
      awardingBody: item.awardingBody,
      description: item.description,
    })),
    certifications: profile.certifications.map((item) => ({
      name: item.name,
      issuer: item.issuer,
      status: item.status === "in-progress" ? "In progress" : item.status,
    })),
  };
}
