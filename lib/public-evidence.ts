import "server-only";

import { publicProfessionalExperience } from "@/data/experience";
import { publicMarketingCampaigns } from "@/data/marketing";
import { publicSoftwareProjects } from "@/data/projects";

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

export function resolvePublicEvidence(id: string): PublicEvidence | null {
  const project = publicSoftwareProjects.find((item) => item.id === id);
  if (project) {
    return {
      id: project.id,
      type: "project",
      title: project.name,
      summary: project.summary ?? project.category,
      destination: project.caseStudyUrl ?? project.liveDemoUrl ?? project.repository ?? `/developer/projects#project-${project.id}`,
      technologies: project.technologies,
    };
  }

  const campaign = publicMarketingCampaigns.find((item) => item.id === id);
  if (campaign) {
    return {
      id: campaign.id,
      type: "campaign",
      title: campaign.title,
      summary: campaign.summary,
      destination: campaign.caseStudyUrl ?? `/marketing#campaign-${campaign.id}`,
    };
  }

  const experience = publicProfessionalExperience.find((item) => item.id === id);
  if (experience) {
    return {
      id: experience.id,
      type: "experience",
      title: `${experience.role} · ${experience.organization}`,
      summary: experience.summary ?? `${experience.startDate ?? ""}${experience.endDate ? ` – ${experience.endDate}` : ""}`.trim(),
      destination: `/about#experience-${experience.id}`,
      technologies: experience.technologies,
    };
  }

  return null;
}

export function resolvePublicEvidenceMany(ids: readonly string[]): readonly PublicEvidence[] {
  const evidence: PublicEvidence[] = [];
  ids.forEach((id) => {
    const item = resolvePublicEvidence(id);
    if (item && !evidence.some((existing) => existing.id === item.id && existing.type === item.type)) {
      evidence.push(item);
    }
  });
  return evidence;
}
