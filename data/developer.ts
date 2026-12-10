import type {
  DeveloperCapability,
  EducationRecord,
  RecognitionRecord,
} from "@/types/portfolio";
import { softwareProjects } from "@/data/projects";

function getFixMyCityTechnologyGroup(category: string): readonly string[] {
  const project = softwareProjects.find((item) => item.id === "fixmycity");
  if (!project) {
    throw new Error("The FixMyCity project record is missing.");
  }
  const group = project.technologyGroups?.find(
    (item) => item.category === category,
  );
  if (!group) {
    throw new Error(`The FixMyCity technology group "${category}" is missing.`);
  }
  return group.items;
}

const portfolioWebTechnologies = ["Next.js", "React", "TypeScript"] as const;
const portfolioInterfaceTechnologies = [
  "Tailwind CSS v4",
  "CSS",
  "Framer Motion",
] as const;

const fixMyCityEvidence = [
  { label: "FixMyCity case study", href: "/developer/fixmycity" },
  { label: "FixMyCity source repository", href: "https://github.com/itzmuel/FixMyCity" },
] as const;

const portfolioEvidence = [
  { label: "Portfolio source repository", href: "https://github.com/itzmuel/my-portfolio" },
] as const;

export const developerCapabilities: readonly DeveloperCapability[] = [
  {
    id: "mobile-development",
    title: "Flutter mobile development",
    description:
      "Mobile application code and documented report flows for a civic issue-reporting project.",
    items: getFixMyCityTechnologyGroup("Mobile development"),
    evidence: fixMyCityEvidence,
    projectIds: ["fixmycity"],
    verificationStatus: "verified",
  },
  {
    id: "web-development",
    title: "Web application development",
    description:
      "A typed, component-based portfolio built with the React and Next.js App Router.",
    items: portfolioWebTechnologies,
    evidence: portfolioEvidence,
    projectIds: [],
    verificationStatus: "verified",
  },
  {
    id: "data-integration",
    title: "Authentication and data services",
    description:
      "Supabase authentication, Postgres, and storage are listed in the FixMyCity project documentation.",
    items: getFixMyCityTechnologyGroup("Data services"),
    evidence: fixMyCityEvidence,
    projectIds: ["fixmycity"],
    verificationStatus: "verified",
  },
  {
    id: "location-flows",
    title: "Location-aware flows",
    description:
      "Location capture and address resolution are documented for the FixMyCity reporting flow.",
    items: getFixMyCityTechnologyGroup("Location"),
    evidence: fixMyCityEvidence,
    projectIds: ["fixmycity"],
    verificationStatus: "verified",
  },
  {
    id: "media-flows",
    title: "Photo-based reporting",
    description:
      "The report flow supports photo attachments, documented alongside the mobile application.",
    items: getFixMyCityTechnologyGroup("Photo reporting"),
    evidence: fixMyCityEvidence,
    projectIds: ["fixmycity"],
    verificationStatus: "verified",
  },
  {
    id: "interface-engineering",
    title: "Responsive interface engineering",
    description:
      "Responsive layouts and reduced-motion-aware interactions in this portfolio implementation.",
    items: portfolioInterfaceTechnologies,
    evidence: portfolioEvidence,
    projectIds: [],
    verificationStatus: "verified",
  },
];

export const educationRecords: readonly EducationRecord[] = [
  {
    id: "education-record-to-confirm",
    verificationStatus: "needs-owner-confirmation",
    verificationNotes: [
      "Confirm the institution, qualification, field of study, and dates before adding an education record.",
    ],
  },
];

export const recognitionRecords: readonly RecognitionRecord[] = [
  {
    id: "fixmycity-best-project",
    title: "Best Project (Capstone) — FixMyCity",
    projectId: "fixmycity",
    verificationStatus: "needs-owner-confirmation",
    verificationNotes: [
      "Confirm the exact award wording, awarding organization, date, and project attribution before publishing.",
    ],
  },
];

export const developerApproach = [
  {
    title: "Start with the real workflow",
    description:
      "Keep the user task and its context visible before choosing a technical solution.",
  },
  {
    title: "Make the interface clear",
    description:
      "Favor readable structure, predictable navigation, and useful feedback across screen sizes.",
  },
  {
    title: "Separate evidence from assumptions",
    description:
      "Describe what the code and project materials support, and leave unconfirmed scope explicit.",
  },
] as const;
