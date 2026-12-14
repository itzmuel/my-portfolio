import test from "node:test";
import assert from "node:assert/strict";
import { getAssistantConfiguration, getOllamaDevelopmentConfig } from "./assistant/config.ts";
import {
  reserveAssistantBudget,
  resetAssistantBudgetForTests,
  getAssistantDevelopmentBudget,
} from "./assistant/limits.ts";

test("local assistant works by default while external production inference remains gated", () => {
  assert.deepEqual(getAssistantConfiguration({ NODE_ENV: "production" }), {
    enabled: true,
    model: "local",
    reason: null,
    requiresSession: false,
  });
  assert.deepEqual(getAssistantConfiguration({}), {
    enabled: true,
    model: "local",
    reason: null,
    requiresSession: false,
  });
  const production = getAssistantConfiguration({
    ASSISTANT_ENABLED: "true",
    ASSISTANT_PRODUCTION_ENABLED: "true",
    GROQ_API_KEY: "gsk_test_key_not_used_abcdefghijklmnopqrstuvwxyz",
    NODE_ENV: "production",
  });
  assert.equal(production.enabled, true);
  assert.equal(production.requiresSession, false);
  assert.equal(getAssistantConfiguration({ AI_LOCAL_ENABLED: "false" }).enabled, false);
  assert.equal(getOllamaDevelopmentConfig({
    NODE_ENV: "production",
    OLLAMA_ENABLED: "true",
    OLLAMA_MODEL: "test-model",
  }), null);
  assert.equal(getOllamaDevelopmentConfig({
    NODE_ENV: "development",
    OLLAMA_ENABLED: "true",
    OLLAMA_MODEL: "test-model",
    OLLAMA_ALLOWED_MODELS: "test-model",
    AI_FREE_ONLY: "true",
    AI_PRIVACY_MODE: "strict",
    AI_DEV_MAX_OUTPUT_TOKENS: "80",
  }).limits.outputTokensPerRequest, 80);
  assert.equal(getOllamaDevelopmentConfig({
    NODE_ENV: "development",
    OLLAMA_ENABLED: "true",
    OLLAMA_MODEL: "test-model",
    AI_FREE_ONLY: "true",
    AI_PRIVACY_MODE: "strict",
  }), null);
});

test("development token budgets reject unsafe values and enforce configured limits", () => {
  const config = getAssistantDevelopmentBudget({
    AI_DEV_REQUESTS_PER_MINUTE: "2",
    AI_DEV_DAILY_TOKEN_BUDGET: "400",
  });
  assert.equal(config.requestsPerMinute, 2);
  assert.equal(config.tokensPerDay, 400);
  assert.throws(() => getAssistantDevelopmentBudget({ AI_DEV_REQUESTS_PER_DAY: "-1" }), /Invalid or unsafe local AI limit/);
  resetAssistantBudgetForTests();
  const now = Date.UTC(2026, 4, 20, 23, 59, 0);
  assert.equal(reserveAssistantBudget(300, 101, now, config).allowed, false);
});

test("in-memory development budgets cap requests, concurrency, and tokens", () => {
  resetAssistantBudgetForTests();
  const now = Date.UTC(2026, 4, 20, 12, 0);
  const first = reserveAssistantBudget(100, 100, now);
  const second = reserveAssistantBudget(100, 100, now);
  assert.equal(first.allowed, true);
  assert.equal(second.allowed, false);
  if (first.allowed) first.release();
  const afterRelease = reserveAssistantBudget(100, 100, now);
  assert.equal(afterRelease.allowed, true);
  if (afterRelease.allowed) afterRelease.release();

  const limits = getAssistantDevelopmentBudget({
    AI_DEV_REQUESTS_PER_MINUTE: "2",
    AI_DEV_REQUESTS_PER_DAY: "2",
  });
  resetAssistantBudgetForTests();
  const firstRequest = reserveAssistantBudget(10, 10, now, limits);
  assert.equal(firstRequest.allowed, true);
  if (firstRequest.allowed) firstRequest.release();
  const secondRequest = reserveAssistantBudget(10, 10, now, limits);
  assert.equal(secondRequest.allowed, true);
  if (secondRequest.allowed) secondRequest.release();
  assert.equal(reserveAssistantBudget(10, 10, now, limits).allowed, false);
  assert.equal(reserveAssistantBudget(10, 10, now + 86_400_000, limits).allowed, true);
});
