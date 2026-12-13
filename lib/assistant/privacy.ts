import type { AssistantKnowledge, AssistantRequest } from "@/types/assistant";
import { retrieveAssistantContext } from "./core.ts";
import { classifyExternalIntent, containsPrivateRecruiterContent } from "./external-intents.ts";
import type { CanonicalExternalIntent } from "./external-intents.ts";
import { detectResponseLanguage } from "./language.ts";

export type AssistantPrivacyClassification =
  | "public-canonical"
  | "private-recruiter-content"
  | "unsupported";

export type { CanonicalExternalIntent } from "./external-intents.ts";

export interface CanonicalExternalRequest {
  classification: AssistantPrivacyClassification;
  request: AssistantRequest | null;
  intent: CanonicalExternalIntent | null;
  publicEvidenceIds: readonly string[];
}

const intentPrompts: Record<CanonicalExternalIntent, (roleTitle: string) => string> = {
  "technical-background": () =>
    "Summarize the public technical background using only the supplied approved evidence. Separate professional experience from academic and project work. Do not infer skill proficiency or claim unverified production use.",
  "marketing-background": () =>
    "Summarize the public marketing and brand-strategy background using only the supplied approved evidence. Preserve campaign attribution and distinguish campaign-level outcomes from individual achievements.",
  "mobile-development": () =>
    "Summarize the publicly documented mobile-development work using only the supplied approved evidence. Distinguish project and academic work from professional employment, and do not infer deployment.",
  "full-stack-development": () =>
    "Summarize the publicly documented full-stack development work using only the supplied approved evidence. Distinguish directly demonstrated technologies from transferable experience.",
  "power-platform-automation": () =>
    "Summarize the publicly documented Power Platform and automation experience using only the supplied approved evidence. Distinguish professional work from unverified capability claims.",
  "product-management": () =>
    "Summarize public product-management and product-delivery evidence using only the supplied approved evidence. Do not invent ownership, scale, metrics, or outcomes.",
  "project-comparison": () =>
    "Compare only the supplied public project or campaign evidence. Explain the scope and lifecycle of each source, and preserve attribution and uncertainty.",
  "role-summary": (roleTitle) =>
    `Create a concise public professional summary for the ${roleTitle} profile using only the supplied approved evidence. Distinguish demonstrated work from transferable experience and do not claim hiring suitability.`,
  "public-resume-recommendations": (roleTitle) =>
    `Recommend publicly available résumé resources relevant to the ${roleTitle} profile using only the supplied approved evidence. Do not imply access to private, uploaded, or unpublished résumé files.`,
  "multilingual-portfolio-answer": () =>
    "Answer a general public-portfolio question in the requested language using only the supplied approved evidence. Preserve all facts and uncertainty; do not add translated or inferred achievements.",
};

const evidenceTypes: Record<CanonicalExternalIntent, readonly string[]> = {
  "technical-background": ["experience", "project", "education", "certification", "recognition"],
  "marketing-background": ["experience", "campaign", "case-study", "project"],
  "mobile-development": ["project", "experience", "education"],
  "full-stack-development": ["project", "experience", "education"],
  "power-platform-automation": ["experience", "project", "education"],
  "product-management": ["experience", "project", "case-study", "story"],
  "project-comparison": ["project", "campaign", "case-study"],
  "role-summary": ["recruiter-profile", "experience", "project", "campaign", "education"],
  "public-resume-recommendations": ["recruiter-profile", "experience", "project", "education", "recognition", "certification"],
  "multilingual-portfolio-answer": [
    "identity", "story", "experience", "project", "campaign", "case-study",
    "education", "certification", "recognition", "recruiter-profile",
  ],
};

const intentSearchTerms: Record<CanonicalExternalIntent, string> = {
  "technical-background": "software development programming skills technical experience education projects",
  "marketing-background": "marketing brand strategy campaign marketing experience",
  "mobile-development": "mobile application development Flutter Dart project",
  "full-stack-development": "full-stack frontend backend web development project",
  "power-platform-automation": "Power Platform Power Apps Power Automate Power BI automation",
  "product-management": "product management product delivery project",
  "project-comparison": "public portfolio project campaign case study comparison",
  "role-summary": "public professional experience project education skills",
  "public-resume-recommendations": "public résumé role experience skills project",
  "multilingual-portfolio-answer": "public portfolio identity experience project campaign education skills",
};

export function prepareCanonicalExternalRequest(
  request: AssistantRequest,
  knowledge: AssistantKnowledge,
): CanonicalExternalRequest {
  const unsupported: CanonicalExternalRequest = {
    classification: "unsupported",
    request: null,
    intent: null,
    publicEvidenceIds: [],
  };
  if (request.mode === "job-description" || request.jobDescription.trim()) {
    return { ...unsupported, classification: "private-recruiter-content" };
  }
  const latest = request.messages.at(-1)?.content ?? "";
  if (containsPrivateRecruiterContent(latest)) {
    return { ...unsupported, classification: "private-recruiter-content" };
  }
  const intent = classifyExternalIntent(request.mode, latest);
  if (!intent) return unsupported;
  const role = knowledge.roles.find((item) => item.id === request.roleId);
  if (!role) return unsupported;

  const retrievalRequest: AssistantRequest = {
    ...request,
    mode: "conversation",
    jobDescription: "",
    messages: [{
      role: "user",
      content: `${intentSearchTerms[intent]} ${role.title}`,
    }],
  };
  const retrieved = retrieveAssistantContext(knowledge, retrievalRequest);
  const resolvedRole = retrieved.role;
  const allowedTypes = new Set(evidenceTypes[intent]);
  const roleEvidence = intent === "role-summary" || intent === "public-resume-recommendations"
    ? new Set(resolvedRole.evidenceIds)
    : null;
  const publicEvidenceIds = retrieved.evidence
    .filter((item) => allowedTypes.has(item.reference.type) &&
      (!roleEvidence || roleEvidence.has(item.key)))
    .map((item) => item.key)
    .slice(0, 8);
  if (!publicEvidenceIds.length) return unsupported;

  const responseLanguage = request.responseLanguage === "auto"
    ? detectResponseLanguage(latest)
    : request.responseLanguage;
  return {
    classification: "public-canonical",
    intent,
    publicEvidenceIds,
    request: {
      mode: "conversation",
      roleId: resolvedRole.id,
      jobDescription: "",
      responseLanguage,
      messages: [{
        role: "user",
        content: intentPrompts[intent](resolvedRole.title),
      }],
    },
  };
}
