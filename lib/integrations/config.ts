import "server-only";

export interface ContactConfig {
  redisUrl: string;
  redisToken: string;
  namespace: string;
  identitySecret: string;
  digestSecret: string;
  turnstileSecret: string;
  hostnames: string[];
  origins: string[];
  resendKey: string;
  from: string;
  to: string;
}

export function getContactConfig(env: NodeJS.ProcessEnv = process.env): ContactConfig | null {
  if (env.CONTACT_ENABLED !== "true") return null;
  const { UPSTASH_REDIS_REST_URL: redisUrl, UPSTASH_REDIS_REST_TOKEN: redisToken,
    INTEGRATIONS_NAMESPACE: namespace, REQUEST_IDENTITY_SECRET: identitySecret,
    SUBMISSION_DIGEST_SECRET: digestSecret, TURNSTILE_SECRET_KEY: turnstileSecret,
    RESEND_API_KEY: resendKey, CONTACT_FROM_EMAIL: from, CONTACT_TO_EMAIL: to } = env;
  const hostnames = (env.TURNSTILE_ALLOWED_HOSTNAMES ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  const origins = (env.ALLOWED_ORIGINS ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  if (!redisUrl || !redisToken || !namespace || !/^[a-z0-9-]{1,40}$/.test(namespace) ||
      !identitySecret || identitySecret.length < 32 || !digestSecret || digestSecret.length < 32 ||
      !turnstileSecret || !resendKey || !from || !to || !hostnames.length || !origins.length ||
      !env.NEXT_PUBLIC_TURNSTILE_SITE_KEY) return null;
  const configuredAddress = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+$/;
  if (!configuredAddress.test(from) || !configuredAddress.test(to)) return null;
  try {
    if (new URL(redisUrl).protocol !== "https:" ||
        origins.some((origin) => {
          const parsed = new URL(origin);
          return parsed.origin !== origin || (env.NODE_ENV === "production" && parsed.protocol !== "https:");
        })) return null;
  } catch {
    return null;
  }
  if (env.NODE_ENV === "production" &&
      (/^(?:1x|2x|3x)0{10,}/i.test(turnstileSecret) ||
       /^(?:1x|2x|3x)0{10,}/i.test(env.NEXT_PUBLIC_TURNSTILE_SITE_KEY))) return null;
  return { redisUrl, redisToken, namespace, identitySecret, digestSecret, turnstileSecret, hostnames, origins, resendKey, from, to };
}
