import "server-only";

import { fixMyCityCaseStudy } from "@/data/case-studies/fixmycity";
import { flyingFishPoolPartyCaseStudy } from "@/data/case-studies/flying-fish-pool-party";
import { publicMarketingCampaigns } from "@/data/marketing";
import { publicSoftwareProjects } from "@/data/projects";
import { publicCaseStudyDestinations } from "@/data/case-studies/public-destinations";
import type { PublicCaseStudyRecord } from "@/types/case-study";

export { publicCaseStudyDestinations };

const caseStudies = [fixMyCityCaseStudy, flyingFishPoolPartyCaseStudy] as const;

export function resolvePublicCaseStudy(
  slug: string,
  expectedDiscipline?: "Engineering" | "Marketing",
): PublicCaseStudyRecord | null {
  const record = caseStudies.find((item) => item.slug === slug);
  if (
    !record ||
    record.visibility !== "public" ||
    record.publicationStatus !== "published" ||
    (expectedDiscipline && record.discipline !== expectedDiscipline)
  ) {
    return null;
  }

  if (record.discipline === "Engineering") {
    const project = publicSoftwareProjects.find((item) => item.id === record.sourceId);
    if (!project) return null;
  } else if (record.discipline === "Marketing") {
    const campaign = publicMarketingCampaigns.find((item) => item.id === record.sourceId);
    if (!campaign) return null;
  }

  const publicSections = record.sections.map((section) => {
    if (section.type !== "gallery") return section;
    if (record.discipline === "Engineering") {
      const project = record.discipline === "Engineering"
        ? publicSoftwareProjects.find((item) => item.id === record.sourceId)
        : undefined;
      return {
        ...section,
        items: project?.screenshots?.map((shot) => ({
          src: shot.src,
          alt: shot.alt,
          title: shot.title,
          description: shot.description,
        })) ?? [],
      };
    }
    return section;
  });

  const resolvedHeroMedia = record.discipline === "Engineering"
    ? (() => {
        const project = publicSoftwareProjects.find((item) => item.id === record.sourceId);
        const screenshot = project?.screenshots?.[0];
        return screenshot ? { src: screenshot.src, alt: screenshot.alt } : undefined;
      })()
    : record.heroMedia;

  return {
    id: record.id,
    slug: record.slug,
    discipline: record.discipline,
    sourceId: record.sourceId,
    title: record.title,
    subtitle: record.subtitle,
    overview: record.overview,
    seoDescription: record.seoDescription,
    heroMedia: resolvedHeroMedia,
    relatedIds: record.relatedIds,
    sections: publicSections,
  };
}
