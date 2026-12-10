import type {
  DeveloperCapability,
  EducationRecord,
  RecognitionRecord,
  TechnicalSkillGroup,
} from "@/types/portfolio";
import { softwareProjects } from "@/data/projects";

const fixMyCityEvidence = [
  { label: "FixMyCity case study", href: "/developer/fixmycity" },
  { label: "FixMyCity source repository", href: "https://github.com/itzmuel/FixMyCity" },
] as const;

const portfolioEvidence = [
  { label: "Portfolio source repository", href: "https://github.com/itzmuel/my-portfolio" },
] as const;

const adminDashboardEvidence = [
  {
    label: "FixMyCity Admin Dashboard repository",
    href: "https://github.com/itzmuel/fixmycity_admin_dashboard",
  },
] as const;

const convoyEvidence = [
  { label: "Convoy source repository", href: "https://github.com/itzmuel/convoy_app" },
] as const;

export const developerCapabilities: readonly DeveloperCapability[] = [
  {
    id: "mobile-development",
    title: "Mobile applications",
    description:
      "Build cross-platform experiences for people reporting local issues and following their submitted reports.",
    evidence: fixMyCityEvidence,
    projectIds: ["fixmycity"],
    verificationStatus: "verified",
  },
  {
    id: "web-development",
    title: "Web application development",
    description:
      "Create responsive interfaces with clear navigation, structured content, and accessible interactions.",
    evidence: portfolioEvidence,
    projectIds: [],
    verificationStatus: "verified",
  },
  {
    id: "data-integration",
    title: "Account-based workflows",
    description:
      "Support account creation, sign-in, and personal views within a mobile application.",
    evidence: fixMyCityEvidence,
    projectIds: ["fixmycity"],
    verificationStatus: "verified",
  },
  {
    id: "location-flows",
    title: "Location-aware reporting",
    description:
      "Capture issue locations and resolve address details as part of a community reporting workflow.",
    evidence: fixMyCityEvidence,
    projectIds: ["fixmycity"],
    verificationStatus: "verified",
  },
  {
    id: "media-flows",
    title: "Photo-supported workflows",
    description:
      "Attach images to reports to provide visual context alongside written details.",
    evidence: fixMyCityEvidence,
    projectIds: ["fixmycity"],
    verificationStatus: "verified",
  },
  {
    id: "administrative-report-review",
    title: "Administrative report review",
    description:
      "Build dashboard workflows for finding and reviewing submitted community reports.",
    evidence: adminDashboardEvidence,
    projectIds: ["fixmycity-admin"],
    verificationStatus: "verified",
  },
  {
    id: "group-navigation",
    title: "Group navigation experiences",
    description:
      "Create group trip flows with convoy setup, a simulated shared map, chat, and member controls.",
    evidence: convoyEvidence,
    projectIds: ["convoy"],
    verificationStatus: "verified",
  },
];

const verifiedProjectTechnologyGroups = softwareProjects
  .filter(
    (project) =>
      project.verificationStatus === "verified" &&
      project.visibility === "public",
  )
  .flatMap((project) =>
    (project.technologyGroups ?? []).map((group) => ({
      title: group.category,
      items: group.items,
      verificationStatus: "verified" as const,
    })),
  );

export const developerTechnicalSkills: readonly TechnicalSkillGroup[] = [
  ...verifiedProjectTechnologyGroups,
  {
    title: "Web development",
    items: ["Next.js", "React", "TypeScript", "Tailwind CSS v4", "Framer Motion"],
    verificationStatus: "verified",
  },
];

export const educationRecords: readonly EducationRecord[] = [
  {
    id: "conestoga-mobile-web-development",
    institution: "Conestoga College",
    qualification: "Diploma",
    field: "Mobile and Web Development",
    completed: true,
    verificationSources: [
      {
        kind: "owner",
        status: "needs-owner-confirmation",
        label: "Owner-provided education record; confirm official qualification wording",
      },
    ],
    verificationStatus: "needs-owner-confirmation",
    verificationNotes: [
      "Confirm the official diploma name and graduation status; add dates only if supplied.",
    ],
  },
  {
    id: "covenant-marketing",
    institution: "Covenant University",
    qualification: "Bachelor of Science",
    field: "Marketing",
    verificationSources: [
      {
        kind: "owner",
        status: "needs-owner-confirmation",
        label: "Owner-provided education record; confirm official qualification wording",
      },
    ],
    verificationStatus: "needs-owner-confirmation",
    verificationNotes: [
      "Confirm the official degree title and completion status; add dates only if supplied.",
    ],
  },
];

export const recognitionRecords: readonly RecognitionRecord[] = [
  {
    id: "fixmycity-best-project",
    title: "Best Project (Capstone) — FixMyCity",
    projectId: "fixmycity",
    verificationSources: [
      {
        kind: "owner",
        status: "needs-owner-confirmation",
        label: "Owner-reported recognition; confirm exact award wording and awarding body",
      },
    ],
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
    title: "Make the scope clear",
    description:
      "Keep project goals, confirmed features, and future ideas distinct.",
  },
] as const;
