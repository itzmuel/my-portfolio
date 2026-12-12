import type {
  MarketingCampaign,
  MarketingCapability,
  PublicMarketingCampaign,
} from "@/types/portfolio";

export const marketingCapabilities: readonly MarketingCapability[] = [
  {
    id: "brand-strategy-positioning",
    title: "Brand strategy and positioning",
    description: "Clarifying brand identity, audience relevance, messaging and market positioning.",
    supportingExperienceIds: ["maxx-connection-brand-strategist", "helgg-e-mobility-brand-strategy"],
    supportingCampaignIds: ["helgg-e-mobility", "ow-couture"],
    verificationStatus: "verified",
    publicVisibility: true,
  },
  {
    id: "experiential-marketing",
    title: "Experiential marketing",
    description: "Supporting immersive brand experiences that connect consumers with products and brand values.",
    supportingExperienceIds: ["maxx-connection-brand-strategist"],
    supportingCampaignIds: ["flying-fish-pool-party"],
    verificationStatus: "verified",
    publicVisibility: true,
  },
  {
    id: "sports-marketing-activation",
    title: "Sports marketing and activation",
    description: "Connecting brands with sports communities through participation, engagement and product experiences.",
    supportingExperienceIds: ["maxx-connection-brand-strategist"],
    supportingCampaignIds: ["castle-lite-nba-24"],
    verificationStatus: "verified",
    publicVisibility: true,
  },
  {
    id: "consumer-engagement",
    title: "Consumer engagement",
    description: "Supporting consumer-focused experiences through brand activation and product sampling.",
    supportingCampaignIds: ["flying-fish-pool-party", "castle-lite-nba-24"],
    verificationStatus: "verified",
    publicVisibility: true,
  },
  {
    id: "business-operations-market-development",
    title: "Business operations and market development",
    description: "Connecting brand positioning with operational needs and early-stage market development.",
    supportingExperienceIds: ["helgg-e-mobility-brand-strategy"],
    supportingCampaignIds: ["helgg-e-mobility"],
    verificationStatus: "verified",
    publicVisibility: true,
  },
  {
    id: "digital-brand-experiences",
    title: "Digital brand experiences",
    description: "Translating brand identity into functional, responsive digital experiences.",
    supportingCampaignIds: ["ow-couture"],
    verificationStatus: "verified",
    publicVisibility: true,
  },
];

export const marketingCampaigns: readonly MarketingCampaign[] = [
  {
    id: "flying-fish-pool-party",
    title: "Flying Fish Pool Party",
    brand: "Flying Fish",
    agency: "Maxx Connection",
    industry: "Entertainment",
    period: "2023",
    category: "Experiential marketing",
    campaignType: "Brand activation",
    summary:
      "An experiential marketing campaign designed to connect Flying Fish with younger consumers through engaging pool party experiences and brand activation activities.",
    role: "Brand strategy and campaign support",
    contributions: [
      "Supported campaign development and brand activation activities through Maxx Connection.",
      "Contributed to the execution of consumer-focused experiential marketing initiatives.",
    ],
    outcomeDescriptions: [
      "Recorded cumulative footfall of over 3,000 across experiential events.",
      "Strengthened brand loyalty among Gen Z and millennial consumers, as reported by the portfolio owner.",
    ],
    outcomes: [
      {
        id: "flying-fish-cumulative-footfall",
        displayLabel: "Cumulative event footfall",
        numericValue: 3000,
        displaySuffix: "+",
        unit: "attendees",
        metricDefinition: "Cumulative footfall across experiential events.",
        measurementScope: "Campaign-level reported result",
        verificationSource: "verified",
        verificationStatus: "verified",
        publicVisibility: true,
        featuredMetric: true,
      },
      {
        id: "flying-fish-market-share-growth",
        displayLabel: "Market share growth",
        qualitativeDescription:
          "Owner-reported market share growth of over 100%; measurement period, baseline and methodology remain unspecified.",
        measurementScope: "Campaign-level owner-reported claim",
        verificationSource: "needs-owner-confirmation",
        verificationStatus: "needs-owner-confirmation",
        publicVisibility: false,
        featuredMetric: false,
      },
    ],
    featured: true,
    caseStudyUrl: "/marketing/flying-fish-pool-party",
    visibility: "public",
    publicationPermission: "confirmed",
    verificationStatus: "verified",
    verificationSources: [
      {
        kind: "owner",
        status: "verified",
        label: "Owner-confirmed campaign identity, role, summary and outcomes",
        claims: ["campaign", "agency", "period", "role", "summary", "outcomes", "publication"],
      },
    ],
    verificationNotes: [
      "The market share growth figure remains internal until its definition and supporting context are confirmed.",
    ],
  },
  {
    id: "castle-lite-nba-24",
    title: "Castle Lite × NBA '24",
    brand: "Castle Lite",
    agency: "Maxx Connection",
    industry: "Sports",
    period: "2024",
    category: "Sports marketing",
    campaignType: "Brand activation",
    summary:
      "A basketball-focused brand activation connecting Castle Lite with sports communities through competitive participation, fan engagement and product sampling.",
    role: "Brand strategy and campaign support",
    contributions: [
      "Contributed to campaign development and coordination through Maxx Connection.",
      "Supported the integration of basketball culture and consumer engagement into the brand experience.",
    ],
    outcomeDescriptions: [
      "Generated excitement and interest among basketball teams across Nigeria.",
      "Encouraged participation from basketball teams in competitive campaign activities.",
      "Distributed over 1,000 product samples.",
      "Reported positive consumer preference for Castle Lite following product sampling.",
    ],
    outcomes: [
      {
        id: "castle-lite-product-samples",
        displayLabel: "Product samples distributed",
        numericValue: 1000,
        displaySuffix: "+",
        unit: "samples",
        metricDefinition: "Product samples distributed through the campaign.",
        measurementScope: "Campaign-level owner-reported result",
        verificationSource: "verified",
        verificationStatus: "verified",
        publicVisibility: true,
        featuredMetric: true,
      },
    ],
    visibility: "public",
    publicationPermission: "confirmed",
    verificationStatus: "verified",
    verificationSources: [
      {
        kind: "owner",
        status: "verified",
        label: "Owner-confirmed campaign identity, role, summary and outcomes",
        claims: ["campaign", "agency", "period", "role", "summary", "outcomes", "publication"],
      },
    ],
    verificationNotes: [],
  },
  {
    id: "helgg-e-mobility",
    title: "Helgg e-mobility",
    brand: "Helgg",
    agency: undefined,
    industry: "Electric mobility",
    period: "2018–2021",
    category: "Brand strategy and positioning",
    campaignType: "Brand development and business operations",
    summary:
      "An electric mobility initiative focused on positioning alternative transportation solutions for residential communities and student populations.",
    role: "Brand strategy and operations",
    contributions: [
      "Contributed to brand positioning, brand voice, messaging and electric mobility business operations.",
      "Helped communicate the value of alternative transportation to prospective users.",
    ],
    outcomeDescriptions: [
      "Established the service as an alternative transportation option for residents in residential estates and students in educational communities.",
    ],
    outcomes: [
      {
        id: "helgg-pre-launch-signups",
        displayLabel: "Pre-launch sign-ups",
        numericValue: 500,
        unit: "pre-launch sign-ups",
        metricDefinition: "Recorded pre-launch sign-ups; these were not confirmed as paying customers or active users.",
        measurementScope: "Campaign or initiative-level owner-reported result",
        verificationSource: "verified",
        verificationStatus: "verified",
        publicVisibility: true,
        featuredMetric: true,
      },
    ],
    visibility: "public",
    publicationPermission: "confirmed",
    verificationStatus: "verified",
    verificationSources: [
      {
        kind: "owner",
        status: "verified",
        label: "Owner-confirmed initiative, role, summary and outcomes",
        claims: ["campaign", "period", "role", "summary", "outcomes", "publication"],
      },
    ],
    verificationNotes: [],
  },
  {
    id: "ow-couture",
    title: "OW Couture",
    brand: "OW Couture",
    industry: "Fashion",
    category: "Digital brand experience",
    campaignType: "Web brand experience",
    summary:
      "A digital fashion brand experience demonstrating the intersection of visual identity, responsive web development and digital presentation.",
    role: "Web Developer",
    contributions: ["Developed the responsive fashion website."],
    deliverables: ["Responsive website"],
    channels: ["Web"],
    featured: false,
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
    verificationNotes: [],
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
    verificationSources: [],
    verificationNotes: [
      "Confirm the specific campaign, responsibilities and outcomes.",
      "Confirm publication permission and authorized media.",
    ],
  },
];

export const featuredCampaignId = "flying-fish-pool-party";
export const selectedCampaignIds = [
  "castle-lite-nba-24",
  "helgg-e-mobility",
  "ow-couture",
] as const;

export const publicMarketingCampaigns: readonly PublicMarketingCampaign[] =
  marketingCampaigns
    .filter((campaign) =>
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
      outcomes: campaign.outcomes
        ?.filter((outcome) =>
          outcome.publicVisibility &&
          outcome.verificationStatus === "verified",
        )
        .map((outcome) => ({
          id: outcome.id,
          displayLabel: outcome.displayLabel,
          numericValue: outcome.numericValue,
          displayPrefix: outcome.displayPrefix,
          displaySuffix: outcome.displaySuffix,
          unit: outcome.unit,
          metricDefinition: outcome.metricDefinition,
          measurementScope: outcome.measurementScope,
          measurementPeriod: outcome.measurementPeriod,
          qualitativeDescription: outcome.qualitativeDescription,
          featuredMetric: outcome.featuredMetric,
        })),
      outcomeDescriptions: campaign.outcomeDescriptions,
      image: campaign.image,
      imageAlt: campaign.imageAlt,
      featured: campaign.featured,
      caseStudyUrl: campaign.caseStudyUrl,
      externalCampaignUrl: campaign.externalCampaignUrl,
    }));
