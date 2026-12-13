import "server-only";
import { getAssistantProductionConfig } from "@/lib/assistant/production-config";
import { ASSISTANT_SESSION_COOKIE, ASSISTANT_SESSION_TTL_SECONDS, createAssistantSession } from "@/lib/assistant/production-session";
import { contactRedis, redisKey } from "@/lib/integrations/redis";
import { readLimitedBody } from "@/lib/security/request-body";
import { requestIdentity } from "@/lib/security/request-identity";
import { verifyTurnstile } from "@/lib/security/turnstile";

export const runtime = "nodejs";
export const maxDuration = 15;
const limitScript = `
local count = redis.call('INCR', KEYS[1])
if count == 1 then redis.call('EXPIRE', KEYS[1], 60) end
return count <= 5 and 1 or 0
`;
function json(body: unknown, status: number, extra?: Record<string, string>) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", ...extra } });
}

export async function POST(request: Request) {
  const config = getAssistantProductionConfig();
  if (!config) return json({ error: "Assistant verification is unavailable." }, 503);
  if (!config.origins.includes(request.headers.get("origin") ?? "")) return json({ error: "Origin is not allowed." }, 403);
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") return json({ error: "Send JSON." }, 415);
  let token: unknown;
  try {
    const body = await readLimitedBody(request, 4_096);
    if ("tooLarge" in body) return json({ error: "Request is too large." }, 413);
    const value: unknown = JSON.parse(body.text);
    if (value && typeof value === "object" && !Array.isArray(value) && Object.keys(value).length === 1 && "token" in value) token = value.token;
  } catch {
    return json({ error: "Invalid request." }, 400);
  }
  if (typeof token !== "string" || !token || token.length > 2_048) return json({ error: "Verification is required." }, 400);
  const redis = contactRedis(config);
  const identity = requestIdentity(request, config.identitySecret);
  const key = (suffix: string) => redisKey(config, suffix);
  try {
    if (await redis.get(key("assistant:emergency")) !== "enabled") {
      return json({ error: "Assistant service is temporarily disabled." }, 503);
    }
  } catch {
    return json({ error: "Assistant verification is temporarily unavailable." }, 503);
  }
  const result = await createAssistantSession(token, identity, config.sessionSecret, {
    limit: async () => Number(await redis.eval(limitScript, [key(`assistant:session-attempt:${identity}`)], [])) === 1,
    verify: async (value) => (await verifyTurnstile(value, "assistant_session", {
      secret: config.turnstileSecret, digestSecret: config.sessionSecret, allowedHostnames: config.hostnames,
    }, {
      now: Date.now, fetch,
      claimToken: async (hash, ttl) => (await redis.set(key(`turnstile:${hash}`), "1", { nx: true, ex: ttl })) === "OK",
    })).status,
    store: async (digest, client, ttl) => (await redis.set(key(`assistant:session:${digest}`), client, { nx: true, ex: ttl })) === "OK",
  });
  if (result.status === "created") return json({ message: "Verification complete." }, 200, {
    "Set-Cookie": `${ASSISTANT_SESSION_COOKIE}=${result.credential}; Max-Age=${ASSISTANT_SESSION_TTL_SECONDS}; Path=/; Secure; HttpOnly; SameSite=Lax`,
  });
  if (result.status === "limited") return json({ error: "Too many verification attempts." }, 429, { "Retry-After": "60" });
  if (result.status === "verification") return json({ error: "Verification failed or expired." }, 403);
  return json({ error: "Assistant verification is temporarily unavailable." }, 503);
}
