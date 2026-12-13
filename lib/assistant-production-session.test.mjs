import test from "node:test";
import assert from "node:assert/strict";
import {
  assistantSessionDigest,
  ASSISTANT_SESSION_TTL_SECONDS,
  createAssistantSession,
  validateAssistantSession,
} from "./assistant/production-session.ts";

const secret = "s".repeat(32);
test("creates a random credential while storing only its digest and bound identity", async () => {
  let stored;
  const result = await createAssistantSession("mock-token", "identity", secret, {
    limit: async () => true,
    verify: async () => "verified",
    store: async (...args) => { stored = args; return true; },
  });
  assert.equal(result.status, "created");
  assert.equal(result.credential.length, 43);
  assert.equal(stored[0], assistantSessionDigest(result.credential, secret));
  assert.notEqual(stored[0], result.credential);
  assert.equal(stored[1], "identity");
  assert.equal(stored[2], ASSISTANT_SESSION_TTL_SECONDS);
  assert.equal(assistantSessionDigest("invalid", secret), null);
});

test("limits, replay, provider and Redis failures do not issue sessions", async () => {
  const base = { limit: async () => true, verify: async () => "verified", store: async () => true };
  for (const [changes, expected] of [
    [{ limit: async () => false }, "limited"],
    [{ verify: async () => "replayed" }, "verification"],
    [{ verify: async () => "unavailable" }, "unavailable"],
    [{ store: async () => false }, "unavailable"],
    [{ store: async () => { throw new Error("offline"); } }, "unavailable"],
  ]) {
    const result = await createAssistantSession("mock-token", "identity", secret, { ...base, ...changes });
    assert.equal(result.status, expected);
    assert.equal("credential" in result, false);
  }
});

test("concurrent token replay claims issue no more than one session", async () => {
  let claimed = false;
  const dependencies = {
    limit: async () => true,
    verify: async () => {
      if (claimed) return "replayed";
      claimed = true;
      return "verified";
    },
    store: async () => true,
  };
  const results = await Promise.all([
    createAssistantSession("same-token", "identity", secret, dependencies),
    createAssistantSession("same-token", "identity", secret, dependencies),
  ]);
  assert.equal(results.filter((result) => result.status === "created").length, 1);
  assert.equal(results.filter((result) => result.status === "verification").length, 1);
});

test("session credentials are bound to identity and expired or unavailable lookups fail closed", async () => {
  const credential = "a".repeat(43);
  const digest = assistantSessionDigest(credential, secret);
  assert.equal(await validateAssistantSession(credential, "identity", secret, async () => digest && "identity"), "valid");
  assert.equal(await validateAssistantSession(credential, "other", secret, async () => digest && "identity"), "invalid");
  assert.equal(await validateAssistantSession(credential, "identity", secret, async () => null), "invalid");
  assert.equal(await validateAssistantSession(credential, "identity", secret, async () => { throw new Error("offline"); }), "unavailable");
});
