import { randomUUID } from "node:crypto";
import type { AssistantProductionConfig } from "./production-config";
import { redisKey } from "../integrations/redis-key.ts";

export const ASSISTANT_PRODUCTION_LIMITS = {
  requestsPerMinute: 6,
  requestsPerDay: 25,
  concurrentRequests: 2,
  inputBytesPerDay: 300_000,
  estimatedMicrodollarsPerDay: 400_000,
  estimatedMicrodollarsPerMonth: 12_000_000,
  clientRequestsPerMinute: 3,
  clientRequestsPerDay: 8,
  sessionConcurrentRequests: 1,
  reservationLeaseSeconds: 60,
  providerLeaseSeconds: 90,
  concurrencyKeyTtlSeconds: 180,
} as const;

export interface RedisEval {
  eval(script: string, keys: string[], args: (string | number)[]): Promise<unknown>;
}

export interface ProductionReservation {
  id: string;
  inputBytes: number;
  estimateMicrodollars: number;
  day: string;
  month: string;
}

export const reserveScript = `
if redis.call('GET', KEYS[2]) ~= ARGV[1] or redis.call('TTL', KEYS[2]) <= 0 then return {'invalid_session', 0} end
if redis.call('GET', KEYS[1]) ~= 'enabled' then return {'disabled', 0} end
if redis.call('EXISTS', KEYS[12]) == 1 then return {'accounting_blocked', 0} end
if redis.call('EXISTS', KEYS[13]) == 1 and redis.call('EXISTS', KEYS[10]) == 0 then
  redis.call('SET', KEYS[12], 'unexpected_missing_daily_counter')
  return {'accounting_blocked', 0}
end
if redis.call('EXISTS', KEYS[14]) == 1 and redis.call('EXISTS', KEYS[11]) == 0 then
  redis.call('SET', KEYS[12], 'unexpected_missing_monthly_counter')
  return {'accounting_blocked', 0}
end
local time = redis.call('TIME')
local now = tonumber(time[1])
redis.call('ZREMRANGEBYSCORE', KEYS[8], '-inf', now)
redis.call('ZREMRANGEBYSCORE', KEYS[9], '-inf', now)
if tonumber(redis.call('GET', KEYS[3]) or '0') >= tonumber(ARGV[2]) then return {'global_minute', 60 - (now % 60)} end
if tonumber(redis.call('GET', KEYS[4]) or '0') >= tonumber(ARGV[3]) then return {'global_day', 86400} end
if tonumber(redis.call('GET', KEYS[5]) or '0') + tonumber(ARGV[8]) > tonumber(ARGV[4]) then return {'input_day', 86400} end
if tonumber(redis.call('GET', KEYS[6]) or '0') >= tonumber(ARGV[5]) then return {'client_minute', 60 - (now % 60)} end
if tonumber(redis.call('GET', KEYS[7]) or '0') >= tonumber(ARGV[6]) then return {'client_day', 86400} end
if redis.call('ZCARD', KEYS[8]) >= tonumber(ARGV[7]) then return {'global_concurrency', 5} end
if redis.call('ZCARD', KEYS[9]) >= 1 then return {'session_concurrency', 5} end
local estimate = tonumber(ARGV[9])
if tonumber(redis.call('GET', KEYS[10]) or '0') + estimate > tonumber(ARGV[15]) then return {'daily_spend', 86400} end
if tonumber(redis.call('GET', KEYS[11]) or '0') + estimate > tonumber(ARGV[16]) then return {'monthly_spend', 86400} end
local function increment(key, ttl)
  local value = redis.call('INCRBY', key, 1)
  if value == 1 then redis.call('EXPIRE', key, ttl) end
end
increment(KEYS[3], 120)
increment(KEYS[4], 172800)
redis.call('INCRBY', KEYS[5], ARGV[8])
if redis.call('TTL', KEYS[5]) < 0 then redis.call('EXPIRE', KEYS[5], 172800) end
increment(KEYS[6], 120)
increment(KEYS[7], 172800)
redis.call('INCRBY', KEYS[10], estimate)
if redis.call('TTL', KEYS[10]) < 0 then redis.call('EXPIRE', KEYS[10], 172800) end
redis.call('INCRBY', KEYS[11], estimate)
if redis.call('TTL', KEYS[11]) < 0 then redis.call('EXPIRE', KEYS[11], 3456000) end
redis.call('SET', KEYS[13], '1', 'NX', 'EX', 3456000)
redis.call('SET', KEYS[14], '1', 'NX', 'EX', 7000000)
local expires = now + tonumber(ARGV[10])
redis.call('ZADD', KEYS[8], expires, ARGV[11])
redis.call('ZADD', KEYS[9], expires, ARGV[11])
redis.call('EXPIRE', KEYS[8], tonumber(ARGV[12]))
redis.call('EXPIRE', KEYS[9], tonumber(ARGV[12]))
redis.call('HSET', KEYS[15], 'id', ARGV[11], 'state', 'reserved', 'reserved', estimate, 'input', ARGV[8], 'identity', ARGV[1], 'session', ARGV[17], 'day', ARGV[13], 'month', ARGV[14])
redis.call('EXPIRE', KEYS[15], 3456000)
return {'reserved', expires, ARGV[13], ARGV[14]}
`;

export const startProviderScript = `
if redis.call('GET', KEYS[2]) ~= ARGV[2] or redis.call('TTL', KEYS[2]) <= 0 then return {'invalid_session', 0} end
if redis.call('GET', KEYS[1]) ~= 'enabled' then return {'disabled', 0} end
if redis.call('EXISTS', KEYS[6]) == 1 then return {'accounting_blocked', 0} end
if redis.call('TTL', KEYS[3]) <= 0 then return {'expired', 0} end
if redis.call('HGET', KEYS[3], 'id') ~= ARGV[1] or redis.call('HGET', KEYS[3], 'identity') ~= ARGV[2] or redis.call('HGET', KEYS[3], 'session') ~= ARGV[3] then return {'invalid_reservation', 0} end
if redis.call('HGET', KEYS[3], 'state') ~= 'reserved' then return {'duplicate', 0} end
local time = redis.call('TIME')
local now = tonumber(time[1])
if tonumber(redis.call('ZSCORE', KEYS[4], ARGV[1]) or '0') <= now or tonumber(redis.call('ZSCORE', KEYS[5], ARGV[1]) or '0') <= now then return {'expired', 0} end
local expires = now + tonumber(ARGV[4])
redis.call('ZADD', KEYS[4], expires, ARGV[1])
redis.call('ZADD', KEYS[5], expires, ARGV[1])
redis.call('EXPIRE', KEYS[4], tonumber(ARGV[5]))
redis.call('EXPIRE', KEYS[5], tonumber(ARGV[5]))
redis.call('HSET', KEYS[3], 'state', 'started', 'startedAt', now, 'leaseUntil', expires)
return {'started', expires}
`;

export const refundUnstartedScript = `
if redis.call('HGET', KEYS[1], 'id') ~= ARGV[1] then return 0 end
local state = redis.call('HGET', KEYS[1], 'state')
if state ~= ARGV[2] then return 0 end
local amount = tonumber(redis.call('HGET', KEYS[1], 'reserved') or '-1')
if amount < 0 or redis.call('EXISTS', KEYS[2]) == 0 or redis.call('EXISTS', KEYS[3]) == 0 or
   redis.call('EXISTS', KEYS[4]) == 0 or redis.call('EXISTS', KEYS[5]) == 0 or
   tonumber(redis.call('GET', KEYS[2]) or '-1') < amount or tonumber(redis.call('GET', KEYS[3]) or '-1') < amount then
  redis.call('SET', KEYS[6], 'refund_accounting_missing')
  return -1
end
redis.call('DECRBY', KEYS[2], amount)
redis.call('DECRBY', KEYS[3], amount)
redis.call('HSET', KEYS[1], 'state', 'refunded')
redis.call('ZREM', KEYS[7], ARGV[1])
redis.call('ZREM', KEYS[8], ARGV[1])
return 1
`;

export const settleScript = `
if redis.call('HGET', KEYS[1], 'id') ~= ARGV[1] or redis.call('HGET', KEYS[1], 'state') ~= 'started' then return 0 end
local reserved = tonumber(redis.call('HGET', KEYS[1], 'reserved') or '-1')
local actual = tonumber(ARGV[2])
if reserved < 0 or actual < 0 or redis.call('EXISTS', KEYS[2]) == 0 or redis.call('EXISTS', KEYS[3]) == 0 or
   redis.call('EXISTS', KEYS[4]) == 0 or redis.call('EXISTS', KEYS[5]) == 0 then
  redis.call('SET', KEYS[6], 'settlement_accounting_missing')
  return -1
end
if tonumber(redis.call('GET', KEYS[2]) or '-1') < reserved or
   tonumber(redis.call('GET', KEYS[3]) or '-1') < reserved then
  redis.call('SET', KEYS[6], 'settlement_underflow')
  return -1
end
if actual < reserved then
  redis.call('DECRBY', KEYS[2], reserved - actual)
  redis.call('DECRBY', KEYS[3], reserved - actual)
elseif actual > reserved then
  redis.call('INCRBY', KEYS[2], actual - reserved)
  redis.call('INCRBY', KEYS[3], actual - reserved)
end
redis.call('HSET', KEYS[1], 'state', 'settled', 'actual', actual, 'inputTokens', ARGV[3], 'outputTokens', ARGV[4])
redis.call('ZREM', KEYS[7], ARGV[1])
redis.call('ZREM', KEYS[8], ARGV[1])
return 1
`;

export const uncertainScript = `
if redis.call('HGET', KEYS[1], 'id') ~= ARGV[1] then return 0 end
if redis.call('HGET', KEYS[1], 'state') ~= 'started' then return 0 end
redis.call('HSET', KEYS[1], 'state', 'uncertain')
return 1
`;

export const terminalUnknownUsageScript = `
if redis.call('HGET', KEYS[1], 'id') ~= ARGV[1] or redis.call('HGET', KEYS[1], 'state') ~= 'started' then return 0 end
redis.call('HSET', KEYS[1], 'state', 'terminal_unknown')
redis.call('ZREM', KEYS[2], ARGV[1])
redis.call('ZREM', KEYS[3], ARGV[1])
return 1
`;

export function estimateMicrodollars(inputBytes: number, outputTokens: number, inputPrice: number, outputPrice: number): number {
  if (![inputBytes, outputTokens, inputPrice, outputPrice].every(Number.isSafeInteger) ||
      inputBytes < 0 || outputTokens < 0 || inputPrice < 0 || outputPrice < 0) throw new Error("Invalid assistant cost estimate.");
  return Math.ceil(inputBytes * inputPrice + outputTokens * outputPrice);
}

function keys(config: AssistantProductionConfig, id: string, identity: string, session: string, now: Date) {
  const day = now.toISOString().slice(0, 10);
  const month = now.toISOString().slice(0, 7);
  const minute = Math.floor(now.getTime() / 60_000);
  const prefix = (value: string) => redisKey(config, value);
  return {
    day, month, minute,
    reserve: [
      prefix("assistant:emergency"),
      prefix(`assistant:session:${session}`),
      prefix(`assistant:quota:global:minute:${minute}`),
      prefix(`assistant:quota:global:day:${day}`),
      prefix(`assistant:input:day:${day}`),
      prefix(`assistant:quota:client:minute:${identity}:${minute}`),
      prefix(`assistant:quota:client:day:${identity}:${day}`),
      prefix("assistant:leases:global"),
      prefix(`assistant:leases:session:${session}`),
      prefix(`assistant:spend:day:${day}`),
      prefix(`assistant:spend:month:${month}`),
      prefix("assistant:accounting:blocked"),
      prefix(`assistant:accounting:guard:day:${day}`),
      prefix(`assistant:accounting:guard:month:${month}`),
      prefix(`assistant:reservation:${id}`),
    ],
    daySpend: prefix(`assistant:spend:day:${day}`),
    monthSpend: prefix(`assistant:spend:month:${month}`),
    globalLeases: prefix("assistant:leases:global"),
    sessionLeases: prefix(`assistant:leases:session:${session}`),
    reservation: prefix(`assistant:reservation:${id}`),
  };
}

export async function reserveProductionAssistantBudget(redis: RedisEval, config: AssistantProductionConfig, input: {
  identity: string; session: string; inputBytes: number; estimateMicrodollars: number; now?: Date;
}): Promise<{ ok: true; reservation: ProductionReservation } | { ok: false; reason: string; retryAfter: number }> {
  if (!Number.isSafeInteger(input.inputBytes) || input.inputBytes < 0 ||
      !Number.isSafeInteger(input.estimateMicrodollars) || input.estimateMicrodollars < 0) {
    throw new Error("Invalid assistant reservation.");
  }
  const now = input.now ?? new Date();
  const id = randomUUID();
  const prepared = keys(config, id, input.identity, input.session, now);
  const reply = await redis.eval(reserveScript, prepared.reserve, [
    input.identity, ASSISTANT_PRODUCTION_LIMITS.requestsPerMinute, ASSISTANT_PRODUCTION_LIMITS.requestsPerDay,
    ASSISTANT_PRODUCTION_LIMITS.inputBytesPerDay, ASSISTANT_PRODUCTION_LIMITS.clientRequestsPerMinute,
    ASSISTANT_PRODUCTION_LIMITS.clientRequestsPerDay, ASSISTANT_PRODUCTION_LIMITS.concurrentRequests,
    input.inputBytes, input.estimateMicrodollars, ASSISTANT_PRODUCTION_LIMITS.reservationLeaseSeconds,
    id, ASSISTANT_PRODUCTION_LIMITS.concurrencyKeyTtlSeconds, prepared.day, prepared.month,
    ASSISTANT_PRODUCTION_LIMITS.estimatedMicrodollarsPerDay,
    ASSISTANT_PRODUCTION_LIMITS.estimatedMicrodollarsPerMonth, input.session,
  ]);
  if (!Array.isArray(reply) || typeof reply[0] !== "string") throw new Error("Invalid reservation response.");
  if (reply[0] !== "reserved") return { ok: false, reason: reply[0], retryAfter: Number(reply[1]) || 60 };
  const day = typeof reply[2] === "string" ? reply[2] : prepared.day;
  const month = typeof reply[3] === "string" ? reply[3] : prepared.month;
  return { ok: true, reservation: { id, inputBytes: input.inputBytes, estimateMicrodollars: input.estimateMicrodollars, day, month } };
}

export type ProviderStartResult = "started" | "disabled" | "accounting_blocked" | "invalid_session" | "invalid_reservation" | "expired" | "duplicate";

export async function markAssistantProviderStarted(redis: RedisEval, config: AssistantProductionConfig, identity: string, session: string, id: string): Promise<ProviderStartResult> {
  const prepared = keys(config, id, identity, session, new Date());
  const reply = await redis.eval(startProviderScript, [
    redisKey(config, "assistant:emergency"), redisKey(config, `assistant:session:${session}`),
    prepared.reservation, prepared.globalLeases, prepared.sessionLeases,
    redisKey(config, "assistant:accounting:blocked"),
  ], [id, identity, session, ASSISTANT_PRODUCTION_LIMITS.providerLeaseSeconds,
    ASSISTANT_PRODUCTION_LIMITS.concurrencyKeyTtlSeconds]);
  if (!Array.isArray(reply) || typeof reply[0] !== "string") throw new Error("Invalid provider-start response.");
  const result = reply[0] as ProviderStartResult;
  if (!["started", "disabled", "accounting_blocked", "invalid_session", "invalid_reservation", "expired", "duplicate"].includes(result)) {
    throw new Error("Invalid provider-start response.");
  }
  return result;
}

async function refundAssistantReservation(redis: RedisEval, config: AssistantProductionConfig, reservation: ProductionReservation, identity: string, session: string, state: "reserved" | "started"): Promise<boolean> {
  const prepared = keys(config, reservation.id, identity, session, new Date(`${reservation.day}T12:00:00Z`));
  return Number(await redis.eval(refundUnstartedScript, [
    prepared.reservation, redisKey(config, `assistant:spend:day:${reservation.day}`),
    redisKey(config, `assistant:spend:month:${reservation.month}`),
    redisKey(config, `assistant:accounting:guard:day:${reservation.day}`),
    redisKey(config, `assistant:accounting:guard:month:${reservation.month}`),
    redisKey(config, "assistant:accounting:blocked"), prepared.globalLeases, prepared.sessionLeases,
  ], [reservation.id, state])) === 1;
}

export async function refundUnstartedAssistantReservation(redis: RedisEval, config: AssistantProductionConfig, reservation: ProductionReservation, identity: string, session: string): Promise<boolean> {
  return refundAssistantReservation(redis, config, reservation, identity, session, "reserved");
}

export async function refundConfirmedUninvokedAssistantReservation(redis: RedisEval, config: AssistantProductionConfig, reservation: ProductionReservation, identity: string, session: string): Promise<boolean> {
  return refundAssistantReservation(redis, config, reservation, identity, session, "started");
}

export async function settleAssistantReservation(redis: RedisEval, config: AssistantProductionConfig, reservation: ProductionReservation, identity: string, session: string, usage: { inputTokens: number; outputTokens: number }): Promise<boolean> {
  const actual = estimateMicrodollars(usage.inputTokens, usage.outputTokens, config.model === "gpt-6.1-sol" ? 2 : 1, config.model === "gpt-6.1-sol" ? 10 : 5);
  const prepared = keys(config, reservation.id, identity, session, new Date(`${reservation.day}T12:00:00Z`));
  return Number(await redis.eval(settleScript, [
    prepared.reservation, redisKey(config, `assistant:spend:day:${reservation.day}`),
    redisKey(config, `assistant:spend:month:${reservation.month}`),
    redisKey(config, `assistant:accounting:guard:day:${reservation.day}`),
    redisKey(config, `assistant:accounting:guard:month:${reservation.month}`),
    redisKey(config, "assistant:accounting:blocked"), prepared.globalLeases, prepared.sessionLeases,
  ], [reservation.id, actual, usage.inputTokens, usage.outputTokens])) === 1;
}

export async function retainUncertainAssistantReservation(redis: RedisEval, config: AssistantProductionConfig, reservation: ProductionReservation, identity: string, session: string): Promise<boolean> {
  const prepared = keys(config, reservation.id, identity, session, new Date(`${reservation.day}T12:00:00Z`));
  return Number(await redis.eval(uncertainScript, [prepared.reservation], [reservation.id])) === 1;
}

export async function retainTerminalUnknownAssistantUsage(redis: RedisEval, config: AssistantProductionConfig, reservation: ProductionReservation, identity: string, session: string): Promise<boolean> {
  const prepared = keys(config, reservation.id, identity, session, new Date(`${reservation.day}T12:00:00Z`));
  return Number(await redis.eval(terminalUnknownUsageScript,
    [prepared.reservation, prepared.globalLeases, prepared.sessionLeases], [reservation.id])) === 1;
}
