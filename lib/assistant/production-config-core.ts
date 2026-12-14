import type { RedisConfiguration } from "@/lib/integrations/redis-key";
import { getAssistantProductionLimits, type AssistantProductionLimits } from "./production-budget.ts";

export interface AssistantProductionConfig extends RedisConfiguration {
  identitySecret: string;
  sessionSecret: string;
  turnstileSecret: string;
  siteKey: string;
  hostnames: string[];
  origins: string[];
  provider: "groq";
  model: string;
  apiKey: string;
  timeoutMs: number;
  limits: AssistantProductionLimits;
}

export function getAssistantProductionConfig(env: NodeJS.ProcessEnv = process.env): AssistantProductionConfig | null {
  if (env.NODE_ENV !== "production" ||
      env.ASSISTANT_ENABLED !== "true" ||
      env.ASSISTANT_PRODUCTION_ENABLED !== "true" ||
      env.AI_EXTERNAL_ENABLED !== "true" ||
      env.AI_FREE_ONLY !== "true" ||
      env.AI_PRIVACY_MODE !== "strict" ||
      env.AI_FREE_PLAN_VERIFIED !== "true" ||
      env.AI_PROVIDER_PRIVACY_VERIFIED !== "true" ||
      env.AI_MODEL_APPROVED !== "true" ||
      env.AI_PRIMARY_PROVIDER !== "groq" ||
      (env.AI_FALLBACK_PROVIDER ?? "local") !== "local" ||
      env.AI_MAX_PROVIDER_ATTEMPTS !== undefined && env.AI_MAX_PROVIDER_ATTEMPTS !== "1" ||
      env.OLLAMA_ENABLED === "true" ||
      env.CLOUDFLARE_AI_ENABLED === "true" ||
      env.GEMINI_ENABLED === "true") return null;
  const { UPSTASH_REDIS_REST_URL: redisUrl, UPSTASH_REDIS_REST_TOKEN: redisToken,
    INTEGRATIONS_NAMESPACE: namespace, REQUEST_IDENTITY_SECRET: identitySecret,
    ASSISTANT_SESSION_SECRET: sessionSecret, TURNSTILE_SECRET_KEY: turnstileSecret,
    NEXT_PUBLIC_TURNSTILE_SITE_KEY: siteKey } = env;
  const provider: AssistantProductionConfig["provider"] = "groq";
  const model = env.GROQ_MODEL?.trim() ?? "";
  const apiKey = env.GROQ_API_KEY?.trim() ?? "";
  const allowedModels = (env.AI_ALLOWED_MODELS ?? "").split(",").map((value) => value.trim()).filter(Boolean);
  const hostnames = (env.TURNSTILE_ALLOWED_HOSTNAMES ?? "").split(",").map((value) => value.trim().toLowerCase()).filter(Boolean);
  const origins = (env.ALLOWED_ORIGINS ?? "").split(",").map((value) => value.trim()).filter(Boolean);
  if (!redisUrl || !redisToken || !namespace || !/^[a-z0-9-]{1,40}$/.test(namespace) ||
      !identitySecret || identitySecret.length < 32 || !sessionSecret || sessionSecret.length < 32 ||
      !turnstileSecret || !siteKey || !hostnames.length || !origins.length ||
      !/^gsk_[A-Za-z0-9_-]{20,}$/.test(apiKey) ||
      !model || !allowedModels.includes(model) ||
      allowedModels.some((value) => value.length > 120 || !/^[A-Za-z0-9._:-]+(?:\/[A-Za-z0-9._:-]+)*$/.test(value)) ||
      /^(?:1x|2x|3x)0{10,}/i.test(turnstileSecret) || /^(?:1x|2x|3x)0{10,}/i.test(siteKey)) return null;
  let limits: AssistantProductionLimits;
  let timeoutMs: number;
  try {
    limits = getAssistantProductionLimits(env);
    timeoutMs = env.AI_REQUEST_TIMEOUT_MS === undefined || env.AI_REQUEST_TIMEOUT_MS === ""
      ? 8_000
      : Number(env.AI_REQUEST_TIMEOUT_MS);
    if (!Number.isSafeInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > 8_000) return null;
    if (new URL(redisUrl).protocol !== "https:" || origins.some((value) => {
      const url = new URL(value);
      return url.protocol !== "https:" || url.origin !== value;
    })) return null;
  } catch {
    return null;
  }
  return {
    redisUrl, redisToken, namespace, identitySecret, sessionSecret, turnstileSecret,
    siteKey, hostnames, origins, provider, model, apiKey, timeoutMs, limits,
  };
}
