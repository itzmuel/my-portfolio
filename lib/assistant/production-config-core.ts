import { ASSISTANT_MODELS } from "./config.ts";
import type { RedisConfiguration } from "@/lib/integrations/redis-key";

export interface AssistantProductionConfig extends RedisConfiguration {
  identitySecret: string;
  sessionSecret: string;
  turnstileSecret: string;
  siteKey: string;
  hostnames: string[];
  origins: string[];
  model: string;
}

export function getAssistantProductionConfig(env: NodeJS.ProcessEnv = process.env): AssistantProductionConfig | null {
  if (env.NODE_ENV !== "production" || env.ASSISTANT_ENABLED !== "true" || env.ASSISTANT_PRODUCTION_ENABLED !== "true") return null;
  const { UPSTASH_REDIS_REST_URL: redisUrl, UPSTASH_REDIS_REST_TOKEN: redisToken,
    INTEGRATIONS_NAMESPACE: namespace, REQUEST_IDENTITY_SECRET: identitySecret,
    ASSISTANT_SESSION_SECRET: sessionSecret, TURNSTILE_SECRET_KEY: turnstileSecret,
    NEXT_PUBLIC_TURNSTILE_SITE_KEY: siteKey } = env;
  const model = env.OPENAI_MODEL?.trim() || "gpt-6.1-terra";
  const hostnames = (env.TURNSTILE_ALLOWED_HOSTNAMES ?? "").split(",").map((value) => value.trim().toLowerCase()).filter(Boolean);
  const origins = (env.ALLOWED_ORIGINS ?? "").split(",").map((value) => value.trim()).filter(Boolean);
  if (!redisUrl || !redisToken || !namespace || !/^[a-z0-9-]{1,40}$/.test(namespace) ||
      !identitySecret || identitySecret.length < 32 || !sessionSecret || sessionSecret.length < 32 ||
      !turnstileSecret || !siteKey || !hostnames.length || !origins.length ||
      !/^sk-[A-Za-z0-9_-]{20,}$/.test(env.OPENAI_API_KEY?.trim() ?? "") || !Object.hasOwn(ASSISTANT_MODELS, model) ||
      /^(?:1x|2x|3x)0{10,}/i.test(turnstileSecret) || /^(?:1x|2x|3x)0{10,}/i.test(siteKey)) return null;
  try {
    if (new URL(redisUrl).protocol !== "https:" || origins.some((value) => {
      const url = new URL(value);
      return url.protocol !== "https:" || url.origin !== value;
    })) return null;
  } catch {
    return null;
  }
  return { redisUrl, redisToken, namespace, identitySecret, sessionSecret, turnstileSecret, siteKey, hostnames, origins, model };
}
