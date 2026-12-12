import type {
  AboutProfileContent,
  CareerInterestCategory,
} from "@/types/portfolio";

export const aboutProfile: AboutProfileContent = {
  eyebrow: "ENGINEERING × STRATEGY",
  supportingLocationLabel: "Edmonton, Alberta, Canada",
  headline: "Two disciplines. One sharpened edge.",
  introduction:
    "I'm Samuel Onyenwe, a software developer and marketing strategist based in Edmonton, Alberta. I combine technical capabilities with strategic and commercial understanding to build practical digital solutions and meaningful experiences.",
  primaryCta: { label: "Explore my journey", href: "#journey" },
  secondaryCta: { label: "Explore my work", href: "#work" },
  supportingLabel: "Engineering × Strategy",
  story: {
    eyebrow: "01 / MY STORY",
    heading: "Different disciplines. One purpose.",
    paragraphs: [
      "I've always been fascinated by technology and the possibilities it creates. The ability to turn an idea into software that solves a problem, surprises people or changes how they experience something has always inspired me.",
      "But my interests have never been limited to technology alone. My background in marketing has given me a deeper understanding of people, businesses, communication and what makes a product valuable beyond its technical functionality.",
      "Rather than choosing between these disciplines, I made the deliberate decision to develop depth in both. I don't believe in collecting skills simply to say I have them; I believe in developing them to a level where they can be applied confidently, independently and effectively.",
      "Today, I bring these perspectives together to create digital solutions that are not only technically sound but also meaningful to the people and businesses they serve.",
    ],
  },
  philosophyHeading: "How I approach my work.",
  philosophy: [
    { id: "understand", title: "Understand the problem", description: "Start by identifying the actual problem, the people affected and the outcome the solution should support." },
    { id: "strategize", title: "Think strategically", description: "Consider the relationship between user needs, business objectives and technical constraints." },
    { id: "build", title: "Build with purpose", description: "Translate ideas into practical solutions with clear functionality, maintainable implementation and attention to user experience." },
    { id: "improve", title: "Continuously improve", description: "Review what works, identify opportunities for improvement and refine the solution as new information becomes available." },
  ],
  strengthsHeading: "More than one way to solve a problem.",
  strengths: [
    { id: "technical", title: "Technical implementation", description: "Building mobile, web and business applications.", href: "/developer" },
    { id: "commercial", title: "Commercial understanding", description: "Considering customer needs, brand positioning and business objectives.", href: "/marketing" },
    { id: "user-focused", title: "User-focused thinking", description: "Connecting functionality with practical user requirements." },
    { id: "communication", title: "Communication and coordination", description: "Working across technical and business contexts." },
    { id: "adaptability", title: "Adaptability", description: "Applying knowledge across different tools, platforms and disciplines." },
  ],
  featuredProjectIds: ["fixmycity", "ow-couture"],
  featuredCampaignIds: ["flying-fish-pool-party"],
};

export const careerInterestCategories: readonly CareerInterestCategory[] = [
  {
    id: "software-engineering",
    title: "Software Engineering",
    interests: [
      {
        id: "software-engineering",
        categoryId: "software-engineering",
        title: "Software engineering",
        description: "Building reliable, maintainable digital solutions across mobile and web platforms.",
        relatedProjectIds: ["fixmycity", "fixmycity-admin"],
        publicVisibility: true,
        displayOrder: 1,
      },
      {
        id: "mobile-development",
        categoryId: "software-engineering",
        title: "Mobile development",
        description: "Developing cross-platform and native mobile experiences around practical user needs.",
        relatedProjectIds: ["fixmycity", "biometric-vault", "travel-companion", "convoy"],
        publicVisibility: true,
        displayOrder: 2,
      },
      {
        id: "full-stack-development",
        categoryId: "software-engineering",
        title: "Full-stack development",
        description: "Connecting interfaces, application logic and data services into cohesive products.",
        relatedProjectIds: ["fixmycity", "fixmycity-admin", "ow-couture"],
        publicVisibility: true,
        displayOrder: 3,
      },
    ],
  },
  {
    id: "business-technology",
    title: "Business Technology",
    interests: [
      {
        id: "power-platform-automation",
        categoryId: "business-technology",
        title: "Power Platform and automation",
        description: "Building business applications and workflow solutions with Microsoft Power Platform.",
        relatedExperienceIds: ["itwize-application-developer"],
        publicVisibility: true,
        displayOrder: 1,
      },
      {
        id: "digital-transformation",
        categoryId: "business-technology",
        title: "Digital transformation",
        description: "Connecting business needs with practical digital workflows and technology solutions.",
        relatedExperienceIds: ["itwize-application-developer", "maxx-connection-brand-strategist"],
        publicVisibility: true,
        displayOrder: 2,
      },
    ],
  },
  {
    id: "strategy-product",
    title: "Strategy and Product",
    interests: [
      {
        id: "product-management",
        categoryId: "strategy-product",
        title: "Product management",
        description: "Aligning user needs, business objectives and practical digital solutions.",
        relatedProjectIds: ["fixmycity", "ow-couture"],
        publicVisibility: true,
        displayOrder: 1,
      },
      {
        id: "brand-strategy",
        categoryId: "strategy-product",
        title: "Brand strategy",
        description: "Clarifying brand positioning, messaging and campaign direction.",
        relatedCampaignIds: ["helgg-e-mobility", "flying-fish-pool-party"],
        relatedExperienceIds: ["maxx-connection-brand-strategist"],
        publicVisibility: true,
        displayOrder: 2,
      },
      {
        id: "marketing-management",
        categoryId: "strategy-product",
        title: "Marketing management",
        description: "Coordinating campaigns, communications and business objectives.",
        relatedCampaignIds: ["flying-fish-pool-party", "castle-lite-nba-24", "helgg-e-mobility"],
        relatedExperienceIds: ["maxx-connection-brand-strategist"],
        publicVisibility: true,
        displayOrder: 3,
      },
    ],
  },
  {
    id: "independent-collaboration",
    title: "Independent Collaboration",
    interests: [
      {
        id: "freelance-consulting",
        categoryId: "independent-collaboration",
        title: "Freelance and consulting",
        description: "Professional interest in collaborative projects that combine technology, strategy and meaningful outcomes.",
        publicVisibility: true,
        displayOrder: 1,
      },
    ],
  },
];
