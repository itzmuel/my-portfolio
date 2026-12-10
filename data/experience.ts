import type { ProfessionalExperience } from "@/types/portfolio";

export const professionalExperience: readonly ProfessionalExperience[] = [
  {
    id: "itwize-application-developer",
    role: "Application Developer",
    organization: "ITWIZE",
    startDate: "2022",
    endDate: "2023",
    summary:
      "Developed business applications and workflow solutions using Microsoft Power Platform.",
    responsibilities: [
      "Power Apps application development",
      "Power Automate workflow automation",
      "Dataverse integration",
      "Business workflow solutions",
    ],
    technologies: ["Microsoft Power Platform", "Power Apps", "Power Automate", "Dataverse"],
    verificationSources: [
      {
        kind: "owner",
        status: "verified",
        label: "Owner-confirmed role, period and responsibilities",
        claims: ["role", "period", "responsibilities", "technologies"],
      },
    ],
    verificationStatus: "verified",
    verificationNotes: [
      "Employment type and location remain unspecified.",
      "No performance metrics or exact individual achievements were supplied.",
    ],
  },
  {
    id: "maxx-connection-brand-strategist",
    role: "Brand Strategist / Administrative Assistant",
    organization: "Maxx Connection",
    marketingRoleRelevance: ["brand strategy", "project coordination", "client communication"],
    startDate: "January 2023",
    endDate: "August 2024",
    summary:
      "Supported business strategy, project coordination and client communication, bringing a commercial perspective to problem-solving and project delivery.",
    responsibilities: [
      "Project coordination",
      "Client communication",
      "Business strategy",
    ],
    verificationSources: [
      {
        kind: "owner",
        status: "verified",
        label: "Owner-confirmed role, period and responsibilities",
        claims: ["role", "period", "responsibilities"],
      },
    ],
    verificationStatus: "verified",
    verificationNotes: [
      "Employment type and location remain unspecified.",
      "No numerical achievements or metrics were supplied.",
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
