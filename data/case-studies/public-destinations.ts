import { fixMyCityCaseStudy } from "./fixmycity.ts";
import { flyingFishPoolPartyCaseStudy } from "./flying-fish-pool-party.ts";
import { publicMarketingCampaigns } from "../marketing.ts";
import { publicSoftwareProjects } from "../projects.ts";
import type {
  EvidenceReferenceType,
  PublishedCaseStudyDestination,
} from "@/types/portfolio";

const caseStudies = [fixMyCityCaseStudy, flyingFishPoolPartyCaseStudy] as const;

export const publicCaseStudyDestinations: readonly PublishedCaseStudyDestination[] =
  caseStudies.flatMap((record) => {
    if (record.publicationStatus !== "published" || record.visibility !== "public") {
      return [];
    }

    const type: EvidenceReferenceType =
      record.discipline === "Engineering" ? "project" : "campaign";
    const sourceExists =
      type === "project"
        ? publicSoftwareProjects.some((item) => item.id === record.sourceId)
        : publicMarketingCampaigns.some((item) => item.id === record.sourceId);
    if (!sourceExists) return [];

    return [{
      type,
      sourceId: record.sourceId,
      destination: `/${record.discipline === "Engineering" ? "developer" : "marketing"}/${record.slug}`,
    }];
  });
