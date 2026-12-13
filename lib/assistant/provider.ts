import "server-only";

export type AssistantProviderId = "groq" | "ollama";
export type AssistantProviderErrorCategory =
  | "authentication"
  | "access"
  | "model_unavailable"
  | "rate_limited"
  | "provider_unavailable"
  | "timeout"
  | "cancelled"
  | "malformed_response"
  | "empty_response";

export class AssistantProviderError extends Error {
  constructor(
    readonly category: AssistantProviderErrorCategory,
    readonly status?: number,
  ) {
    super(`Assistant provider failed: ${category}.`);
    this.name = "AssistantProviderError";
  }
}

export interface AssistantProviderInput {
  model: string;
  instructions: string;
  input: string;
  signal?: AbortSignal;
  maxOutputTokens: number;
  schema: Record<string, unknown>;
  onUsage?: (inputTokens: number, outputTokens: number) => void;
  onTerminalOutcome?: () => void;
  timeoutMs?: number;
}

export interface AssistantProvider {
  readonly id: AssistantProviderId;
  generate(input: AssistantProviderInput): Promise<string>;
}

function providerTimeout(input: AssistantProviderInput): AbortSignal {
  const timeoutMs = input.timeoutMs ?? 8_000;
  if (!Number.isSafeInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > 8_000) {
    throw new Error("Invalid assistant provider timeout.");
  }
  return AbortSignal.any([
    ...(input.signal ? [input.signal] : []),
    AbortSignal.timeout(timeoutMs),
  ]);
}

function requestFailure(signal: AbortSignal): never {
  if (signal.aborted) {
    throw new AssistantProviderError(signal.reason instanceof Error &&
      signal.reason.name === "TimeoutError" ? "timeout" : "cancelled");
  }
  throw new AssistantProviderError("provider_unavailable");
}

function approvedGroqModel(model: string): boolean {
  const allowed = (process.env.AI_ALLOWED_MODELS ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  return process.env.AI_EXTERNAL_ENABLED === "true" &&
    process.env.AI_FREE_ONLY === "true" &&
    process.env.AI_FREE_PLAN_VERIFIED === "true" &&
    process.env.AI_PROVIDER_PRIVACY_VERIFIED === "true" &&
    process.env.AI_MODEL_APPROVED === "true" &&
    process.env.AI_PRIMARY_PROVIDER === "groq" &&
    model.length > 0 &&
    model === process.env.GROQ_MODEL?.trim() &&
    allowed.includes(model);
}

function object(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? value as Record<string, unknown>
    : null;
}

export const groqAssistantProvider: AssistantProvider = {
  id: "groq",
  async generate(input) {
    if (!approvedGroqModel(input.model)) throw new AssistantProviderError("model_unavailable");
    const apiKey = process.env.GROQ_API_KEY?.trim();
    if (!apiKey) throw new AssistantProviderError("authentication");
    const signal = providerTimeout(input);
    if (signal.aborted) throw new AssistantProviderError("cancelled");

    let response: Response;
    try {
      response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: input.model,
          messages: [
            { role: "system", content: input.instructions },
            { role: "user", content: input.input },
          ],
          max_tokens: input.maxOutputTokens,
          response_format: { type: "json_object" },
          stream: false,
        }),
        signal,
        cache: "no-store",
      });
    } catch {
      requestFailure(signal);
    }

    if (!response.ok) {
      if (response.status >= 400 && response.status < 500 && response.status !== 408) {
        input.onTerminalOutcome?.();
      }
      if (response.status === 401) throw new AssistantProviderError("authentication", 401);
      if (response.status === 403) throw new AssistantProviderError("access", 403);
      if (response.status === 404) throw new AssistantProviderError("model_unavailable", 404);
      if (response.status === 429) throw new AssistantProviderError("rate_limited", 429);
      throw new AssistantProviderError(
        response.status >= 500 ? "provider_unavailable" : "access",
        response.status,
      );
    }

    let payload: unknown;
    try {
      payload = await response.json();
    } catch {
      input.onTerminalOutcome?.();
      throw new AssistantProviderError("malformed_response");
    }
    const data = object(payload);
    const choices = data && Array.isArray(data.choices) ? data.choices : [];
    const first = object(choices[0]);
    const message = object(first?.message);
    const content = message?.content;
    if (typeof content !== "string") {
      input.onTerminalOutcome?.();
      throw new AssistantProviderError("empty_response");
    }
    input.onTerminalOutcome?.();
    const usage = object(data?.usage);
    if (usage && Number.isSafeInteger(usage.prompt_tokens) && Number.isSafeInteger(usage.completion_tokens)) {
      input.onUsage?.(Number(usage.prompt_tokens), Number(usage.completion_tokens));
    }
    if (!content.trim()) throw new AssistantProviderError("empty_response");
    return content;
  },
};

function isLoopbackOllama(url: URL): boolean {
  return url.protocol === "http:" &&
    (url.hostname === "127.0.0.1" || url.hostname === "localhost" || url.hostname === "[::1]");
}

export const ollamaAssistantProvider: AssistantProvider = {
  id: "ollama",
  async generate(input) {
    if (process.env.NODE_ENV === "production" || process.env.OLLAMA_ENABLED !== "true") {
      throw new AssistantProviderError("access");
    }
    let endpoint: URL;
    try {
      endpoint = new URL(process.env.OLLAMA_BASE_URL?.trim() || "http://127.0.0.1:11434");
    } catch {
      throw new AssistantProviderError("access");
    }
    if (!isLoopbackOllama(endpoint) || input.model !== process.env.OLLAMA_MODEL?.trim()) {
      throw new AssistantProviderError("model_unavailable");
    }
    endpoint.pathname = "/api/chat";
    endpoint.search = "";
    const signal = providerTimeout(input);
    let response: Response;
    try {
      response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: input.model,
          messages: [
            { role: "system", content: input.instructions },
            { role: "user", content: input.input },
          ],
          format: "json",
          stream: false,
          options: { num_predict: input.maxOutputTokens },
        }),
        signal,
      });
    } catch {
      requestFailure(signal);
    }
    if (!response.ok) {
      throw new AssistantProviderError(response.status === 404 ? "model_unavailable" : "provider_unavailable", response.status);
    }
    let payload: unknown;
    try {
      payload = await response.json();
    } catch {
      throw new AssistantProviderError("malformed_response");
    }
    const data = object(payload);
    const message = object(data?.message);
    if (typeof message?.content !== "string" || !message.content.trim()) {
      throw new AssistantProviderError("empty_response");
    }
    if (data && Number.isSafeInteger(data.prompt_eval_count) && Number.isSafeInteger(data.eval_count)) {
      input.onUsage?.(Number(data.prompt_eval_count), Number(data.eval_count));
    }
    return message.content;
  },
};
