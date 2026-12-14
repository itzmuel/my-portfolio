import type {
  AssistantAction,
  AssistantCitation,
  AssistantEvidence,
  AssistantKnowledge,
  AssistantReply,
  AssistantRequest,
} from "@/types/assistant";
import {
  ASSISTANT_LIMITS,
  createAssistantActions,
  retrieveAssistantContext,
  resolveAssistantRoles,
} from "./core.ts";
import { detectResponseLanguage } from "./language.ts";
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
  "either", "and", "in", "as", "be", "must", "should", "will", "would",
  "experience", "development", "developer", "software", "working", "knowledge", "skills",
  "ability", "using", "technology", "technologies", "years", "year", "required",
  "requirement", "proficiency", "proficient", "applications", "application", "platform",
  "tools", "strong", "familiarity", "plus", "preferred",
]);

function tokens(value: string): Set<string> {
  return new Set(
    (value.toLocaleLowerCase().match(/\.net|node\.js|c\+\+|c#|f#|[\p{L}\p{N}+#.]+/gu) ?? [])
      .map((word) => word.replace(/\.+$/g, ""))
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
  const language = request.responseLanguage === "auto"
    ? detectResponseLanguage(`${latestQuestion(request)} ${request.jobDescription}`)
    : request.responseLanguage;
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
  if (/\b(optional|preferred|nice to have|bonus|advantage)\b/i.test(text)) return "Preferred skill";
  if (/\b(certif|licen[cs]e|credential)\b/i.test(text)) return "Certification";
  if (/\b(degree|diploma|education|college|university)\b/i.test(text)) return "Education";
  if (/\b(years?|employment|professional experience)\b/i.test(text)) return "Professional experience";
  if (/\b(domain|industry|sector)\b/i.test(text)) return "Domain knowledge";
  if (/\b(communication|leadership|collaborat|team)\b/i.test(text)) return "Professional skill";
  if (/\b(required|must|need|minimum)\b/i.test(text)) return "Required skill";
  return "Other requirement";
}

function splitRequirements(description: string): string[] {
  const protectedText = description
    .replace(/\b(?:U\.S|e\.g|i\.e|Mr|Ms)\./gi, (match) => match.replace(/\./g, "\u0001"));
  const clauses = protectedText.split(/\r?\n/).flatMap((line) => {
    const trimmed = line.trim().replace(/^(?:[-*•▪◦]|\d+[.)]|[a-z][.)])\s*/i, "");
    if (!trimmed || /^(?:requirements?|qualifications?|responsibilities)\s*:?\s*$/i.test(trimmed)) return [];
    return trimmed
      .split(/;\s*|(?<=[.!?])\s+(?=[A-Z0-9])/)
      .flatMap((sentence) => sentence.split(/,\s*(?=(?:and\/or\s+)?(?:must|minimum|preferred|experience|proficiency|knowledge|familiarity|ability|certification|degree)\b)/i))
      .map((part) => part.replace(/\u0001/g, ".").replace(/\s+/g, " ").trim())
      .filter((part) => part.length >= 5);
  });
  return [...new Set(clauses)];
}

function isNegativeRequirement(text: string): boolean {
  return /\b(?:not required|not necessary|not needed|no experience required|no certification required|without requiring|optional)\b/i.test(text);
}

function isPositiveRequirement(text: string): boolean {
  return /\b(?:required|must have|must be|need(?:s)? to|minimum|at least|essential)\b/i.test(text) &&
    !isNegativeRequirement(text);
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
  request: AssistantRequest,
  knowledge: AssistantKnowledge,
): { status: RequirementStatus; evidence: AssistantEvidence[]; explanation: string } {
  const required = tokens(text);
  const alternatives = /\b(?:or|either)\b/i.test(text)
    ? text.split(/\b(?:or|either)\b/i).map(tokens).filter((item) => item.size > 0)
    : [required];
  const needsDuration = /\b(?:\d+\+?|one|two|three|four|five|six|seven|eight|nine|ten|several|multiple)\s+years?\b/i.test(text);
  if (needsDuration) {
    return {
      status: "insufficient-information",
      evidence: evidence.filter((item) => hasRelatedTerms(item, required)).slice(0, 3),
      explanation: phrase(request,
        "The public portfolio does not verify the required duration.",
        "Le portfolio public ne vérifie pas la durée requise.",
        "El portafolio público no verifica la duración requerida.",
        "Das öffentliche Portfolio belegt die geforderte Dauer nicht.",
      ),
    };
  }
  if (!required.size) {
    return {
      status: "insufficient-information",
      evidence: [],
      explanation: phrase(request,
        "There is not enough specific information to compare this requirement reliably.",
        "Il n'y a pas assez d'informations précises pour comparer cette exigence de manière fiable.",
        "No hay suficiente información específica para comparar este requisito de forma fiable.",
        "Es gibt nicht genügend konkrete Informationen, um diese Anforderung zuverlässig zu vergleichen.",
      ),
    };
  }

  const validEvidence = evidence.filter(isValidEvidence);
  const professionalRequired = /\b(professional|commercial|industry|paid employment)\b/i.test(text);
  const deployedRequired = /\b(deployed|deployment|production|municipal|municipality|city service|operational use)\b/i.test(text);
  const certification = knowledge.certifications.find((item) =>
    text.toLocaleLowerCase().includes(item.name.toLocaleLowerCase()) ||
    [...tokens(item.name)].every((token) => required.has(token)),
  );
  const scored = validEvidence.map((item) => {
    const sourceWords = tokens([
      item.title, item.summary, ...item.details, ...item.terms,
    ].join(" "));
    const matching = [...required].filter((word) => sourceWords.has(word));
    const matchedAlternative = alternatives.find((candidate) =>
      [...candidate].every((word) => sourceWords.has(word)),
    );
    const exact = Boolean(matchedAlternative) && (!professionalRequired ||
      (item.reference.type === "experience" && item.projectType === "professional")) &&
      (!deployedRequired || item.deploymentStatus === "deployed");
    const asksPersonalAttribution = /\b(personally|attributed to|individual contribution|i led|i delivered|samuel led|samuel delivered)\b/i.test(text);
    const confirmsAttribution = item.details.some((detail) =>
      /\b(?:attributed to samuel|samuel led|samuel delivered|individual contribution:)\b/i.test(detail) &&
      !/\bnot attributed solely to samuel\b/i.test(detail),
    );
    const personallyAttributed = !asksPersonalAttribution ||
      item.reference.type !== "campaign" || confirmsAttribution;
    return { item, score: matching.length, exact: exact && personallyAttributed };
  }).filter((item) => item.score > 0).sort((left, right) => right.score - left.score || left.item.key.localeCompare(right.item.key));

  if (certification && certification.status !== "earned") {
    const certEvidence = validEvidence.filter((item) => item.key === certification.key);
    return {
      status: certEvidence.length ? "related" : "not-established",
      evidence: certEvidence,
      explanation: phrase(request,
        `${certification.name} is listed as ${certification.status}; it is not established as earned.`,
        `${certification.name} est indiqué comme « ${certification.status} »; son obtention n'est pas établie.`,
        `${certification.name} figura como « ${certification.status} »; no consta como obtenido.`,
        `${certification.name} ist als „${certification.status}“ aufgeführt; ein Abschluss ist nicht belegt.`,
      ),
    };
  }

  if (deployedRequired && scored.some(({ item }) =>
    item.key === "project:fixmycity" && item.deploymentStatus !== "deployed",
  )) {
    return {
      status: "related",
      evidence: scored.filter(({ item }) => item.key === "project:fixmycity").map(({ item }) => item),
      explanation: phrase(request,
        "The portfolio describes a prototype/capstone, but does not establish municipal or production deployment.",
        "Le portfolio décrit un prototype/projet de fin d'études, sans établir de déploiement municipal ou en production.",
        "El portafolio describe un prototipo/proyecto académico, pero no acredita un despliegue municipal o en producción.",
        "Das Portfolio beschreibt einen Prototyp/ein Abschlussprojekt, belegt aber keinen kommunalen oder produktiven Einsatz.",
      ),
    };
  }

  if (professionalRequired && !scored.some(({ exact }) => exact)) {
    const related = scored.map(({ item }) => item).slice(0, 3);
    return {
      status: related.length ? "related" : "not-established",
      evidence: related,
      explanation: phrase(request,
        "Related academic or project evidence does not establish professional employment experience.",
        "Des éléments académiques ou de projet connexes n'établissent pas une expérience professionnelle salariée.",
        "La evidencia académica o de proyectos relacionada no demuestra experiencia laboral profesional.",
        "Verwandte akademische oder Projekterfahrung belegt keine berufliche Beschäftigungserfahrung.",
      ),
    };
  }

  if (!scored.length) {
    return {
      status: "not-established",
      evidence: [],
      explanation: phrase(request,
        "This requirement is not established by the published portfolio evidence.",
        "Cette exigence n'est pas établie par les informations publiées dans le portfolio.",
        "Este requisito no está acreditado por la evidencia publicada en el portafolio.",
        "Diese Anforderung wird durch die veröffentlichten Portfolio-Belege nicht nachgewiesen.",
      ),
    };
  }
  if (scored.some((item) => item.exact)) {
    const direct = scored.filter((item) => item.exact).slice(0, 3).map((item) => item.item);
    return {
      status: "documented",
      evidence: direct,
      explanation: phrase(request,
        isNegativeRequirement(text)
          ? "The portfolio directly documents related information; the requirement is optional or explicitly not required."
          : "The cited public source directly documents the requirement. This does not establish hiring suitability.",
        isNegativeRequirement(text)
          ? "La source documente des informations connexes; l'exigence est facultative ou explicitement non requise."
          : "La source publique citée documente directement l'exigence. Cela n'établit pas l'adéquation à un poste.",
        isNegativeRequirement(text)
          ? "La fuente documenta información relacionada; el requisito es opcional o explícitamente no obligatorio."
          : "La fuente pública citada documenta directamente el requisito. Esto no determina la idoneidad laboral.",
        isNegativeRequirement(text)
          ? "Die Quelle belegt verwandte Angaben; die Anforderung ist optional oder ausdrücklich nicht erforderlich."
          : "Die angegebene öffentliche Quelle belegt die Anforderung direkt. Das belegt keine Eignung für eine Stelle.",
      ),
    };
  }
  return {
    status: "related",
    evidence: scored.slice(0, 3).map((item) => item.item),
    explanation: phrase(request,
      "The cited public information is related or transferable, but does not establish every part of this requirement.",
      "Les informations publiques citées sont connexes ou transférables, mais n'établissent pas tous les aspects de l'exigence.",
      "La información pública citada es relacionada o transferible, pero no acredita todos los aspectos del requisito.",
      "Die angeführten öffentlichen Informationen sind verwandt oder übertragbar, belegen aber nicht alle Aspekte der Anforderung.",
    ),
  };
}

function hasRelatedTerms(item: AssistantEvidence, required: ReadonlySet<string>): boolean {
  const sourceWords = tokens([item.title, item.summary, ...item.details, ...item.terms].join(" "));
  return [...required].some((word) => sourceWords.has(word));
}

function isValidEvidence(value: AssistantEvidence): boolean {
  const internalDestination = typeof value?.destination === "string" &&
    value.destination.startsWith("/") && !value.destination.startsWith("//");
  const externalDestination = typeof value?.destination === "string" &&
    /^https:\/\/[^\s]+$/i.test(value.destination);
  return Boolean(value && typeof value.key === "string" &&
    typeof value.title === "string" && typeof value.summary === "string" &&
    Array.isArray(value.details) && value.details.every((detail) => typeof detail === "string") &&
    Array.isArray(value.terms) && value.terms.every((term) => typeof term === "string") &&
    value.reference && typeof value.reference.type === "string" &&
    typeof value.reference.id === "string" &&
    value.key === `${value.reference.type}:${value.reference.id}` &&
    (internalDestination || externalDestination));
}

export function analyzeJobDescription(
  request: AssistantRequest,
  knowledge: AssistantKnowledge,
): NonNullable<AssistantReply["jobAnalysis"]> {
  const extracted = splitRequirements(request.jobDescription);
  const supported = extracted.filter((text) => text.length <= 500)
    .slice(0, ASSISTANT_LIMITS.jobAnalysisRequirements);
  const conflicts = findContradictions(supported);
  const mapped = supported.map((text, index) => {
    if (conflicts.has(index)) {
      return {
        id: `requirement-${index + 1}`,
        text,
        category: requirementCategory(text),
        status: "insufficient-information" as const,
        explanation: phrase(request,
          "The job description contains conflicting statements about this requirement, so it cannot be classified reliably.",
          "La description du poste contient des déclarations contradictoires sur cette exigence; elle ne peut pas être classée de manière fiable.",
          "La descripción del puesto contiene afirmaciones contradictorias sobre este requisito y no puede clasificarse de forma fiable.",
          "Die Stellenbeschreibung enthält widersprüchliche Aussagen zu dieser Anforderung und lässt sich nicht zuverlässig einstufen.",
        ),
        evidence: [],
      };
    }
    const match = matchRequirement(text, knowledge.evidence, request, knowledge);
    return {
      id: `requirement-${index + 1}`,
      text,
      category: requirementCategory(text),
      status: match.status,
      explanation: match.explanation,
      evidence: uniqueCitations(match.evidence),
    };
  });
  const omittedRequirements = extracted.length - mapped.length;
  const reasons = [
    extracted.length > ASSISTANT_LIMITS.jobAnalysisRequirements
      ? phrase(request, `The analyzer is limited to ${ASSISTANT_LIMITS.jobAnalysisRequirements} requirements.`,
        `L'analyse est limitée à ${ASSISTANT_LIMITS.jobAnalysisRequirements} exigences.`,
        `El análisis está limitado a ${ASSISTANT_LIMITS.jobAnalysisRequirements} requisitos.`,
        `Die Analyse ist auf ${ASSISTANT_LIMITS.jobAnalysisRequirements} Anforderungen begrenzt.`)
      : "",
    extracted.some((text) => text.length > 500)
      ? phrase(request, "One or more extracted statements exceeded the 500-character item limit.",
        "Une ou plusieurs exigences extraites dépassaient la limite de 500 caractères.",
        "Una o más afirmaciones extraídas superaban el límite de 500 caracteres.",
        "Eine oder mehrere extrahierte Aussagen überschritten die Grenze von 500 Zeichen.")
      : "",
  ].filter(Boolean);
  return {
    summary: {
      extractedRequirements: extracted.length,
      analyzedRequirements: mapped.length,
      omittedRequirements,
      ...(reasons.length ? { partialReason: reasons.join(" ") } : {}),
    },
    requirements: mapped,
  };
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
    const summary = jobAnalysis.summary;
    const partial = summary?.omittedRequirements
      ? phrase(request,
        ` Only ${summary.analyzedRequirements} of ${summary.extractedRequirements} extracted requirements were analyzed; ${summary.omittedRequirements} were omitted. ${summary.partialReason ?? ""}`,
        ` Seules ${summary.analyzedRequirements} exigences sur ${summary.extractedRequirements} ont été analysées; ${summary.omittedRequirements} ont été omises. ${summary.partialReason ?? ""}`,
        `Solo se analizaron ${summary.analyzedRequirements} de ${summary.extractedRequirements} requisitos extraídos; se omitieron ${summary.omittedRequirements}. ${summary.partialReason ?? ""}`,
        `Es wurden nur ${summary.analyzedRequirements} von ${summary.extractedRequirements} extrahierten Anforderungen analysiert; ${summary.omittedRequirements} wurden ausgelassen. ${summary.partialReason ?? ""}`,
      )
      : "";
    const sourceLanguageNote = phrase(request,
      "",
      " Les sources du portfolio publiées peuvent rester en anglais.",
      " Las fuentes publicadas del portafolio pueden permanecer en inglés.",
      " Veröffentlichte Portfolio-Quellen können auf Englisch bleiben.",
    );
    return {
      responseMode: "local-analysis",
      reply: createReply(
        `${phrase(request,
          "This comparison uses identified job requirements and Samuel's verified portfolio information.",
          "Cette comparaison utilise les exigences identifiées et les informations vérifiées du portfolio de Samuel.",
          "Esta comparación utiliza los requisitos identificados y la información verificada del portafolio de Samuel.",
          "Dieser Vergleich nutzt erkannte Stellenanforderungen und Samuels verifizierte Portfolioangaben.",
        )} ${phrase(request,
          `The local rule-based review analyzed ${jobAnalysis.requirements.length} requirements: ${direct} documented, ${related} related or transferable, and ${notEstablished} not established or unclear. This is not a hiring score. The job description was analyzed locally; no external AI provider received it.`,
          `L'analyse locale fondée sur des règles a examiné ${jobAnalysis.requirements.length} exigences : ${direct} documentées, ${related} connexes ou transférables et ${notEstablished} non établies ou incertaines. Il ne s'agit pas d'une note de recrutement. La description a été analysée localement; aucun fournisseur d'IA externe ne l'a reçue.`,
          `El análisis local basado en reglas revisó ${jobAnalysis.requirements.length} requisitos: ${direct} documentados, ${related} relacionados o transferibles y ${notEstablished} no acreditados o inciertos. No es una puntuación de contratación. La descripción se analizó localmente; ningún proveedor externo de IA la recibió.`,
          `Die lokale regelbasierte Prüfung analysierte ${jobAnalysis.requirements.length} Anforderungen: ${direct} belegt, ${related} verwandt oder übertragbar und ${notEstablished} nicht belegt oder unklar. Dies ist keine Einstellungsbewertung. Die Stellenbeschreibung wurde lokal analysiert und keinem externen KI-Anbieter übermittelt.`,
        )}${partial}${sourceLanguageNote}`,
        jobAnalysis.requirements.flatMap((item) => context.evidence.filter((evidence) => item.evidence.some((citationItem) => citationItem.id === evidence.key))),
        actions,
        jobAnalysis,
      ),
    };
  }

  if (/\bfixmycity\b/i.test(question) &&
      /\b(?:technology|technologies|tech stack|framework|programming language|flutter|dart)\b/i.test(question)) {
    const project = knowledge.evidence.find((item) => item.key === "project:fixmycity");
    const technologies = new Set(project?.details ?? []);
    if (project && technologies.has("Technology: Flutter") && technologies.has("Technology: Dart")) {
      return {
        responseMode: "local-retrieval",
        reply: createReply(
          phrase(request,
            "FixMyCity's verified mobile app stack is Flutter and Dart. Published portfolio sources may remain in English.",
            "La pile vérifiée de l'application mobile FixMyCity utilise Flutter et Dart. Certaines sources publiées peuvent rester en anglais.",
            "La pila verificada de la aplicación móvil FixMyCity utiliza Flutter y Dart. Algunas fuentes publicadas pueden permanecer en inglés.",
            "Der belegte Stack der mobilen FixMyCity-App verwendet Flutter und Dart. Veröffentlichte Portfolioquellen können auf Englisch bleiben.",
          ),
          [project],
          actions,
        ),
      };
    }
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
        phrase(request,
          `For the ${role.title} profile, the public portfolio supports a résumé recommendation based on verified role and project evidence. Links show published or owner-authorized options.`,
          `Pour le profil ${role.title}, le portfolio public permet de recommander un CV à partir d'éléments vérifiés sur le rôle et les projets. Les liens présentent uniquement des options publiées ou autorisées.`,
          `Para el perfil ${role.title}, el portafolio público permite recomendar un currículum según evidencia verificada del puesto y los proyectos. Los enlaces muestran opciones publicadas o autorizadas.`,
          `Für das Profil ${role.title} lässt sich anhand verifizierter Rollen- und Projektnachweise eine öffentliche Lebenslaufoption empfehlen. Die Links führen nur zu veröffentlichten oder freigegebenen Optionen.`,
        ),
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
        phrase(request,
          "Explore Samuel's public role profile, résumé options and contact page using the links below.",
          "Les liens ci-dessous permettent de consulter le profil public de Samuel, ses options de CV et sa page de contact.",
          "Puedes explorar el perfil público de Samuel, sus opciones de currículum y su página de contacto mediante estos enlaces.",
          "Über die folgenden Links können Sie Samuels öffentliches Rollenprofil, Lebenslaufoptionen und Kontaktseite aufrufen.",
        ),
        selected,
        actions.filter((item) => ["profile", "resume-preview", "resume-download", "resume-library", "contact"].includes(item.type ?? "")),
      ),
    };
  }
  if (intent === "certification") {
    const records = knowledge.certifications.map((item) => {
      const status = item.status === "in-progress"
        ? phrase(request, "in progress and not shown as earned", "en cours et non présentée comme obtenue", "en curso y no consta como obtenida", "in Bearbeitung und nicht als erworben ausgewiesen")
        : item.status;
      return phrase(request,
        `${item.name} (${item.issuer}) is ${status}.`,
        `${item.name} (${item.issuer}) : ${status}.`,
        `${item.name} (${item.issuer}) está ${status}.`,
        `${item.name} (${item.issuer}) ist ${status}.`,
      );
    });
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
        phrase(request,
          "The published portfolio does not establish real municipal deployment or operational use of FixMyCity. It describes a student capstone, not a confirmed city service.",
          "Le portfolio publié n'établit pas de déploiement municipal ou d'utilisation opérationnelle de FixMyCity. Il s'agit d'un projet de fin d'études, pas d'un service municipal confirmé.",
          "El portafolio publicado no acredita el despliegue municipal ni el uso operativo de FixMyCity. Describe un proyecto académico, no un servicio municipal confirmado.",
          "Das veröffentlichte Portfolio belegt weder einen kommunalen Einsatz noch eine operative Nutzung von FixMyCity. Es beschreibt ein studentisches Abschlussprojekt, keinen bestätigten Stadtdienst.",
        ),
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
          phrase(request,
            `The public Flying Fish Pool Party case study reports ${reportedValue} as cumulative campaign-level footfall across experiential events. It does not report unique visitors, and the result is not attributed solely to Samuel.`,
            `L'étude de cas publique Flying Fish Pool Party rapporte ${reportedValue} comme fréquentation cumulée de la campagne lors d'événements expérientiels. Il ne s'agit pas de visiteurs uniques, et le résultat n'est pas attribué uniquement à Samuel.`,
            `El caso público de Flying Fish Pool Party informa ${reportedValue} como afluencia acumulada de la campaña en eventos experienciales. No representa visitantes únicos ni se atribuye únicamente a Samuel.`,
            `Die öffentliche Fallstudie Flying Fish Pool Party nennt ${reportedValue} als kumulierte Kampagnenbesuche bei Erlebnisveranstaltungen. Dies sind keine eindeutigen Besucher und das Ergebnis wird nicht ausschließlich Samuel zugeschrieben.`,
          ),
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
    ? `${phrase(request, `The public ${role.title} profile describes:`, `Le profil public ${role.title} décrit :`, `El perfil público ${role.title} describe:`, `Das öffentliche Profil ${role.title} beschreibt:`)} ${role.summary}`
    : facts.join(" ");
  const disclosure = intent === "role" || intent === "projects"
    ? phrase(request,
      " These are portfolio references, not an assessment of hiring suitability.",
      " Ces références de portfolio ne constituent pas une évaluation de l'aptitude à un poste.",
      " Estas referencias del portafolio no evalúan la idoneidad laboral.",
      " Diese Portfolioverweise sind keine Bewertung der Eignung für eine Stelle.")
    : "";
  const resolvedLanguage = request.responseLanguage === "auto"
    ? detectResponseLanguage(`${latestQuestion(request)} ${request.jobDescription}`)
    : request.responseLanguage ?? "en";
  const sourceLanguageNote = resolvedLanguage !== "en"
    ? phrase(request, "", " Certaines sources publiées restent en anglais.", " Algunas fuentes publicadas permanecen en inglés.", " Einige veröffentlichte Quellen bleiben auf Englisch.")
    : "";
  return {
    responseMode: "local-retrieval",
    reply: createReply(`${label}${disclosure}${sourceLanguageNote}`, selected, actions),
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
