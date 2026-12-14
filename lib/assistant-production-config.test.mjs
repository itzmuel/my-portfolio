import test from "node:test";
import assert from "node:assert/strict";
import { getAssistantProductionConfig } from "./assistant/production-config-core.ts";

const model = "approved-test-model";
const valid = {
  NODE_ENV: "production",
  ASSISTANT_ENABLED: "true",
  ASSISTANT_PRODUCTION_ENABLED: "true",
  AI_EXTERNAL_ENABLED: "true",
  AI_FREE_ONLY: "true",
  AI_PRIVACY_MODE: "strict",
  AI_FREE_PLAN_VERIFIED: "true",
  AI_PROVIDER_PRIVACY_VERIFIED: "true",
  AI_MODEL_APPROVED: "true",
  AI_PRIMARY_PROVIDER: "groq",
  AI_FALLBACK_PROVIDER: "local",
  AI_MAX_PROVIDER_ATTEMPTS: "1",
  AI_ALLOWED_MODELS: model,
  GROQ_MODEL: model,
  GROQ_API_KEY: "gsk_test_key_not_used_abcdefghijklmnopqrstuvwxyz",
  UPSTASH_REDIS_REST_URL: "https://redis.example",
  UPSTASH_REDIS_REST_TOKEN: "mock-token",
  INTEGRATIONS_NAMESPACE: "portfolio",
  REQUEST_IDENTITY_SECRET: "i".repeat(32),
  ASSISTANT_SESSION_SECRET: "s".repeat(32),
  TURNSTILE_SECRET_KEY: "turnstile-secret-not-used",
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: "turnstile-site-key-not-used",
  TURNSTILE_ALLOWED_HOSTNAMES: "portfolio.example",
  ALLOWED_ORIGINS: "https://portfolio.example",
};

test("production inference requires all owner verification flags and defaults off", () => {
  assert.equal(getAssistantProductionConfig({ ...valid, ASSISTANT_PRODUCTION_ENABLED: "false" }), null);
  assert.equal(getAssistantProductionConfig({ ...valid, AI_EXTERNAL_ENABLED: "false" }), null);
  const result = getAssistantProductionConfig(valid);
  assert.equal(result.model, model);
  assert.equal(result.provider, "groq");
  assert.deepEqual(result.origins, ["https://portfolio.example"]);
  assert.deepEqual(result.hostnames, ["portfolio.example"]);
});

test("production accepts approved namespaced Groq models without weakening the allowlist", () => {
  const groqModel = "openai/gpt-oss-20b";
  const config = { ...valid, GROQ_MODEL: groqModel, AI_ALLOWED_MODELS: groqModel };
  assert.equal(getAssistantProductionConfig(config)?.model, groqModel);
  assert.equal(getAssistantProductionConfig({ ...config, AI_EXTERNAL_ENABLED: "false" }), null);
  assert.equal(getAssistantProductionConfig({ ...config, AI_ALLOWED_MODELS: model }), null);
  for (const invalid of ["/gpt-oss-20b", "openai/", "openai//gpt-oss-20b", "openai/gpt oss", "a".repeat(121)]) {
    assert.equal(getAssistantProductionConfig({ ...config, GROQ_MODEL: invalid, AI_ALLOWED_MODELS: invalid }), null);
  }
});

test("production rejects missing settings, unapproved models, and alternate providers", () => {
  for (const change of [
    { UPSTASH_REDIS_REST_TOKEN: "" },
    { ASSISTANT_SESSION_SECRET: "short" },
    { TURNSTILE_ALLOWED_HOSTNAMES: "" },
    { ALLOWED_ORIGINS: "http://portfolio.example" },
    { GROQ_MODEL: "unapproved-model" },
    { GROQ_API_KEY: "" },
    { GROQ_API_KEY: "invalid" },
    { AI_FREE_PLAN_VERIFIED: "false" },
    { AI_PROVIDER_PRIVACY_VERIFIED: "false" },
    { AI_MODEL_APPROVED: "false" },
    { AI_FALLBACK_PROVIDER: "alternate-provider" },
    { AI_MAX_PROVIDER_ATTEMPTS: "2" },
    { AI_GLOBAL_REQUESTS_PER_DAY: "26" },
    { AI_GLOBAL_DAILY_INPUT_BYTES: "300001" },
    { OLLAMA_ENABLED: "true" },
    { GEMINI_ENABLED: "true" },
  ]) {
    assert.equal(getAssistantProductionConfig({ ...valid, ...change }), null);
  }
});
