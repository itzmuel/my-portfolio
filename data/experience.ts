import type { ProfessionalExperience } from "@/types/portfolio";

export const professionalExperience = [
  {
    role: "Software Developer Intern",
    organization: "ITWIZE Technology Solutions",
    verificationStatus: "needs-owner-confirmation",
    verificationNotes: [
      "Confirm the role, employer, dates, and responsibilities before publishing experience details.",
    ],
  },
  {
    role: "Computer Technician",
    organization: "Supremelink Technologies",
    technologies: ["Windows", "Hardware Support", "Networking", "Troubleshooting"],
    verificationStatus: "needs-owner-confirmation",
    verificationNotes: [
      "Confirm the role, employer, dates, technologies, and responsibilities before publishing experience details.",
    ],
  },
  {
    role: "Freelance Developer",
    organization: "Self-Employed",
    verificationStatus: "needs-owner-confirmation",
    verificationNotes: [
      "Confirm dates, client work, project scope, and responsibilities before publishing experience details.",
    ],
  },
] satisfies readonly ProfessionalExperience[];
