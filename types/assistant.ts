import type { EvidenceReferenceType, TypedEvidenceReference } from "./portfolio";
import type { RecruiterRoleId } from "./recruiter";

export type AssistantMode =
  | "conversation"
  | "role-exploration"
  | "job-description"
  | "resume-recommendation";

export interface AssistantMessage {
  role: "user" | "assistant";
  content: string;
}

export interface AssistantEvidence {
  reference: TypedEvidenceReference;
  key: `${EvidenceReferenceType}:${string}`;
  title: string;
  summary: string;
  destination: string;
  category?: string;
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

export interface AssistantKnowledge {
  name: string;
  identity: string;
  summary: string;
  roles: readonly AssistantRole[];
  evidence: readonly AssistantEvidence[];
  interests: readonly AssistantInterest[];
}

export interface AssistantAction {
  id: string;
  label: string;
  href: string;
}

export interface AssistantCitation {
  id: string;
  type: EvidenceReferenceType;
  title: string;
  href: string;
}

export interface AssistantReply {
  answer: string;
  citations: readonly AssistantCitation[];
  actions: readonly AssistantAction[];
}

export interface AssistantRequest {
  mode: AssistantMode;
  roleId: RecruiterRoleId;
  jobDescription: string;
  messages: readonly AssistantMessage[];
}
