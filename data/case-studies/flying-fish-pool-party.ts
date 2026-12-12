import type { CaseStudyRecord } from "@/types/case-study";

export const flyingFishPoolPartyCaseStudy: CaseStudyRecord = {
  id: "flying-fish-pool-party-case-study",
  slug: "flying-fish-pool-party",
  discipline: "Marketing",
  sourceId: "flying-fish-pool-party",
  publicationStatus: "published",
  visibility: "public",
  title: "Flying Fish Pool Party",
  subtitle: "Connecting a brand with a new generation of consumers.",
  overview:
    "An experiential marketing campaign designed to connect Flying Fish with younger consumers through engaging pool party experiences and brand activation activities.",
  seoDescription:
    "Explore Flying Fish Pool Party, an experiential brand activation campaign by Samuel Onyenwe and Maxx Connection.",
  relatedIds: ["castle-lite-nba-24", "helgg-e-mobility", "ow-couture"],
  sections: [
    {
      id: "campaign-opportunity",
      eyebrow: "01 / Context",
      heading: "Building relevance through shared experiences.",
      type: "narrative",
      paragraphs: [
        "Experiential marketing creates opportunities for consumers to interact with brands through memorable, participatory experiences.",
        "The Flying Fish Pool Party focused on connecting the brand with younger consumers through a social event environment.",
        "The reported audience groups were Gen Z and millennials. No broader audience demographics or pre-campaign research findings are presented here.",
      ],
    },
    {
      id: "campaign-approach",
      eyebrow: "02 / Approach",
      heading: "Creating space for social brand engagement.",
      type: "feature-grid",
      items: [
        { title: "Experiential engagement", description: "Use an event environment to encourage direct interaction with the Flying Fish brand." },
        { title: "Consumer participation", description: "Create a social setting where younger consumers could engage with the campaign experience." },
        { title: "Brand relevance", description: "Position the brand through energy, social connection and an experience-led format." },
        { title: "Team delivery", description: "Carry out the campaign through coordinated work with Maxx Connection and its broader delivery team." },
      ],
    },
    {
      id: "contribution",
      eyebrow: "03 / Contribution",
      heading: "My contribution",
      type: "contribution",
      role: "Brand strategy and campaign support",
      description:
        "Supported campaign development and brand activation activities through Maxx Connection, contributing to the execution of consumer-focused experiential marketing initiatives.",
      outcomes: [
        "Campaign support was individual and team-based rather than sole ownership.",
        "No unconfirmed responsibility for budgets, vendors, negotiations or team leadership is claimed.",
      ],
    },
    {
      id: "outcomes",
      eyebrow: "04 / Outcomes",
      heading: "Reported campaign outcomes",
      type: "metrics",
      description:
        "Reported campaign-level outcomes supplied by the portfolio owner. Individual contributions are separate from overall campaign results.",
      outcomeIds: ["flying-fish-cumulative-footfall"],
    },
    {
      id: "loyalty",
      eyebrow: "05 / Consumer response",
      heading: "Brand loyalty and relevance",
      type: "narrative",
      paragraphs: [
        "The portfolio owner reported strengthened brand loyalty among Gen Z and millennial consumers.",
        "This is presented as a reported campaign outcome, not as an independently quantified customer-retention or repeat-purchase result.",
      ],
    },
  ],
};
