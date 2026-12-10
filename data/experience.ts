import type { ProfessionalExperience } from "@/types/portfolio";

export const professionalExperience: readonly ProfessionalExperience[] = [
  {
    id: "itwize-application-developer",
    role: "Application Developer",
    organization: "ITWIZE",
    startDate: "2022",
    endDate: "2023",
    summary:
      "Owner-reported work on Microsoft Power Platform business workflow solutions.",
    responsibilities: [
      "Microsoft Power Platform development",
      "Power Apps and Power Automate",
      "Dataverse and business workflow solutions",
    ],
    technologies: ["Microsoft Power Platform", "Power Apps", "Power Automate", "Dataverse"],
    verificationSources: [
      {
        kind: "owner",
        status: "needs-owner-confirmation",
        label: "Owner-provided role and responsibilities; confirm official title and scope",
      },
    ],
    verificationStatus: "needs-owner-confirmation",
    verificationNotes: [
      "Confirm the official organization name and title, dates, employment type, location, and responsibilities.",
    ],
  },
  {
    id: "maxx-connection-brand-strategist",
    role: "Brand Strategist / Administrative Assistant",
    organization: "Maxx Connection",
    startDate: "January 2023",
    endDate: "August 2024",
    summary:
      "Owner-reported work involving project coordination, client communication, and business strategy.",
    responsibilities: [
      "Project coordination",
      "Client communication",
      "Business strategy",
    ],
    verificationSources: [
      {
        kind: "owner",
        status: "needs-owner-confirmation",
        label: "Owner-provided role and responsibilities; confirm official titles and scope",
      },
    ],
    verificationStatus: "needs-owner-confirmation",
    verificationNotes: [
      "Confirm the official role title(s), dates, employment type, location, and responsibilities.",
    ],
  },
  {
    id: "supremelink-technician",
    role: "Computer Technician",
    organization: "Supremelink Technologies",
    technologies: ["Windows", "Hardware Support", "Networking", "Troubleshooting"],
    verificationSources: [
      {
        kind: "owner",
        status: "needs-owner-confirmation",
        label: "Confirm the role and supporting work history",
      },
    ],
    verificationStatus: "needs-owner-confirmation",
    verificationNotes: [
      "Review this record separately; confirm dates, official title, responsibilities, and technologies.",
    ],
  },
  {
    id: "freelance-developer",
    role: "Freelance Developer",
    organization: "Self-Employed",
    verificationSources: [
      {
        kind: "owner",
        status: "needs-owner-confirmation",
        label: "Confirm dates and public-safe client/project details",
      },
    ],
    verificationStatus: "needs-owner-confirmation",
    verificationNotes: [
      "Review this record separately; confirm dates, scope, responsibilities, and which details can be shared publicly.",
    ],
  },
];
