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

export const developerProjectConfiguration = {
  flagshipProjectId: "fixmycity",
  selectedProjectIds: [
    "fixmycity-admin",
    "convoy",
    "drivewise",
    "biometric-vault",
    "travel-companion",
  ],
} as const;

export const homepageFeaturedProjectIds = ["fixmycity"] as const;

const featuredProjectIds = new Set<string>([
  ...homepageFeaturedProjectIds,
  ...developerProjectConfiguration.selectedProjectIds,
]);

const projectRecords: readonly SoftwareProject[] = [
  {
    id: "fixmycity",
    name: "FixMyCity",
    category: "Civic technology",
    projectType: "capstone",
    projectTypeVerificationStatus: "needs-owner-confirmation",
    summary:
      "A Flutter mobile app for reporting city issues, tracking personal reports, and browsing community reports.",
    technologies: fixMyCityTechnologyGroups.flatMap((group) => group.items),
    technologyGroups: fixMyCityTechnologyGroups,
    image: "/images/projects/fixmycity/cover.png",
    imageAlt: "FixMyCity app icon on a blue and green city-themed background",
    caseStudyUrl: "/developer/fixmycity",
    repository: "https://github.com/itzmuel/FixMyCity",
    featured: true,
    visibility: "public",
    deploymentStatus: "unconfirmed",
    deploymentVerificationStatus: "needs-owner-confirmation",
    features: [
      {
        id: "account-access",
        title: "Account access",
        description: "Create an account and sign in with email and password.",
        status: "repository-documented",
        evidence: ["FixMyCity README", "Authentication screens and service"],
      },
      {
        id: "issue-reporting",
        title: "Issue reporting",
        description: "Submit an issue with a description, location, and photo.",
        status: "repository-documented",
        evidence: ["FixMyCity README", "Report flow and issue service"],
      },
      {
        id: "personal-reports",
        title: "My reports",
        description: "View reports submitted by the signed-in user.",
        status: "repository-documented",
        evidence: ["FixMyCity README", "My Reports screen"],
      },
      {
        id: "community-reports",
        title: "Community reports",
        description: "Browse community reports and report status trends.",
        status: "repository-documented",
        evidence: ["FixMyCity README", "Community Reports screen"],
      },
    ],
    screenshots: [
      {
        title: "Home dashboard",
        src: "/images/projects/fixmycity/screenshots/home-dashboard.png",
        alt: "FixMyCity home dashboard with recent reports and community statistics",
        description: "Home dashboard and recent community reports.",
      },
      {
        title: "Report issue",
        src: "/images/projects/fixmycity/screenshots/report-flow.png",
        alt: "FixMyCity report issue screen with issue categories",
        description: "Issue category selection in the report flow.",
      },
      {
        title: "My reports",
        src: "/images/projects/fixmycity/screenshots/my-reports.png",
        alt: "FixMyCity My Reports list with report statuses",
        description: "Personal report list and status labels.",
      },
      {
        title: "Help and safety",
        src: "/images/projects/fixmycity/screenshots/help-safety.png",
        alt: "FixMyCity help and safety information",
        description: "Help content and emergency guidance.",
      },
    ],
    verificationStatus: "verified",
    verificationSources: [
      {
        kind: "repository",
        status: "verified",
        label: "Public FixMyCity repository",
        href: "https://github.com/itzmuel/FixMyCity",
        claims: ["summary", "features", "technologies"],
      },
      {
        kind: "owner",
        status: "needs-owner-confirmation",
        label: "Confirm capstone context, individual contribution, and lifecycle",
        claims: ["project type", "role", "contribution", "lifecycle"],
      },
      {
        kind: "deployment",
        status: "needs-owner-confirmation",
        label: "Confirm current deployment status",
        claims: ["deployment status"],
      },
    ],
    verificationNotes: [
      "Confirm Samuel's role and individual contribution.",
      "Confirm the capstone context and official wording of the recognition.",
      "Confirm lifecycle and deployment status.",
      "Portfolio screenshots are existing local assets; their source provenance has not been confirmed.",
    ],
  },
  {
    id: "fixmycity-admin",
    name: "FixMyCity Admin Dashboard",
    category: "Admin dashboard",
    summary:
      "A React and TypeScript dashboard for reviewing submitted civic reports, with Supabase-based admin access and report search.",
    technologies: ["React", "TypeScript", "Vite", "Supabase"],
    repository: "https://github.com/itzmuel/fixmycity_admin_dashboard",
    featured: true,
    visibility: "public",
    deploymentStatus: "unconfirmed",
    deploymentVerificationStatus: "needs-owner-confirmation",
    verificationStatus: "verified",
    verificationSources: [
      {
        kind: "repository",
        status: "verified",
        label: "Public FixMyCity Admin Dashboard repository",
        href: "https://github.com/itzmuel/fixmycity_admin_dashboard",
        claims: ["summary", "technologies"],
      },
      {
        kind: "owner",
        status: "needs-owner-confirmation",
        label: "Confirm project type and individual contribution",
        claims: ["project type", "role", "contribution"],
      },
      {
        kind: "deployment",
        status: "needs-owner-confirmation",
        label: "Confirm whether the repository homepage is currently live",
        claims: ["deployment status"],
      },
    ],
    verificationNotes: [
      "README and project files document an admin dashboard and Supabase access flow.",
      "Repository assets include application icons and a background, not confirmed UI screenshots.",
      "Confirm Samuel's role and whether the Vercel homepage is a current deployment.",
    ],
  },
  {
    id: "biometric-vault",
    name: "BiometricVault",
    category: "Software project",
    featured: true,
    visibility: "unconfirmed",
    verificationStatus: "needs-owner-confirmation",
    verificationSources: [
      {
        kind: "repository",
        status: "needs-owner-confirmation",
        label: "No matching public repository found under itzmuel",
      },
    ],
    verificationNotes: [
      "Provide a public repository or owner-confirmed summary, stack, role, and visibility before publishing.",
    ],
  },
  {
    id: "travel-companion",
    name: "Travel Companion",
    category: "Software project",
    featured: true,
    visibility: "unconfirmed",
    verificationStatus: "needs-owner-confirmation",
    verificationSources: [
      {
        kind: "repository",
        status: "needs-owner-confirmation",
        label: "No matching public repository found under itzmuel",
      },
    ],
    verificationNotes: [
      "Provide a public repository or owner-confirmed summary, stack, role, and visibility before publishing.",
    ],
  },
  {
    id: "ow-couture",
    name: "OW Couture",
    category: "Software project",
    visibility: "unconfirmed",
    verificationStatus: "needs-owner-confirmation",
    verificationSources: [
      {
        kind: "repository",
        status: "needs-owner-confirmation",
        label: "No matching public repository found under itzmuel",
      },
    ],
    verificationNotes: [
      "A similarly named repository under another owner is not evidence for this project.",
      "Provide the correct repository or owner-confirmed project details and visibility before publishing.",
    ],
  },
  {
    id: "aws-infrastructure",
    name: "AWS Infrastructure",
    category: "Cloud infrastructure",
    visibility: "unconfirmed",
    verificationStatus: "needs-owner-confirmation",
    verificationSources: [
      {
        kind: "repository",
        status: "needs-owner-confirmation",
        label: "No matching public repository found under itzmuel",
      },
    ],
    verificationNotes: [
      "Provide a public repository or owner-confirmed summary, technologies, role, and visibility before publishing.",
    ],
  },
  {
    id: "weather-monitoring-system",
    name: "Weather Monitoring System",
    category: "Software project",
    visibility: "unconfirmed",
    verificationStatus: "needs-owner-confirmation",
    verificationSources: [
      {
        kind: "repository",
        status: "needs-owner-confirmation",
        label: "No matching public repository found under itzmuel",
      },
    ],
    verificationNotes: [
      "Provide a public repository or owner-confirmed summary, stack, role, and visibility before publishing.",
    ],
  },
  {
    id: "unity-2d-shooter",
    name: "Unity 2D Shooter",
    category: "Game development",
    visibility: "unconfirmed",
    verificationStatus: "needs-owner-confirmation",
    verificationSources: [
      {
        kind: "repository",
        status: "needs-owner-confirmation",
        label: "No matching public repository found under itzmuel",
      },
    ],
    verificationNotes: [
      "Provide a public repository or owner-confirmed summary, technologies, role, and visibility before publishing.",
    ],
  },
  {
    id: "drivewise",
    name: "DriveWise",
    category: "Mobile and web application",
    summary:
      "A trip-cost and mileage app for planning rideshare earnings, recording trips, and tracking daily totals.",
    technologies: ["Capacitor", "Node.js", "Vite"],
    repository: "https://github.com/itzmuel/RideWise",
    featured: true,
    visibility: "unconfirmed",
    deploymentStatus: "unconfirmed",
    deploymentVerificationStatus: "needs-owner-confirmation",
    verificationStatus: "needs-owner-confirmation",
    verificationSources: [
      {
        kind: "repository",
        status: "verified",
        label: "Public RideWise repository; README title says DriveWise",
        href: "https://github.com/itzmuel/RideWise",
        claims: ["summary", "technologies"],
      },
      {
        kind: "owner",
        status: "needs-owner-confirmation",
        label: "Confirm whether DriveWise and RideWise refer to the same project",
        claims: ["project identity", "project name", "role", "contribution"],
      },
      {
        kind: "deployment",
        status: "needs-owner-confirmation",
        label: "Confirm current availability of documented builds",
        claims: ["deployment status"],
      },
    ],
    verificationNotes: [
      "README refers to DriveWise while the repository name and application identifiers use RideWise.",
      "Repository documentation reports web build and Android debug build verification; iOS compilation is not verified.",
      "Resolve project naming and Samuel's role before publishing this record.",
    ],
  },
  {
    id: "convoy",
    name: "Convoy",
    category: "Group navigation",
    summary:
      "A Flutter group-navigation prototype with convoy creation, a simulated shared map, chat, and member controls.",
    technologies: ["Flutter", "Dart"],
    repository: "https://github.com/itzmuel/convoy_app",
    featured: true,
    lifecycleStatus: "prototype",
    lifecycleVerificationStatus: "verified",
    visibility: "public",
    deploymentStatus: "unconfirmed",
    deploymentVerificationStatus: "needs-owner-confirmation",
    verificationStatus: "verified",
    verificationSources: [
      {
        kind: "repository",
        status: "verified",
        label: "Public Convoy App repository",
        href: "https://github.com/itzmuel/convoy_app",
        claims: ["summary", "technologies", "lifecycle"],
      },
      {
        kind: "owner",
        status: "needs-owner-confirmation",
        label: "Confirm Samuel's role and individual contribution",
        claims: ["project type", "role", "contribution"],
      },
      {
        kind: "deployment",
        status: "needs-owner-confirmation",
        label: "Confirm whether any demo is currently deployed",
        claims: ["deployment status"],
      },
    ],
    verificationNotes: [
      "Repository README describes simulated movement and identifies live GPS, real-time Firebase synchronization, production authentication, and voice integration as future work.",
    ],
  },
];

export const softwareProjects: readonly SoftwareProject[] = projectRecords.map(
  (project) => ({
    ...project,
    featured: featuredProjectIds.has(project.id),
  }),
);

export const publicSoftwareProjects = softwareProjects.filter(
  (project) =>
    project.visibility === "public" &&
    project.verificationStatus === "verified" &&
    Boolean(project.summary?.trim()) &&
    project.verificationSources?.some((source) => source.status === "verified"),
);
