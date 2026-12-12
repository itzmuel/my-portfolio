import test from "node:test";
import assert from "node:assert/strict";
import { getAssistantConfiguration } from "./assistant/config.ts";
import {
  reserveAssistantBudget,
  resetAssistantBudgetForTests,
} from "./assistant/limits.ts";

test("assistant configuration is disabled by default and guarded in production", () => {
  assert.equal(getAssistantConfiguration({}).enabled, false);
  assert.equal(
    getAssistantConfiguration({
      ASSISTANT_ENABLED: "true",
      OPENAI_API_KEY: "test-key-not-used",
      NODE_ENV: "production",
    }).reason,
    "production-guard",
  );
  assert.equal(
    getAssistantConfiguration({
      ASSISTANT_ENABLED: "true",
      NODE_ENV: "development",
    }).reason,
    "missing-key",
  );
  assert.equal(
    getAssistantConfiguration({
      ASSISTANT_ENABLED: "true",
      OPENAI_API_KEY: "test-key-not-used",
      OPENAI_MODEL: "unapproved-model",
      NODE_ENV: "development",
    }).enabled,
    false,
  );
});

test("in-memory development budgets cap requests, concurrency, and daily input", () => {
  resetAssistantBudgetForTests();
  const now = Date.UTC(2026, 4, 20, 12, 0);
  const first = reserveAssistantBudget(100, now);
  const second = reserveAssistantBudget(100, now);
  const third = reserveAssistantBudget(100, now);
  assert.equal(first.allowed, true);
  assert.equal(second.allowed, true);
  assert.equal(third.allowed, false);
  if (first.allowed) first.release();
  if (second.allowed) second.release();

  for (let index = 0; index < 4; index += 1) {
    const lease = reserveAssistantBudget(100, now);
    assert.equal(lease.allowed, true);
    if (lease.allowed) lease.release();
  }
  assert.equal(reserveAssistantBudget(100, now).allowed, false);
  assert.equal(reserveAssistantBudget(300_001, now + 60_000).allowed, false);
});
