import { marketingCampaigns } from "@/data/marketing";
import { softwareProjects } from "@/data/projects";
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
    image: "/images/home/marketing.png",
    imageAlt: "Marketing campaign portfolio artwork",
  },
] satisfies readonly CareerPathContent[];

export const credibilityHighlights = [
  {
    id: "fixmycity-award",
    text: "Award-winning capstone project — FixMyCity",
    verificationStatus: "needs-owner-confirmation",
    verificationNotes: ["Confirm the award and capstone details before publishing."],
  },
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

const featuredProjectIds = new Set(["fixmycity"]);

const featuredSoftwareProjects: FeaturedWorkItem[] = softwareProjects.flatMap(
  (project) =>
    featuredProjectIds.has(project.id) &&
    project.verificationStatus === "verified" &&
    project.summary &&
    project.href
      ? [
          {
            id: project.id,
            title: project.name,
            category: project.category,
            description: project.summary,
            image: project.image,
            href: project.href,
          },
        ]
      : [],
);

const featuredMarketingCampaigns: FeaturedWorkItem[] = marketingCampaigns.flatMap(
  (campaign) =>
    campaign.verificationStatus === "verified" &&
    campaign.description &&
    campaign.href
      ? [
          {
            id: campaign.id,
            title: campaign.title,
            category: campaign.category,
            description: campaign.description,
            image: campaign.image,
            href: campaign.href,
          },
        ]
      : [],
);

export const homepageFeaturedWork = [
  ...featuredSoftwareProjects,
  ...featuredMarketingCampaigns,
] satisfies readonly FeaturedWorkItem[];
