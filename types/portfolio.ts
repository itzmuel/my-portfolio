export type VerificationStatus = "verified" | "needs-owner-confirmation";

export type ProjectLifecycleStatus =
  | "completed"
  | "in-progress"
  | "prototype"
  | "concept"
  | "planned"
  | "paused";

export type ProjectType =
  | "personal"
  | "academic"
  | "capstone"
  | "client"
  | "professional";

export type ProjectDeploymentStatus =
  | "deployed"
  | "not-deployed"
  | "unconfirmed";

export type ProjectVisibility = "public" | "confidential" | "unconfirmed";

export type VerificationSourceKind = "repository" | "owner" | "deployment";

export interface VerificationSource {
  kind: VerificationSourceKind;
  status: VerificationStatus;
  label: string;
  href?: string;
  claims?: readonly string[];
}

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

export interface PortfolioLocation {
  city: string;
  province: string;
  country: string;
  displayLabel: string;
}

export interface PortfolioProfile {
  name: string;
  role: string;
  professionalIdentity?: readonly string[];
  summary: string;
  email: string;
  publicLocation?: PortfolioLocation;
  portrait?: { src: string; alt: string };
  links: {
    github: string;
    linkedin: string;
  };
}

export interface SoftwareProject {
  id: string;
  name: string;
  category: string;
  projectType?: ProjectType;
  projectTypeVerificationStatus?: VerificationStatus;
  lifecycleStatus?: ProjectLifecycleStatus;
  lifecycleVerificationStatus?: VerificationStatus;
  role?: string;
  contribution?: string;
  roleVerificationStatus?: VerificationStatus;
  summary?: string;
  technologies?: readonly string[];
  technologyGroups?: readonly TechnologyGroup[];
  image?: string;
  imageAlt?: string;
  caseStudyUrl?: string;
  liveDemoUrl?: string;
  repository?: string;
  featured?: boolean;
  visibility: ProjectVisibility;
  deploymentStatus?: ProjectDeploymentStatus;
  deploymentVerificationStatus?: VerificationStatus;
  features?: readonly ProjectFeature[];
  screenshots?: readonly ProjectScreenshot[];
  verificationStatus: VerificationStatus;
  verificationSources?: readonly VerificationSource[];
  verificationNotes?: readonly string[];
}

export interface ProfessionalExperience {
  id: string;
  role: string;
  organization: string;
  marketingRoleRelevance?: readonly string[];
  associatedCampaignIds?: readonly string[];
  publicVisibility?: boolean;
  employmentStatus: "current" | "completed" | "unknown";
  startDate?: string;
  endDate?: string;
  employmentType?: string;
  location?: string;
  summary?: string;
  responsibilities?: readonly string[];
  achievements?: readonly string[];
  technologies?: readonly string[];
  verificationSources?: readonly VerificationSource[];
  verificationStatus: VerificationStatus;
  verificationNotes: readonly string[];
}

export interface PublicProfessionalExperience {
  id: string;
  role: string;
  organization: string;
  employmentStatus: "current" | "completed" | "unknown";
  startDate?: string;
  endDate?: string;
  summary?: string;
  responsibilities?: readonly string[];
  technologies?: readonly string[];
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
  completed?: boolean;
  verificationSources?: readonly VerificationSource[];
  verificationStatus: VerificationStatus;
  verificationNotes: readonly string[];
}

export interface RecognitionRecord {
  id: string;
  title: string;
  description?: string;
  projectId?: string;
  awardingBody?: string;
  year?: string;
  verificationSources?: readonly VerificationSource[];
  verificationStatus: VerificationStatus;
  verificationNotes: readonly string[];
}

export type CertificationStatus = "in-progress" | "earned" | "expired";

export interface CertificationRecord {
  id: string;
  name: string;
  issuer: string;
  status: CertificationStatus;
  issueDate?: string;
  expiryDate?: string;
  credentialId?: string;
  credentialUrl?: string;
  publicVisibility: boolean;
  verificationSources?: readonly VerificationSource[];
  verificationStatus: VerificationStatus;
  verificationNotes: readonly string[];
}

export interface RecruiterSkillFocus {
  label: string;
  items: readonly string[];
  verificationStatus: VerificationStatus;
}

export type EvidenceReferenceType = "project" | "campaign" | "experience";

export interface TypedEvidenceReference {
  type: EvidenceReferenceType;
  id: string;
}

export interface PublishedCaseStudyDestination {
  type: EvidenceReferenceType;
  sourceId: string;
  destination: string;
}

export interface PublicEvidenceRecord {
  id: string;
  type: EvidenceReferenceType;
  title: string;
  summary: string;
  destination: string;
  category?: string;
  image?: string;
  imageAlt?: string;
  technologies?: readonly string[];
  contributions?: readonly string[];
  projectType?: ProjectType;
  lifecycleStatus?: ProjectLifecycleStatus;
  campaignOutcome?: PublicCampaignOutcome;
  employmentRole?: string;
  organization?: string;
  period?: string;
}

export interface CareerInterest {
  id: string;
  categoryId: string;
  title: string;
  description: string;
  evidence?: readonly TypedEvidenceReference[];
  publicVisibility: boolean;
  displayOrder: number;
}

export interface CareerInterestCategory {
  id: string;
  title: string;
  displayOrder: number;
  interests: readonly CareerInterest[];
}

export interface WorkingPhilosophyPrinciple {
  id: string;
  title: string;
  description: string;
}

export interface CrossDisciplinaryStrength {
  id: string;
  title: string;
  description: string;
  href?: string;
}

export interface FeaturedProjectPresentation {
  evidence: TypedEvidenceReference;
  discipline: "Engineering" | "Marketing" | "Multidisciplinary";
  description: string;
}

export interface AboutProfileContent {
  eyebrow: string;
  headline: string;
  introduction: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
  supportingLabel: string;
  story: { eyebrow: string; heading: string; paragraphs: readonly string[] };
  philosophyHeading: string;
  philosophy: readonly WorkingPhilosophyPrinciple[];
  strengthsHeading: string;
  strengths: readonly CrossDisciplinaryStrength[];
  featuredWorkPresentations: readonly FeaturedProjectPresentation[];
}

export interface MarketingCapability {
  id: string;
  title: string;
  description: string;
  supportingCampaignIds?: readonly string[];
  supportingExperienceIds?: readonly string[];
  verificationStatus: VerificationStatus;
  publicVisibility: boolean;
}

export type CampaignPublicationPermission = "confirmed" | "unconfirmed" | "not-permitted";
export type CampaignVisibility = "public" | "unconfirmed" | "confidential";

export interface CampaignOutcome {
  id: string;
  displayLabel: string;
  numericValue?: number;
  displayPrefix?: string;
  displaySuffix?: string;
  unit?: string;
  metricDefinition?: string;
  measurementScope?: string;
  measurementPeriod?: string;
  qualitativeDescription?: string;
  verificationSource: VerificationSourceKind;
  verificationStatus: VerificationStatus;
  publicVisibility: boolean;
  featuredMetric?: boolean;
}

export interface PublicCampaignOutcome {
  id: string;
  displayLabel: string;
  numericValue?: number;
  displayPrefix?: string;
  displaySuffix?: string;
  unit?: string;
  metricDefinition?: string;
  measurementScope?: string;
  measurementPeriod?: string;
  qualitativeDescription?: string;
  featuredMetric?: boolean;
}

export interface MarketingCampaign {
  id: string;
  title: string;
  brand?: string;
  agency?: string;
  industry?: string;
  category: string;
  period?: string;
  campaignType?: string;
  summary?: string;
  objective?: string;
  role?: string;
  contributions?: readonly string[];
  strategy?: string;
  deliverables?: readonly string[];
  channels?: readonly string[];
  outcomes?: readonly CampaignOutcome[];
  outcomeDescriptions?: readonly string[];
  media?: readonly string[];
  image?: string;
  imageAlt?: string;
  featured?: boolean;
  visibility: CampaignVisibility;
  publicationPermission: CampaignPublicationPermission;
  verificationStatus: VerificationStatus;
  verificationSources?: readonly VerificationSource[];
  verificationNotes: readonly string[];
  caseStudyUrl?: string;
  externalCampaignUrl?: string;
  description?: string;
  href?: string;
}

export interface PublicMarketingCampaign {
  id: string;
  title: string;
  brand?: string;
  agency?: string;
  industry?: string;
  category: string;
  period?: string;
  campaignType?: string;
  summary: string;
  objective?: string;
  role?: string;
  contributions?: readonly string[];
  strategy?: string;
  deliverables?: readonly string[];
  channels?: readonly string[];
  outcomes?: readonly PublicCampaignOutcome[];
  outcomeDescriptions?: readonly string[];
  image?: string;
  imageAlt?: string;
  featured?: boolean;
  caseStudyUrl?: string;
  externalCampaignUrl?: string;
}

export interface PublicSoftwareProject {
  id: string;
  name: string;
  category: string;
  projectType?: ProjectType;
  lifecycleStatus?: ProjectLifecycleStatus;
  summary?: string;
  technologies?: readonly string[];
  image?: string;
  imageAlt?: string;
  caseStudyUrl?: string;
  liveDemoUrl?: string;
  repository?: string;
  deploymentStatus?: "deployed" | "not-deployed";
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
  image?: string;
  href: string;
  external?: boolean;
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
        primaryMetric?: PublicCampaignOutcome;
      };
    });
