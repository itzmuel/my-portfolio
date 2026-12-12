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

export const runtime = "nodejs";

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

async function readLimitedBody(
  request: Request,
  maximumBytes: number,
): Promise<{ text: string } | { tooLarge: true }> {
  const reader = request.body?.getReader();
  if (!reader) return { text: "" };
  const decoder = new TextDecoder();
  let size = 0;
  let text = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maximumBytes) {
        await reader.cancel();
        return { tooLarge: true };
      }
      text += decoder.decode(value, { stream: true });
    }
    text += decoder.decode();
    return { text };
  } finally {
    reader.releaseLock();
  }
}

export async function POST(request: Request) {
  const configuration = getAssistantConfiguration();
  if (!configuration.enabled) {
    return jsonResponse({
      error: configuration.reason === "production-guard"
        ? "The assistant is disabled until shared production abuse and budget controls are configured."
        : "The assistant is not configured.",
    }, 503);
  }

  const isEstimate = request.headers.get("x-assistant-estimate") === "1";
  if (isEstimate && !authorizeEvaluationEstimate(request.headers.get("x-assistant-evaluation-secret"))) {
    return jsonResponse({ error: "Evaluation estimates are unavailable." }, 403);
  }
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) {
    return jsonResponse({ error: "Cross-origin requests are not accepted." }, 403);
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
    bodyRead = await readLimitedBody(request, maximumBytes);
  } catch {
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
