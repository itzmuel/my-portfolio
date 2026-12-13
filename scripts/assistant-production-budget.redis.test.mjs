import test, { after, before, beforeEach } from "node:test";
import assert from "node:assert/strict";
import net from "node:net";
import {
  ASSISTANT_PRODUCTION_LIMITS,
  markAssistantProviderStarted,
  reserveProductionAssistantBudget,
  refundConfirmedUninvokedAssistantReservation,
  refundUnstartedAssistantReservation,
  retainTerminalUnknownAssistantUsage,
  retainUncertainAssistantReservation,
  settleAssistantReservation,
} from "../lib/assistant/production-budget.ts";
import { redisKey } from "../lib/integrations/redis-key.ts";
import { createRedisClient } from "./redis-test-client.mjs";

let client;
let redis;
let config;
let namespacePrefix;

before(async () => {
  const port = Number(process.env.ASSISTANT_TEST_REDIS_PORT);
  const namespace = process.env.ASSISTANT_TEST_REDIS_NAMESPACE ?? "";
  assert(Number.isInteger(port) && port >= 6380, "test Redis must use a non-default isolated port");
  assert.match(namespace, /^assistant-test-[a-z0-9]+$/, "test Redis namespace must be isolated");
  client = createRedisClient(port);
  config = { redisUrl: `redis://127.0.0.1:${port}`, redisToken: "", namespace, model: "gpt-6.1-sol" };
  namespacePrefix = `dual-edge:development:${namespace}:v1:`;
  assert.equal(await client.command("PING"), "PONG");
  redis = { eval: (script, keys, args) => client.eval(script, keys, args) };
});

after(async () => {
  if (client) await clearNamespace();
});

beforeEach(async () => {
  await clearNamespace();
  await client.command("SET", key("assistant:emergency"), "enabled");
});

test("parallel real Lua reservations enforce global and per-session concurrency", async () => {
  const contenders = await Promise.all(Array.from({ length: 10 }, async (_, index) => {
    const identity = `client-${index}`;
    const session = `session-${index}`;
    await seedSession(identity, session);
    return reserve(identity, session);
  }));
  assert.equal(contenders.filter((result) => result.ok).length, ASSISTANT_PRODUCTION_LIMITS.concurrentRequests);
  assert.equal(Number(await client.command("ZCARD", key("assistant:leases:global"))), 2);

  await clearNamespace();
  await client.command("SET", key("assistant:emergency"), "enabled");
  await seedSession("same-client", "same-session");
  const sameSession = await Promise.all([
    reserve("same-client", "same-session"),
    reserve("same-client", "same-session"),
  ]);
  assert.equal(sameSession.filter((result) => result.ok).length, 1);
  assert.equal(sameSession.find((result) => !result.ok).reason, "session_concurrency");
});

test("provider start revalidates session and emergency state and renews bounded leases exactly once", async () => {
  await seedSession("client", "session");
  const held = await reserve("client", "session");
  assert.equal(held.ok, true);
  const globalKey = key("assistant:leases:global");
  const sessionKey = key("assistant:leases:session:session");
  const beforeGlobal = Number(await client.command("ZSCORE", globalKey, held.reservation.id));
  assert.equal(await markAssistantProviderStarted(redis, config, "client", "session", held.reservation.id), "started");
  const afterGlobal = Number(await client.command("ZSCORE", globalKey, held.reservation.id));
  const afterSession = Number(await client.command("ZSCORE", sessionKey, held.reservation.id));
  assert.ok(afterGlobal > beforeGlobal);
  assert.equal(afterSession, afterGlobal);
  assert.equal(Number(await client.command("TTL", sessionKey)) > 0, true);
  assert.ok(Number(await client.command("TTL", sessionKey)) <= ASSISTANT_PRODUCTION_LIMITS.concurrencyKeyTtlSeconds);
  assert.equal(await markAssistantProviderStarted(redis, config, "client", "session", held.reservation.id), "duplicate");

  await seedSession("second-client", "second-session");
  const another = await reserve("second-client", "second-session");
  assert.equal(another.ok, true);
  await client.command("SET", key("assistant:emergency"), "disabled");
  assert.equal(await markAssistantProviderStarted(redis, config, "second-client", "second-session", another.reservation.id), "disabled");
  assert.equal(Number(await client.command("ZCARD", key("assistant:leases:session:second-session"))), 1);
});

test("expired reservations and sessions cannot transition to provider-started", async () => {
  const held = await reserve("client", "session", { sessionTtl: 1 });
  assert.equal(held.ok, true);
  await new Promise((resolve) => setTimeout(resolve, 1_100));
  assert.equal(await markAssistantProviderStarted(redis, config, "client", "session", held.reservation.id), "invalid_session");

  await seedSession("client-2", "session-2");
  const expired = await reserve("client-2", "session-2");
  assert.equal(expired.ok, true);
  await client.command("PEXPIRE", key(`assistant:reservation:${expired.reservation.id}`), "1");
  await new Promise((resolve) => setTimeout(resolve, 10));
  assert.equal(await markAssistantProviderStarted(redis, config, "client-2", "session-2", expired.reservation.id), "expired");
});

test("accounting failure after reservation blocks provider invocation", async () => {
  await seedSession("blocked-client", "blocked-session");
  const held = await reserve("blocked-client", "blocked-session");
  assert.equal(held.ok, true);
  await client.command("SET", key("assistant:accounting:blocked"), "settlement_accounting_missing");
  assert.equal(await markAssistantProviderStarted(redis, config, "blocked-client", "blocked-session", held.reservation.id), "accounting_blocked");
  assert.equal(await client.command("HGET", key(`assistant:reservation:${held.reservation.id}`), "state"), "reserved");
});

test("expired lease members are pruned and abandoned concurrency keys have bounded TTLs", async () => {
  await seedSession("client", "session");
  const held = await reserve("client", "session");
  assert.equal(held.ok, true);
  assert.ok(Number(await client.command("TTL", key("assistant:leases:global"))) <= ASSISTANT_PRODUCTION_LIMITS.concurrencyKeyTtlSeconds);
  await client.command("ZADD", key("assistant:leases:global"), "1", held.reservation.id);
  await client.command("ZADD", key("assistant:leases:session:session"), "1", held.reservation.id);

  const next = await reserve("client", "session");
  assert.equal(next.ok, true);
  assert.equal(Number(await client.command("ZCARD", key("assistant:leases:global"))), 1);
  assert.equal(Number(await client.command("ZCARD", key("assistant:leases:session:session"))), 1);
});

test("settlement and refunds are exact-once and never make counters negative", async () => {
  await seedSession("settle-client", "settle-session");
  const held = await reserve("settle-client", "settle-session", { estimate: 1_000 });
  assert.equal(held.ok, true);
  assert.equal(await markAssistantProviderStarted(redis, config, "settle-client", "settle-session", held.reservation.id), "started");
  const daySpend = key(`assistant:spend:day:${held.reservation.day}`);
  const monthSpend = key(`assistant:spend:month:${held.reservation.month}`);
  assert.equal(await settleAssistantReservation(redis, config, held.reservation, "settle-client", "settle-session", {
    inputTokens: 100, outputTokens: 50,
  }), true);
  assert.equal(await client.command("GET", daySpend), "700");
  assert.equal(await client.command("GET", monthSpend), "700");
  assert.equal(await settleAssistantReservation(redis, config, held.reservation, "settle-client", "settle-session", {
    inputTokens: 100, outputTokens: 50,
  }), false);
  assert.equal(await client.command("GET", daySpend), "700");

  await seedSession("refund-client", "refund-session");
  const refundable = await reserve("refund-client", "refund-session", { estimate: 1_000 });
  assert.equal(refundable.ok, true);
  const refundDay = key(`assistant:spend:day:${refundable.reservation.day}`);
  assert.equal(await refundUnstartedAssistantReservation(redis, config, refundable.reservation, "refund-client", "refund-session"), true);
  assert.equal(await client.command("GET", refundDay), "700");
  assert.equal(await refundUnstartedAssistantReservation(redis, config, refundable.reservation, "refund-client", "refund-session"), false);
  assert.ok(Number(await client.command("GET", refundDay)) >= 0);

  await seedSession("cancel-client", "cancel-session");
  const cancelled = await reserve("cancel-client", "cancel-session", { estimate: 500 });
  assert.equal(cancelled.ok, true);
  assert.equal(await markAssistantProviderStarted(redis, config, "cancel-client", "cancel-session", cancelled.reservation.id), "started");
  assert.equal(await refundConfirmedUninvokedAssistantReservation(redis, config, cancelled.reservation, "cancel-client", "cancel-session"), true);
  assert.equal(await refundConfirmedUninvokedAssistantReservation(redis, config, cancelled.reservation, "cancel-client", "cancel-session"), false);
  assert.ok(Number(await client.command("GET", refundDay)) >= 0);
});

test("uncertain provider outcomes retain spending and leases while terminal unknown usage releases only concurrency", async () => {
  await seedSession("uncertain-client", "uncertain-session");
  const uncertain = await reserve("uncertain-client", "uncertain-session", { estimate: 1_000 });
  assert.equal(uncertain.ok, true);
  assert.equal(await markAssistantProviderStarted(redis, config, "uncertain-client", "uncertain-session", uncertain.reservation.id), "started");
  try {
    throw new Error("mock provider timeout");
  } catch {
    assert.equal(await retainUncertainAssistantReservation(redis, config, uncertain.reservation, "uncertain-client", "uncertain-session"), true);
  }
  assert.equal(await client.command("HGET", key(`assistant:reservation:${uncertain.reservation.id}`), "state"), "uncertain");
  assert.equal(Number(await client.command("ZCARD", key("assistant:leases:session:uncertain-session"))), 1);
  assert.equal(await client.command("GET", key(`assistant:spend:day:${uncertain.reservation.day}`)), "1000");

  await seedSession("terminal-client", "terminal-session");
  const terminal = await reserve("terminal-client", "terminal-session", { estimate: 2_000 });
  assert.equal(terminal.ok, true);
  assert.equal(await markAssistantProviderStarted(redis, config, "terminal-client", "terminal-session", terminal.reservation.id), "started");
  assert.equal(await retainTerminalUnknownAssistantUsage(redis, config, terminal.reservation, "terminal-client", "terminal-session"), true);
  assert.equal(Number(await client.command("ZCARD", key("assistant:leases:session:terminal-session"))), 0);
  assert.equal(await client.command("GET", key(`assistant:spend:day:${terminal.reservation.day}`)), "3000");
});

test("missing accounting keys set a persistent fail-closed latch instead of underflowing", async () => {
  await seedSession("client", "session");
  const held = await reserve("client", "session", { estimate: 1_000 });
  assert.equal(held.ok, true);
  assert.equal(await markAssistantProviderStarted(redis, config, "client", "session", held.reservation.id), "started");
  await client.command("DEL", key(`assistant:spend:day:${held.reservation.day}`));
  assert.equal(await settleAssistantReservation(redis, config, held.reservation, "client", "session", {
    inputTokens: 100, outputTokens: 50,
  }), false);
  assert.equal(await client.command("GET", key("assistant:accounting:blocked")), "settlement_accounting_missing");
  await seedSession("new-client", "new-session");
  assert.deepEqual(await reserve("new-client", "new-session"), {
    ok: false, reason: "accounting_blocked", retryAfter: 60,
  });
});

test("refund and settlement underflow attempts block spending without decrementing counters", async () => {
  await seedSession("refund-client", "refund-session");
  const held = await reserve("refund-client", "refund-session", { estimate: 1_000 });
  assert.equal(held.ok, true);
  const daySpend = key(`assistant:spend:day:${held.reservation.day}`);
  await client.command("SET", daySpend, "0");
  assert.equal(await refundUnstartedAssistantReservation(redis, config, held.reservation, "refund-client", "refund-session"), false);
  assert.equal(await client.command("GET", daySpend), "0");
  assert.equal(await client.command("GET", key("assistant:accounting:blocked")), "refund_accounting_missing");
});

test("daily and monthly boundaries keep reservations and settlement in their original UTC periods", async () => {
  await seedSession("client-a", "session-a");
  await seedSession("client-b", "session-b");
  const march = await reserve("client-a", "session-a", { now: new Date("2026-03-31T23:59:59.000Z"), estimate: 1_000 });
  const april = await reserve("client-b", "session-b", { now: new Date("2026-04-01T00:00:01.000Z"), estimate: 2_000 });
  assert.equal(march.ok, true);
  assert.equal(april.ok, true);
  assert.deepEqual([march.reservation.day, march.reservation.month], ["2026-03-31", "2026-03"]);
  assert.deepEqual([april.reservation.day, april.reservation.month], ["2026-04-01", "2026-04"]);
  assert.equal(await markAssistantProviderStarted(redis, config, "client-a", "session-a", march.reservation.id), "started");
  assert.equal(await settleAssistantReservation(redis, config, march.reservation, "client-a", "session-a", {
    inputTokens: 100, outputTokens: 50,
  }), true);
  assert.equal(await client.command("GET", key("assistant:spend:day:2026-03-31")), "700");
  assert.equal(await client.command("GET", key("assistant:spend:month:2026-03")), "700");
  assert.equal(await client.command("GET", key("assistant:spend:day:2026-04-01")), "2000");
  assert.equal(await client.command("GET", key("assistant:spend:month:2026-04")), "2000");
});

test("daily, monthly, request and input quotas remain at their approved ceilings", async () => {
  const now = new Date();
  const day = now.toISOString().slice(0, 10);
  const month = now.toISOString().slice(0, 7);
  const minute = Math.floor(now.getTime() / 60_000);
  await seedSession("day-client", "day-session");
  await client.command("SET", key(`assistant:spend:day:${day}`), String(ASSISTANT_PRODUCTION_LIMITS.estimatedMicrodollarsPerDay));
  await client.command("SET", key(`assistant:accounting:guard:day:${day}`), "1", "EX", "3456000");
  assert.equal((await reserve("day-client", "day-session")).reason, "daily_spend");

  await client.command("DEL", key(`assistant:spend:day:${day}`), key(`assistant:accounting:guard:day:${day}`));
  await client.command("SET", key(`assistant:spend:month:${month}`), String(ASSISTANT_PRODUCTION_LIMITS.estimatedMicrodollarsPerMonth));
  await client.command("SET", key(`assistant:accounting:guard:month:${month}`), "1", "EX", "7000000");
  assert.equal((await reserve("day-client", "day-session")).reason, "monthly_spend");

  await client.command("DEL", key(`assistant:spend:month:${month}`), key(`assistant:accounting:guard:month:${month}`));
  await client.command("SET", key(`assistant:quota:global:day:${day}`), String(ASSISTANT_PRODUCTION_LIMITS.requestsPerDay));
  assert.equal((await reserve("day-client", "day-session")).reason, "global_day");
  await client.command("DEL", key(`assistant:quota:global:day:${day}`));
  await client.command("SET", key(`assistant:quota:global:minute:${minute}`), String(ASSISTANT_PRODUCTION_LIMITS.requestsPerMinute));
  assert.equal((await reserve("day-client", "day-session")).reason, "global_minute");
  await client.command("DEL", key(`assistant:quota:global:minute:${minute}`));
  await client.command("SET", key(`assistant:input:day:${day}`), String(ASSISTANT_PRODUCTION_LIMITS.inputBytesPerDay));
  assert.equal((await reserve("day-client", "day-session")).reason, "input_day");

  await client.command("DEL", key(`assistant:input:day:${day}`));
  await client.command("SET", key(`assistant:quota:client:day:daily-client:${day}`), String(ASSISTANT_PRODUCTION_LIMITS.clientRequestsPerDay));
  await seedSession("daily-client", "daily-session");
  assert.equal((await reserve("daily-client", "daily-session")).reason, "client_day");
  for (let index = 0; index < ASSISTANT_PRODUCTION_LIMITS.clientRequestsPerMinute; index += 1) {
    const session = `client-session-${index}`;
    await seedSession("same-client", session);
    const result = await reserve("same-client", session);
    assert.equal(result.ok, true);
    assert.equal(await markAssistantProviderStarted(redis, config, "same-client", session, result.reservation.id), "started");
    await retainTerminalUnknownAssistantUsage(redis, config, result.reservation, "same-client", session);
  }
  await seedSession("same-client", "client-session-limit");
  assert.equal((await reserve("same-client", "client-session-limit")).reason, "client_minute");
});

test("Redis unavailability rejects reservation rather than using an in-memory fallback", async () => {
  const listener = net.createServer();
  await new Promise((resolve, reject) => {
    listener.once("error", reject);
    listener.listen(0, "127.0.0.1", resolve);
  });
  const { port } = listener.address();
  await new Promise((resolve, reject) => listener.close((error) => error ? reject(error) : resolve()));
  const unavailable = { eval: (script, keys, args) => createRedisClient(port).eval(script, keys, args) };
  await assert.rejects(reserveProductionAssistantBudget(unavailable, config, {
    identity: "client", session: "session", inputBytes: 10, estimateMicrodollars: 10,
  }));
});

function key(suffix) {
  return redisKey(config, suffix);
}

async function seedSession(identity, session, ttl = 1800) {
  await client.command("SET", key(`assistant:session:${session}`), identity, "EX", ttl);
}

async function reserve(identity, session, options = {}) {
  await seedSession(identity, session, options.sessionTtl ?? 1800);
  return reserveProductionAssistantBudget(redis, config, {
    identity,
    session,
    inputBytes: options.inputBytes ?? 100,
    estimateMicrodollars: options.estimate ?? 1_000,
    now: options.now,
  });
}

async function clearNamespace() {
  if (!client || !namespacePrefix) return;
  let cursor = "0";
  do {
    const [next, keys] = await client.command("SCAN", cursor, "MATCH", `${namespacePrefix}*`, "COUNT", "200");
    cursor = String(next);
    if (keys.length) await client.command("DEL", ...keys);
  } while (cursor !== "0");
}
