import type {
  MarketingCampaign,
  MarketingCapability,
} from "@/types/portfolio";

export const marketingCapabilities = [
  {
    title: "Brand Strategy",
    description:
      "Defining the core identity and positioning that sets products apart in crowded markets.",
    tone: "from-marketing/35 to-transparent",
  },
  {
    title: "Growth Analytics",
    description:
      "Data-driven decision making to optimize user acquisition and retention funnels.",
    tone: "from-marketing-warm/35 to-transparent",
  },
  {
    title: "Content Systems",
    description:
      "Scalable content frameworks that communicate value effectively across all channels.",
    tone: "from-developer/35 to-transparent",
  },
] satisfies readonly MarketingCapability[];

export const marketingCampaigns: readonly MarketingCampaign[] = [
  {
    id: "civic-engagement-campaign",
    title: "The Future of Civic Engagement",
    category: "Brand strategy",
    image: "/images/marketing/campaign-preview.png",
    verificationStatus: "needs-owner-confirmation",
    verificationNotes: [
      "Confirm the campaign scope and ownership.",
      "Confirm any reported campaign metrics and measurement periods before publishing them.",
    ],
  },
];
