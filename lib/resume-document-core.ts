import type { RecruiterProfileDTO } from "@/types/recruiter";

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
  const projectSections = profile.evidence
    .filter((item) => item.type === "project")
    .map((item) => ({
      title: item.title,
      category: item.category ?? "Software project",
      projectType: item.projectType,
      lifecycleStatus: item.lifecycleStatus,
      summary: item.summary,
      technologies: item.technologies ?? [],
    }));
  const campaignSections = profile.evidence
    .filter((item) => item.type === "campaign")
    .map((item) => ({
      title: item.title,
      category: item.category ?? "Marketing campaign",
      summary: item.summary,
      contributions: item.contributions ?? [],
      campaignOutcome: item.campaignOutcome
        ? `${item.campaignOutcome.numericValue?.toLocaleString("en-CA") ?? item.campaignOutcome.qualitativeDescription ?? ""}${item.campaignOutcome.displaySuffix ?? ""} ${item.campaignOutcome.displayLabel} — campaign-level outcome reported by the portfolio owner; not attributed solely to Samuel.`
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
    skillGroups: profile.capabilities.reduce<
      { title: string; items: string[] }[]
    >((groups, capability) => {
      let group = groups.find((item) => item.title === capability.group);
      if (!group) {
        group = { title: capability.group, items: [] };
        groups.push(group);
      }
      group.items.push(capability.title);
      return groups;
    }, []).map((group) => ({ ...group, items: [...new Set(group.items)] })),
    employmentSections: profile.experience.map((item) => ({
      role: item.role,
      organization: item.organization,
      period: [item.startDate, item.endDate].filter(Boolean).join(" – "),
      summary: item.summary,
      responsibilities: item.responsibilities,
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
