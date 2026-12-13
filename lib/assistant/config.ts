import { getAssistantProductionConfig } from "./production-config-core.ts";
import { getAssistantDevelopmentBudget, type AssistantDevelopmentBudget } from "./limits.ts";

export interface AssistantConfiguration {
  enabled: boolean;
  model: string;
  reason: "disabled" | null;
  requiresSession: boolean;
}

export interface OllamaDevelopmentConfig {
  model: string;
  baseUrl: string;
  timeoutMs: number;
  limits: AssistantDevelopmentBudget;
}

export function getOllamaDevelopmentConfig(env: NodeJS.ProcessEnv = process.env): OllamaDevelopmentConfig | null {
  if (env.NODE_ENV === "production" || env.OLLAMA_ENABLED !== "true") return null;
  const model = env.OLLAMA_MODEL?.trim() ?? "";
  const allowedModels = (env.OLLAMA_ALLOWED_MODELS ?? "")
    .split(",").map((item) => item.trim()).filter(Boolean);
  const baseUrl = env.OLLAMA_BASE_URL?.trim() || "http://127.0.0.1:11434";
  const timeoutMs = env.AI_REQUEST_TIMEOUT_MS === undefined || env.AI_REQUEST_TIMEOUT_MS === ""
    ? 8_000
    : Number(env.AI_REQUEST_TIMEOUT_MS);
  try {
    const url = new URL(baseUrl);
    const isLoopback = url.protocol === "http:" &&
      ["127.0.0.1", "[::1]"].includes(url.hostname);
    if (!isLoopback || url.username || url.password || !model || model.length > 120 ||
        /\s|cloud/i.test(model) || !allowedModels.includes(model) ||
        env.AI_FREE_ONLY !== "true" || env.AI_PRIVACY_MODE !== "strict" ||
        !Number.isSafeInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > 8_000) return null;
    return { model, baseUrl, timeoutMs, limits: getAssistantDevelopmentBudget(env) };
  } catch {
    return null;
  }
}

export function getAssistantConfiguration(
  env: NodeJS.ProcessEnv = process.env,
): AssistantConfiguration {
  const externalConfig = getAssistantProductionConfig(env);
  const ollamaConfig = getOllamaDevelopmentConfig(env);
  const ollamaEnabled = ollamaConfig !== null;
  const enabled = env.AI_LOCAL_ENABLED !== "false" || externalConfig !== null || ollamaEnabled;
  return {
    enabled,
    model: externalConfig?.model ?? ollamaConfig?.model ?? "local",
    reason: enabled ? null : "disabled",
    requiresSession: externalConfig !== null,
  };
}
