import type { SoftwareProject } from "@/types/portfolio";

const fixMyCityTechnologyGroups = [
  { category: "Mobile development", items: ["Flutter", "Dart", "go_router"] },
  {
    category: "Data services",
    items: ["Supabase Auth", "PostgreSQL", "Supabase Storage"],
  },
  { category: "Location", items: ["geolocator", "geocoding"] },
  { category: "Photo reporting", items: ["image_picker"] },
] as const;

export const softwareProjects: readonly SoftwareProject[] = [
  {
    id: "fixmycity",
    name: "FixMyCity",
    category: "Civic technology",
    summary:
      "A Flutter mobile app that lets residents report city issues, track their own reports, and browse community reports.",
    technologies: fixMyCityTechnologyGroups.flatMap((group) => group.items),
    technologyGroups: fixMyCityTechnologyGroups,
    image: "/images/projects/fixmycity/cover.png",
    imageAlt: "FixMyCity app icon over a blue and green city-themed background",
    href: "/developer/fixmycity",
    repository: "https://github.com/itzmuel/FixMyCity",
    lifecycleStatus: "needs-owner-confirmation",
    features: [
      {
        id: "account-access",
        title: "Email and password account access",
        description: "The repository documents account creation and sign-in.",
        status: "repository-documented",
        evidence: ["FixMyCity README", "Authentication screens and service"],
      },
      {
        id: "issue-reporting",
        title: "City issue reports",
        description: "Submit a report with a description, location, and photo attachment.",
        status: "repository-documented",
        evidence: ["FixMyCity README", "Report flow and issue service"],
      },
      {
        id: "personal-reports",
        title: "Personal report tracking",
        description: "View and track reports submitted by the signed-in user.",
        status: "repository-documented",
        evidence: ["FixMyCity README", "My Reports screen"],
      },
      {
        id: "community-reports",
        title: "Community reports and status trends",
        description: "Browse community-submitted reports and report status trends.",
        status: "repository-documented",
        evidence: ["FixMyCity README", "Community Reports screen"],
      },
    ],
    screenshots: [
      {
        title: "Home dashboard",
        src: "/images/projects/fixmycity/screenshots/home-dashboard.png",
        alt: "FixMyCity home dashboard on a mobile screen",
        description: "The app's home dashboard.",
      },
      {
        title: "Report issue",
        src: "/images/projects/fixmycity/screenshots/my-reports.png",
        alt: "FixMyCity report issue category selection screen",
        description: "The category selection step in the issue reporting flow.",
      },
      {
        title: "My reports",
        src: "/images/projects/fixmycity/screenshots/report-flow.png",
        alt: "FixMyCity list of the user's reports",
        description: "A list of reports associated with the user.",
      },
      {
        title: "Help and safety",
        src: "/images/projects/fixmycity/screenshots/help-safety.png",
        alt: "FixMyCity help and safety screen",
        description: "The app's help and safety information.",
      },
    ],
    verificationStatus: "verified",
    verificationNotes: [
      "Confirm the current project lifecycle and whether repository-documented features have been tested or deployed.",
      "Confirm Samuel's individual contribution and the official wording of any capstone recognition before publishing those claims.",
    ],
  },
  {
    id: "convoy",
    name: "Convoy App",
    category: "Mobile application",
    image: "/images/projects/convoy/cover.jpg",
    verificationStatus: "needs-owner-confirmation",
    verificationNotes: [
      "Confirm the project description, technology stack, and whether a case study or repository is available.",
    ],
  },
  {
    id: "weather-monitor",
    name: "Weather Monitor",
    category: "Software project",
    image:
      "https://images.unsplash.com/photo-1504608524841-42fe6f032b4b?q=80&w=1200&auto=format&fit=crop",
    verificationStatus: "needs-owner-confirmation",
    verificationNotes: [
      "Confirm the project scope, technology stack, and whether the external visual represents this project.",
    ],
  },
  {
    id: "travel-companion",
    name: "Travel Companion",
    category: "Mobile application",
    image:
      "https://images.unsplash.com/photo-1488646953014-85cb44e25828?q=80&w=1200&auto=format&fit=crop",
    verificationStatus: "needs-owner-confirmation",
    verificationNotes: [
      "Confirm the project description, technology stack, and whether the external visual represents this project.",
    ],
  },
];

export const publicSoftwareProjects = softwareProjects.filter(
  (project) =>
    project.verificationStatus === "verified" &&
    Boolean(project.summary) &&
    Boolean(project.href),
);
