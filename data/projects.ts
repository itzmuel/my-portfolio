import type { PublicSoftwareProject, SoftwareProject } from "@/types/portfolio";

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
    "biometric-vault",
    "travel-companion",
    "ow-couture",
    "aws-infrastructure",
    "drivewise",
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
    projectTypeVerificationStatus: "verified",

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
        title: "My reports",
        src: "/images/projects/fixmycity/screenshots/home-dashboard.png",
        alt: "FixMyCity My Reports screen listing pothole, graffiti, streetlight and dumping reports",
        description: "Personal report list with resolved and submitted status labels.",
      },
      {
        title: "Help and safety",
        src: "/images/projects/fixmycity/screenshots/report-flow.png",
        alt: "FixMyCity Help and Safety screen with emergency guidance and report categories",
        description: "Help and safety information for emergency and issue reporting.",
      },
      {
        title: "Home dashboard",
        src: "/images/projects/fixmycity/screenshots/my-reports.png",
        alt: "FixMyCity home dashboard with report, community and report issue actions",
        description: "Home dashboard and community report summary.",
      },
      {
        title: "Report issue",
        src: "/images/projects/fixmycity/screenshots/help-safety.png",
        alt: "FixMyCity report issue category selection screen",
        description: "Issue category selection for potholes, streetlights, graffiti and dumping.",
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
        status: "verified",
        label: "Owner-confirmed academic capstone context and Best Project recognition",
        claims: ["project type", "recognition"],
      },
      {
        kind: "deployment",
        status: "needs-owner-confirmation",
        label: "Confirm current deployment status",
        claims: ["deployment status"],
      },
    ],
    verificationNotes: [
      "Individual contribution and lifecycle remain unspecified.",
      "Production deployment is not claimed or confirmed.",
      "Portfolio screenshots are existing local assets; source provenance should be visually confirmed.",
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
    category: "Native mobile and wearable development",
    projectType: "academic",
    projectTypeVerificationStatus: "verified",
    summary:
      "An academic watchOS application exploring secure secret storage and wearable interfaces using SwiftUI, Keychain and WidgetKit.",
    technologies: ["SwiftUI", "watchOS", "Keychain", "WidgetKit"],
    technologyGroups: [
      { category: "Apple platforms", items: ["SwiftUI", "watchOS"] },
      { category: "Data security", items: ["Keychain"] },
      { category: "Wearable features", items: ["WidgetKit"] },
    ],
    featured: true,
    visibility: "public",
    verificationStatus: "verified",
    verificationSources: [
      {
        kind: "owner",
        status: "verified",
        label: "Owner-confirmed academic project, stack and description",
        claims: ["project identity", "project type", "summary", "technologies", "visibility"],
      },
    ],
  },
  {
    id: "travel-companion",
    name: "Travel Companion",
    category: "Native Android development",
    projectType: "academic",
    projectTypeVerificationStatus: "verified",
    summary:
      "An academic Android application focused on travel destination management and local data persistence using Kotlin and SQLite.",
    technologies: ["Kotlin", "Android", "SQLite"],
    technologyGroups: [
      { category: "Native Android", items: ["Kotlin", "Android"] },
      { category: "Local data", items: ["SQLite"] },
    ],
    featured: true,
    visibility: "public",
    verificationStatus: "verified",
    verificationSources: [
      {
        kind: "owner",
        status: "verified",
        label: "Owner-confirmed academic project, stack and description",
        claims: ["project identity", "project type", "summary", "technologies", "visibility"],
      },
    ],
  },
  {
    id: "ow-couture",
    name: "OW Couture",
    category: "Web development",
    summary:
      "A fashion website combining responsive web development, visual design and a digital brand experience.",
    technologies: ["Next.js", "React", "Tailwind CSS"],
    technologyGroups: [
      { category: "Web development", items: ["Next.js", "React", "Tailwind CSS"] },
    ],
    visibility: "public",
    verificationStatus: "verified",
    verificationSources: [
      {
        kind: "owner",
        status: "verified",
        label: "Owner-confirmed web project, stack and description",
        claims: ["project identity", "summary", "technologies", "visibility"],
      },
    ],
  },
  {
    id: "aws-infrastructure",
    name: "AWS Infrastructure",
    category: "Cloud infrastructure",
    projectType: "academic",
    projectTypeVerificationStatus: "verified",
    summary:
      "Academic infrastructure projects exploring infrastructure as code and AWS resource provisioning using Terraform.",
    technologies: ["Terraform", "AWS", "EC2", "S3", "Lambda"],
    technologyGroups: [
      { category: "Infrastructure as code", items: ["Terraform"] },
      { category: "AWS cloud", items: ["AWS", "EC2", "S3", "Lambda"] },
    ],
    visibility: "public",
    verificationStatus: "verified",
    verificationSources: [
      {
        kind: "owner",
        status: "verified",
        label: "Owner-confirmed academic infrastructure project, stack and description",
        claims: ["project identity", "project type", "summary", "technologies", "visibility"],
      },
    ],
  },
  {
    id: "weather-monitoring-system",
    name: "Weather Monitoring System",
    category: "Software systems",
    projectType: "academic",
    projectTypeVerificationStatus: "verified",
    summary:
      "A C# console application for managing weather data, querying records with LINQ and supporting asynchronous JSON persistence.",
    technologies: ["C#", ".NET", "LINQ", "JSON"],
    technologyGroups: [
      { category: "Programming languages", items: ["C#"] },
      { category: "Backend and data", items: [".NET", "LINQ", "JSON"] },
    ],
    visibility: "public",
    verificationStatus: "verified",
    verificationSources: [
      {
        kind: "owner",
        status: "verified",
        label: "Owner-confirmed academic project, stack and description",
        claims: ["project identity", "project type", "summary", "technologies", "visibility"],
      },
    ],
  },
  {
    id: "unity-2d-shooter",
    name: "Unity 2D Shooter",
    category: "Game development",
    projectType: "academic",
    projectTypeVerificationStatus: "verified",
    summary:
      "An academic 2D game development project demonstrating gameplay programming using Unity and C#.",
    technologies: ["Unity", "C#"],
    technologyGroups: [
      { category: "Game development", items: ["Unity", "C#"] },
    ],
    visibility: "public",
    verificationStatus: "verified",
    verificationSources: [
      {
        kind: "owner",
        status: "verified",
        label: "Owner-confirmed academic project, stack and description",
        claims: ["project identity", "project type", "summary", "technologies", "visibility"],
      },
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
    visibility: "public",
    deploymentStatus: "unconfirmed",
    deploymentVerificationStatus: "needs-owner-confirmation",
    verificationStatus: "verified",
    verificationSources: [
      {
        kind: "repository",
        status: "verified",
        label: "Public RideWise repository containing the application now named DriveWise",
        href: "https://github.com/itzmuel/RideWise",
        claims: ["summary", "technologies"],
      },
      {
        kind: "owner",
        status: "verified",
        label: "Owner-confirmed DriveWise public name and RideWise repository identity",
        claims: ["project identity", "project name", "visibility"],
      },
      {
        kind: "deployment",
        status: "needs-owner-confirmation",
        label: "Confirm current availability of documented builds",
        claims: ["deployment status"],
      },
    ],
    verificationNotes: [
      "The repository name and application identifiers use RideWise; the public project name is DriveWise.",
      "Repository documentation reports web build and Android debug build verification; iOS compilation is not verified.",
      "Production deployment and live rideshare integration are not claimed or confirmed.",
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

export function selectPublicSoftwareProjects(
  projects: readonly SoftwareProject[],
): readonly SoftwareProject[] {
  return projects.filter(
    (project) =>
    project.visibility === "public" &&
    project.verificationStatus === "verified" &&
    Boolean(project.summary?.trim()) &&
    project.verificationSources?.some((source) => source.status === "verified"),
  );
}

export const publicSoftwareProjects = selectPublicSoftwareProjects(softwareProjects);

export const publicSoftwareProjectData: readonly PublicSoftwareProject[] =
  publicSoftwareProjects.map((project) => ({
    id: project.id,
    name: project.name,
    category: project.category,
    projectType:
      project.projectTypeVerificationStatus === "verified"
        ? project.projectType
        : undefined,
    lifecycleStatus:
      project.lifecycleVerificationStatus === "verified"
        ? project.lifecycleStatus
        : undefined,
    summary: project.summary,
    technologies: project.technologies,
    image: project.image,
    imageAlt: project.imageAlt,
    caseStudyUrl: project.caseStudyUrl,
    repository: project.verificationSources?.some(
      (source) =>
        source.kind === "repository" &&
        source.status === "verified" &&
        source.href === project.repository,
    )
      ? project.repository
      : undefined,
    deploymentStatus:
      project.deploymentVerificationStatus === "verified" &&
      project.deploymentStatus !== "unconfirmed"
        ? project.deploymentStatus
        : undefined,
    liveDemoUrl:
      project.deploymentVerificationStatus === "verified" &&
      project.deploymentStatus === "deployed"
        ? project.liveDemoUrl
        : undefined,
  }));
