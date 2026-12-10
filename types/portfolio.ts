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
  id: string;
  name: string;
  category: string;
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
  id: string;
  title: string;
  category: string;
  description?: string;
  channels?: readonly string[];
  image: string;
  href?: string;
  verificationStatus: VerificationStatus;
  verificationNotes: readonly string[];
}

export interface CareerPathContent {
  id: "developer" | "marketing";
  number: "01" | "02";
  discipline: string;
  title: string;
  description: string;
  cta: string;
  href: string;
  image: string;
  imageAlt: string;
}

export interface CredibilityHighlight {
  id: string;
  text: string;
  verificationStatus: VerificationStatus;
  verificationNotes?: readonly string[];
}

interface FeaturedWorkBase {
  id: string;
  title: string;
  description: string;
  image: string;
  href: string;
}

export type FeaturedWorkItem =
  | (FeaturedWorkBase & {
      kind: "project";
      category: string;
      technologies?: readonly string[];
    })
  | (FeaturedWorkBase & {
      kind: "campaign";
      campaign: {
        category: string;
        channels?: readonly string[];
      };
    });
