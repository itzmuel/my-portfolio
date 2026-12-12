import test from "node:test";
import assert from "node:assert/strict";
import { submitContact } from "./contact/service.ts";

const submission = {
  name: "<Ada>", email: "ada@example.com", type: "employment", message: "A message with enough characters.",
  company: "", opportunity: "", role: "", token: "token", submissionId: "7b398331-e75d-4c28-a7aa-5a3777814b93",
};

function provider() {
  const states = new Map();
  let sends = 0;
  const deps = {
    preliminary: async () => true,
    status: async (value) => states.get(value.submissionId) ?? null,
    verify: async () => "verified",
    reserve: async (value) => {
      if (states.has(value.submissionId)) return states.get(value.submissionId);
      states.set(value.submissionId, "pending");
      return "reserved";
    },
    send: async (_, html) => {
      sends += 1;
      assert.match(html, /&lt;Ada&gt;/);
      return "accepted";
    },
    markResult: async (value, result) => { states.set(value.submissionId, result); },
  };
  return { deps, sends: () => sends };
}

test("assembled service prevents duplicate concurrent delivery", async () => {
  const fake = provider();
  const results = await Promise.all([submitContact(submission, fake.deps), submitContact(submission, fake.deps)]);
  assert.ok(results.includes("accepted"));
  assert.ok(results.includes("uncertain") || results.includes("duplicate"));
  assert.equal(fake.sends(), 1);
});

test("uncertain provider outcome keeps reservation and never resends", async () => {
  const fake = provider();
  let calls = 0;
  fake.deps.send = async () => { calls += 1; return "uncertain"; };
  assert.equal(await submitContact(submission, fake.deps), "uncertain");
  assert.equal(await submitContact(submission, fake.deps), "uncertain");
  assert.equal(calls, 1);
});

test("unavailable Redis or verification fails closed without sending", async () => {
  for (const change of [
    { preliminary: async () => { throw new Error("offline"); } },
    { verify: async () => "unavailable" },
    { reserve: async () => { throw new Error("offline"); } },
  ]) {
    const fake = provider();
    assert.equal(await submitContact(submission, { ...fake.deps, ...change }), "unavailable");
    assert.equal(fake.sends(), 0);
  }
});

test("failure recording an accepted message reports an uncertain outcome", async () => {
  const fake = provider();
  fake.deps.markResult = async () => { throw new Error("offline"); };
  assert.equal(await submitContact(submission, fake.deps), "uncertain");
  assert.equal(fake.sends(), 1);
});

test("identity-bound status is checked before consuming another verification token", async () => {
  const fake = provider();
  assert.equal(await submitContact(submission, fake.deps), "accepted");
  fake.deps.verify = async () => { throw new Error("should not verify again"); };
  assert.equal(await submitContact(submission, fake.deps), "duplicate");
  assert.equal(fake.sends(), 1);
});

test("definitive provider rejection is recorded and distinguished from uncertainty", async () => {
  const fake = provider();
  fake.deps.send = async () => "failed";
  assert.equal(await submitContact(submission, fake.deps), "failed");
  assert.equal(await submitContact(submission, fake.deps), "failed");
});
