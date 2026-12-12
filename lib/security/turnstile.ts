import { createHmac } from "node:crypto";

export type TurnstileResult =
  | { status: "verified" }
  | { status: "rejected" | "replayed" | "unavailable" };

export interface TurnstileDependencies {
  claimToken: (digest: string, ttlSeconds: number) => Promise<boolean>;
  fetch: typeof fetch;
  now: () => number;
}

export async function verifyTurnstile(
  token: string,
  action: "contact_submission" | "assistant_session",
  options: { secret: string; digestSecret: string; allowedHostnames: readonly string[] },
  dependencies: TurnstileDependencies,
): Promise<TurnstileResult> {
  if (!token || token.length > 2_048 || !options.secret || options.digestSecret.length < 32 ||
      options.allowedHostnames.length === 0) return { status: "rejected" };
  const digest = createHmac("sha256", options.digestSecret).update(token).digest("hex");
  try {
    if (!await dependencies.claimToken(digest, 600)) return { status: "replayed" };
  } catch {
    return { status: "unavailable" };
  }
  let response: Response;
  try {
    response = await dependencies.fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret: options.secret, response: token }),
      signal: AbortSignal.timeout(5_000),
    });
  } catch {
    return { status: "unavailable" };
  }
  if (!response.ok) return { status: "unavailable" };
  let value: unknown;
  try {
    value = await response.json();
  } catch {
    return { status: "unavailable" };
  }
  if (!value || typeof value !== "object") return { status: "unavailable" };
  const result = value as Record<string, unknown>;
  const issued = typeof result.challenge_ts === "string" ? Date.parse(result.challenge_ts) : NaN;
  const age = dependencies.now() - issued;
  if (result.success !== true || result.action !== action ||
      typeof result.hostname !== "string" ||
      !options.allowedHostnames.includes(result.hostname.toLowerCase()) ||
      !Number.isFinite(age) || age < -30_000 || age > 300_000) {
    return { status: "rejected" };
  }
  return { status: "verified" };
}
