"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import type {
  AssistantAction,
  AssistantCitation,
  AssistantMessage,
  AssistantMode,
  AssistantReply,
  AssistantResponseMode,
} from "@/types/assistant";
import type { RecruiterRoleOption } from "@/types/recruiter";
import { PersonalMonogram } from "@/components/brand/PersonalMonogram";
import { ASSISTANT_LIMITS, isAssistantMode } from "@/lib/assistant/core";
import {
  ASSISTANT_JOB_DESCRIPTION_CHARACTER_LIMIT,
  budgetAssistantHistory,
} from "@/lib/assistant/history";
import { getAssistantSuggestedQuestion } from "@/lib/assistant/prompts";
import { AssistantRetryState } from "@/lib/assistant/retry-state";
import { TurnstileWidget } from "@/components/security/TurnstileWidget";
import { detectResponseLanguage } from "@/lib/assistant/language";
import { classifyExternalIntent } from "@/lib/assistant/external-intents";

export interface AssistantJobRequirement {
  id: string;
  text: string;
  category: string;
  status: "documented" | "related" | "not-established" | "insufficient-information";
  explanation: string;
  evidence: readonly AssistantCitation[];
}

type AssistantResponseLanguage = "auto" | "en" | "fr" | "es" | "de";

export interface AssistantTurn extends AssistantMessage {
  requestMode: AssistantMode;
  responseLanguage?: AssistantResponseLanguage;
  responseMode?: AssistantResponseMode;
  jobSession?: number;
  citations: readonly AssistantCitation[];
  actions: readonly AssistantAction[];
  jobAnalysis?: AssistantReply["jobAnalysis"];
}

interface RequestSnapshot {
  mode: AssistantMode;
  roleId: string;
  responseLanguage: AssistantResponseLanguage;
  question: string;
  messages: readonly AssistantMessage[];
  jobSession?: number;
  jobDescription?: string;
  jobTitle?: string;
}

type ExecutionOutcome =
  | { status: "local-success" }
  | { status: "external-success" }
  | { status: "session-expired" }
  | { status: "cancelled" }
  | { status: "failed"; error: string };

type VerificationOutcome = "not-required" | "not-requested" | "session-ready" | "verified" | "failed";

interface SubmissionOutcome {
  verification: VerificationOutcome;
  execution: ExecutionOutcome;
}

interface AssistantContextValue {
  enabled: boolean;
  requiresSession: boolean;
  turnstileSiteKey: string;
  sessionReady: boolean;
  sessionPending: boolean;
  turnstileToken: string;
  turnstileReset: number;
  setTurnstileToken: (token: string) => void;
  mode: AssistantMode;
  roleId: string;
  jobDescription: string;
  jobTitle: string;
  responseLanguage: AssistantResponseLanguage;
  draft: string;
  turns: readonly AssistantTurn[];
  pending: boolean;
  error: string | null;
  retryQuestion: string | null;
  setMode: (mode: AssistantMode) => void;
  setRoleId: (roleId: string) => void;
  setJobDescription: (text: string) => void;
  setJobTitle: (text: string) => void;
  setResponseLanguage: (language: AssistantResponseLanguage) => void;
  setDraft: (text: string) => void;
  send: (text: string, clearDraft?: boolean) => Promise<SubmissionOutcome>;
  cancel: () => void;
  clearConversation: () => void;
  retry: () => void;
}

const AssistantContext = createContext<AssistantContextValue | null>(null);

function isInternalHref(href: unknown): href is string {
  return typeof href === "string" && href.startsWith("/") && !href.startsWith("//");
}

const citationTypes = new Set([
  "project",
  "campaign",
  "experience",
  "identity",
  "education",
  "recognition",
  "certification",
  "philosophy",
  "story",
  "career-interest",
  "case-study",
  "recruiter-profile",
]);

function isCitation(value: unknown): value is AssistantCitation {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === "string" &&
    typeof value.type === "string" &&
    citationTypes.has(value.type) &&
    typeof value.title === "string" &&
    typeof value.href === "string" &&
    (value.summary === undefined || typeof value.summary === "string") &&
    (value.technologies === undefined || (Array.isArray(value.technologies) && value.technologies.every((item: unknown) => typeof item === "string"))) &&
    (value.projectType === undefined || (typeof value.projectType === "string" && ["personal", "academic", "capstone", "client", "professional"].includes(value.projectType))) &&
    (value.lifecycleStatus === undefined || (typeof value.lifecycleStatus === "string" && ["completed", "in-progress", "prototype", "concept", "planned", "paused"].includes(value.lifecycleStatus))) &&
    (/^https?:\/\//i.test(value.href) || isInternalHref(value.href))
  );
}

function readJobAnalysis(value: unknown): AssistantReply["jobAnalysis"] {
  if (value === undefined) return undefined;
  if (!isRecord(value) || !Array.isArray(value.requirements) ||
      value.requirements.length > ASSISTANT_LIMITS.jobAnalysisRequirements) {
    throw new Error("The assistant returned an invalid job analysis.");
  }
  const requirements = value.requirements.map((requirement): AssistantJobRequirement => {
    if (
      !isRecord(requirement) ||
      typeof requirement.id !== "string" ||
      !requirement.id.trim() ||
      requirement.id.length > 120 ||
      typeof requirement.text !== "string" ||
      requirement.text.length > 500 ||
      typeof requirement.category !== "string" ||
      requirement.category.length > 120 ||
      (requirement.status !== "documented" && requirement.status !== "related" &&
        requirement.status !== "not-established" && requirement.status !== "insufficient-information") ||
      typeof requirement.explanation !== "string" ||
      requirement.explanation.length > 1_200 ||
      !Array.isArray(requirement.evidence) ||
      requirement.evidence.length > ASSISTANT_LIMITS.citations ||
      !requirement.evidence.every(isCitation)
    ) {
      throw new Error("The assistant returned an invalid job analysis requirement.");
    }
    return {
      id: requirement.id,
      text: requirement.text,
      category: requirement.category,
      status: requirement.status,
      explanation: requirement.explanation,
      evidence: requirement.evidence,
    };
  });
  let summary: NonNullable<AssistantReply["jobAnalysis"]>["summary"];
  const summaryValue = value.summary;
  if (summaryValue !== undefined) {
    if (!isRecord(summaryValue) ||
        !["extractedRequirements", "analyzedRequirements", "omittedRequirements"].every((key) =>
          Number.isSafeInteger(summaryValue[key]) && Number(summaryValue[key]) >= 0,
        ) ||
        Number(summaryValue.analyzedRequirements) !== requirements.length ||
        Number(summaryValue.extractedRequirements) !==
          Number(summaryValue.analyzedRequirements) + Number(summaryValue.omittedRequirements) ||
        (summaryValue.partialReason !== undefined &&
          (typeof summaryValue.partialReason !== "string" || summaryValue.partialReason.length > 300))) {
      throw new Error("The assistant returned an invalid job analysis summary.");
    }
    summary = {
      extractedRequirements: Number(summaryValue.extractedRequirements),
      analyzedRequirements: Number(summaryValue.analyzedRequirements),
      omittedRequirements: Number(summaryValue.omittedRequirements),
      ...(typeof summaryValue.partialReason === "string" ? { partialReason: summaryValue.partialReason } : {}),
    };
  }
  return { requirements, ...(summary ? { summary } : {}) };
}

function readResponseMode(value: unknown): AssistantResponseMode {
  if (!isRecord(value) || typeof value.responseMode !== "string" ||
      !["local-retrieval", "local-analysis", "local-unsupported", "local-generative", "external-generative", "local-fallback"].includes(value.responseMode)) {
    throw new Error("The assistant returned an invalid response mode.");
  }
  return value.responseMode as AssistantResponseMode;
}

function readReply(
  value: unknown,
): Pick<AssistantTurn, "content" | "citations" | "actions" | "jobAnalysis"> {
  if (!isRecord(value)) {
    throw new Error("The assistant returned an invalid response.");
  }
  if (
    typeof value.answer !== "string" ||
    !Array.isArray(value.citations) ||
    !Array.isArray(value.actions)
  ) {
    throw new Error("The assistant returned an invalid response.");
  }
  if (
    value.answer.length > ASSISTANT_LIMITS.responseCharacters ||
    value.citations.length > ASSISTANT_LIMITS.citations ||
    value.actions.length > ASSISTANT_LIMITS.actions
  ) {
    throw new Error("The assistant returned a response that exceeded its limits.");
  }
  const citations = value.citations.filter(isCitation);
  const actions = value.actions.filter(
    (item): item is AssistantAction =>
      Boolean(item) &&
      typeof item === "object" &&
      "id" in item &&
      typeof item.id === "string" &&
      "label" in item &&
      typeof item.label === "string" &&
      "href" in item &&
      (isInternalHref(item.href) || /^https:\/\//i.test(item.href)),
  );
  if (citations.length !== value.citations.length || actions.length !== value.actions.length) {
    throw new Error("The assistant returned an invalid reference.");
  }
  return {
    content: value.answer,
    citations,
    actions,
    jobAnalysis: readJobAnalysis(value.jobAnalysis),
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function useAssistant() {
  const context = useContext(AssistantContext);
  if (!context) throw new Error("Assistant components must be used within AssistantProvider.");
  return context;
}

function AssistantLinks({ turn }: { turn: AssistantTurn }) {
  const resumeActions = turn.actions.filter((action) =>
    action.type === "resume-preview" || action.type === "resume-download" || action.type === "static-resume",
  );
  const otherActions = turn.actions.filter((action) => !resumeActions.includes(action));
  const roles = [...new Set(resumeActions.map((action) => action.roleId).filter(Boolean))];
  return (
    <>
      {turn.citations.length ? (
        <div className="mt-3 flex flex-wrap gap-2" aria-label="Public portfolio sources">
          {turn.citations.map((citation) => (
            <a
              key={citation.id}
              href={citation.href}
              target={/^https?:\/\//i.test(citation.href) ? "_blank" : undefined}
              rel={/^https?:\/\//i.test(citation.href) ? "noopener noreferrer" : undefined}
              className="rounded-full border border-white/15 px-3 py-1.5 text-xs text-developer-light underline underline-offset-2 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-developer"
            >
              {citation.title}
            </a>
          ))}
        </div>
      ) : null}
      {roles.map((roleId) => (
        <section key={roleId} className="mt-3 rounded-xl border border-developer/25 bg-developer/5 p-3" aria-label="Résumé options">
          <p className="text-xs font-semibold text-white">
            {resumeActions.find((action) => action.roleId === roleId && action.type === "resume-preview")?.label ?? "Authorized résumé"}
          </p>
          <p className="mt-1 text-xs text-slate-400">Public résumé options · PDF</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {resumeActions.filter((action) => action.roleId === roleId).map((action) => (
              <a key={action.id} href={action.href} className="rounded-full bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-developer">
                {action.label}
              </a>
            ))}
          </div>
        </section>
      ))}
      {otherActions.length ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {otherActions.map((action) => (
            <a
              key={action.id}
              href={action.href}
              className="rounded-full bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-developer"
            >
              {action.label}
            </a>
          ))}
        </div>
      ) : null}
    </>
  );
}

export function AssistantConversation({ compact = false }: { compact?: boolean }) {
  const { turns, pending, mode, requiresSession } = useAssistant();
  return (
    <ol
      className={`space-y-4 overflow-y-auto ${compact ? "max-h-[min(50vh,24rem)]" : "min-h-64 max-h-[58vh]"}`}
      aria-live="polite"
      aria-relevant="additions text"
      aria-label="Conversation"
    >
      {turns.length === 0 ? (
        <li className="rounded-xl border border-white/10 bg-white/[0.03] p-4 text-sm leading-6 text-slate-300">
          Ask about Samuel&apos;s public projects, marketing work, career directions, or evidence relevant to a role or job description.
        </li>
      ) : null}
      {turns.map((turn, index) => (
        <li
          key={`${turn.role}-${index}`}
          className={`rounded-xl border p-4 text-sm leading-6 ${
            turn.role === "user"
              ? "ml-4 border-developer/30 bg-developer/10 text-white sm:ml-12"
              : "mr-4 border-white/10 bg-white/[0.04] text-slate-200 sm:mr-12"
          }`}
        >
          <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
            {turn.role === "assistant" ? "Dual Edge AI" : "You"}
          </p>
          <p className="whitespace-pre-wrap break-words">{turn.content}</p>
          {turn.role === "assistant" && turn.responseMode ? (
            <p className="mt-2 text-[11px] text-slate-400" role="status">
              {responseModeLabel(turn.responseMode, turn.responseLanguage ?? "en", requiresSession)}
            </p>
          ) : null}
          {turn.role === "assistant" ? <AssistantLinks turn={turn} /> : null}
          {turn.role === "assistant" && turn.requestMode === "job-description" && mode === "job-description" && turn.jobAnalysis ? (
            <AssistantJobAnalysisCards
              analysis={turn.jobAnalysis}
              language={turn.responseLanguage ?? "auto"}
            />
          ) : null}
        </li>
      ))}
      {pending ? (
        <li className="mr-4 rounded-xl border border-white/10 bg-white/[0.04] p-4 text-sm text-slate-300 sm:mr-12">
          <span className="sr-only">Assistant is thinking</span>
          <span aria-hidden="true">Checking the public portfolio evidence…</span>
        </li>
      ) : null}
    </ol>
  );
}

function responseModeLabel(
  mode: AssistantResponseMode,
  language: AssistantResponseLanguage,
  externalConfigured: boolean,
): string {
  const labels: Record<Exclude<AssistantResponseLanguage, "auto">, Record<AssistantResponseMode, string>> = {
    en: {
      "local-retrieval": externalConfigured
        ? "Local portfolio answer · optional advanced response requires verification"
        : "Answered from verified public portfolio information",
      "local-analysis": "Deterministic local analysis · not generative AI",
      "local-unsupported": "Portfolio information could not verify this answer",
      "local-generative": "Generated locally by your development model; verify factual claims against sources",
      "external-generative": "Advanced AI response based on public portfolio evidence",
      "local-fallback": "Advanced AI is unavailable; this is a local portfolio response",
    },
    fr: {
      "local-retrieval": externalConfigured
        ? "Réponse locale du portfolio · la réponse avancée facultative nécessite une vérification"
        : "Réponse fondée sur les informations publiques vérifiées du portfolio",
      "local-analysis": "Analyse locale déterministe · pas une IA générative",
      "local-unsupported": "Les informations du portfolio ne permettent pas de vérifier cette réponse",
      "local-generative": "Généré localement par le modèle de développement; vérifiez les faits dans les sources",
      "external-generative": "Réponse avancée fondée sur des éléments publics du portfolio",
      "local-fallback": "L'IA avancée est indisponible; voici une réponse locale du portfolio",
    },
    es: {
      "local-retrieval": externalConfigured
        ? "Respuesta local del portafolio · la respuesta avanzada opcional requiere verificación"
        : "Respuesta basada en información pública verificada del portafolio",
      "local-analysis": "Análisis local determinista · no es IA generativa",
      "local-unsupported": "La información del portafolio no permite verificar esta respuesta",
      "local-generative": "Generado localmente por el modelo de desarrollo; verifica los hechos en las fuentes",
      "external-generative": "Respuesta avanzada basada en evidencia pública del portafolio",
      "local-fallback": "La IA avanzada no está disponible; esta es una respuesta local del portafolio",
    },
    de: {
      "local-retrieval": externalConfigured
        ? "Lokale Portfolio-Antwort · eine optionale erweiterte Antwort erfordert eine Verifizierung"
        : "Antwort anhand verifizierter öffentlicher Portfolioangaben",
      "local-analysis": "Deterministische lokale Analyse · keine generative KI",
      "local-unsupported": "Diese Antwort lässt sich durch Portfolioangaben nicht verifizieren",
      "local-generative": "Lokal mit dem Entwicklungsmodell erstellt; Fakten anhand der Quellen prüfen",
      "external-generative": "Erweiterte Antwort anhand öffentlicher Portfolio-Belege",
      "local-fallback": "Erweiterte KI ist nicht verfügbar; dies ist eine lokale Portfolio-Antwort",
    },
  };
  return labels[language === "auto" ? "en" : language][mode];
}

function AssistantJobAnalysisCards({
  analysis,
  language,
}: {
  analysis: NonNullable<AssistantReply["jobAnalysis"]>;
  language: AssistantResponseLanguage;
}) {
  const requirements = analysis.requirements;
  const statusStyles: Record<AssistantJobRequirement["status"], string> = {
    documented: "border-emerald-300/25 bg-emerald-300/10 text-emerald-100",
    related: "border-amber-300/25 bg-amber-300/10 text-amber-100",
    "not-established": "border-white/15 bg-white/[0.04] text-slate-300",
    "insufficient-information": "border-rose-300/25 bg-rose-300/10 text-rose-100",
  };
  const labels: Record<Exclude<AssistantResponseLanguage, "auto">, Record<AssistantJobRequirement["status"], string>> = {
    en: {
      documented: "Documented in portfolio",
      related: "Related portfolio evidence",
      "not-established": "Not established by published information",
      "insufficient-information": "Insufficient or conflicting information",
    },
    fr: {
      documented: "Documenté dans le portfolio",
      related: "Éléments connexes dans le portfolio",
      "not-established": "Non établi par les informations publiées",
      "insufficient-information": "Informations insuffisantes ou contradictoires",
    },
    es: {
      documented: "Documentado en el portafolio",
      related: "Evidencia relacionada en el portafolio",
      "not-established": "No establecido por la información publicada",
      "insufficient-information": "Información insuficiente o contradictoria",
    },
    de: {
      documented: "Im Portfolio dokumentiert",
      related: "Verwandte Portfolio-Belege",
      "not-established": "Durch veröffentlichte Informationen nicht belegt",
      "insufficient-information": "Unzureichende oder widersprüchliche Informationen",
    },
  };
  const statusLabels = labels[language === "auto" ? "en" : language];

  if (!requirements.length) return null;
  return (
    <section className="mt-4 space-y-3" aria-label="Job description evidence analysis">
      <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-300">
        {language === "fr" ? "Éléments relatifs aux exigences"
          : language === "es" ? "Evidencia de requisitos"
            : language === "de" ? "Nachweis der Anforderungen"
              : "Requirement evidence"}
      </h3>
      {analysis.summary ? (
        <p className="text-xs leading-5 text-slate-300" role="status">
          {analysis.summary.analyzedRequirements} / {analysis.summary.extractedRequirements}{" "}
          {language === "fr" ? "exigences analysées" : language === "es" ? "requisitos analizados"
            : language === "de" ? "Anforderungen analysiert" : "requirements analyzed"};{" "}
          {analysis.summary.omittedRequirements}{" "}
          {language === "fr" ? "non analysées" : language === "es" ? "no analizados"
            : language === "de" ? "nicht analysiert" : "not analyzed"}.
          {analysis.summary.partialReason ? ` ${analysis.summary.partialReason}` : ""}
        </p>
      ) : null}
      {language !== "en" && language !== "auto" ? (
        <p className="text-xs text-slate-400">
          {language === "fr" ? "Les sources publiées peuvent rester en anglais."
            : language === "es" ? "Las fuentes publicadas pueden permanecer en inglés."
              : "Veröffentlichte Quellen können auf Englisch bleiben."}
        </p>
      ) : null}
      {requirements.map((requirement) => (
        <article key={requirement.id} className="rounded-lg border border-white/10 bg-background/60 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] uppercase tracking-wide text-slate-400">{requirement.category}</span>
            <span className={`rounded-full border px-2 py-1 text-[10px] font-semibold ${statusStyles[requirement.status]}`}>
              {statusLabels[requirement.status]}
            </span>
          </div>
          <h4 className="mt-2 text-sm font-semibold text-white">{requirement.text}</h4>
          <p className="mt-1 text-xs leading-5 text-slate-300">{requirement.explanation}</p>
          {requirement.evidence.length ? (
            <div className="mt-3 flex flex-wrap gap-2" aria-label="Requirement evidence sources">
              {requirement.evidence.map((citation) => (
                <a
                  key={citation.id}
                  href={citation.href}
                  target={/^https?:\/\//i.test(citation.href) ? "_blank" : undefined}
                  rel={/^https?:\/\//i.test(citation.href) ? "noopener noreferrer" : undefined}
                  className="rounded-full border border-white/15 px-2.5 py-1 text-[11px] text-developer-light underline underline-offset-2 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-developer"
                >
                  {citation.title}
                </a>
              ))}
            </div>
          ) : null}
        </article>
      ))}
    </section>
  );
}

export function AssistantComposer({
  compact = false,
  autoFocus = false,
}: {
  compact?: boolean;
  autoFocus?: boolean;
}) {
  const {
    enabled,
    requiresSession,
    turnstileSiteKey,
    sessionReady,
    sessionPending,
    turnstileReset,
    setTurnstileToken,
    mode,
    roleId,
    jobDescription,
    jobTitle,
    responseLanguage,
    draft,
    pending,
    error,
    retryQuestion,
    setMode,
    setRoleId,
    setJobDescription,
    setJobTitle,
    setResponseLanguage,
    setDraft,
    send,
    cancel,
    clearConversation,
    retry,
  } = useAssistant();
  const roles = useAssistantRoles();
  const pathname = usePathname();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = draft.trim();
    const question = text || (mode === "job-description"
      ? "Compare the supplied job description with Samuel's public portfolio evidence."
      : "");
    if (!question || pending || sessionPending || !enabled) return;
    void send(question, Boolean(text));
  }

  const contextualPrompt = getAssistantSuggestedQuestion(pathname);
  const canRequestExternal = Boolean(draft.trim()) &&
    classifyExternalIntent(mode, draft.trim()) !== null;

  return (
    <form onSubmit={handleSubmit} className="mt-4 space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-xs font-medium text-slate-300">
          Explore
          <select
            value={mode}
            onChange={(event) => {
              if (isAssistantMode(event.target.value)) setMode(event.target.value);
            }}
            disabled={!enabled || pending || sessionPending}
            className="mt-1.5 min-h-11 w-full rounded-lg border border-white/15 bg-background px-3 text-sm text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-developer disabled:opacity-50"
          >
            <option value="conversation">Portfolio question</option>
            <option value="role-exploration">Explore a role</option>
            <option value="job-description">Compare a job description</option>
            <option value="resume-recommendation">Résumé recommendation</option>
          </select>
        </label>
        <label className="block text-xs font-medium text-slate-300">
          Role profile
          <select
            value={roleId}
            onChange={(event) => setRoleId(event.target.value)}
            disabled={!enabled || pending || sessionPending}
            className="mt-1.5 min-h-11 w-full rounded-lg border border-white/15 bg-background px-3 text-sm text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-developer disabled:opacity-50"
          >
            {roles.map((role) => <option key={role.id} value={role.id}>{role.title}</option>)}
          </select>
        </label>
      </div>
      {mode === "job-description" ? (
        <div className="space-y-3">
          <label className="block text-xs font-medium text-slate-300">
            Role title (optional)
            <input
              value={jobTitle}
              onChange={(event) => setJobTitle(event.target.value.slice(0, 120))}
              maxLength={120}
              disabled={!enabled || pending || sessionPending}
              className="mt-1.5 min-h-11 w-full rounded-lg border border-white/15 bg-background px-3 text-sm text-white placeholder:text-slate-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-developer disabled:opacity-50"
              placeholder="For example, Product Marketing Manager"
            />
          </label>
          <label className="block text-xs font-medium text-slate-300">
            Job description
            <textarea
              value={jobDescription}
              onChange={(event) => setJobDescription(event.target.value.slice(0, ASSISTANT_JOB_DESCRIPTION_CHARACTER_LIMIT))}
              maxLength={ASSISTANT_JOB_DESCRIPTION_CHARACTER_LIMIT}
              rows={5}
              disabled={!enabled || pending || sessionPending}
              className="mt-1.5 w-full resize-y rounded-lg border border-white/15 bg-background px-3 py-2 text-sm text-white placeholder:text-slate-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-developer disabled:opacity-50"
              placeholder="Paste the role requirements you want to compare."
            />
            <span className="mt-1 block text-right text-[11px] text-slate-400" aria-live="polite">
              {jobDescription.length.toLocaleString()} / {ASSISTANT_JOB_DESCRIPTION_CHARACTER_LIMIT.toLocaleString()}
            </span>
          </label>
          <button
            type="button"
            onClick={() => setJobDescription("")}
            disabled={!jobDescription || pending}
            className="min-h-9 rounded-full border border-white/15 px-3 text-xs text-slate-300 hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-developer disabled:cursor-not-allowed disabled:opacity-50"
          >
            Clear job description
          </button>
        </div>
      ) : null}
      <label className="block text-xs font-medium text-slate-300">
        Message
        <textarea
          value={draft}
          onChange={(event) => setDraft(event.target.value.slice(0, ASSISTANT_LIMITS.messageCharacters))}
          maxLength={ASSISTANT_LIMITS.messageCharacters}
          rows={compact ? 2 : 3}
          autoFocus={autoFocus}
          disabled={!enabled || pending}
          className="mt-1.5 w-full resize-y rounded-lg border border-white/15 bg-background px-3 py-2 text-sm text-white placeholder:text-slate-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-developer disabled:opacity-50"
          placeholder={mode === "job-description"
            ? "Optional: ask a specific question about this role…"
            : "Ask a portfolio-grounded question…"}
        />
      </label>
      {contextualPrompt ? (
        <button
          type="button"
          onClick={() => setDraft(contextualPrompt)}
          disabled={!enabled || pending}
          className="min-h-9 rounded-full border border-developer-light/30 px-3 text-left text-xs text-developer-light hover:bg-developer-light/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-developer disabled:opacity-50"
        >
          Use suggestion: {contextualPrompt}
        </button>
      ) : null}
      <label className="block text-xs font-medium text-slate-300">
        Response language
        <select
          value={responseLanguage}
          onChange={(event) => {
            if (["auto", "en", "fr", "es", "de"].includes(event.target.value)) {
              setResponseLanguage(event.target.value as "auto" | "en" | "fr" | "es" | "de");
            }
          }}
          disabled={!enabled || pending}
          className="mt-1.5 min-h-11 w-full rounded-lg border border-white/15 bg-background px-3 text-sm text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-developer disabled:opacity-50"
        >
          <option value="auto">Automatic</option>
          <option value="en">English</option>
          <option value="fr">Français</option>
          <option value="es">Español</option>
          <option value="de">Deutsch</option>
        </select>
      </label>
      {!enabled ? (
        <p className="text-sm leading-6 text-amber-200">
          Dual Edge AI is not configured for this environment. No message has been sent.
        </p>
      ) : null}
      {enabled && canRequestExternal && requiresSession && !sessionReady && turnstileSiteKey ? (
        <div className="rounded-lg border border-white/10 p-3">
          <p className="mb-2 text-sm text-slate-200">
            {sessionPending
              ? "Verifying your session…"
              : "Optional: verify to request an advanced response. You can submit now for a local portfolio answer without verification."}
          </p>
          <TurnstileWidget
            siteKey={turnstileSiteKey}
            action="assistant_session"
            onToken={setTurnstileToken}
            resetKey={turnstileReset}
          />
        </div>
      ) : null}
      <p className="rounded-lg border border-white/10 bg-white/[0.03] p-3 text-xs leading-5 text-slate-400">
        Job descriptions and recruiter-provided content are not sent to external generative AI providers. An optional developer-enabled Ollama model may process them on the development computer. Deterministic local responses may retain English source wording and are not equivalent to generative reasoning. Only a narrow, canonical public-portfolio synthesis request may be sent to a verified production provider when explicitly enabled. No production provider is currently verified or enabled. See the site&apos;s <Link href="/privacy" className="underline">privacy information</Link>.
      </p>
      {error ? (
        <div className="rounded-lg border border-rose-300/25 bg-rose-300/5 p-3 text-sm leading-6 text-rose-100" role="alert">
          <p>{error}</p>
          {retryQuestion ? (
            <button
              type="button"
              onClick={retry}
              disabled={!enabled || pending}
              className="mt-2 min-h-9 rounded-full border border-rose-200/30 px-3 text-xs font-semibold text-white hover:bg-rose-100/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-developer disabled:opacity-50"
            >
              Retry previous question
            </button>
          ) : null}
        </div>
      ) : null}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={clearConversation}
          className="min-h-10 rounded-full border border-white/15 px-4 text-xs text-slate-300 hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-developer"
        >
          Clear conversation
        </button>
        <div className="flex flex-wrap gap-2">
          {pending ? (
            <button
              type="button"
              onClick={cancel}
              className="min-h-11 rounded-full border border-white/20 px-4 text-sm text-white hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-developer"
            >
              Cancel request
            </button>
          ) : null}
          <button
            type="submit"
            disabled={!enabled || pending || sessionPending ||
              (mode === "job-description" ? !jobDescription.trim() : !draft.trim())}
            className="min-h-11 rounded-full bg-developer px-5 py-2 text-sm font-semibold text-white hover:bg-developer/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-developer disabled:cursor-not-allowed disabled:opacity-50"
          >
            {pending ? "Checking…" : mode === "job-description" ? "Analyze description" : "Send message"}
          </button>
        </div>
      </div>
    </form>
  );
}

const AssistantRolesContext = createContext<readonly RecruiterRoleOption[]>([]);

function useAssistantRoles() {
  return useContext(AssistantRolesContext);
}

export function AssistantProvider({
  enabled,
  requiresSession,
  turnstileSiteKey,
  roles,
  children,
}: {
  enabled: boolean;
  requiresSession: boolean;
  turnstileSiteKey: string;
  roles: readonly RecruiterRoleOption[];
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [mode, setModeState] = useState<AssistantMode>("conversation");
  const [roleId, setRoleId] = useState<string>("general");
  const [jobDescription, setJobDescriptionState] = useState("");
  const [jobTitle, setJobTitleState] = useState("");
  const [responseLanguage, setResponseLanguage] = useState<AssistantResponseLanguage>("auto");
  const [draft, setDraft] = useState("");
  const [turns, setTurns] = useState<AssistantTurn[]>([]);
  const [pending, setPending] = useState(false);
  const [sessionReady, setSessionReady] = useState(false);
  const [sessionPending, setSessionPendingState] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileReset, setTurnstileReset] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [retrySnapshot, setRetrySnapshot] = useState<RequestSnapshot | null>(null);
  const retryStateRef = useRef(new AssistantRetryState<RequestSnapshot>());
  const sessionInFlightRef = useRef(false);
  const jobSessionRef = useRef(0);
  const modeRef = useRef<AssistantMode>("conversation");
  const descriptionRef = useRef("");
  const titleRef = useRef("");
  const activeModeRef = useRef<AssistantMode | null>(null);
  const pendingRequestRef = useRef(false);
  const requestGenerationRef = useRef(0);
  const abortControllerRef = useRef<AbortController | null>(null);
  const cancel = useCallback(() => {
    requestGenerationRef.current += 1;
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    activeModeRef.current = null;
    pendingRequestRef.current = false;
    setPending(false);
  }, []);

  const invalidateJob = useCallback(() => {
    jobSessionRef.current += 1;
    const invalidated = retryStateRef.current.invalidateJob();
    const active = activeModeRef.current === "job-description";
    if (invalidated) {
      setRetrySnapshot(null);
      setError(null);
    }
    if (active) cancel();
    if (invalidated || active) setDraft("");
  }, [cancel]);

  const setMode = useCallback((next: AssistantMode) => {
    if (next !== modeRef.current && modeRef.current === "job-description") invalidateJob();
    modeRef.current = next;
    setModeState(next);
  }, [invalidateJob]);

  const setJobDescription = useCallback((text: string) => {
    if (text !== descriptionRef.current) invalidateJob();
    descriptionRef.current = text;
    setJobDescriptionState(text);
  }, [invalidateJob]);

  const setJobTitle = useCallback((text: string) => {
    if (text.trim() !== titleRef.current.trim()) invalidateJob();
    titleRef.current = text;
    setJobTitleState(text);
  }, [invalidateJob]);

  const clearConversation = useCallback(() => {
    cancel();
    setTurns([]);
    setDraft("");
    setJobDescriptionState("");
    descriptionRef.current = "";
    jobSessionRef.current += 1;
    setJobTitleState("");
    titleRef.current = "";
    setError(null);
    retryStateRef.current.set(null);
    setRetrySnapshot(null);
  }, [cancel]);

  const execute = useCallback(async (
    snapshot: RequestSnapshot,
    append: boolean,
    clearDraft: boolean,
    forceLocalOnly = false,
  ): Promise<ExecutionOutcome> => {
    const { question, mode: requestMode } = snapshot;
    if (!enabled || pendingRequestRef.current) return { status: "cancelled" };
    pendingRequestRef.current = true;
    const generation = requestGenerationRef.current + 1;
    requestGenerationRef.current = generation;
    const controller = new AbortController();
    abortControllerRef.current = controller;
    activeModeRef.current = requestMode;
    const userTurn: AssistantTurn = {
      role: "user",
      content: question,
      requestMode,
      jobSession: snapshot.jobSession,
      citations: [],
      actions: [],
    };
    if (append) setTurns((current) => [...current, userTurn].slice(-32));
    setPending(true);
    setError(null);
    retryStateRef.current.set(snapshot);
    setRetrySnapshot(snapshot);
    try {
      const requestBody = {
        mode: requestMode,
        roleId: snapshot.roleId,
        ...(requestMode === "job-description"
          ? {
              jobDescription: snapshot.jobDescription,
              ...(snapshot.jobTitle ? { jobTitle: snapshot.jobTitle } : {}),
            }
          : {}),
        ...(snapshot.responseLanguage !== "auto" ? { responseLanguage: snapshot.responseLanguage } : {}),
        messages: snapshot.messages,
      };
      let response = await fetch("/api/assistant/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(forceLocalOnly ? { "x-assistant-local-only": "true" } : {}),
        },
        body: JSON.stringify(requestBody),
        signal: controller.signal,
      });
      if (generation !== requestGenerationRef.current) return { status: "cancelled" };
      let result: unknown = await response.json();
      if (generation !== requestGenerationRef.current) return { status: "cancelled" };
      let expiredSessionFallback = false;
      if (response.status === 401 && isRecord(result) && result.code === "session_expired") {
        setSessionReady(false);
        setTurnstileToken("");
        setTurnstileReset((current) => current + 1);
        response = await fetch("/api/assistant/chat", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-assistant-local-only": "true",
          },
          body: JSON.stringify(requestBody),
          signal: controller.signal,
        });
        if (generation !== requestGenerationRef.current) return { status: "cancelled" };
        result = await response.json();
        if (generation !== requestGenerationRef.current) return { status: "cancelled" };
        expiredSessionFallback = true;
      }
      if (!response.ok) {
        const detail = result && typeof result === "object" && "error" in result && typeof result.error === "string"
          ? result.error
          : "The assistant could not complete this request.";
        if (response.status === 429) {
          const seconds = Number(response.headers.get("Retry-After"));
          throw new Error(Number.isFinite(seconds) && seconds > 0
            ? `The assistant request limit was reached. Please retry after ${Math.ceil(seconds)} seconds.`
            : "The assistant request limit was reached. Please try again later.");
        }
        throw new Error(detail);
      }
      const reply = readReply(result);
      if (generation !== requestGenerationRef.current) return { status: "cancelled" };
      const assistantTurn: AssistantTurn = {
        role: "assistant",
        requestMode,
        responseLanguage: snapshot.responseLanguage === "auto"
          ? detectResponseLanguage(`${question} ${snapshot.jobDescription ?? ""}`)
          : snapshot.responseLanguage,
        jobSession: snapshot.jobSession,
        responseMode: readResponseMode(result),
        ...reply,
      };
      if (expiredSessionFallback && assistantTurn.responseMode === "external-generative") {
        throw new Error("The expired-session fallback did not return a local answer.");
      }
      setTurns((current) => [...current, assistantTurn].slice(-32));
      if (expiredSessionFallback) {
        retryStateRef.current.set(snapshot);
        setRetrySnapshot(snapshot);
        setDraft((current) => current.trim() === question || clearDraft ? question : current);
        setError("Verification expired. A local answer is shown; verify again and manually retry if you want an advanced response.");
      } else {
        retryStateRef.current.set(null);
        setRetrySnapshot(null);
        if (clearDraft) setDraft((current) => current.trim() === question ? "" : current);
      }
      if (expiredSessionFallback) return { status: "session-expired" };
      return {
        status: assistantTurn.responseMode === "external-generative"
          ? "external-success"
          : "local-success",
      };
    } catch (error) {
      if (generation !== requestGenerationRef.current ||
          error instanceof DOMException && error.name === "AbortError") {
        return { status: "cancelled" };
      }
      const message = error instanceof Error || error instanceof DOMException
        ? error.message
        : "The assistant could not complete this request.";
      setError(message);
      return { status: "failed", error: message };
    } finally {
      if (generation === requestGenerationRef.current) {
        pendingRequestRef.current = false;
        abortControllerRef.current = null;
        activeModeRef.current = null;
        setPending(false);
      }
    }
  }, [enabled]);

  const send = useCallback(async (text: string, clearDraft = false) => {
    const question = text.trim();
    if (!enabled || pendingRequestRef.current || sessionInFlightRef.current || !question) {
      return { verification: "not-required", execution: { status: "cancelled" } } satisfies SubmissionOutcome;
    }
    const externalEligible = requiresSession && classifyExternalIntent(mode, question) !== null;
    const jobSession = mode === "job-description" ? jobSessionRef.current : undefined;
    const userTurn: AssistantMessage = { role: "user", content: question };
    try {
      const messages = budgetAssistantHistory(
        [...turns.filter((turn) => turn.requestMode !== "job-description" ||
          (mode === "job-description" && turn.jobSession === jobSession)), userTurn],
        { mode, roleId, jobDescription, jobTitle, responseLanguage },
      );
      let sessionAvailable = sessionReady;
      let verificationFailed = false;
      let verification: VerificationOutcome = externalEligible
        ? sessionReady ? "session-ready" : "not-requested"
        : "not-required";
      if (externalEligible && !sessionAvailable && turnstileToken) {
        sessionInFlightRef.current = true;
        setSessionPendingState(true);
        setError(null);
        try {
          const response = await fetch("/api/assistant/session", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ token: turnstileToken }),
          });
          if (!response.ok) {
            verificationFailed = true;
            verification = "failed";
            sessionAvailable = false;
          } else {
            verification = "verified";
            sessionAvailable = true;
            setSessionReady(true);
          }
          setTurnstileToken("");
          setTurnstileReset((current) => current + 1);
        } catch {
          verificationFailed = true;
          verification = "failed";
          sessionAvailable = false;
          setTurnstileToken("");
          setTurnstileReset((current) => current + 1);
        } finally {
          sessionInFlightRef.current = false;
          setSessionPendingState(false);
        }
      }
      const snapshot: RequestSnapshot = {
        mode, roleId, responseLanguage, question, messages, jobSession,
        ...(mode === "job-description" ? { jobDescription, jobTitle: jobTitle.trim() } : {}),
      };
      const retrying = retryStateRef.current.get();
      const execution = await execute(retrying?.question === question && retrying.mode === mode ? retrying : snapshot,
        !(retrying?.question === question && retrying.mode === mode),
        verificationFailed ? false : clearDraft,
        requiresSession && (!externalEligible || !sessionAvailable));
      if (verificationFailed && execution.status === "local-success") {
        retryStateRef.current.set(snapshot);
        setRetrySnapshot(snapshot);
        setDraft(question);
        setError("Optional verification was unavailable. A local answer is shown; verify and manually retry if you want an advanced response.");
      } else if (verificationFailed && execution.status === "cancelled") {
        setDraft(question);
        setError("The request was cancelled before a local answer was received. Verification failed; you can retry locally.");
      }
      return { verification, execution };
    } catch (error) {
      const message = error instanceof Error ? error.message : "The assistant request could not be prepared.";
      setError(message);
      return {
        verification: "not-required",
        execution: { status: "failed", error: message },
      } satisfies SubmissionOutcome;
    }
  }, [enabled, requiresSession, sessionReady, turnstileToken, mode, roleId, jobDescription, jobTitle, responseLanguage, turns, execute]);

  const retry = useCallback(() => {
    const snapshot = retryStateRef.current.get();
    if (!snapshot) return;
    const externalEligible = requiresSession &&
      classifyExternalIntent(snapshot.mode, snapshot.question) !== null;
    if (externalEligible && !sessionReady && turnstileToken) {
      void send(snapshot.question, true);
      return;
    }
    void execute(snapshot, false, true, requiresSession && (!externalEligible || !sessionReady));
  }, [execute, requiresSession, sessionReady, turnstileToken, send]);

  const value = useMemo<AssistantContextValue>(() => ({
    enabled,
    requiresSession,
    turnstileSiteKey,
    sessionReady,
    sessionPending,
    turnstileToken,
    turnstileReset,
    setTurnstileToken,
    mode,
    roleId,
    jobDescription,
    jobTitle,
    responseLanguage,
    draft,
    turns,
    pending,
    error,
    retryQuestion: retrySnapshot?.question ?? null,
    setMode,
    setRoleId,
    setJobDescription,
    setJobTitle,
    setResponseLanguage,
    setDraft,
    send,
    cancel,
    clearConversation,
    retry,
  }), [
    enabled,
    requiresSession,
    sessionReady,
    sessionPending,
    turnstileToken,
    turnstileReset,
    mode,
    roleId,
    jobDescription,
    jobTitle,
    responseLanguage,
    draft,
    turns,
    pending,
    error,
    retrySnapshot,
    turnstileSiteKey,
    setMode,
    setJobDescription,
    setJobTitle,
    send,
    cancel,
    clearConversation,
    retry,
  ]);

  return (
    <AssistantRolesContext.Provider value={roles}>
      <AssistantContext.Provider value={value}>
        {children}
        {enabled && pathname !== "/assistant" ? <FloatingAssistant /> : null}
      </AssistantContext.Provider>
    </AssistantRolesContext.Provider>
  );
}

function FloatingAssistant() {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closePanel = useCallback(() => {
    setOpen(false);
    triggerRef.current?.focus();
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && open) {
        closePanel();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [closePanel, open]);

  return (
    <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] z-[70] flex flex-col items-end gap-3 sm:bottom-[max(1.5rem,env(safe-area-inset-bottom))] sm:right-[max(1.5rem,env(safe-area-inset-right))]">
      <div id="dual-edge-assistant-panel" hidden={!open}>
        {open ? (
          <section
            aria-label="Dual Edge AI assistant"
            className="flex max-h-[min(82dvh,42rem)] w-[min(92vw,26rem)] flex-col overflow-y-auto rounded-2xl border border-white/15 bg-background/98 p-4 text-white shadow-2xl shadow-black/50 backdrop-blur-xl sm:p-5"
          >
          <header className="mb-4 flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <PersonalMonogram size={36} className="shrink-0 rounded-lg" />
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-developer-light">Portfolio-grounded assistant</p>
                <h2 className="mt-1 text-lg font-semibold">Dual Edge AI</h2>
              </div>
            </div>
            <button
              type="button"
              onClick={closePanel}
              className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-full border border-white/15 text-lg text-slate-300 hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-developer"
              aria-label="Close assistant"
            >
              ×
            </button>
          </header>
          <AssistantConversation compact />
          <AssistantComposer compact autoFocus />
          <Link href="/assistant" className="mt-3 self-start text-xs font-medium text-developer-light underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-developer">
            Open full assistant workspace
          </Link>
          </section>
        ) : null}
      </div>
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls="dual-edge-assistant-panel"
        onClick={() => setOpen((value) => !value)}
        className="group inline-flex min-h-12 items-center gap-2 rounded-full border border-white/15 bg-background/95 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-black/30 transition hover:border-developer-light/50 hover:bg-surface-strong focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-developer"
      >
        <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-gradient-to-br from-developer-light to-marketing-light" />
        <span>{open ? "Close Dual Edge AI" : "Ask Dual Edge AI"}</span>
      </button>
    </div>
  );
}
