import test from "node:test";
import assert from "node:assert/strict";
import {
  ASSISTANT_PRODUCTION_LIMITS,
  markAssistantProviderStarted,
  reserveProductionAssistantBudget,
  reserveScript,
  settleAssistantReservation,
  settleScript,
  retainUncertainAssistantReservation,
  uncertainScript,
  terminalUnknownUsageScript,
  retainTerminalUnknownAssistantUsage,
} from "./assistant/production-budget.ts";

const config = {
  redisUrl: "https://redis.example",
  redisToken: "mock-token",
  namespace: "portfolio",
  model: "unselected",
};

test("token reservation binds session, client, UTC day and approved quotas atomically", async () => {
  const originalEnvironment = process.env.VERCEL_ENV;
  process.env.VERCEL_ENV = "production";
  const calls = [];
  const redis = { eval: async (...args) => { calls.push(args); return ["reserved", 1_800_000_060, "2026-03-01"]; } };
  try {
    const now = new Date("2026-03-01T00:00:02.000Z");
    const first = await reserveProductionAssistantBudget(redis, config, {
      identity: "client-digest", session: "session-digest", inputBytes: 1200, inputTokens: 1200,
      maxOutputTokens: 300, now,
    });
    const second = await reserveProductionAssistantBudget(redis, config, {
      identity: "client-digest", session: "session-digest", inputBytes: 1200, inputTokens: 1200,
      maxOutputTokens: 300, now,
    });
    assert.equal(first.ok, true);
    assert.equal(second.ok, true);
    assert.notEqual(first.reservation.id, second.reservation.id);
    assert.equal(first.reservation.reservedTokens, 1500);
    const [script, keys, args] = calls[0];
    assert.equal(script, reserveScript);
    assert.equal(keys[0], "dual-edge:production:portfolio:v1:assistant:emergency");
    assert.equal(keys[1], "dual-edge:production:portfolio:v1:assistant:session:session-digest");
    assert.equal(keys[3], "dual-edge:production:portfolio:v1:assistant:quota:global:day:2026-03-01");
    assert.equal(keys[4], "dual-edge:production:portfolio:v1:assistant:tokens:day:2026-03-01");
    assert.equal(args[0], "client-digest");
    assert.deepEqual(args.slice(1, 3), [6, 25]);
    assert.equal(args[3], 4000);
    assert.equal(args[4], 500);
    assert.equal(args[5], 3);
    assert.equal(args[6], 8);
    assert.equal(args[7], 2);
    assert.equal(args[8], 1200);
    assert.equal(args[9], 300);
    assert.equal(args[19], 1200);
    assert.equal(args[20], 300000);
    assert.deepEqual(ASSISTANT_PRODUCTION_LIMITS, {
      requestsPerMinute: 6,
      requestsPerDay: 25,
      concurrentRequests: 2,
      inputBytesPerDay: 300000,
      inputTokensPerRequest: 4000,
      outputTokensPerRequest: 500,
      tokensPerDay: 50000,
      clientRequestsPerMinute: 3,
      clientRequestsPerDay: 8,
      sessionRequestsPerMinute: 3,
      sessionRequestsPerDay: 10,
      sessionTokensPerDay: 5000,
      reservationLeaseSeconds: 60,
      providerLeaseSeconds: 90,
      concurrencyKeyTtlSeconds: 180,
    });
  } finally {
    if (originalEnvironment === undefined) delete process.env.VERCEL_ENV;
    else process.env.VERCEL_ENV = originalEnvironment;
  }
});

test("production reservation returns a distributed free-plan quota reason", async () => {
  const redis = { eval: async () => ["global_day", 86400] };
  assert.deepEqual(await reserveProductionAssistantBudget(redis, config, {
    identity: "client", session: "session", inputBytes: 20, inputTokens: 20, maxOutputTokens: 50,
    now: new Date("2026-12-31T23:59:59Z"),
  }), { ok: false, reason: "global_day", retryAfter: 86400 });
});

test("settlement and unknown outcomes retain reserved token accounting", async () => {
  const calls = [];
  const redis = { eval: async (...args) => { calls.push(args); return 1; } };
  const reservation = {
    id: "reservation-id", inputBytes: 200, inputTokens: 100, maxOutputTokens: 50,
    reservedTokens: 150, day: "2026-03-31",
  };
  assert.equal(await settleAssistantReservation(redis, config, reservation, "client", "session", {
    inputTokens: 80, outputTokens: 30,
  }), true);
  assert.equal(calls[0][0], settleScript);
  assert.equal(calls[0][1][1], "dual-edge:development:portfolio:v1:assistant:tokens:day:2026-03-31");
  assert.equal(calls[0][1][2], "dual-edge:development:portfolio:v1:assistant:tokens:session:session:2026-03-31");
  assert.deepEqual(calls[0][2], ["reservation-id", 80, 30, "client", "session"]);

  assert.equal(await retainUncertainAssistantReservation(redis, config, reservation, "client", "session"), true);
  assert.equal(calls[1][0], uncertainScript);
  assert.equal(calls[1][1][0], "dual-edge:development:portfolio:v1:assistant:reservation:reservation-id");
  assert.equal(await retainTerminalUnknownAssistantUsage(redis, config, reservation, "client", "session"), true);
  assert.equal(calls[2][0], terminalUnknownUsageScript);
});

test("provider-start transition checks emergency state and atomically renews leases", async () => {
  const calls = [];
  const redis = { eval: async (...args) => { calls.push(args); return ["started", 1_800_000_090]; } };
  assert.equal(await markAssistantProviderStarted(redis, config, "client", "session", "rid"), "started");
  assert.match(calls[0][0], /GET.*enabled/s);
  assert.ok(calls[0][0].includes("EXISTS', KEYS[6]"));
  assert.ok(calls[0][0].includes("redis.call('HGET', KEYS[3], 'state') ~= 'reserved'"));
  assert.match(calls[0][0], /ZSCORE/);
  assert.deepEqual(calls[0][1].slice(0, 2), [
    "dual-edge:development:portfolio:v1:assistant:emergency",
    "dual-edge:development:portfolio:v1:assistant:session:session",
  ]);
  assert.deepEqual(calls[0][2], ["rid", "client", "session", 90, 180]);
});
