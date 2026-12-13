import test from "node:test";
import assert from "node:assert/strict";
import { getAssistantProductionConfig } from "./assistant/production-config-core.ts";

const valid = {
  NODE_ENV: "production",
  ASSISTANT_ENABLED: "true",
  ASSISTANT_PRODUCTION_ENABLED: "true",
  OPENAI_API_KEY: "sk-test-key-not-used-abcdefghijklmnopqrstuvwxyz",
  OPENAI_MODEL: "gpt-6.1-terra",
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

test("production configuration accepts complete approved settings and defaults to disabled", () => {
  assert.equal(getAssistantProductionConfig({ ...valid, ASSISTANT_PRODUCTION_ENABLED: "false" }), null);
  const result = getAssistantProductionConfig(valid);
  assert.equal(result.model, "gpt-6.1-terra");
  assert.deepEqual(result.origins, ["https://portfolio.example"]);
  assert.deepEqual(result.hostnames, ["portfolio.example"]);
});

test("production configuration fails closed for missing credentials, unapproved models and unsafe origins", () => {
  for (const change of [
    { UPSTASH_REDIS_REST_TOKEN: "" },
    { ASSISTANT_SESSION_SECRET: "short" },
    { TURNSTILE_ALLOWED_HOSTNAMES: "" },
    { ALLOWED_ORIGINS: "http://portfolio.example" },
    { OPENAI_MODEL: "unapproved-model" },
    { OPENAI_API_KEY: "" },
    { OPENAI_API_KEY: "not-an-openai-key" },
  ]) {
    assert.equal(getAssistantProductionConfig({ ...valid, ...change }), null);
  }
});
