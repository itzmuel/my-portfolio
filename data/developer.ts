import type {
  CertificationRecord,
  DeveloperCapability,
  EducationRecord,
  RecognitionRecord,
  TechnicalSkillGroup,
} from "@/types/portfolio";
import { professionalExperience } from "@/data/experience";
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
  {
    id: "native-apple-development",
    title: "Native Apple and wearable experiences",
    description:
      "Build secure watchOS experiences with SwiftUI and wearable interface patterns.",
    evidence: [{ label: "BiometricVault project", href: "/developer/projects" }],
    projectIds: ["biometric-vault"],
    verificationStatus: "verified",
  },
  {
    id: "native-android-development",
    title: "Native Android applications",
    description:
      "Develop Android experiences with local data and destination-focused workflows.",
    evidence: [{ label: "Travel Companion project", href: "/developer/projects" }],
    projectIds: ["travel-companion"],
    verificationStatus: "verified",
  },
  {
    id: "cloud-infrastructure",
    title: "Cloud infrastructure and automation",
    description:
      "Provision and organize AWS resources through infrastructure-as-code workflows.",
    evidence: [{ label: "AWS Infrastructure project", href: "/developer/projects" }],
    projectIds: ["aws-infrastructure"],
    verificationStatus: "verified",
  },
  {
    id: "power-platform-solutions",
    title: "Microsoft Power Platform solutions",
    description:
      "Build business applications and automated workflows with Power Apps, Power Automate and Dataverse.",
    evidence: [{ label: "ITWIZE experience", href: "/developer#credentials" }],
    projectIds: [],
    verificationStatus: "verified",
  },
];

const normalizeTechnology = (technology: string) => {
  const normalized = technology.trim().replace(/^Tailwind CSS v4$/i, "Tailwind CSS");
  const aliases: Record<string, string> = {
    Typescript: "TypeScript",
    Javascript: "JavaScript",
    ReactJS: "React",
    NextJS: "Next.js",
    "Node JS": "Node.js",
  };
  return aliases[normalized] ?? normalized;
};

const publicProjectSkills = softwareProjects
  .filter((project) => project.visibility === "public" && project.verificationStatus === "verified")
  .flatMap((project) => [
    ...(project.technologies ?? []),
    ...(project.technologyGroups ?? []).flatMap((group) => [...group.items]),
  ]);

const experienceSkills = professionalExperience
  .filter((record) => record.verificationStatus === "verified")
  .flatMap((record) => [...(record.technologies ?? [])]);

const confirmedSkills = [...new Set([...publicProjectSkills, ...experienceSkills, "Next.js", "React", "TypeScript", "Tailwind CSS"])]
  .map(normalizeTechnology);

const categoryRules: readonly (readonly [string, readonly string[]])[] = [
  ["Programming languages", ["C#", "Dart", "Kotlin", "TypeScript", "JavaScript"]],
  ["Mobile and native development", ["Flutter", "SwiftUI", "watchOS", "Android", "WidgetKit", "Capacitor"]],
  ["Web development", ["Next.js", "React", "Tailwind CSS", "Vite", "Node.js"]],
  ["Backend and data", ["Supabase", "PostgreSQL", "SQLite", "Dataverse", "LINQ", "JSON", "Keychain", ".NET", "Supabase Auth", "Supabase Storage"]],
  ["Cloud and infrastructure", ["AWS", "Terraform", "EC2", "S3", "Lambda"]],
  ["Microsoft Power Platform", ["Microsoft Power Platform", "Power Apps", "Power Automate"]],
  ["Game development", ["Unity"]],
];

const categorized = new Set<string>();
const categorizedGroups = categoryRules
  .map(([title, knownItems]) => {
    const items = [...new Set(confirmedSkills.filter((skill) => knownItems.includes(skill)))];
    items.forEach((item) => categorized.add(item));
    return { title, items, verificationStatus: "verified" as const };
  })
  .filter((group) => group.items.length > 0);

const remainingSkills = [...new Set(confirmedSkills.filter((skill) => !categorized.has(skill)))];

export const developerTechnicalSkills: readonly TechnicalSkillGroup[] = [
  ...categorizedGroups,
  ...(remainingSkills.length
    ? [{ title: "Additional technologies", items: remainingSkills, verificationStatus: "verified" as const }]
    : []),
];

export const educationRecords: readonly EducationRecord[] = [
  {
    id: "conestoga-mobile-web-development",
    institution: "Conestoga College",
    qualification: "Diploma in Mobile and Web Development",
    completed: true,
    verificationSources: [
      {
        kind: "owner",
        status: "verified",
        label: "Owner-confirmed qualification and graduation status",
        claims: ["institution", "qualification", "graduation status"],
      },
    ],
    verificationStatus: "verified",
    verificationNotes: [],
  },
  {
    id: "covenant-marketing",
    institution: "Covenant University",
    qualification: "Bachelor of Science in Marketing",
    verificationSources: [
      {
        kind: "owner",
        status: "verified",
        label: "Owner-confirmed qualification",
        claims: ["institution", "qualification"],
      },
    ],
    verificationStatus: "verified",
    verificationNotes: [],
  },
];

export const recognitionRecords: readonly RecognitionRecord[] = [
  {
    id: "fixmycity-best-project",
    title: "Best Project — FixMyCity",
    projectId: "fixmycity",
    description:
      "FixMyCity received Best Project recognition at Conestoga College as part of its academic capstone presentation.",
    awardingBody: "Conestoga College",
    verificationSources: [
      {
        kind: "owner",
        status: "verified",
        label: "Owner-confirmed Best Project capstone recognition",
        claims: ["recognition", "project", "awarding institution"],
      },
    ],
    verificationStatus: "verified",
    verificationNotes: ["Award date and additional award wording are unspecified."],
  },
];

export const certificationRecords: readonly CertificationRecord[] = [
  {
    id: "comptia-a-plus",
    name: "CompTIA A+",
    issuer: "CompTIA",
    status: "in-progress",
    publicVisibility: true,
    verificationSources: [
      {
        kind: "owner",
        status: "verified",
        label: "Owner-confirmed certification progress",
        claims: ["certification name", "issuer", "status"],
      },
    ],
    verificationStatus: "verified",
    verificationNotes: [
      "Certification is in progress; no exam results, exam dates, credential ID or credential URL are confirmed.",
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
