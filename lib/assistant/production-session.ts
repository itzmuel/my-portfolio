import { createHmac, randomBytes } from "node:crypto";

export const ASSISTANT_SESSION_COOKIE = "__Host-dual-edge-session";
export const ASSISTANT_SESSION_TTL_SECONDS = 1_800;

export function assistantSessionDigest(credential: string, secret: string): string | null {
  if (!/^[A-Za-z0-9_-]{43}$/.test(credential) || secret.length < 32) return null;
  return createHmac("sha256", secret).update("assistant-session:").update(credential).digest("hex");
}

export interface SessionDependencies {
  limit: () => Promise<boolean>;
  verify: (token: string) => Promise<"verified" | "rejected" | "replayed" | "unavailable">;
  store: (digest: string, identity: string, ttl: number) => Promise<boolean>;
}

export async function validateAssistantSession(
  credential: string | null,
  identity: string,
  secret: string,
  lookup: (digest: string) => Promise<string | null>,
): Promise<"valid" | "invalid" | "unavailable"> {
  const digest = credential ? assistantSessionDigest(credential, secret) : null;
  if (!digest) return "invalid";
  try {
    return await lookup(digest) === identity ? "valid" : "invalid";
  } catch {
    return "unavailable";
  }
}

export async function createAssistantSession(
  token: string,
  identity: string,
  secret: string,
  dependencies: SessionDependencies,
): Promise<{ status: "created"; credential: string } | { status: "limited" | "verification" | "unavailable" }> {
  try {
    if (!await dependencies.limit()) return { status: "limited" };
    const verification = await dependencies.verify(token);
    if (verification === "unavailable") return { status: "unavailable" };
    if (verification !== "verified") return { status: "verification" };
    const credential = randomBytes(32).toString("base64url");
    const digest = assistantSessionDigest(credential, secret);
    if (!digest || !await dependencies.store(digest, identity, ASSISTANT_SESSION_TTL_SECONDS)) return { status: "unavailable" };
    return { status: "created", credential };
  } catch {
    console.error("Assistant session infrastructure unavailable.");
    return { status: "unavailable" };
  }
}
