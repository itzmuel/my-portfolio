export type VerificationStatus = "verified" | "needs-owner-confirmation";

export interface PortfolioProfile {
  name: string;
  role: string;
  summary: string;
  email: string;
  links: {
    github: string;
    linkedin: string;
  };
}

export interface SoftwareProject {
  name: string;
  summary?: string;
  technologies?: readonly string[];
  image: string;
  href?: string;
  repository?: string;
  verificationStatus: VerificationStatus;
  verificationNotes?: readonly string[];
}

export interface ProfessionalExperience {
  role: string;
  organization: string;
  technologies?: readonly string[];
  verificationStatus: VerificationStatus;
  verificationNotes: readonly string[];
}

export interface TechnicalSkillGroup {
  title: string;
  items: readonly string[];
  verificationStatus: VerificationStatus;
}

export interface RecruiterSkillFocus {
  label: string;
  items: readonly string[];
  verificationStatus: VerificationStatus;
}

export interface MarketingCapability {
  title: string;
  description: string;
  tone: string;
}

export interface MarketingCampaign {
  title: string;
  image: string;
  verificationStatus: VerificationStatus;
  verificationNotes: readonly string[];
}
