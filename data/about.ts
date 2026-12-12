import type { AboutProfileContent } from "@/types/portfolio";

export const aboutProfile: AboutProfileContent = {
  eyebrow: "THE PERSON BEHIND THE WORK",
  headline: "I connect technology, strategy and people.",
  introduction:
    "I'm Samuel Onyenwe, a software developer and marketing professional with a multidisciplinary background in mobile development, web engineering, business automation and brand strategy. I bring technical thinking and business understanding together to build practical, user-focused solutions.",
  primaryCta: { label: "Explore my journey", href: "#journey" },
  secondaryCta: { label: "Get in touch", href: "#contact" },
  supportingLabel: "Engineering × Strategy",
  story: {
    eyebrow: "01 / MY STORY",
    heading: "Different disciplines. One purpose.",
    paragraphs: [
      "My background spans marketing, business operations and software development. These disciplines have shaped how I approach problems, from understanding an audience and defining a business objective to building the technology that supports it.",
      "My academic background in marketing provides a foundation for understanding customers, communication and commercial objectives. My education in mobile and web development complements that foundation with practical software engineering capabilities.",
      "Through professional experience in brand strategy, application development and business operations, I have developed a multidisciplinary perspective on digital products and business challenges.",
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
