import test from "node:test";
import assert from "node:assert/strict";
import {
  ASSISTANT_PRODUCTION_LIMITS,
  estimateMicrodollars,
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
  model: "gpt-6.1-sol",
};

test("production reservation binds session, client, UTC periods and configured ceilings atomically", async () => {
  const originalEnvironment = process.env.VERCEL_ENV;
  process.env.VERCEL_ENV = "production";
  const calls = [];
  const redis = { eval: async (...args) => { calls.push(args); return ["reserved", 1_800_000_060, "2026-03-01", "2026-03"]; } };
  try {
    const now = new Date("2026-03-01T00:00:02.000Z");
    const first = await reserveProductionAssistantBudget(redis, config, {
      identity: "client-digest", session: "session-digest", inputBytes: 1200,
      estimateMicrodollars: 10_000, now,
    });
    const second = await reserveProductionAssistantBudget(redis, config, {
      identity: "client-digest", session: "session-digest", inputBytes: 1200,
      estimateMicrodollars: 10_000, now,
    });
    assert.equal(first.ok, true);
    assert.equal(second.ok, true);
    assert.notEqual(first.reservation.id, second.reservation.id);
    const [script, keys, args] = calls[0];
    assert.equal(script, reserveScript);
    assert.equal(keys[0], "dual-edge:production:portfolio:v1:assistant:emergency");
    assert.equal(keys[1], "dual-edge:production:portfolio:v1:assistant:session:session-digest");
    assert.equal(keys[3], "dual-edge:production:portfolio:v1:assistant:quota:global:day:2026-03-01");
    assert.equal(keys[10], "dual-edge:production:portfolio:v1:assistant:spend:month:2026-03");
    assert.equal(keys[11], "dual-edge:production:portfolio:v1:assistant:accounting:blocked");
    assert.equal(args[0], "client-digest");
    assert.deepEqual(args.slice(1, 3), [6, 25]);
    assert.equal(args[3], 300_000);
    assert.equal(args[4], 3);
    assert.equal(args[5], 8);
    assert.equal(args[6], 2);
    assert.equal(args[7], 1200);
    assert.equal(args[8], 10_000);
    assert.deepEqual(ASSISTANT_PRODUCTION_LIMITS, {
      requestsPerMinute: 6, requestsPerDay: 25, concurrentRequests: 2,
      inputBytesPerDay: 300_000, estimatedMicrodollarsPerDay: 400_000,
      estimatedMicrodollarsPerMonth: 12_000_000, clientRequestsPerMinute: 3,
      clientRequestsPerDay: 8, sessionConcurrentRequests: 1,
      reservationLeaseSeconds: 60, providerLeaseSeconds: 90, concurrencyKeyTtlSeconds: 180,
    });
  } finally {
    if (originalEnvironment === undefined) delete process.env.VERCEL_ENV;
    else process.env.VERCEL_ENV = originalEnvironment;
  }
});

test("production refusal preserves the quota reason and retry delay", async () => {
  const redis = { eval: async () => ["monthly_spend", 86400] };
  assert.deepEqual(await reserveProductionAssistantBudget(redis, config, {
    identity: "client", session: "session", inputBytes: 20, estimateMicrodollars: 5,
    now: new Date("2026-12-31T23:59:59Z"),
  }), { ok: false, reason: "monthly_spend", retryAfter: 86400 });
});

test("settlement and uncertain outcomes use the reservation's original UTC day and month", async () => {
  const calls = [];
  const redis = { eval: async (...args) => { calls.push(args); return 1; } };
  const reservation = {
    id: "reservation-id", inputBytes: 100, estimateMicrodollars: 5_000,
    day: "2026-03-31", month: "2026-03",
  };
  assert.equal(estimateMicrodollars(100, 50, 2, 10), 700);
  assert.equal(await settleAssistantReservation(redis, config, reservation, "client", "session", {
    inputTokens: 100, outputTokens: 50,
  }), true);
  assert.equal(calls[0][0], settleScript);
  assert.equal(calls[0][1][1], "dual-edge:development:portfolio:v1:assistant:spend:day:2026-03-31");
  assert.equal(calls[0][1][2], "dual-edge:development:portfolio:v1:assistant:spend:month:2026-03");
  assert.deepEqual(calls[0][2], ["reservation-id", 700, 100, 50]);

  assert.equal(await retainUncertainAssistantReservation(redis, config, reservation, "client", "session"), true);
  assert.equal(calls[1][0], uncertainScript);
  assert.equal(calls[1][1][0], "dual-edge:development:portfolio:v1:assistant:reservation:reservation-id");
  assert.equal(await retainTerminalUnknownAssistantUsage(redis, config, reservation, "client", "session"), true);
  assert.equal(calls[2][0], terminalUnknownUsageScript);
});

test("provider-start transition checks emergency state and reservation lease in Redis", async () => {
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
