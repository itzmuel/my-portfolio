import "server-only";

import { ASSISTANT_MODELS, getAssistantConfiguration } from "@/lib/assistant/config";
import { estimateAssistantCost, recordAssistantUsage, reserveAssistantBudget } from "@/lib/assistant/limits";
import { assistantKnowledge } from "@/lib/assistant/knowledge";
import {
  isPublicRoleId,
  parseAssistantRequest,
  ASSISTANT_LIMITS,
  ASSISTANT_OUTPUT_TOKENS,
  getAssistantOutputSchema,
} from "@/lib/assistant/core";
import { openAIAssistantProvider } from "@/lib/assistant/provider";
import { executeAssistantRequest, prepareAssistantRequest } from "@/lib/assistant/service";
import { getEligibleStaticResumeVariants } from "@/lib/resume-variants";
import { authorizeEvaluationEstimate, EVALUATION_REQUEST_BYTES, reserveEvaluationEstimate } from "@/lib/assistant/evaluation-access";
import { getEvaluationFingerprint } from "@/lib/assistant/evaluation-fingerprint";
import { readLimitedBody } from "@/lib/security/request-body";
import { getAssistantProductionConfig } from "@/lib/assistant/production-config";
import { contactRedis, redisKey } from "@/lib/integrations/redis";
import { requestIdentity } from "@/lib/security/request-identity";
import { ASSISTANT_SESSION_COOKIE, validateAssistantSession } from "@/lib/assistant/production-session";
import {
  markAssistantProviderStarted,
  refundConfirmedUninvokedAssistantReservation,
  refundUnstartedAssistantReservation,
  reserveProductionAssistantBudget,
  retainUncertainAssistantReservation,
  settleAssistantReservation,
  estimateMicrodollars,
  retainTerminalUnknownAssistantUsage,
} from "@/lib/assistant/production-budget";

export const runtime = "nodejs";
export const maxDuration = 60;
const REQUEST_DEADLINE_MS = 50_000;
const PROVIDER_TIMEOUT_MS = 20_000;
const ACCOUNTING_RESERVE_MS = 5_000;
const REDIS_START_TIMEOUT_MS = 5_000;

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

export async function POST(request: Request) {
  const requestDeadline = Date.now() + REQUEST_DEADLINE_MS;
  const requestSignal = AbortSignal.any([request.signal, AbortSignal.timeout(REQUEST_DEADLINE_MS)]);
  return handleAssistantPost(request, requestSignal, requestDeadline);
}

async function handleAssistantPost(request: Request, requestSignal: AbortSignal, requestDeadline: number) {
  const isEstimate = request.headers.get("x-assistant-estimate") === "1";
  if (process.env.NODE_ENV === "production" && isEstimate) {
    return jsonResponse({ error: "Evaluation estimates are unavailable." }, 403);
  }
  const configuration = getAssistantConfiguration();
  if (!configuration.enabled) {
    return jsonResponse({
      error: configuration.reason === "production-guard"
        ? "The assistant is disabled until shared production abuse and budget controls are configured."
        : "The assistant is not configured.",
    }, 503);
  }

  if (isEstimate && !authorizeEvaluationEstimate(request.headers.get("x-assistant-evaluation-secret"))) {
    return jsonResponse({ error: "Evaluation estimates are unavailable." }, 403);
  }
  const productionConfig = process.env.NODE_ENV === "production" ? getAssistantProductionConfig() : null;
  if (process.env.NODE_ENV === "production" && !productionConfig) {
    return jsonResponse({ error: "The assistant is temporarily unavailable." }, 503);
  }
  const origin = request.headers.get("origin");
  if ((productionConfig && (!origin || !productionConfig.origins.includes(origin))) ||
      (origin && origin !== new URL(request.url).origin)) {
    return jsonResponse({ error: "Cross-origin requests are not accepted." }, 403);
  }
  let productionIdentity = "";
  let sessionDigest = "";
  let productionRedis: ReturnType<typeof contactRedis> | null = null;
  if (productionConfig) {
    productionRedis = contactRedis(productionConfig);
    productionIdentity = requestIdentity(request, productionConfig.identitySecret);
    const cookie = request.headers.get("cookie")?.split(";").map((part) => part.trim())
      .find((part) => part.startsWith(`${ASSISTANT_SESSION_COOKIE}=`))?.slice(ASSISTANT_SESSION_COOKIE.length + 1) ?? null;
    const validation = await validateAssistantSession(cookie, productionIdentity, productionConfig.sessionSecret, async (digest) => {
      sessionDigest = digest;
      const value = await productionRedis!.get<string>(redisKey(productionConfig, `assistant:session:${digest}`));
      return typeof value === "string" ? value : null;
    });
    if (validation !== "valid") {
      return jsonResponse({
        code: validation === "invalid" ? "session_expired" : "service_unavailable",
        error: validation === "invalid" ? "Your secure assistant session expired. Verify again to continue." : "The assistant is temporarily unavailable.",
      }, validation === "invalid" ? 401 : 503);
    }
    if (!sessionDigest) return jsonResponse({ error: "The assistant is temporarily unavailable." }, 503);
  }
  if (requestSignal.aborted) {
    return jsonResponse({ code: "request_cancelled", error: "The assistant request was cancelled or exceeded its time limit." }, 408);
  }
  if (!request.headers.get("content-type")?.toLowerCase().includes("application/json")) {
    return jsonResponse({ error: "Send a JSON request." }, 415);
  }
  const maximumBytes = isEstimate ? EVALUATION_REQUEST_BYTES : ASSISTANT_LIMITS.requestBytes;
  const declaredLength = Number(request.headers.get("content-length") ?? 0);
  if (declaredLength > maximumBytes) {
    return jsonResponse({ error: "The request is too large." }, 413);
  }

  if (isEstimate) {
    const retryAfter = reserveEvaluationEstimate();
    if (retryAfter !== null) return jsonResponse({ error: "Evaluation estimate limit reached." }, 429, retryAfter);
  }

  let bodyRead: Awaited<ReturnType<typeof readLimitedBody>>;
  try {
    bodyRead = await readLimitedBody(request, maximumBytes, requestSignal);
  } catch {
    if (requestSignal.aborted) {
      return jsonResponse({ code: "request_cancelled", error: "The assistant request was cancelled or exceeded its time limit." }, 408);
    }
    return jsonResponse({ error: "The request body could not be read." }, 400);
  }
  if ("tooLarge" in bodyRead) {
    return jsonResponse({ error: "The request is too large." }, 413);
  }

  let body: unknown;
  try {
    body = JSON.parse(bodyRead.text);
  } catch {
    return jsonResponse({ error: "The request body must be valid JSON." }, 400);
  }
  const parsedRequest = parseAssistantRequest(body, (value) =>
    isPublicRoleId(value, assistantKnowledge.roles),
  );
  if (!parsedRequest) {
    return jsonResponse({ error: "The assistant request is invalid or exceeds its limits." }, 400);
  }

  let prepared;
  try {
    prepared = prepareAssistantRequest(parsedRequest, assistantKnowledge, getEligibleStaticResumeVariants);
  } catch (error) {
    console.error("Dual Edge assistant preparation failed.", error instanceof Error ? error.name : "UnknownError");
    return jsonResponse({ error: "The public portfolio context could not be prepared." }, 500);
  }
  const prices = ASSISTANT_MODELS[configuration.model];
  const inputBytes = new TextEncoder().encode(JSON.stringify({
    model: configuration.model,
    instructions: prepared.instructions,
    input: prepared.input,
    schema: getAssistantOutputSchema(parsedRequest.mode),
  })).length + 2_048;
  if (isEstimate) {
    let fingerprint;
    try {
      fingerprint = await getEvaluationFingerprint(assistantKnowledge, configuration.model);
    } catch (error) {
      console.error("Dual Edge evaluation fingerprint failed.", error instanceof Error ? error.name : "UnknownError");
      return jsonResponse({ error: "Evaluation metadata could not be prepared." }, 500);
    }
    return jsonResponse({
      estimatedUsd: estimateAssistantCost(inputBytes, ASSISTANT_OUTPUT_TOKENS[parsedRequest.mode], prices.inputPrice, prices.outputPrice),
      inputBytes,
      outputTokens: ASSISTANT_OUTPUT_TOKENS[parsedRequest.mode],
      model: configuration.model,
      fingerprint,
    }, 200);
  }
  if (productionConfig && productionRedis) {
    if (requestSignal.aborted || requestDeadline - Date.now() <
        REDIS_START_TIMEOUT_MS + PROVIDER_TIMEOUT_MS + ACCOUNTING_RESERVE_MS) {
      return jsonResponse({ code: "service_unavailable", error: "The assistant request could not start within its execution window." }, 503);
    }
    const estimateMicro = estimateMicrodollars(inputBytes, ASSISTANT_OUTPUT_TOKENS[parsedRequest.mode],
      prices.inputPrice, prices.outputPrice);
    let reserved;
    try {
      reserved = await reserveProductionAssistantBudget(productionRedis, productionConfig, {
        identity: productionIdentity, session: sessionDigest, inputBytes, estimateMicrodollars: estimateMicro,
      });
    } catch (error) {
      console.error("Dual Edge production reservation unavailable.", error instanceof Error ? error.name : "UnknownError");
      return jsonResponse({ code: "service_unavailable", error: "The assistant is temporarily unavailable." }, 503);
    }
    if (!reserved.ok) {
      const exhausted = reserved.reason === "daily_spend" || reserved.reason === "monthly_spend" ||
        reserved.reason === "global_day" || reserved.reason === "input_day";
      if (reserved.reason === "invalid_session") {
        return jsonResponse({ code: "session_expired", error: "Your secure assistant session expired. Verify again to continue." }, 401);
      }
      const unavailable = reserved.reason === "accounting_blocked";
      return jsonResponse({
        code: unavailable ? "service_unavailable" :
          exhausted ? "budget_exhausted" : reserved.reason === "disabled" ? "emergency_disabled" : "rate_limited",
        error: unavailable ? "The assistant is temporarily unavailable." :
          exhausted ? "The assistant allowance is exhausted for now." :
          reserved.reason === "disabled" ? "The assistant is temporarily disabled." : "The assistant request limit was reached.",
      }, unavailable || reserved.reason === "disabled" ? 503 : 429,
      reserved.retryAfter);
    }
    if (requestSignal.aborted || requestDeadline - Date.now() <
        REDIS_START_TIMEOUT_MS + PROVIDER_TIMEOUT_MS + ACCOUNTING_RESERVE_MS) {
      const refunded = await refundUnstartedAssistantReservation(productionRedis, productionConfig, reserved.reservation, productionIdentity, sessionDigest);
      if (!refunded) {
        console.error("Dual Edge pre-provider cancellation refund was not confirmed.");
      }
      return jsonResponse({ code: "service_unavailable", error: "The assistant request could not start within its execution window." }, 503);
    }
    let providerStarted = false;
    let providerInvoked = false;
    let usage: { inputTokens: number; outputTokens: number } | null = null;
    let providerTerminal = false;
    try {
      const startResult = await markAssistantProviderStarted(productionRedis, productionConfig, productionIdentity, sessionDigest, reserved.reservation.id);
      if (startResult !== "started") {
        if (startResult !== "duplicate") {
          const refunded = await refundUnstartedAssistantReservation(productionRedis, productionConfig, reserved.reservation, productionIdentity, sessionDigest);
          if (!refunded) console.error("Dual Edge rejected reservation refund was not confirmed.");
        }
        if (startResult === "invalid_session") {
          return jsonResponse({ code: "session_expired", error: "Your secure assistant session expired. Verify again to continue." }, 401);
        }
        return jsonResponse({
          code: startResult === "disabled" ? "emergency_disabled" : "service_unavailable",
          error: startResult === "disabled" ? "The assistant is temporarily disabled." : "The assistant request could not start.",
        }, startResult === "disabled" ? 503 : 503);
      }
      providerStarted = true;
      if (requestSignal.aborted) {
        const refunded = await refundConfirmedUninvokedAssistantReservation(productionRedis, productionConfig, reserved.reservation, productionIdentity, sessionDigest);
        if (!refunded) console.error("Dual Edge cancelled pre-invocation refund was not confirmed.");
        return jsonResponse({ code: "request_cancelled", error: "The request was cancelled before contacting the assistant." }, 408);
      }
      const providerTimeoutMs = Math.min(PROVIDER_TIMEOUT_MS, requestDeadline - Date.now() - ACCOUNTING_RESERVE_MS);
      if (providerTimeoutMs < 1_000) {
        const refunded = await refundConfirmedUninvokedAssistantReservation(productionRedis, productionConfig, reserved.reservation, productionIdentity, sessionDigest);
        if (!refunded) console.error("Dual Edge expired pre-invocation refund was not confirmed.");
        return jsonResponse({ code: "service_unavailable", error: "The assistant request exceeded its execution window." }, 503);
      }
      providerInvoked = true;
      const reply = await executeAssistantRequest(
        prepared,
        openAIAssistantProvider,
        productionConfig.model,
        requestSignal,
        (inputTokens, outputTokens) => {
          usage = { inputTokens, outputTokens };
          recordAssistantUsage(inputTokens, outputTokens);
        },
        () => { providerTerminal = true; },
        providerTimeoutMs,
      );
      if (reply.answer.length > ASSISTANT_LIMITS.responseCharacters) throw new Error("Invalid assistant response.");
      if (!usage) {
        const retained = await retainTerminalUnknownAssistantUsage(productionRedis, productionConfig, reserved.reservation, productionIdentity, sessionDigest);
        if (!retained) throw new Error("Could not release concurrency lease.");
      } else {
        const settled = await settleAssistantReservation(productionRedis, productionConfig, reserved.reservation, productionIdentity, sessionDigest, usage);
        if (!settled) throw new Error("Could not settle provider usage.");
      }
      return jsonResponse(reply, 200);
    } catch (error) {
      if (!providerInvoked) {
        try {
          const refunded = providerStarted
            ? await refundConfirmedUninvokedAssistantReservation(productionRedis, productionConfig, reserved.reservation, productionIdentity, sessionDigest)
            : await refundUnstartedAssistantReservation(productionRedis, productionConfig, reserved.reservation, productionIdentity, sessionDigest) ||
              await refundConfirmedUninvokedAssistantReservation(productionRedis, productionConfig, reserved.reservation, productionIdentity, sessionDigest);
          if (!refunded) console.error("Dual Edge pre-invocation reservation refund was not confirmed.");
        } catch {
          console.error("Dual Edge unstarted reservation refund unavailable.");
        }
      }
      if (providerInvoked) {
        try {
          if (usage) await settleAssistantReservation(productionRedis, productionConfig, reserved.reservation, productionIdentity, sessionDigest, usage);
          else if (providerTerminal) await retainTerminalUnknownAssistantUsage(productionRedis, productionConfig, reserved.reservation, productionIdentity, sessionDigest);
          else await retainUncertainAssistantReservation(productionRedis, productionConfig, reserved.reservation, productionIdentity, sessionDigest);
        } catch {
          console.error("Dual Edge production settlement unavailable.");
        }
      }
      console.error("Dual Edge production assistant request failed.", error instanceof Error ? error.name : "UnknownError");
      return jsonResponse({ code: "provider_unavailable", error: "The assistant could not complete this request. Please try again." }, 502);
    }
  }

  const budget = reserveAssistantBudget(inputBytes, Date.now(), {
    outputTokens: ASSISTANT_OUTPUT_TOKENS[parsedRequest.mode],
    inputPrice: prices.inputPrice,
    outputPrice: prices.outputPrice,
  });
  if (!budget.allowed) {
    return jsonResponse(
      { error: "The local assistant request budget has been reached. Try again later." },
      429,
      budget.retryAfterSeconds,
    );
  }

  try {
    const reply = await executeAssistantRequest(prepared, openAIAssistantProvider, configuration.model, request.signal, recordAssistantUsage);
    if (reply.answer.length > ASSISTANT_LIMITS.responseCharacters) {
      return jsonResponse({ error: "The assistant response exceeded its limit." }, 502);
    }
    return jsonResponse(reply, 200);
  } catch (error) {
    console.error("Dual Edge assistant request failed.", error instanceof Error ? error.name : "UnknownError");
    return jsonResponse({ error: "The assistant could not complete this request. Please try again." }, 502);
  } finally {
    budget.release();
  }
}
