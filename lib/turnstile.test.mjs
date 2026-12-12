import test from "node:test";
import assert from "node:assert/strict";
import { verifyTurnstile } from "./security/turnstile.ts";

const now = Date.parse("2026-01-01T12:00:00Z");
const options = { secret: "mock-secret", digestSecret: "a".repeat(32), allowedHostnames: ["example.test"] };
const success = { success: true, action: "contact_submission", hostname: "example.test", challenge_ts: new Date(now).toISOString() };

function dependencies(result = success) {
  const claimed = new Set();
  return {
    now: () => now,
    fetch: async () => Response.json(result),
    claimToken: async (digest) => {
      if (claimed.has(digest)) return false;
      claimed.add(digest);
      return true;
    },
  };
}

test("validates hostname, action and expiry", async () => {
  assert.equal((await verifyTurnstile("token", "contact_submission", options, dependencies())).status, "verified");
  for (const change of [
    { action: "assistant_session" }, { hostname: "wrong.example" },
    { challenge_ts: new Date(now - 300_001).toISOString() }, { success: false },
  ]) {
    assert.equal((await verifyTurnstile("token", "contact_submission", options, dependencies({ ...success, ...change }))).status, "rejected");
  }
});

test("claims a token digest before provider verification and rejects concurrent replay", async () => {
  const deps = dependencies();
  const results = await Promise.all([
    verifyTurnstile("token", "contact_submission", options, deps),
    verifyTurnstile("token", "contact_submission", options, deps),
  ]);
  assert.deepEqual(results.map((result) => result.status).sort(), ["replayed", "verified"]);
});

test("fails closed when replay storage or provider is unavailable", async () => {
  const deps = dependencies();
  deps.claimToken = async () => { throw new Error("offline"); };
  assert.equal((await verifyTurnstile("token", "contact_submission", options, deps)).status, "unavailable");
  const other = dependencies();
  other.fetch = async () => { throw new Error("offline"); };
  assert.equal((await verifyTurnstile("token", "contact_submission", options, other)).status, "unavailable");
});
