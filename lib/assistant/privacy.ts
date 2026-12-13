import type { AssistantKnowledge, AssistantRequest } from "@/types/assistant";

export type AssistantPrivacyClassification =
  | "public-canonical"
  | "private-recruiter-content"
  | "unsupported";

export interface CanonicalExternalRequest {
  classification: AssistantPrivacyClassification;
  request: AssistantRequest | null;
  intent: "public-synthesis" | null;
}

const publicSynthesisPatterns = [
  /\b(synthesi[sz]e|compare|connect|combine|relate)\b/i,
  /\b(engineering|software|development|marketing|strategy|portfolio|projects?)\b/i,
];

function inferResponseLanguage(text: string): NonNullable<AssistantRequest["responseLanguage"]> {
  if (/[äöüß]/i.test(text) || /\b(?:welche|verwendet|sind|berufserfahrung)\b/i.test(text)) return "de";
  if (/[¿¡ñáíóú]/i.test(text) || /\b(?:qué|cuáles|tecnologías|experiencia)\b/i.test(text)) return "es";
  if (/[àâçéèêëîïôûùüÿœ]/i.test(text) || /\b(?:quelles?|comment|technologies|expérience)\b/i.test(text)) return "fr";
  return "en";
}

export function prepareCanonicalExternalRequest(
  request: AssistantRequest,
  knowledge: AssistantKnowledge,
): CanonicalExternalRequest {
  if (request.mode === "job-description" || request.jobDescription.trim()) {
    return { classification: "private-recruiter-content", request: null, intent: null };
  }

  const latest = request.messages.at(-1)?.content ?? "";
  if (!publicSynthesisPatterns.every((pattern) => pattern.test(latest))) {
    return { classification: "unsupported", request: null, intent: null };
  }

  const role = knowledge.roles.find((item) => item.id === request.roleId);
  if (!role) return { classification: "unsupported", request: null, intent: null };

  return {
    classification: "public-canonical",
    intent: "public-synthesis",
    request: {
      mode: "conversation",
      roleId: role.id,
      jobDescription: "",
      responseLanguage: request.responseLanguage === "auto"
        ? inferResponseLanguage(latest)
        : request.responseLanguage,
      messages: [{
        role: "user",
        content: "Synthesize only the verified public portfolio evidence connecting software development and marketing strategy. Clearly distinguish direct evidence, transferable experience, campaign-level outcomes, and unverified claims. Cite only supplied public source identifiers.",
      }],
    },
  };
}
