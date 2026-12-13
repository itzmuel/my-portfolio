import type {
  AssistantAction,
  AssistantCitation,
  AssistantEvidence,
  AssistantKnowledge,
  AssistantReply,
  AssistantRequest,
} from "@/types/assistant";
import {
  createAssistantActions,
  retrieveAssistantContext,
  resolveAssistantRoles,
} from "./core.ts";
import type { PreparedAssistantRequest } from "./service.ts";

export type LocalResponseMode = "local-retrieval" | "local-analysis" | "local-unsupported" | "local-fallback";

export interface LocalAssistantResult {
  reply: AssistantReply;
  responseMode: LocalResponseMode;
}

type RequirementStatus = NonNullable<AssistantReply["jobAnalysis"]>["requirements"][number]["status"];

const stopWords = new Set([
  "a", "an", "and", "are", "as", "at", "be", "by", "can", "for", "from", "has", "have",
  "in", "is", "it", "of", "on", "or", "that", "the", "their", "this", "to", "with",
  "experience", "development", "developer", "software", "working", "knowledge", "skills",
  "ability", "using", "technology", "technologies", "years", "year", "required",
  "requirement", "proficiency", "proficient", "applications", "application", "platform",
  "tools", "strong", "familiarity", "plus", "preferred",
]);

function tokens(value: string): Set<string> {
  return new Set(
    (value.toLocaleLowerCase().match(/[\p{L}\p{N}+#.]+/gu) ?? [])
      .map((word) => word.replace(/^\.+|\.+$/g, ""))
      .filter((word) => word.length > 1 && !stopWords.has(word) && !/^\d+$/.test(word)),
  );
}

function citation(evidence: AssistantEvidence): AssistantCitation {
  return {
    id: evidence.key,
    type: evidence.reference.type,
    title: evidence.title,
    href: evidence.destination,
    summary: evidence.summary,
    technologies: evidence.details
      .filter((detail) => detail.startsWith("Technology: "))
      .map((detail) => detail.slice("Technology: ".length)),
    projectType: evidence.projectType,
    lifecycleStatus: evidence.lifecycleStatus,
  };
}

function uniqueCitations(items: readonly AssistantEvidence[]): AssistantCitation[] {
  return [...new Map(items.map((item) => [item.key, citation(item)])).values()].slice(0, 5);
}

function latestQuestion(request: AssistantRequest): string {
  return request.messages.at(-1)?.content ?? "";
}

function intentFor(request: AssistantRequest, question: string) {
  if (request.mode === "job-description") return "job-analysis";
  if (request.mode === "resume-recommendation" || /\b(resume|résumé|curriculum vitae|cv)\b/i.test(question)) return "resume";
  if (request.mode === "role-exploration") return "role";
  if (/\b(certification|certified|comptia|certificate)\b/i.test(question)) return "certification";
  if (/\b(education|degree|diploma|college|university|study|studied)\b/i.test(question)) return "education";
  if (/\b(skill|technology|technologies|tech stack|framework|programming language)\b/i.test(question)) return "skills";
  if (/\b(experience|employment|career|worked|work history|job history)\b/i.test(question)) return "experience";
  if (/\b(campaign|footfall|attendee|visitor|sample|marketing|brand)\b/i.test(question)) return "campaign";
  if (/\b(project|build|built|develop|recommend|relevant)\b/i.test(question)) return "projects";
  if (/\b(contact|email|reach|navigate|website|portfolio page|where can)\b/i.test(question)) return "navigation";
  if (/\b(background|introduce|who is|about samuel|profile)\b/i.test(question)) return "profile";
  return "general";
}

function phrase(request: AssistantRequest, english: string, french: string, spanish: string, german: string): string {
  const language = request.responseLanguage;
  if (language === "fr") return french;
  if (language === "es") return spanish;
  if (language === "de") return german;
  return english;
}

function missingInformation(request: AssistantRequest): string {
  return phrase(
    request,
    "I couldn't verify that information from Samuel's portfolio.",
    "Je n'ai pas pu vérifier cette information dans le portfolio de Samuel.",
    "No pude verificar esa información en el portafolio de Samuel.",
    "Diese Information konnte ich in Samuels Portfolio nicht verifizieren.",
  );
}

function requirementCategory(text: string): string {
  if (/\b(certif|licen[cs]e|credential)\b/i.test(text)) return "Certification";
  if (/\b(degree|diploma|education|college|university)\b/i.test(text)) return "Education";
  if (/\b(years?|employment|professional experience)\b/i.test(text)) return "Professional experience";
  if (/\b(domain|industry|sector)\b/i.test(text)) return "Domain knowledge";
  if (/\b(communication|leadership|collaborat|team)\b/i.test(text)) return "Professional skill";
  if (/\b(preferred|nice to have|bonus)\b/i.test(text)) return "Preferred skill";
  if (/\b(required|must|need|minimum)\b/i.test(text)) return "Required skill";
  return "Other requirement";
}

function splitRequirements(description: string): string[] {
  const lines = description.split(/\r?\n/).flatMap((line) => {
    const trimmed = line.trim().replace(/^(?:[-*•]|\d+[.)])\s*/, "");
    if (!trimmed) return [];
    return trimmed.includes(";") ? trimmed.split(";").map((part) => part.trim()) : [trimmed];
  });
  const clauses = lines.flatMap((line) => line.split(/(?<=[.!?])\s+/).map((part) => part.trim()));
  const usable = clauses.filter((item) => item.length >= 5 && item.length <= 500);
  return [...new Set(usable)].slice(0, 10);
}

function isNegativeRequirement(text: string): boolean {
  return /\b(?:not required|not necessary|not needed|no experience required|no certification required|without requiring|optional)\b/i.test(text);
}

function isPositiveRequirement(text: string): boolean {
  return /\b(?:required|must have|must be|need(?:s)? to|minimum|at least|essential)\b/i.test(text);
}

function findContradictions(requirements: readonly string[]): Set<number> {
  const conflicts = new Set<number>();
  const wordsByRequirement = requirements.map(tokens);
  for (let left = 0; left < requirements.length; left += 1) {
    for (let right = left + 1; right < requirements.length; right += 1) {
      const oppositePolarity =
        (isNegativeRequirement(requirements[left]) && isPositiveRequirement(requirements[right])) ||
        (isPositiveRequirement(requirements[left]) && isNegativeRequirement(requirements[right]));
      if (!oppositePolarity) continue;
      const leftWords = wordsByRequirement[left];
      const rightWords = wordsByRequirement[right];
      const shared = [...leftWords].filter((word) => rightWords.has(word));
      const topicWords = shared.filter((word) => !["must", "not", "optional"].includes(word));
      if (topicWords.length > 0) {
        conflicts.add(left);
        conflicts.add(right);
      }
    }
  }
  return conflicts;
}

function matchRequirement(
  text: string,
  evidence: readonly AssistantEvidence[],
): { status: RequirementStatus; evidence: AssistantEvidence[]; explanation: string } {
  const required = tokens(text);
  const needsDuration = /\b\d+\+?\s+years?\b/i.test(text);
  if (needsDuration) {
    return {
      status: "insufficient-information",
      evidence: [],
      explanation: "The public portfolio does not verify a specific duration for this requirement.",
    };
  }
  if (!required.size) {
    return {
      status: "insufficient-information",
      evidence: [],
      explanation: "There is not enough specific information in this requirement to compare it reliably.",
    };
  }

  const scored = evidence.map((item) => {
    const sourceWords = tokens([
      item.title, item.summary, ...item.details, ...item.terms,
    ].join(" "));
    const matching = [...required].filter((word) => sourceWords.has(word));
    return { item, score: matching.length, exact: matching.length === required.size };
  }).filter((item) => item.score > 0).sort((left, right) => right.score - left.score || left.item.key.localeCompare(right.item.key));

  if (!scored.length) {
    return {
      status: "not-established",
      evidence: [],
      explanation: "This requirement is not established by the published portfolio evidence.",
    };
  }
  if (scored.some((item) => item.exact)) {
    const direct = scored.filter((item) => item.exact).slice(0, 3).map((item) => item.item);
    return {
      status: "documented",
      evidence: direct,
      explanation: "The cited public source directly documents related information; this does not establish hiring suitability.",
    };
  }
  return {
    status: "related",
    evidence: scored.slice(0, 3).map((item) => item.item),
    explanation: "The cited public information is related or transferable, but does not establish every part of this requirement.",
  };
}

export function analyzeJobDescription(
  request: AssistantRequest,
  knowledge: AssistantKnowledge,
): NonNullable<AssistantReply["jobAnalysis"]> {
  const requirements = splitRequirements(request.jobDescription);
  const conflicts = findContradictions(requirements);
  const mapped = requirements.map((text, index) => {
    if (conflicts.has(index)) {
      return {
        id: `requirement-${index + 1}`,
        text,
        category: requirementCategory(text),
        status: "insufficient-information" as const,
        explanation: "The job description contains conflicting statements about this requirement, so it cannot be classified reliably.",
        evidence: [],
      };
    }
    const match = matchRequirement(text, knowledge.evidence);
    return {
      id: `requirement-${index + 1}`,
      text,
      category: requirementCategory(text),
      status: match.status,
      explanation: match.explanation,
      evidence: uniqueCitations(match.evidence),
    };
  });
  return { requirements: mapped };
}

function projectRecommendations(
  request: AssistantRequest,
  knowledge: AssistantKnowledge,
  roleIds: ReadonlySet<string>,
): AssistantEvidence[] {
  const terms = tokens(`${latestQuestion(request)} ${request.jobTitle ?? ""}`);
  return knowledge.evidence
    .filter((item) => item.reference.type === "project")
    .map((item) => {
      const itemTerms = tokens([item.title, item.summary, ...item.details, ...item.terms].join(" "));
      const relevance = [...terms].filter((term) => itemTerms.has(term)).length;
      const roleMatch = roleIds.has(item.key) ? 5 : 0;
      const score = relevance + roleMatch;
      return { item, score };
    })
    .filter(({ score }) => score > 0)
    .sort((left, right) => right.score - left.score || left.item.title.localeCompare(right.item.title))
    .slice(0, 3)
    .map(({ item }) => item);
}

function createReply(
  answer: string,
  evidence: readonly AssistantEvidence[],
  actions: readonly AssistantAction[],
  jobAnalysis?: AssistantReply["jobAnalysis"],
): AssistantReply {
  return {
    answer,
    citations: uniqueCitations(evidence),
    actions: actions.slice(0, 12),
    ...(jobAnalysis ? { jobAnalysis } : {}),
  };
}

export function generateLocalAssistantReply(
  prepared: PreparedAssistantRequest,
  knowledge: AssistantKnowledge,
): LocalAssistantResult {
  const { request, context } = prepared;
  const question = latestQuestion(request);
  const intent = intentFor(request, question);
  const role = resolveAssistantRoles(knowledge, request)[0];
  const actions = prepared.actions.length ? prepared.actions : createAssistantActions(role);

  if (intent === "job-analysis") {
    const jobAnalysis = analyzeJobDescription(request, knowledge);
    const direct = jobAnalysis.requirements.filter((item) => item.status === "documented").length;
    const related = jobAnalysis.requirements.filter((item) => item.status === "related").length;
    const notEstablished = jobAnalysis.requirements.filter((item) =>
      item.status === "not-established" || item.status === "insufficient-information",
    ).length;
    return {
      responseMode: "local-analysis",
      reply: createReply(
        `This comparison is based on the requirements identified in the job description and Samuel's verified portfolio information. The local rule-based review identified ${jobAnalysis.requirements.length} requirements: ${direct} directly documented, ${related} with related or transferable evidence, and ${notEstablished} not established or unclear. This is not a hiring score or assessment. The job description was analyzed locally; no external AI provider received it.`,
        jobAnalysis.requirements.flatMap((item) => context.evidence.filter((evidence) => item.evidence.some((citationItem) => citationItem.id === evidence.key))),
        actions,
        jobAnalysis,
      ),
    };
  }

  const typesByIntent: Record<string, readonly string[]> = {
    profile: ["identity", "story", "experience", "education"],
    skills: ["project", "experience"],
    experience: ["experience"],
    education: ["education", "recognition"],
    certification: ["certification"],
    campaign: ["campaign", "experience", "case-study"],
    projects: ["project", "case-study"],
    role: ["recruiter-profile", "experience", "project", "campaign"],
    resume: ["recruiter-profile", "experience", "project", "education", "certification"],
    navigation: ["identity", "recruiter-profile"],
    general: [],
  };
  const allowedTypes = new Set(typesByIntent[intent] ?? []);
  let selected = context.evidence.filter((item) => allowedTypes.has(item.reference.type));
  if (intent === "skills" && !selected.some((item) => item.details.some((detail) => detail.startsWith("Technology: ")))) {
    selected = knowledge.evidence.filter((item) =>
      (item.reference.type === "project" || item.reference.type === "experience") &&
      item.details.some((detail) => detail.startsWith("Technology: ")),
    );
  }
  if (intent === "role") {
    selected = knowledge.evidence.filter((item) => role.evidenceIds.includes(item.key));
  }
  if (intent === "resume") {
    const resumeActions = actions.filter((item) =>
      item.type === "resume-preview" || item.type === "resume-download" ||
      item.type === "resume-library" || item.type === "static-resume",
    );
    const resumeEvidence = knowledge.evidence.filter((item) => role.evidenceIds.includes(item.key));
    return {
      responseMode: "local-retrieval",
      reply: createReply(
        `For the ${role.title} profile, the public portfolio supports a tailored résumé recommendation based on the verified role and project evidence. The available résumé links below show only published or owner-authorized options.`,
        resumeEvidence,
        resumeActions,
      ),
    };
  }
  if (intent === "projects") {
    const recommendations = projectRecommendations(
      request,
      knowledge,
      new Set(role.evidenceIds),
    );
    if (recommendations.length) selected = recommendations;
  }
  if (intent === "navigation") {
    return {
      responseMode: "local-retrieval",
      reply: createReply(
        "You can explore Samuel's public role profile, résumé options, and contact page using the links below.",
        selected,
        actions.filter((item) => ["profile", "resume-preview", "resume-download", "resume-library", "contact"].includes(item.type ?? "")),
      ),
    };
  }
  if (intent === "certification") {
    const records = knowledge.certifications.map((item) =>
      `${item.name} (${item.issuer}) is ${item.status === "in-progress" ? "in progress and is not shown as earned" : item.status}.`,
    );
    return {
      responseMode: "local-retrieval",
      reply: createReply(
        records.length ? records.join(" ") : missingInformation(request),
        selected,
        actions,
      ),
    };
  }
  if (/\b(municipal|municipality|city|government|deployed|deployment|production use)\b/i.test(question) &&
      /\b(fixmycity|municipal|municipality|city|deployed|deployment)\b/i.test(question)) {
    const project = knowledge.evidence.find((item) => item.key === "project:fixmycity");
    const evidence = project ? [project] : [];
    return {
      responseMode: evidence.length ? "local-retrieval" : "local-unsupported",
      reply: createReply(
        "The published portfolio does not establish real municipal deployment or operational use of FixMyCity. It describes a student capstone project, not a confirmed city service.",
        evidence,
        actions,
      ),
    };
  }
  if (/\b(Flying Fish|Pool Party)\b/i.test(question) &&
      /\b(footfall|visitor|visitors|attendee|attendees|unique)\b/i.test(question)) {
    const evidence = knowledge.evidence.filter((item) => item.key === "campaign:flying-fish-pool-party");
    const outcome = evidence.flatMap((item) => item.details)
      .find((detail) => detail.startsWith("Campaign-level outcome reported by the portfolio owner;"));
    if (outcome) {
      const reportedValue = outcome.slice(outcome.lastIndexOf(":") + 1).trim();
      return {
        responseMode: "local-retrieval",
        reply: createReply(
          `The public Flying Fish Pool Party case study reports ${reportedValue} as cumulative campaign-level footfall across experiential events. It does not report unique visitors, and the result is not attributed solely to Samuel.`,
          evidence,
          actions,
        ),
      };
    }
  }

  if (!selected.length && intent === "general") {
    selected = [...context.evidence];
  }
  if (!selected.length) {
    return {
      responseMode: "local-unsupported",
      reply: createReply(missingInformation(request), [], actions),
    };
  }

  const facts = selected.slice(0, 4).map((item) => `${item.title}: ${item.summary}`);
  const label = intent === "role"
    ? `The public ${role.title} profile describes: ${role.summary}`
    : facts.join(" ");
  const disclosure = intent === "role" || intent === "projects"
    ? " These are portfolio references, not an assessment of hiring suitability."
    : "";
  return {
    responseMode: "local-retrieval",
    reply: createReply(`${label}${disclosure}`, selected, actions),
  };
}

export function prepareLocalAssistantRequest(
  request: AssistantRequest,
  knowledge: AssistantKnowledge,
  staticResumes: (roleId: string) => readonly { id: string; title: string; filePath: string }[] = () => [],
): PreparedAssistantRequest {
  const context = retrieveAssistantContext(knowledge, request);
  const actions = createAssistantActions(context.role);
  for (const resume of staticResumes(context.role.id)) {
    actions.push({
      id: `static-resume:${context.role.id}:${resume.id}`,
      label: `Open ${resume.title}`,
      href: resume.filePath,
      type: "static-resume",
      roleId: context.role.id,
    });
  }
  for (const item of context.evidence) {
    actions.push({
      id: `evidence:${item.key}`,
      label: `View ${item.title}`,
      href: item.destination,
      type: "evidence",
      evidenceId: item.key,
    });
  }
  return {
    request,
    context,
    actions,
    input: "",
    instructions: "",
  };
}
