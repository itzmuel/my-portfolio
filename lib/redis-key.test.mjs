import test from "node:test";
import assert from "node:assert/strict";
import { redisKey } from "./integrations/redis-key.ts";

test("Redis keys separate preview, production and development while retaining stable namespace", () => {
  const originalEnvironment = process.env.VERCEL_ENV;
  const originalNodeEnvironment = process.env.NODE_ENV;
  const config = { namespace: "portfolio", redisUrl: "", redisToken: "" };
  try {
    process.env.NODE_ENV = "production";
    delete process.env.VERCEL_ENV;
    assert.equal(redisKey(config, "assistant:emergency"), "dual-edge:production:portfolio:v1:assistant:emergency");
    process.env.VERCEL_ENV = "preview";
    assert.equal(redisKey(config, "assistant:emergency"), "dual-edge:preview:portfolio:v1:assistant:emergency");
    process.env.VERCEL_ENV = "production";
    assert.equal(redisKey(config, "assistant:emergency"), "dual-edge:production:portfolio:v1:assistant:emergency");
    delete process.env.VERCEL_ENV;
    process.env.NODE_ENV = "development";
    assert.equal(redisKey(config, "assistant:emergency"), "dual-edge:development:portfolio:v1:assistant:emergency");
  } finally {
    if (originalEnvironment === undefined) delete process.env.VERCEL_ENV;
    else process.env.VERCEL_ENV = originalEnvironment;
    if (originalNodeEnvironment === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = originalNodeEnvironment;
  }
});
