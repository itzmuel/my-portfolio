import type {
  CertificationStatus,
  EvidenceReferenceType,
  ProjectLifecycleStatus,
  ProjectType,
} from "./portfolio";
import type { RecruiterRoleId } from "./recruiter";

export type AssistantMode =
  | "conversation"
  | "role-exploration"
  | "job-description"
  | "resume-recommendation";

export type AssistantResponseMode =
  | "local-retrieval"
  | "local-analysis"
  | "local-unsupported"
  | "local-generative"
  | "external-generative"
  | "local-fallback";

export interface AssistantMessage {
  role: "user" | "assistant";
  content: string;
}

export type AssistantEvidenceType = EvidenceReferenceType | "identity" | "education" |
  "recognition" | "certification" | "philosophy" | "story" |
  "career-interest" | "case-study" | "recruiter-profile";

export interface AssistantEvidence {
  reference: { type: AssistantEvidenceType; id: string };
  key: `${AssistantEvidenceType}:${string}`;
  title: string;
  summary: string;
  destination: string;
  category?: string;
  projectType?: ProjectType;
  lifecycleStatus?: ProjectLifecycleStatus;
  deploymentStatus?: "deployed" | "not-deployed";
  details: readonly string[];
  terms: readonly string[];
}

export interface AssistantRole {
  id: RecruiterRoleId;
  title: string;
  discipline: string;
  summary: string;
  capabilities: readonly string[];
  experienceIds: readonly string[];
  evidenceIds: readonly string[];
}

export interface AssistantInterest {
  id: string;
  category: string;
  title: string;
  description: string;
  evidenceIds: readonly string[];
}

export interface AssistantEducation {
  id: string;
  key: `education:${string}`;
  institution: string;
  qualification: string;
  field?: string;
  completed?: boolean;
}

export interface AssistantRecognition {
  id: string;
  key: `recognition:${string}`;
  title: string;
  description?: string;
  awardingBody?: string;
  year?: string;
}

export interface AssistantCertification {
  id: string;
  key: `certification:${string}`;
  name: string;
  issuer: string;
  status: CertificationStatus;
}

export interface AssistantCaseStudy {
  id: string;
  key: `case-study:${string}`;
  sourceKey: `${"project" | "campaign"}:${string}`;
  title: string;
  subtitle: string;
  summary: string;
  destination: string;
  details: readonly string[];
}

export interface AssistantPhilosophy {
  story: { heading: string; paragraphs: readonly string[] };
  heading: string;
  principles: readonly { id: string; title: string; description: string }[];
}

export interface AssistantKnowledge {
  schemaVersion: 1;
  contentVersion: string;
  name: string;
  identity: string;
  summary: string;
  roles: readonly AssistantRole[];
  evidence: readonly AssistantEvidence[];
  interests: readonly AssistantInterest[];
  education: readonly AssistantEducation[];
  recognition: readonly AssistantRecognition[];
  certifications: readonly AssistantCertification[];
  caseStudies: readonly AssistantCaseStudy[];
  philosophy: AssistantPhilosophy;
}

export interface AssistantAction {
  id: string;
  label: string;
  href: string;
  type?: "evidence" | "profile" | "resume-preview" | "resume-download" | "resume-library" | "static-resume" | "contact";
  roleId?: RecruiterRoleId;
  evidenceId?: string;
}

export interface AssistantCitation {
  id: string;
  type: AssistantEvidenceType;
  title: string;
  href: string;
  summary?: string;
  technologies?: readonly string[];
  projectType?: ProjectType;
  lifecycleStatus?: ProjectLifecycleStatus;
}

export interface AssistantReply {
  answer: string;
  citations: readonly AssistantCitation[];
  actions: readonly AssistantAction[];
  jobAnalysis?: {
    summary?: {
      extractedRequirements: number;
      analyzedRequirements: number;
      omittedRequirements: number;
      partialReason?: string;
    };
    requirements: readonly {
      id: string;
      text: string;
      category: string;
      status: "documented" | "related" | "not-established" | "insufficient-information";
      explanation: string;
      evidence: readonly AssistantCitation[];
    }[];
  };
}

export interface AssistantRequest {
  mode: AssistantMode;
  roleId: RecruiterRoleId;
  jobDescription: string;
  jobTitle?: string;
  responseLanguage?: "auto" | "en" | "fr" | "es" | "de";
  messages: readonly AssistantMessage[];
}
