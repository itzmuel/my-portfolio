import type {
  CertificationStatus,
  EvidenceReferenceType,
  PublicEvidenceRecord,
  TypedEvidenceReference,
} from "@/types/portfolio";

export type RecruiterRoleId =
  | "general"
  | "software-engineer"
  | "mobile-developer"
  | "full-stack-developer"
  | "power-platform-developer"
  | "digital-transformation"
  | "product-management"
  | "brand-strategist"
  | "marketing-management"
  | "freelance-consulting";

export interface RecruiterRoleConfiguration {
  id: RecruiterRoleId;
  title: string;
  discipline: "Engineering" | "Business technology" | "Product and business" | "Marketing" | "Multidisciplinary" | "General";
  shortDescription: string;
  professionalSummary: string;
  capabilityIds: readonly string[];
  featuredEvidenceReferences: readonly TypedEvidenceReference[];
  resumeEvidenceReferences: readonly TypedEvidenceReference[];
  experienceReferences: readonly string[];
  educationReferences: readonly string[];
  recognitionReferences: readonly string[];
  certificationReferences: readonly string[];
  requirementIds: readonly string[];
  resumeVariantIds: readonly string[];
  displayOrder: number;
  publicVisibility: boolean;
}

export interface RecruiterCapability {
  id: string;
  title: string;
  description: string;
  group: string;
  evidenceReferences: readonly TypedEvidenceReference[];
}

export interface RecruiterRequirement {
  id: string;
  label: string;
  discipline: RecruiterRoleConfiguration["discipline"];
  directCapabilityIds: readonly string[];
  relatedCapabilityIds: readonly string[];
}

export interface RecruiterDiscoveryDiscipline {
  id: RecruiterRoleConfiguration["discipline"];
  label: string;
  requirementIds: readonly string[];
}

export interface RecruiterRoleOption {
  id: RecruiterRoleId;
  title: string;
  discipline: RecruiterRoleConfiguration["discipline"];
  displayOrder: number;
}

export interface RecruiterProfileDTO {
  role: RecruiterRoleOption;
  name: string;
  professionalIdentity: string;
  location: string;
  email: string;
  linkedin: string;
  github: string;
  professionalSummary: string;
  capabilities: readonly (RecruiterCapability & { evidence: readonly PublicEvidenceRecord[] })[];
  featuredEvidence: readonly PublicEvidenceRecord[];
  supportingEvidence: readonly PublicEvidenceRecord[];
  resumeEvidence: readonly PublicEvidenceRecord[];
  experience: readonly RecruiterEmployment[];
  skillKeywords: readonly { title: string; items: readonly string[] }[];
  education: readonly RecruiterEducation[];
  recognition: readonly RecruiterRecognition[];
  certifications: readonly RecruiterCertification[];
}

export interface RecruiterEmployment {
  id: string;
  role: string;
  organization: string;
  employmentStatus: "current" | "completed" | "unknown";
  startDate?: string;
  endDate?: string;
  summary?: string;
  responsibilities: readonly string[];
  technologies: readonly string[];
  evidence: PublicEvidenceRecord;
}

export interface RecruiterEducation {
  id: string;
  institution: string;
  qualification: string;
  field?: string;
  completed?: boolean;
}

export interface RecruiterRecognition {
  id: string;
  title: string;
  description?: string;
  awardingBody?: string;
  year?: string;
}

export interface RecruiterCertification {
  id: string;
  name: string;
  issuer: string;
  status: CertificationStatus;
}

export interface RecruiterRequirementMatch {
  requirementId: string;
  label: string;
  status: "supporting" | "related" | "not-demonstrated";
  evidence: readonly PublicEvidenceRecord[];
}

export interface RecruiterRoleMatch {
  role: RecruiterRoleOption;
  supportingCount: number;
  relatedCount: number;
  requirements: readonly RecruiterRequirementMatch[];
}

export type RecruiterEvidenceType = EvidenceReferenceType;
