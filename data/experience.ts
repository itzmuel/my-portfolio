import type { ProfessionalExperience } from "@/types/portfolio";

export const professionalExperience: readonly ProfessionalExperience[] = [
  {
    id: "itwize-internship",
    role: "Software Developer Intern",
    organization: "ITWIZE Technology Solutions",
    verificationStatus: "needs-owner-confirmation",
    verificationNotes: [
      "Confirm the role, employer, dates, and responsibilities before publishing experience details.",
    ],
  },
  {
    id: "maxx-connection-role",
    role: "Position details pending confirmation",
    organization: "Maxx Connection",
    verificationStatus: "needs-owner-confirmation",
    verificationNotes: [
      "Confirm the role, employment relationship, dates, and responsibilities before publishing.",
    ],
  },
  {
    id: "supremelink-technician",
    role: "Computer Technician",
    organization: "Supremelink Technologies",
    technologies: ["Windows", "Hardware Support", "Networking", "Troubleshooting"],
    verificationStatus: "needs-owner-confirmation",
    verificationNotes: [
      "Confirm the role, employer, dates, technologies, and responsibilities before publishing experience details.",
    ],
  },
  {
    id: "freelance-developer",
    role: "Freelance Developer",
    organization: "Self-Employed",
    verificationStatus: "needs-owner-confirmation",
    verificationNotes: [
      "Confirm dates, client work, project scope, and responsibilities before publishing experience details.",
    ],
  },
];
