import { publicMarketingCampaigns } from "@/data/marketing";
import { recognitionRecords } from "@/data/developer";
import {
  homepageFeaturedProjectIds,
  softwareProjects,
} from "@/data/projects";
import type {
  CareerPathContent,
  CredibilityHighlight,
  FeaturedWorkItem,
} from "@/types/portfolio";

export const careerPaths = [
  {
    id: "developer",
    number: "01",
    discipline: "Engineering",
    title: "Software Developer",
    description:
      "Building mobile applications, web platforms and intelligent systems with a focus on usability, functionality and real-world impact.",
    cta: "Explore engineering",
    href: "/developer",
    image: "/images/home/developer.png",
    imageAlt: "Samuel working at a computer",
  },
  {
    id: "marketing",
    number: "02",
    discipline: "Strategy",
    title: "Marketing Specialist",
    description:
      "Developing brand strategies, creative campaigns and customer-focused experiences that connect business objectives with people.",
    cta: "Explore strategy",
    href: "/marketing",
    image: "/images/marketing/campaign-preview.png",
    imageAlt: "Marketing campaign portfolio artwork",
  },
] satisfies readonly CareerPathContent[];

const fixMyCityRecognition = recognitionRecords.find(
  (record) =>
    record.id === "fixmycity-best-project" &&
    record.verificationStatus === "verified",
);

export const credibilityHighlights = [
  ...(fixMyCityRecognition
    ? [
        {
          id: fixMyCityRecognition.id,
          text: `${fixMyCityRecognition.title} — ${fixMyCityRecognition.awardingBody ?? "Conestoga College capstone recognition"}`,
          verificationStatus: "verified" as const,
        },
      ]
    : []),
  {
    id: "cross-platform-development",
    text: "Cross-platform software development",
    verificationStatus: "verified",
  },
  {
    id: "brand-strategy",
    text: "Brand strategy and campaign experience",
    verificationStatus: "verified",
  },
] satisfies readonly CredibilityHighlight[];

const featuredProjectIds = new Set<string>(homepageFeaturedProjectIds);

const featuredSoftwareProjects: FeaturedWorkItem[] = softwareProjects.flatMap(
  (project) => {
    const destination =
      project.caseStudyUrl ?? project.liveDemoUrl ?? project.repository;
    return featuredProjectIds.has(project.id) &&
    project.featured &&
    project.visibility === "public" &&
    project.verificationStatus === "verified" &&
    project.summary &&
    destination
      ? [
          {
            id: project.id,
            kind: "project",
            title: project.name,
            category: project.category,
            description: project.summary,
            image: project.image,
            href: destination,
            external: !destination.startsWith("/"),
            technologies: project.technologies,
          },
        ]
      : [];
  },
);

const featuredMarketingCampaigns: FeaturedWorkItem[] = publicMarketingCampaigns.flatMap(
  (campaign) => {
    const destination =
      campaign.externalCampaignUrl ?? campaign.caseStudyUrl ?? `/marketing#campaign-${campaign.id}`;
    return campaign.featured
      ? [
          {
            id: campaign.id,
            kind: "campaign" as const,
            title: campaign.title,
            campaign: {
              category: campaign.category,
              channels: campaign.channels,
              primaryMetric: campaign.outcomes?.find((outcome) => outcome.featuredMetric),
            },
            description: campaign.summary,
            image: campaign.image,
            href: destination,
            external: Boolean(destination && !destination.startsWith("/")),
          },
        ]
      : [];
  },
);

export const homepageFeaturedWork = [
  ...featuredSoftwareProjects,
  ...featuredMarketingCampaigns,
] satisfies readonly FeaturedWorkItem[];
