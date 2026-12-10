export type VerificationStatus = "verified" | "needs-owner-confirmation";

export type ProjectLifecycleStatus =
  | "in-progress"
  | "completed"
  | "planned"
  | "paused"
  | "needs-owner-confirmation";

export type ProjectFeatureStatus =
  | "repository-documented"
  | "planned"
  | "needs-owner-confirmation";

export interface ProjectFeature {
  id: string;
  title: string;
  description: string;
  status: ProjectFeatureStatus;
  evidence: readonly string[];
}

export interface ProjectScreenshot {
  title: string;
  src: string;
  alt: string;
  description: string;
}

export interface TechnologyGroup {
  category: string;
  items: readonly string[];
}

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
  technologyGroups?: readonly TechnologyGroup[];
  image: string;
  imageAlt?: string;
  href?: string;
  repository?: string;
  lifecycleStatus?: ProjectLifecycleStatus;
  features?: readonly ProjectFeature[];
  screenshots?: readonly ProjectScreenshot[];
  verificationStatus: VerificationStatus;
  verificationNotes?: readonly string[];
}

export interface ProfessionalExperience {
  id?: string;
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

export interface EvidenceReference {
  label: string;
  href: string;
}

export interface DeveloperCapability {
  id: string;
  title: string;
  description: string;
  items: readonly string[];
  evidence: readonly EvidenceReference[];
  projectIds: readonly string[];
  verificationStatus: VerificationStatus;
}

export interface EducationRecord {
  id: string;
  institution?: string;
  qualification?: string;
  field?: string;
  period?: string;
  verificationStatus: VerificationStatus;
  verificationNotes: readonly string[];
}

export interface RecognitionRecord {
  id: string;
  title: string;
  projectId?: string;
  awardingBody?: string;
  year?: string;
  verificationStatus: VerificationStatus;
  verificationNotes: readonly string[];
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
