import type {
  ProfessionalExperience,
  PublicProfessionalExperience,
} from "@/types/portfolio";

export const professionalExperience: readonly ProfessionalExperience[] = [
  {
    id: "itwize-application-developer",
    role: "Application Developer",
    organization: "ITWIZE",
    publicVisibility: true,
    employmentStatus: "completed",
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
    associatedCampaignIds: ["flying-fish-pool-party", "castle-lite-nba-24"],
    publicVisibility: true,
    employmentStatus: "completed",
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
    id: "helgg-e-mobility-brand-strategy",
    role: "Brand strategy and operations",
    organization: "Helgg e-mobility",
    employmentStatus: "completed",
    startDate: "2018",
    endDate: "2021",
    summary:
      "Contributed to the development of an electric mobility brand through positioning, messaging, brand voice and business operations.",
    responsibilities: [
      "Brand positioning",
      "Brand voice development",
      "Marketing messaging",
      "Electric mobility business operations",
    ],
    marketingRoleRelevance: ["brand strategy", "market development", "business operations"],
    associatedCampaignIds: ["helgg-e-mobility"],
    publicVisibility: true,
    verificationSources: [
      {
        kind: "owner",
        status: "verified",
        label: "Owner-confirmed role, period and responsibilities",
        claims: ["role", "period", "responsibilities"],
      },
    ],
    verificationStatus: "verified",
    verificationNotes: ["Campaign sign-up figures are retained with the associated campaign record."],
  },
  {
    id: "fidelity-bank-production-sales-intern",
    role: "Production Sales Intern",
    organization: "Fidelity Bank PLC",
    employmentStatus: "completed",
    startDate: "June 2016",
    endDate: "July 2017",
    employmentType: "Internship",
    marketingRoleRelevance: ["business operations", "client-facing experience"],
    publicVisibility: true,
    verificationSources: [
      {
        kind: "owner",
        status: "verified",
        label: "Owner-confirmed title, organization and employment period",
        claims: ["role", "organization", "period", "employment type"],
      },
    ],
    verificationStatus: "verified",
    verificationNotes: ["Detailed responsibilities and achievements were not authorized for publication."],
  },
  {
    id: "supremelink-technician",
    role: "Computer Technician",
    organization: "Supremelink Technologies",
    employmentStatus: "unknown",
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
    employmentStatus: "unknown",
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

export const publicExperienceTimelineIds = [
  "maxx-connection-brand-strategist",
  "itwize-application-developer",
  "helgg-e-mobility-brand-strategy",
  "fidelity-bank-production-sales-intern",
] as const;

export function selectPublicProfessionalExperience(
  records: readonly ProfessionalExperience[],
  chronology: readonly string[],
): ProfessionalExperience[] {
  return records
    .filter(
    (record): record is ProfessionalExperience =>
      record.verificationStatus === "verified" &&
      record.publicVisibility === true,
    )
    .sort((a, b) => {
      const aIndex = chronology.findIndex((id) => id === a.id);
      const bIndex = chronology.findIndex((id) => id === b.id);
      const aRank = aIndex === -1 ? chronology.length : aIndex;
      const bRank = bIndex === -1 ? chronology.length : bIndex;
      if (aRank !== bRank) return aRank - bRank;
      return records.indexOf(a) - records.indexOf(b);
    });
}

export const publicProfessionalExperience = selectPublicProfessionalExperience(
  professionalExperience,
  publicExperienceTimelineIds,
);

export const publicProfessionalExperienceData: readonly PublicProfessionalExperience[] =
  publicProfessionalExperience.map((record) => ({
    id: record.id,
    role: record.role,
    organization: record.organization,
    employmentStatus: record.employmentStatus,
    startDate: record.startDate,
    endDate: record.endDate,
    summary: record.summary,
    responsibilities: record.responsibilities,
    technologies: record.technologies,
  }));
