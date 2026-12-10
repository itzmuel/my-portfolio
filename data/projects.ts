import type { SoftwareProject } from "@/types/portfolio";

export const softwareProjects: readonly SoftwareProject[] = [
  {
    id: "fixmycity",
    name: "FixMyCity",
    category: "Civic technology",
    summary: "A citizen issue reporting application.",
    technologies: ["Flutter", "Dart"],
    image: "/fixmycity/fix my city.png",
    href: "/developer/fixmycity",
    repository: "https://github.com/itzmuel/FixMyCity",
    verificationStatus: "verified",
    verificationNotes: [
      "Confirm project scope, implemented features, and any non-mobile technologies before publishing them.",
    ],
  },
  {
    id: "convoy",
    name: "Convoy App",
    category: "Mobile application",
    image: "/fixmycity/convoy.jpg",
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
