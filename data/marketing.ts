import type {
  MarketingCampaign,
  MarketingCapability,
  PublicMarketingCampaign,
} from "@/types/portfolio";

export const marketingCapabilities: readonly MarketingCapability[] = [
  {
    id: "brand-strategy",
    title: "Brand strategy",
    description:
      "Clarify positioning, messaging and brand direction around clear business and audience needs.",
    supportingExperienceIds: ["maxx-connection-brand-strategist"],
    supportingCampaignIds: ["ow-couture"],
    verificationStatus: "verified",
    publicVisibility: true,
  },
  {
    id: "campaign-development",
    title: "Campaign development",
    description:
      "Shape campaign concepts, coordination plans and creative activities around a defined objective.",
    supportingExperienceIds: ["maxx-connection-brand-strategist"],
    verificationStatus: "verified",
    publicVisibility: true,
  },
  {
    id: "project-coordination",
    title: "Project coordination",
    description:
      "Keep stakeholders, schedules and business priorities aligned throughout project delivery.",
    supportingExperienceIds: ["maxx-connection-brand-strategist"],
    verificationStatus: "verified",
    publicVisibility: true,
  },
  {
    id: "digital-brand-experience",
    title: "Digital brand experiences",
    description:
      "Translate brand and product ideas into responsive, practical web experiences.",
    supportingCampaignIds: ["ow-couture"],
    verificationStatus: "verified",
    publicVisibility: true,
  },
];

export const marketingCampaigns: readonly MarketingCampaign[] = [
  {
    id: "flying-fish-flytime-fest",
    title: "Flying Fish × Flytime Fest",
    brand: "Flying Fish",
    agency: "Maxx Connection",
    industry: "Entertainment",
    category: "Experiential marketing",
    campaignType: "Brand activation",
    visibility: "unconfirmed",
    publicationPermission: "unconfirmed",
    verificationStatus: "needs-owner-confirmation",
    verificationNotes: [
      "Confirm exact campaign title and year.",
      "Confirm Samuel's role, responsibilities and deliverables.",
      "Confirm publication permission and authorized media.",
      "Do not present Samuel as the sole lead or creator.",
    ],
  },
  {
    id: "castle-lite-nba-24",
    title: "Castle Lite × NBA '24",
    brand: "Castle Lite",
    agency: "Maxx Connection",
    industry: "Sports",
    category: "Sports marketing and brand activation",
    campaignType: "Brand activation",
    visibility: "unconfirmed",
    publicationPermission: "unconfirmed",
    verificationStatus: "needs-owner-confirmation",
    verificationNotes: [
      "Confirm exact event or campaign name.",
      "Confirm Samuel's role, responsibilities and deliverables.",
      "Confirm publication permission and authorized media.",
    ],
  },
  {
    id: "vfd-bank",
    title: "VFD Bank",
    brand: "VFD Bank",
    agency: "Maxx Connection",
    industry: "Financial services",
    category: "Financial services marketing",
    campaignType: "Brand activation",
    visibility: "unconfirmed",
    publicationPermission: "unconfirmed",
    verificationStatus: "needs-owner-confirmation",
    verificationNotes: [
      "Confirm the specific campaign.",
      "Confirm responsibilities and any defensible outcomes.",
      "Confirm publication permission and authorized media.",
    ],
  },
  {
    id: "helgg-e-mobility",
    title: "Helgg e-mobility",
    brand: "Helgg",
    industry: "Electric mobility",
    category: "Brand strategy and positioning",
    campaignType: "Brand and operations",
    visibility: "unconfirmed",
    publicationPermission: "unconfirmed",
    verificationStatus: "needs-owner-confirmation",
    verificationNotes: [
      "Confirm professional relationship and period.",
      "Confirm responsibilities and publication permission.",
    ],
  },
  {
    id: "ow-couture",
    title: "OW Couture",
    brand: "OW Couture",
    industry: "Fashion",
    category: "Digital brand experience",
    campaignType: "Web brand experience",
    summary:
      "A fashion website combining responsive web development, visual design and a digital brand experience.",
    role: "Web Developer",
    contributions: [
      "Developed the responsive fashion website.",
    ],
    deliverables: ["Responsive website"],
    channels: ["Web"],
    featured: true,
    visibility: "public",
    publicationPermission: "confirmed",
    verificationStatus: "verified",
    verificationSources: [
      {
        kind: "owner",
        status: "verified",
        label: "Owner-confirmed digital brand experience and technology stack",
        claims: ["project", "role", "technologies", "visibility", "publication"],
      },
    ],
    verificationNotes: [
      "No client relationship or marketing outcome is claimed.",
      "No campaign media or external URL is supplied.",
    ],
  },
];

export const featuredCampaignId = "ow-couture";
export const selectedCampaignIds = ["ow-couture"] as const;

export const publicMarketingCampaigns: readonly PublicMarketingCampaign[] =
  marketingCampaigns
    .filter(
      (campaign) =>
        campaign.visibility === "public" &&
        campaign.publicationPermission === "confirmed" &&
        campaign.verificationStatus === "verified" &&
        Boolean(campaign.summary?.trim()),
    )
    .map((campaign) => ({
      id: campaign.id,
      title: campaign.title,
      brand: campaign.brand,
      agency: campaign.agency,
      industry: campaign.industry,
      category: campaign.category,
      period: campaign.period,
      campaignType: campaign.campaignType,
      summary: campaign.summary as string,
      objective: campaign.objective,
      role: campaign.role,
      contributions: campaign.contributions,
      strategy: campaign.strategy,
      deliverables: campaign.deliverables,
      channels: campaign.channels,
      outcomes: campaign.outcomes,
      image: campaign.image,
      imageAlt: campaign.imageAlt,
      featured: campaign.featured,
      caseStudyUrl: campaign.caseStudyUrl,
      externalCampaignUrl: campaign.externalCampaignUrl,
    }));
