import test, { after, before, beforeEach } from "node:test";
import assert from "node:assert/strict";
import net from "node:net";
import {
  ASSISTANT_PRODUCTION_LIMITS,
  acquireAssistantProviderPermit,
  markAssistantProviderStarted,
  recordAssistantProviderFailure,
  recordAssistantProviderSuccess,
  releaseAssistantProviderPermit,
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
  config = { redisUrl: `redis://127.0.0.1:${port}`, redisToken: "", namespace, model: "test-model" };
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

test("a missing emergency switch rejects provider reservations", async () => {
  await client.command("DEL", key("assistant:emergency"));
  await seedSession("missing-switch-client", "missing-switch-session");
  const result = await reserve("missing-switch-client", "missing-switch-session");
  assert.equal(result.ok, false);
  assert.equal(result.reason, "disabled");
});

test("parallel Lua reservations enforce global and per-session concurrency", async () => {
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

test("provider start renews leases, revalidates session and emergency, and cannot run twice", async () => {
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
  assert.ok(Number(await client.command("TTL", sessionKey)) > 0);
  assert.ok(Number(await client.command("TTL", sessionKey)) <= ASSISTANT_PRODUCTION_LIMITS.concurrencyKeyTtlSeconds);
  assert.equal(await markAssistantProviderStarted(redis, config, "client", "session", held.reservation.id), "duplicate");

  await seedSession("second-client", "second-session");
  const another = await reserve("second-client", "second-session");
  assert.equal(another.ok, true);
  await client.command("SET", key("assistant:emergency"), "disabled");
  assert.equal(await markAssistantProviderStarted(redis, config, "second-client", "second-session", another.reservation.id), "disabled");
  assert.equal(await client.command("HGET", key(`assistant:reservation:${another.reservation.id}`), "state"), "reserved");
});

test("session expiry and reservation expiry prevent provider start", async () => {
  const sessionExpired = await reserve("client", "session-expired", { sessionTtl: 1 });
  assert.equal(sessionExpired.ok, true);
  await new Promise((resolve) => setTimeout(resolve, 1_100));
  assert.equal(await markAssistantProviderStarted(redis, config, "client", "session-expired", sessionExpired.reservation.id), "invalid_session");

  const reservationExpired = await reserve("client-2", "session-2");
  assert.equal(reservationExpired.ok, true);
  await client.command("PEXPIRE", key(`assistant:reservation:${reservationExpired.reservation.id}`), "1");
  await new Promise((resolve) => setTimeout(resolve, 10));
  assert.equal(await markAssistantProviderStarted(redis, config, "client-2", "session-2", reservationExpired.reservation.id), "expired");
});

test("expired lease members are pruned and abandoned concurrency keys expire", async () => {
  const held = await reserve("client", "session");
  assert.equal(held.ok, true);
  const globalKey = key("assistant:leases:global");
  const sessionKey = key("assistant:leases:session:session");
  assert.ok(Number(await client.command("TTL", globalKey)) <= ASSISTANT_PRODUCTION_LIMITS.concurrencyKeyTtlSeconds);
  await client.command("ZADD", globalKey, "1", held.reservation.id);
  await client.command("ZADD", sessionKey, "1", held.reservation.id);
  const next = await reserve("client", "session");
  assert.equal(next.ok, true);
  assert.equal(Number(await client.command("ZCARD", globalKey)), 1);
  assert.equal(Number(await client.command("ZCARD", sessionKey)), 1);
  await client.command("PEXPIRE", globalKey, "1");
  await client.command("PEXPIRE", sessionKey, "1");
  await new Promise((resolve) => setTimeout(resolve, 10));
  assert.equal(await client.command("EXISTS", globalKey), 0);
  assert.equal(await client.command("EXISTS", sessionKey), 0);
});

test("settlement and refunds are identity-bound, exact-once, and non-negative", async () => {
  const held = await reserve("settle-client", "settle-session", { inputTokens: 100, maxOutputTokens: 50 });
  assert.equal(held.ok, true);
  assert.equal(await markAssistantProviderStarted(redis, config, "settle-client", "settle-session", held.reservation.id), "started");
  const dayTokens = key(`assistant:tokens:day:${held.reservation.day}`);
  const sessionTokens = key(`assistant:tokens:session:settle-session:${held.reservation.day}`);
  assert.equal(await settleAssistantReservation(redis, config, held.reservation, "wrong-client", "settle-session", {
    inputTokens: 80, outputTokens: 30,
  }), false);
  assert.equal(await settleAssistantReservation(redis, config, held.reservation, "settle-client", "settle-session", {
    inputTokens: 80, outputTokens: 30,
  }), true);
  assert.equal(await client.command("GET", dayTokens), "110");
  assert.equal(await client.command("GET", sessionTokens), "110");
  assert.equal(await settleAssistantReservation(redis, config, held.reservation, "settle-client", "settle-session", {
    inputTokens: 80, outputTokens: 30,
  }), false);
  assert.equal(await client.command("GET", dayTokens), "110");

  const refundable = await reserve("refund-client", "refund-session", { inputTokens: 100, maxOutputTokens: 50 });
  assert.equal(refundable.ok, true);
  const refundDay = key(`assistant:tokens:day:${refundable.reservation.day}`);
  assert.equal(await refundUnstartedAssistantReservation(redis, config, refundable.reservation, "refund-client", "refund-session"), true);
  assert.equal(await client.command("GET", refundDay), "110");
  assert.equal(await refundUnstartedAssistantReservation(redis, config, refundable.reservation, "refund-client", "refund-session"), false);

  const cancelled = await reserve("cancel-client", "cancel-session", { inputTokens: 50, maxOutputTokens: 50 });
  assert.equal(cancelled.ok, true);
  assert.equal(await markAssistantProviderStarted(redis, config, "cancel-client", "cancel-session", cancelled.reservation.id), "started");
  assert.equal(await refundConfirmedUninvokedAssistantReservation(redis, config, cancelled.reservation, "cancel-client", "cancel-session"), true);
  assert.equal(await refundConfirmedUninvokedAssistantReservation(redis, config, cancelled.reservation, "cancel-client", "cancel-session"), false);
  assert.equal(await client.command("GET", refundDay), "110");
});

test("timeouts retain reservations and leases while terminal unknown usage retains tokens only", async () => {
  const uncertain = await reserve("uncertain-client", "uncertain-session", { inputTokens: 100, maxOutputTokens: 50 });
  assert.equal(uncertain.ok, true);
  assert.equal(await markAssistantProviderStarted(redis, config, "uncertain-client", "uncertain-session", uncertain.reservation.id), "started");
  assert.equal(await retainUncertainAssistantReservation(redis, config, uncertain.reservation, "uncertain-client", "uncertain-session"), true);
  assert.equal(await client.command("HGET", key(`assistant:reservation:${uncertain.reservation.id}`), "state"), "uncertain");
  assert.equal(Number(await client.command("ZCARD", key("assistant:leases:session:uncertain-session"))), 1);
  assert.equal(await client.command("GET", key(`assistant:tokens:day:${uncertain.reservation.day}`)), "150");

  const terminal = await reserve("terminal-client", "terminal-session", { inputTokens: 100, maxOutputTokens: 50 });
  assert.equal(terminal.ok, true);
  assert.equal(await markAssistantProviderStarted(redis, config, "terminal-client", "terminal-session", terminal.reservation.id), "started");
  assert.equal(await retainTerminalUnknownAssistantUsage(redis, config, terminal.reservation, "terminal-client", "terminal-session"), true);
  assert.equal(Number(await client.command("ZCARD", key("assistant:leases:session:terminal-session"))), 0);
  assert.equal(await client.command("GET", key(`assistant:tokens:day:${terminal.reservation.day}`)), "300");
});

test("missing accounting keys set a persistent fail-closed latch", async () => {
  const held = await reserve("client", "session", { inputTokens: 100, maxOutputTokens: 50 });
  assert.equal(held.ok, true);
  assert.equal(await markAssistantProviderStarted(redis, config, "client", "session", held.reservation.id), "started");
  await client.command("DEL", key(`assistant:tokens:day:${held.reservation.day}`));
  assert.equal(await settleAssistantReservation(redis, config, held.reservation, "client", "session", {
    inputTokens: 80, outputTokens: 30,
  }), false);
  assert.equal(await client.command("GET", key("assistant:accounting:blocked")), "settlement_token_accounting_missing");
  await seedSession("new-client", "new-session");
  assert.deepEqual(await reserve("new-client", "new-session"), {
    ok: false, reason: "accounting_blocked", retryAfter: 60,
  });
});

test("global, client, session, and token quotas reject excess requests", async () => {
  const now = new Date();
  const day = now.toISOString().slice(0, 10);
  const minute = Math.floor(now.getTime() / 60_000);
  await seedSession("client", "session");
  await client.command("SET", key(`assistant:tokens:day:${day}`), String(ASSISTANT_PRODUCTION_LIMITS.tokensPerDay));
  assert.equal((await reserve("client", "session")).reason, "token_budget");

  await client.command("DEL", key(`assistant:tokens:day:${day}`));
  await client.command("SET", key(`assistant:tokens:session:session:${day}`), String(ASSISTANT_PRODUCTION_LIMITS.sessionTokensPerDay));
  assert.equal((await reserve("client", "session")).reason, "session_token_budget");

  await client.command("DEL", key(`assistant:tokens:session:session:${day}`));
  await client.command("SET", key(`assistant:input:day:${day}`), String(ASSISTANT_PRODUCTION_LIMITS.inputBytesPerDay));
  assert.equal((await reserve("client", "session")).reason, "input_day");
  await client.command("DEL", key(`assistant:input:day:${day}`));
  await client.command("SET", key(`assistant:quota:global:day:${day}`), String(ASSISTANT_PRODUCTION_LIMITS.requestsPerDay));
  assert.equal((await reserve("client", "session")).reason, "global_day");
  await client.command("DEL", key(`assistant:quota:global:day:${day}`));
  await client.command("SET", key(`assistant:quota:global:minute:${minute}`), String(ASSISTANT_PRODUCTION_LIMITS.requestsPerMinute));
  assert.equal((await reserve("client", "session")).reason, "global_minute");
  await client.command("DEL", key(`assistant:quota:global:minute:${minute}`));

  await client.command("SET", key(`assistant:quota:client:day:limited-client:${day}`), String(ASSISTANT_PRODUCTION_LIMITS.clientRequestsPerDay));
  await seedSession("limited-client", "limited-session");
  assert.equal((await reserve("limited-client", "limited-session")).reason, "client_day");
  await client.command("SET", key(`assistant:quota:client:minute:minute-client:${minute}`), String(ASSISTANT_PRODUCTION_LIMITS.clientRequestsPerMinute));
  await seedSession("minute-client", "minute-session");
  assert.equal((await reserve("minute-client", "minute-session")).reason, "client_minute");
  await client.command("SET", key(`assistant:quota:session:minute:session:${minute}`), String(ASSISTANT_PRODUCTION_LIMITS.sessionRequestsPerMinute));
  assert.equal((await reserve("client", "session")).reason, "session_minute");
});

test("UTC rollover uses reservation day attribution for settlement", async () => {
  const march = await reserve("march-client", "march-session", {
    now: new Date("2026-03-31T23:59:59.000Z"), inputTokens: 100, maxOutputTokens: 50,
  });
  const april = await reserve("april-client", "april-session", {
    now: new Date("2026-04-01T00:00:01.000Z"), inputTokens: 100, maxOutputTokens: 50,
  });
  assert.equal(march.ok, true);
  assert.equal(april.ok, true);
  assert.equal(march.reservation.day, "2026-03-31");
  assert.equal(april.reservation.day, "2026-04-01");
  assert.equal(await markAssistantProviderStarted(redis, config, "march-client", "march-session", march.reservation.id), "started");
  assert.equal(await settleAssistantReservation(redis, config, march.reservation, "march-client", "march-session", {
    inputTokens: 80, outputTokens: 30,
  }), true);
  assert.equal(await client.command("GET", key("assistant:tokens:day:2026-03-31")), "110");
  assert.equal(await client.command("GET", key("assistant:tokens:day:2026-04-01")), "150");
});

test("Redis unavailability rejects reservation without an in-memory fallback", async () => {
  const listener = net.createServer();
  await new Promise((resolve, reject) => {
    listener.once("error", reject);
    listener.listen(0, "127.0.0.1", resolve);
  });
  const { port } = listener.address();
  await new Promise((resolve, reject) => listener.close((error) => error ? reject(error) : resolve()));
  const unavailable = { eval: (script, keys, args) => createRedisClient(port).eval(script, keys, args) };
  await assert.rejects(reserveProductionAssistantBudget(unavailable, config, {
    identity: "client", session: "session", inputBytes: 10, inputTokens: 10, maxOutputTokens: 10,
  }));
});

test("the shared provider circuit opens after repeated failures and allows one half-open probe", async () => {
  const first = await acquireAssistantProviderPermit(redis, config);
  assert.equal(first.allowed, true);
  if (!first.allowed) return;
  assert.equal(await recordAssistantProviderFailure(redis, config, first.permit, {
    category: "timeout",
  }), true);

  const second = await acquireAssistantProviderPermit(redis, config);
  assert.equal(second.allowed, true);
  if (!second.allowed) return;
  assert.equal(await recordAssistantProviderFailure(redis, config, second.permit, {
    category: "provider_unavailable",
  }), true);

  const third = await acquireAssistantProviderPermit(redis, config);
  assert.equal(third.allowed, true);
  if (!third.allowed) return;
  assert.equal(await recordAssistantProviderFailure(redis, config, third.permit, {
    category: "timeout",
  }), true);
  const blocked = await acquireAssistantProviderPermit(redis, config);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfter > 0);

  const nowSeconds = Math.floor(Date.now() / 1_000);
  await client.command(
    "HSET", key("assistant:circuit:groq"),
    "openUntil", String(nowSeconds - 1),
  );
  const probe = await acquireAssistantProviderPermit(redis, config);
  assert.equal(probe.allowed, true);
  if (!probe.allowed) return;
  const concurrentProbe = await acquireAssistantProviderPermit(redis, config);
  assert.equal(concurrentProbe.allowed, false);
  assert.equal(await recordAssistantProviderSuccess(redis, config, probe.permit), true);
  assert.equal((await acquireAssistantProviderPermit(redis, config)).allowed, true);
});

test("closed-circuit success preserves concurrent permits so a 429 still opens the circuit", async () => {
  const permits = await Promise.all([
    acquireAssistantProviderPermit(redis, config),
    acquireAssistantProviderPermit(redis, config),
    acquireAssistantProviderPermit(redis, config),
  ]);
  assert.ok(permits.every((result) => result.allowed));
  if (!permits.every((result) => result.allowed)) return;

  const [success, rateLimited, stale] = permits.map((result) => result.permit);
  assert.equal(success.probe, false);
  assert.equal(rateLimited.probe, false);
  assert.equal(stale.probe, false);
  assert.equal(success.generation, rateLimited.generation);
  assert.equal(success.generation, stale.generation);

  const generationKey = key("assistant:circuit:groq:generation");
  assert.equal(Number(await client.command("GET", generationKey)), success.generation);
  assert.equal(await recordAssistantProviderSuccess(redis, config, success), true);
  assert.equal(await recordAssistantProviderSuccess(redis, config, success), false);
  assert.equal(Number(await client.command("GET", generationKey)), success.generation);

  assert.equal(await recordAssistantProviderFailure(redis, config, rateLimited, {
    category: "rate_limited",
    retryAfterSeconds: 120,
  }), true);
  assert.equal(await recordAssistantProviderFailure(redis, config, rateLimited, {
    category: "rate_limited",
    retryAfterSeconds: 120,
  }), false);

  const blocked = await acquireAssistantProviderPermit(redis, config);
  assert.equal(blocked.allowed, false);
  if (!blocked.allowed) assert.ok(blocked.retryAfter >= 119 && blocked.retryAfter <= 120);
  assert.ok(Number(await client.command("GET", generationKey)) > success.generation);

  assert.equal(await recordAssistantProviderSuccess(redis, config, stale), false);
  assert.equal(await recordAssistantProviderFailure(redis, config, stale, {
    category: "authentication",
  }), false);
  assert.equal((await acquireAssistantProviderPermit(redis, config)).allowed, false);
});

test("delayed circuit reports cannot mutate later generations after successful recovery", async () => {
  const delayedSuccess = await acquireAssistantProviderPermit(redis, config);
  const delayedFailure = await acquireAssistantProviderPermit(redis, config);
  assert.equal(delayedSuccess.allowed, true);
  assert.equal(delayedFailure.allowed, true);
  if (!delayedSuccess.allowed || !delayedFailure.allowed) return;
  assert.equal(delayedSuccess.permit.generation, delayedFailure.permit.generation);

  const failures = await Promise.all(Array.from({ length: 3 }, () => acquireAssistantProviderPermit(redis, config)));
  assert.ok(failures.every((item) => item.allowed));
  for (const result of failures) {
    if (!result.allowed) continue;
    assert.equal(result.permit.generation, delayedSuccess.permit.generation);
    assert.equal(await recordAssistantProviderFailure(redis, config, result.permit, {
      category: "provider_unavailable",
    }), true);
  }

  const generationKey = key("assistant:circuit:groq:generation");
  const openGeneration = Number(await client.command("GET", generationKey));
  assert.ok(openGeneration > delayedSuccess.permit.generation);
  await client.command(
    "HSET", key("assistant:circuit:groq"),
    "openUntil", String(Math.floor(Date.now() / 1_000) - 1),
  );
  const probe = await acquireAssistantProviderPermit(redis, config);
  assert.equal(probe.allowed, true);
  if (!probe.allowed) return;
  assert.equal(await recordAssistantProviderSuccess(redis, config, probe.permit), true);
  const recoveredGeneration = Number(await client.command("GET", generationKey));
  assert.ok(recoveredGeneration > openGeneration);

  assert.equal(await recordAssistantProviderSuccess(redis, config, delayedSuccess.permit), false);
  assert.equal(await recordAssistantProviderFailure(redis, config, delayedFailure.permit, {
    category: "authentication",
  }), false);
  assert.equal(Number(await client.command("GET", generationKey)), recoveredGeneration);
  assert.equal(Number(await client.command("HGET", key("assistant:circuit:groq"), "failures")), 0);

  const nextGenerationPermits = await Promise.all(Array.from({ length: 3 }, () => acquireAssistantProviderPermit(redis, config)));
  assert.ok(nextGenerationPermits.every((item) => item.allowed));
  for (const result of nextGenerationPermits) {
    if (!result.allowed) continue;
    assert.equal(result.permit.generation, recoveredGeneration);
    assert.equal(await recordAssistantProviderFailure(redis, config, result.permit, {
      category: "provider_unavailable",
    }), true);
  }
  assert.equal(await recordAssistantProviderFailure(redis, config, probe.permit, {
    category: "timeout",
  }), false);
  assert.ok(Number(await client.command("GET", generationKey)) > recoveredGeneration);
});

test("circuit generation survives state expiry and never revives a stale permit", async () => {
  const stale = await acquireAssistantProviderPermit(redis, config);
  assert.equal(stale.allowed, true);
  if (!stale.allowed) return;
  const generationKey = key("assistant:circuit:groq:generation");
  const stateKey = key("assistant:circuit:groq");
  assert.equal(Number(await client.command("TTL", generationKey)), -1);
  await client.command("PEXPIRE", stateKey, "1");
  await new Promise((resolve) => setTimeout(resolve, 10));

  assert.equal(await recordAssistantProviderSuccess(redis, config, stale.permit), false);
  assert.equal(await recordAssistantProviderFailure(redis, config, stale.permit, {
    category: "authentication",
  }), false);
  assert.equal(await releaseAssistantProviderPermit(redis, config, stale.permit), false);

  const fresh = await acquireAssistantProviderPermit(redis, config);
  assert.equal(fresh.allowed, true);
  if (!fresh.allowed) return;
  assert.ok(fresh.permit.generation > stale.permit.generation);
  assert.equal(Number(await client.command("TTL", generationKey)), -1);
  assert.equal(await recordAssistantProviderSuccess(redis, config, stale.permit), false);
});

test("half-open probe lease is bounded, exclusive, and safe across expiry and release", async () => {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const permit = await acquireAssistantProviderPermit(redis, config);
    assert.equal(permit.allowed, true);
    if (!permit.allowed) return;
    assert.equal(await recordAssistantProviderFailure(redis, config, permit.permit, {
      category: "provider_unavailable",
    }), true);
  }
  await client.command(
    "HSET", key("assistant:circuit:groq"),
    "openUntil", String(Math.floor(Date.now() / 1_000) - 1),
  );

  const firstProbe = await acquireAssistantProviderPermit(redis, config);
  assert.equal(firstProbe.allowed, true);
  if (!firstProbe.allowed) return;
  const probeKey = key("assistant:circuit:groq:probe");
  const firstTtl = Number(await client.command("TTL", probeKey));
  assert.ok(firstTtl > 0 && firstTtl <= 30);
  assert.equal((await acquireAssistantProviderPermit(redis, config)).allowed, false);

  await client.command("PEXPIRE", probeKey, "1");
  await new Promise((resolve) => setTimeout(resolve, 10));
  const replacement = await acquireAssistantProviderPermit(redis, config);
  assert.equal(replacement.allowed, true);
  if (!replacement.allowed) return;
  assert.notEqual(replacement.permit.token, firstProbe.permit.token);
  assert.equal(await releaseAssistantProviderPermit(redis, config, firstProbe.permit), false);
  assert.equal(await client.command("GET", probeKey), replacement.permit.token);
  assert.equal(await recordAssistantProviderSuccess(redis, config, firstProbe.permit), false);
  assert.equal(await releaseAssistantProviderPermit(redis, config, replacement.permit), true);
  assert.equal(await recordAssistantProviderFailure(redis, config, replacement.permit, {
    category: "timeout",
  }), false);

  const nextProbe = await acquireAssistantProviderPermit(redis, config);
  assert.equal(nextProbe.allowed, true);
  if (nextProbe.allowed) {
    assert.equal(await releaseAssistantProviderPermit(redis, config, nextProbe.permit), true);
  }
});

test("provider Retry-After and authentication failures receive bounded cooldowns", async () => {
  const permit = await acquireAssistantProviderPermit(redis, config);
  assert.equal(permit.allowed, true);
  if (!permit.allowed) return;
  assert.equal(await recordAssistantProviderFailure(redis, config, permit.permit, {
    category: "rate_limited",
    retryAfterSeconds: 120,
  }), true);
  const blocked = await acquireAssistantProviderPermit(redis, config);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfter >= 119 && blocked.retryAfter <= 120);

  await clearNamespace();
  const authPermit = await acquireAssistantProviderPermit(redis, config);
  assert.equal(authPermit.allowed, true);
  if (!authPermit.allowed) return;
  assert.equal(await recordAssistantProviderFailure(redis, config, authPermit.permit, {
    category: "authentication",
  }), true);
  const authBlocked = await acquireAssistantProviderPermit(redis, config);
  assert.equal(authBlocked.allowed, false);
  assert.ok(authBlocked.retryAfter > 0 && authBlocked.retryAfter <= 300);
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
    inputTokens: options.inputTokens ?? 100,
    maxOutputTokens: options.maxOutputTokens ?? 50,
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
