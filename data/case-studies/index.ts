import { fixMyCityCaseStudy } from "@/data/case-studies/fixmycity";
import { flyingFishPoolPartyCaseStudy } from "@/data/case-studies/flying-fish-pool-party";
import { marketingCampaigns, publicMarketingCampaigns } from "@/data/marketing";
import { softwareProjects } from "@/data/projects";
import type { PublicCaseStudyRecord } from "@/types/case-study";

const caseStudies = [fixMyCityCaseStudy, flyingFishPoolPartyCaseStudy] as const;

export function resolvePublicCaseStudy(slug: string): PublicCaseStudyRecord | null {
  const record = caseStudies.find((item) => item.slug === slug);
  if (!record || record.visibility !== "public" || record.publicationStatus !== "published") {
    return null;
  }

  if (record.discipline === "Engineering") {
    const project = softwareProjects.find(
      (item) =>
        item.id === record.sourceId &&
        item.visibility === "public" &&
        item.verificationStatus === "verified",
    );
    if (!project) return null;
  } else if (record.discipline === "Marketing") {
    const campaign = publicMarketingCampaigns.find((item) => item.id === record.sourceId);
    if (!campaign) {
      const source = marketingCampaigns.find((item) => item.id === record.sourceId);
      if (!source || source.visibility !== "public" || source.publicationPermission !== "confirmed") {
        return null;
      }
    }
  }

  return {
    id: record.id,
    slug: record.slug,
    discipline: record.discipline,
    sourceId: record.sourceId,
    title: record.title,
    subtitle: record.subtitle,
    overview: record.overview,
    seoDescription: record.seoDescription,
    heroMedia: record.heroMedia,
    relatedIds: record.relatedIds,
    sections: record.sections,
  };
}
