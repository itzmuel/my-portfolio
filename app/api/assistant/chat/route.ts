import "server-only";

import {
  isPublicRoleId,
  parseAssistantRequest,
  ASSISTANT_LIMITS,
} from "@/lib/assistant/core";
import { getAssistantConfiguration, getOllamaDevelopmentConfig } from "@/lib/assistant/config";
import { assistantKnowledge } from "@/lib/assistant/knowledge";
import {
  AssistantProviderError,
  estimateProviderInput,
  groqAssistantProvider,
  ollamaAssistantProvider,
} from "@/lib/assistant/provider";
import {
  executeAssistantRequest,
  prepareAssistantRequest,
  prepareBoundedPublicProviderRequest,
  resolveAssistantOutputTokenLimit,
} from "@/lib/assistant/service";
import { generateLocalAssistantReply, prepareLocalAssistantRequest } from "@/lib/assistant/local-answer";
import { prepareCanonicalExternalRequest, type CanonicalExternalRequest } from "@/lib/assistant/privacy";
import { getEligibleStaticResumeVariants } from "@/lib/resume-variants";
import { readLimitedBody } from "@/lib/security/request-body";
import { getAssistantProductionConfig } from "@/lib/assistant/production-config";
import { contactRedis, redisKey } from "@/lib/integrations/redis";
import { requestIdentity } from "@/lib/security/request-identity";
import { ASSISTANT_SESSION_COOKIE, validateAssistantSession } from "@/lib/assistant/production-session";
import { reserveAssistantBudget } from "@/lib/assistant/limits";
import { reserveLocalAssistantRequest } from "@/lib/assistant/local-request-budget";
import {
  acquireAssistantProviderPermit,
  markAssistantProviderStarted,
  recordAssistantProviderFailure,
  recordAssistantProviderSuccess,
  releaseAssistantProviderPermit,
  refundConfirmedUninvokedAssistantReservation,
  refundUnstartedAssistantReservation,
  reserveProductionAssistantBudget,
  retainTerminalUnknownAssistantUsage,
  retainUncertainAssistantReservation,
  settleAssistantReservation,
} from "@/lib/assistant/production-budget";
import type { AssistantReply, AssistantRequest, AssistantResponseMode } from "@/types/assistant";
import type { AssistantProductionConfig } from "@/lib/assistant/production-config";
import type { ProductionReservation } from "@/lib/assistant/production-budget";
import type { ProviderCircuitPermit } from "@/lib/assistant/production-budget";
import type { LocalAssistantResult } from "@/lib/assistant/local-answer";
import type { PreparedAssistantRequest } from "@/lib/assistant/service";

export const runtime = "nodejs";
export const maxDuration = 60;
const REQUEST_DEADLINE_MS = 50_000;
const ACCOUNTING_RESERVE_MS = 5_000;

function jsonResponse(body: unknown, status: number, retryAfter?: number): Response {
  const headers = new Headers({
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "private, no-store, max-age=0",
    "X-Robots-Tag": "noindex, nofollow",
    "X-Content-Type-Options": "nosniff",
    Vary: "Origin",
  });
  if (retryAfter) headers.set("Retry-After", String(retryAfter));
  return new Response(JSON.stringify(body), { status, headers });
}

function responseFor(local: LocalAssistantResult, mode: AssistantResponseMode = local.responseMode): Response {
  return jsonResponse({ ...local.reply, responseMode: mode }, 200);
}

function localFallback(local: LocalAssistantResult): Response {
  return jsonResponse({
    ...local.reply,
    answer: `Advanced AI is unavailable for this request because verification, provider, Redis, or free-quota checks did not pass. This deterministic local response is limited to public portfolio evidence. ${local.reply.answer}`,
    responseMode: "local-fallback",
  }, 200);
}

function estimatePreparedInput(
  prepared: PreparedAssistantRequest,
  provider: "groq" | "ollama",
  model: string,
  maxOutputTokens: number,
): { inputBytes: number; inputTokens: number } {
  return estimateProviderInput(provider, model, prepared.instructions, prepared.input, maxOutputTokens);
}

function readSessionCookie(request: Request): string | null {
  return request.headers.get("cookie")?.split(";").map((part) => part.trim())
    .find((part) => part.startsWith(`${ASSISTANT_SESSION_COOKIE}=`))
    ?.slice(ASSISTANT_SESSION_COOKIE.length + 1) ?? null;
}

async function tryProductionGroq(
  request: Request,
  canonical: CanonicalExternalRequest,
  config: AssistantProductionConfig,
  signal: AbortSignal,
  deadline: number,
): Promise<{ reply: AssistantReply } | { sessionExpired: true } | null> {
  const parsed = canonical.request;
  if (canonical.classification !== "public-canonical" || !parsed) return null;
  const origin = request.headers.get("origin");
  if (!origin || !config.origins.includes(origin) || origin !== new URL(request.url).origin) return null;

  const identity = requestIdentity(request, config.identitySecret);
  let sessionDigest = "";
  let productionRedis: ReturnType<typeof contactRedis> | null = null;
  let reservation: ProductionReservation | null = null;
  let providerStarted = false;
  let providerInvoked = false;
  let providerTerminal = false;
  let providerSucceeded = false;
  let circuitPermit: ProviderCircuitPermit | null = null;
  const usage: { value: { inputTokens: number; outputTokens: number } | null } = { value: null };

  try {
    productionRedis = contactRedis(config);
    const validation = await validateAssistantSession(
      readSessionCookie(request),
      identity,
      config.sessionSecret,
      async (digest) => {
        sessionDigest = digest;
        const value = await productionRedis!.get<string>(redisKey(config, `assistant:session:${digest}`));
        return typeof value === "string" ? value : null;
      },
    );
    if (validation === "invalid") return { sessionExpired: true };
    if (validation !== "valid" || !sessionDigest || signal.aborted) return null;

    const approvedEvidence = new Map<string, (typeof assistantKnowledge.evidence)[number]>(
      assistantKnowledge.evidence.map((item) => [item.key, item]),
    );
    const canonicalEvidence = canonical.publicEvidenceIds.flatMap((id) => {
      const evidence = approvedEvidence.get(id);
      return evidence ? [evidence] : [];
    });
    const publicPrepared = prepareAssistantRequest(
      parsed, assistantKnowledge, getEligibleStaticResumeVariants,
    );
    const prepared = prepareBoundedPublicProviderRequest({
      ...publicPrepared,
      context: {
        ...publicPrepared.context,
        evidence: canonicalEvidence,
      },
    });
    const maxOutputTokens = resolveAssistantOutputTokenLimit(parsed.mode, config.limits.outputTokensPerRequest);
    const estimated = estimatePreparedInput(prepared, "groq", config.model, maxOutputTokens);
    if (estimated.inputTokens > config.limits.inputTokensPerRequest ||
        deadline - Date.now() < config.timeoutMs + ACCOUNTING_RESERVE_MS) return null;

    const reserved = await reserveProductionAssistantBudget(productionRedis, config, {
      identity,
      session: sessionDigest,
      inputBytes: estimated.inputBytes,
      inputTokens: estimated.inputTokens,
      maxOutputTokens,
    });
    if (!reserved.ok) return null;
    reservation = reserved.reservation;

    if (signal.aborted || deadline - Date.now() < config.timeoutMs + ACCOUNTING_RESERVE_MS) {
      await refundUnstartedAssistantReservation(productionRedis, config, reservation, identity, sessionDigest);
      reservation = null;
      return null;
    }

    const circuit = await acquireAssistantProviderPermit(productionRedis, config);
    if (!circuit.allowed) {
      await refundUnstartedAssistantReservation(productionRedis, config, reservation, identity, sessionDigest);
      reservation = null;
      return null;
    }
    circuitPermit = circuit.permit;

    if (signal.aborted || deadline - Date.now() < config.timeoutMs + ACCOUNTING_RESERVE_MS) {
      await refundUnstartedAssistantReservation(productionRedis, config, reservation, identity, sessionDigest);
      reservation = null;
      return null;
    }

    const start = await markAssistantProviderStarted(
      productionRedis, config, identity, sessionDigest, reservation.id,
    );
    if (start !== "started") {
      if (start !== "duplicate") {
        await refundUnstartedAssistantReservation(productionRedis, config, reservation, identity, sessionDigest);
      }
      reservation = null;
      return null;
    }
    providerStarted = true;

    const timeoutMs = Math.min(config.timeoutMs, deadline - Date.now() - ACCOUNTING_RESERVE_MS);
    if (signal.aborted || timeoutMs < 1_000) {
      await refundConfirmedUninvokedAssistantReservation(productionRedis, config, reservation, identity, sessionDigest);
      reservation = null;
      return null;
    }

    providerInvoked = true;
    const reply = await executeAssistantRequest(
      prepared,
      groqAssistantProvider,
      config.model,
      signal,
      (inputTokensUsed, outputTokensUsed) => {
        usage.value = { inputTokens: inputTokensUsed, outputTokens: outputTokensUsed };
      },
      () => { providerTerminal = true; },
      timeoutMs,
      maxOutputTokens,
    );
    providerSucceeded = true;
    await recordAssistantProviderSuccess(productionRedis, config, circuitPermit);
    if (reply.answer.length > ASSISTANT_LIMITS.responseCharacters) throw new Error("Invalid assistant response.");
    if (usage.value) {
      if (!await settleAssistantReservation(productionRedis, config, reservation, identity, sessionDigest, usage.value)) {
        throw new Error("Could not settle provider token usage.");
      }
    } else if (!await retainTerminalUnknownAssistantUsage(productionRedis, config, reservation, identity, sessionDigest)) {
      throw new Error("Could not settle a terminal response without usage.");
    }
    reservation = null;
    return { reply };
  } catch (error) {
    if (providerInvoked && !providerSucceeded && circuitPermit && productionRedis) {
      try {
        await recordAssistantProviderFailure(productionRedis, config, circuitPermit, {
          category: error instanceof AssistantProviderError ? error.category : "provider_unavailable",
          ...(error instanceof AssistantProviderError && error.retryAfterSeconds !== undefined
            ? { retryAfterSeconds: error.retryAfterSeconds }
            : {}),
        });
      } catch {
        console.error("Dual Edge provider circuit state is unavailable.");
      }
    }
    if (reservation && productionRedis) {
      try {
        if (providerInvoked) {
          if (usage.value) await settleAssistantReservation(productionRedis, config, reservation, identity, sessionDigest, usage.value);
          else if (providerTerminal) await retainTerminalUnknownAssistantUsage(productionRedis, config, reservation, identity, sessionDigest);
          else await retainUncertainAssistantReservation(productionRedis, config, reservation, identity, sessionDigest);
        } else if (providerStarted) {
          await refundConfirmedUninvokedAssistantReservation(productionRedis, config, reservation, identity, sessionDigest);
        } else {
          await refundUnstartedAssistantReservation(productionRedis, config, reservation, identity, sessionDigest);
        }
      } catch {
        console.error("Dual Edge token accounting is unavailable.");
      }
    }
    console.error("Dual Edge Groq request failed.", error instanceof Error ? error.name : "UnknownError");
    return null;
  } finally {
    if (circuitPermit && !providerInvoked && productionRedis) {
      try {
        await releaseAssistantProviderPermit(productionRedis, config, circuitPermit);
      } catch {
        console.error("Dual Edge provider circuit permit could not be released.");
      }
    }
  }
}

async function tryDevelopmentOllama(
  parsed: AssistantRequest,
  signal: AbortSignal,
  deadline: number,
): Promise<AssistantReply | null> {
  const config = getOllamaDevelopmentConfig();
  if (!config || signal.aborted) return null;
  const prepared = prepareAssistantRequest(parsed, assistantKnowledge, getEligibleStaticResumeVariants);
  const outputTokens = resolveAssistantOutputTokenLimit(parsed.mode, config.limits.outputTokensPerRequest);
  const estimated = estimatePreparedInput(prepared, "ollama", config.model, outputTokens);
  const budget = reserveAssistantBudget(
    estimated.inputTokens, outputTokens, Date.now(), config.limits,
  );
  if (!budget.allowed || estimated.inputTokens > config.limits.inputTokensPerRequest ||
      deadline - Date.now() < config.timeoutMs + ACCOUNTING_RESERVE_MS) {
    if (budget.allowed) budget.release();
    return null;
  }
  const usage: { value: { inputTokens: number; outputTokens: number } | null } = { value: null };
  try {
    const reply = await executeAssistantRequest(
      prepared,
      ollamaAssistantProvider,
      config.model,
      signal,
      (inputTokensUsed, outputTokensUsed) => {
        usage.value = { inputTokens: inputTokensUsed, outputTokens: outputTokensUsed };
      },
      undefined,
      Math.min(config.timeoutMs, deadline - Date.now() - ACCOUNTING_RESERVE_MS),
      outputTokens,
    );
    if (usage.value) budget.settle(usage.value.inputTokens, usage.value.outputTokens);
    else budget.retain();
    return reply;
  } catch (error) {
    if (usage.value) budget.settle(usage.value.inputTokens, usage.value.outputTokens);
    else budget.retain();
    console.error("Dual Edge local model request failed.", error instanceof Error ? error.name : "UnknownError");
    return null;
  }
}

export async function POST(request: Request) {
  const deadline = Date.now() + REQUEST_DEADLINE_MS;
  const signal = AbortSignal.any([request.signal, AbortSignal.timeout(REQUEST_DEADLINE_MS)]);
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) {
    return jsonResponse({ error: "Cross-origin requests are not accepted." }, 403);
  }
  if (!request.headers.get("content-type")?.toLowerCase().includes("application/json")) {
    return jsonResponse({ error: "Send a JSON request." }, 415);
  }
  const configuration = getAssistantConfiguration();
  if (!configuration.enabled) return jsonResponse({ error: "Local assistant functionality is disabled." }, 503);
  const localRequest = reserveLocalAssistantRequest();
  if (!localRequest.allowed) {
    return jsonResponse({
      code: "local_rate_limit",
      error: "The assistant is receiving too many requests. Please retry shortly.",
    }, 429, localRequest.retryAfterSeconds);
  }

  let bodyRead: Awaited<ReturnType<typeof readLimitedBody>>;
  try {
    bodyRead = await readLimitedBody(request, ASSISTANT_LIMITS.requestBytes, signal);
  } catch {
    return jsonResponse({
      code: signal.aborted ? "request_cancelled" : "invalid_request",
      error: signal.aborted ? "The request was cancelled or exceeded its time limit." : "The request body could not be read.",
    }, signal.aborted ? 408 : 400);
  }
  if ("tooLarge" in bodyRead) return jsonResponse({ error: "The request is too large." }, 413);

  let body: unknown;
  try {
    body = JSON.parse(bodyRead.text);
  } catch {
    return jsonResponse({ error: "The request body must be valid JSON." }, 400);
  }
  const parsed = parseAssistantRequest(body, (value) => isPublicRoleId(value, assistantKnowledge.roles));
  if (!parsed) return jsonResponse({ error: "The assistant request is invalid or exceeds its limits." }, 400);

  let local: LocalAssistantResult;
  try {
    const prepared = prepareLocalAssistantRequest(parsed, assistantKnowledge, getEligibleStaticResumeVariants);
    local = generateLocalAssistantReply(prepared, assistantKnowledge);
  } catch (error) {
    console.error("Dual Edge local portfolio response failed.", error instanceof Error ? error.name : "UnknownError");
    return jsonResponse({ error: "The public portfolio information is temporarily unavailable." }, 503);
  }

  if (request.headers.get("x-assistant-local-only") === "true") return responseFor(local);

  if (process.env.NODE_ENV === "production") {
    const productionConfig = getAssistantProductionConfig();
    if (productionConfig) {
      const canonical = prepareCanonicalExternalRequest(parsed, assistantKnowledge);
      if (canonical.classification !== "public-canonical") return responseFor(local);
      const result = await tryProductionGroq(request, canonical, productionConfig, signal, deadline);
      if (result && "sessionExpired" in result) {
        return jsonResponse({
          code: "session_expired",
          error: "The assistant verification session expired. Verify again, then retry your question.",
        }, 401);
      }
      return result
        ? jsonResponse({ ...result.reply, responseMode: "external-generative" }, 200)
        : localFallback(local);
    }
  } else {
    const reply = await tryDevelopmentOllama(parsed, signal, deadline);
    if (reply) return jsonResponse({ ...reply, responseMode: "local-generative" }, 200);
  }

  return responseFor(local);
}
