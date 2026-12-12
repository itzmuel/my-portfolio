import test from "node:test";
import assert from "node:assert/strict";
import { authorizeEvaluationEstimate, reserveEvaluationEstimate } from "./assistant/evaluation-access.ts";

test("estimate access requires explicit development opt-in and matching secret", () => {
  const secret = "test-only-evaluation-secret-32-characters";
  const env = { NODE_ENV: "development", ASSISTANT_EVALUATION_ENABLED: "true", ASSISTANT_EVALUATION_SECRET: secret };
  assert.equal(authorizeEvaluationEstimate(secret, env), true);
  assert.equal(authorizeEvaluationEstimate("incorrect", env), false);
  assert.equal(authorizeEvaluationEstimate(secret, { ...env, NODE_ENV: "production" }), false);
  assert.equal(authorizeEvaluationEstimate(secret, { ...env, ASSISTANT_EVALUATION_ENABLED: "false" }), false);
  assert.equal(authorizeEvaluationEstimate("short", { ...env, ASSISTANT_EVALUATION_SECRET: "short" }), false);
});

test("estimate requests use a separate bounded window", () => {
  const now = 100_000;
  for (let i = 0; i < 6; i += 1) assert.equal(reserveEvaluationEstimate(now), null);
  assert.equal(reserveEvaluationEstimate(now), 60);
  assert.equal(reserveEvaluationEstimate(now + 60_000), null);
});
