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
  leaseSeconds: 60,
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
if redis.call('GET', KEYS[1]) ~= 'enabled' then return {'disabled', 0} end
if redis.call('GET', KEYS[2]) ~= ARGV[2] then return {'invalid_session', 0} end
local now = tonumber(ARGV[1])
redis.call('ZREMRANGEBYSCORE', KEYS[8], '-inf', now)
redis.call('ZREMRANGEBYSCORE', KEYS[9], '-inf', now)
if tonumber(redis.call('GET', KEYS[3]) or '0') >= tonumber(ARGV[3]) then return {'global_minute', 60 - (now % 60)} end
if tonumber(redis.call('GET', KEYS[4]) or '0') >= tonumber(ARGV[4]) then return {'global_day', 86400} end
if tonumber(redis.call('GET', KEYS[5]) or '0') + tonumber(ARGV[10]) > tonumber(ARGV[6]) then return {'input_day', 86400} end
if tonumber(redis.call('GET', KEYS[6]) or '0') >= tonumber(ARGV[7]) then return {'client_minute', 60 - (now % 60)} end
if tonumber(redis.call('GET', KEYS[7]) or '0') >= tonumber(ARGV[8]) then return {'client_day', 86400} end
if redis.call('ZCARD', KEYS[8]) >= tonumber(ARGV[9]) then return {'global_concurrency', 5} end
if redis.call('ZCARD', KEYS[9]) >= 1 then return {'session_concurrency', 5} end
local estimate = tonumber(ARGV[11])
if tonumber(redis.call('GET', KEYS[10]) or '0') + estimate > 400000 then return {'daily_spend', 86400} end
if tonumber(redis.call('GET', KEYS[11]) or '0') + estimate > 12000000 then return {'monthly_spend', 86400} end
local function increment(key, ttl)
  local value = redis.call('INCRBY', key, 1)
  if value == 1 then redis.call('EXPIRE', key, ttl) end
end
increment(KEYS[3], 120)
increment(KEYS[4], 172800)
redis.call('INCRBY', KEYS[5], ARGV[10])
if redis.call('TTL', KEYS[5]) < 0 then redis.call('EXPIRE', KEYS[5], 172800) end
increment(KEYS[6], 120)
increment(KEYS[7], 172800)
redis.call('INCRBY', KEYS[10], estimate)
if redis.call('TTL', KEYS[10]) < 0 then redis.call('EXPIRE', KEYS[10], 172800) end
redis.call('INCRBY', KEYS[11], estimate)
if redis.call('TTL', KEYS[11]) < 0 then redis.call('EXPIRE', KEYS[11], 3456000) end
local expires = now + tonumber(ARGV[12])
redis.call('ZADD', KEYS[8], expires, ARGV[13])
redis.call('ZADD', KEYS[9], expires, ARGV[13])
redis.call('HSET', KEYS[12], 'id', ARGV[13], 'state', 'reserved', 'reserved', estimate, 'input', ARGV[10], 'day', ARGV[14], 'month', ARGV[15])
redis.call('EXPIRE', KEYS[12], 3456000)
return {'reserved', expires}
`;

export const startProviderScript = `
if redis.call('GET', KEYS[1]) ~= 'enabled' then return 0 end
if redis.call('HGET', KEYS[2], 'id') ~= ARGV[1] or redis.call('HGET', KEYS[2], 'state') ~= 'reserved' then return 0 end
local now = tonumber(ARGV[2])
if tonumber(redis.call('ZSCORE', KEYS[3], ARGV[1]) or '0') <= now or tonumber(redis.call('ZSCORE', KEYS[4], ARGV[1]) or '0') <= now then return 0 end
redis.call('HSET', KEYS[2], 'state', 'started')
return 1
`;

export const refundUnstartedScript = `
if redis.call('HGET', KEYS[1], 'id') ~= ARGV[1] or redis.call('HGET', KEYS[1], 'state') ~= 'reserved' then return 0 end
local amount = tonumber(redis.call('HGET', KEYS[1], 'reserved') or '0')
redis.call('DECRBY', KEYS[2], amount)
redis.call('DECRBY', KEYS[3], amount)
redis.call('HSET', KEYS[1], 'state', 'refunded')
redis.call('ZREM', KEYS[4], ARGV[1])
redis.call('ZREM', KEYS[5], ARGV[1])
return 1
`;

export const settleScript = `
if redis.call('HGET', KEYS[1], 'id') ~= ARGV[1] or redis.call('HGET', KEYS[1], 'state') ~= 'started' then return 0 end
local reserved = tonumber(redis.call('HGET', KEYS[1], 'reserved') or '0')
local actual = tonumber(ARGV[2])
if actual < reserved then
  redis.call('DECRBY', KEYS[2], reserved - actual)
  redis.call('DECRBY', KEYS[3], reserved - actual)
elseif actual > reserved then
  redis.call('INCRBY', KEYS[2], actual - reserved)
  redis.call('INCRBY', KEYS[3], actual - reserved)
end
redis.call('HSET', KEYS[1], 'state', 'settled', 'actual', actual, 'inputTokens', ARGV[3], 'outputTokens', ARGV[4])
redis.call('ZREM', KEYS[4], ARGV[1])
redis.call('ZREM', KEYS[5], ARGV[1])
return 1
`;

export const uncertainScript = `
if redis.call('HGET', KEYS[1], 'id') ~= ARGV[1] then return 0 end
local state = redis.call('HGET', KEYS[1], 'state')
if state ~= 'started' and state ~= 'reserved' then return 0 end
redis.call('HSET', KEYS[1], 'state', 'uncertain')
redis.call('ZREM', KEYS[2], ARGV[1])
redis.call('ZREM', KEYS[3], ARGV[1])
return 1
`;

export function estimateMicrodollars(inputBytes: number, outputTokens: number, inputPrice: number, outputPrice: number): number {
  if (![inputBytes, outputTokens, inputPrice, outputPrice].every(Number.isFinite) ||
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
  const now = input.now ?? new Date();
  const id = randomUUID();
  const prepared = keys(config, id, input.identity, input.session, now);
  const reply = await redis.eval(reserveScript, prepared.reserve, [
    Math.floor(now.getTime() / 1000), input.identity,
    ASSISTANT_PRODUCTION_LIMITS.requestsPerMinute, ASSISTANT_PRODUCTION_LIMITS.requestsPerDay,
    ASSISTANT_PRODUCTION_LIMITS.inputBytesPerDay, ASSISTANT_PRODUCTION_LIMITS.inputBytesPerDay,
    ASSISTANT_PRODUCTION_LIMITS.clientRequestsPerMinute, ASSISTANT_PRODUCTION_LIMITS.clientRequestsPerDay,
    ASSISTANT_PRODUCTION_LIMITS.concurrentRequests, input.inputBytes, input.estimateMicrodollars,
    ASSISTANT_PRODUCTION_LIMITS.leaseSeconds, id, prepared.day, prepared.month,
  ]);
  if (!Array.isArray(reply) || typeof reply[0] !== "string") throw new Error("Invalid reservation response.");
  if (reply[0] !== "reserved") return { ok: false, reason: reply[0], retryAfter: Number(reply[1]) || 60 };
  return { ok: true, reservation: { id, inputBytes: input.inputBytes, estimateMicrodollars: input.estimateMicrodollars, day: prepared.day, month: prepared.month } };
}

export async function markAssistantProviderStarted(redis: RedisEval, config: AssistantProductionConfig, identity: string, session: string, id: string, now = new Date()): Promise<boolean> {
  const prepared = keys(config, id, identity, session, now);
  return Number(await redis.eval(startProviderScript, [
    redisKey(config, "assistant:emergency"), prepared.reservation, prepared.globalLeases, prepared.sessionLeases,
  ], [id, Math.floor(now.getTime() / 1000)])) === 1;
}

export async function refundUnstartedAssistantReservation(redis: RedisEval, config: AssistantProductionConfig, reservation: ProductionReservation, identity: string, session: string): Promise<boolean> {
  const prepared = keys(config, reservation.id, identity, session, new Date(`${reservation.day}T12:00:00Z`));
  return Number(await redis.eval(refundUnstartedScript, [
    prepared.reservation, prepared.daySpend, prepared.monthSpend, prepared.globalLeases, prepared.sessionLeases,
  ], [reservation.id])) === 1;
}

export async function settleAssistantReservation(redis: RedisEval, config: AssistantProductionConfig, reservation: ProductionReservation, identity: string, session: string, usage: { inputTokens: number; outputTokens: number }): Promise<boolean> {
  const actual = estimateMicrodollars(usage.inputTokens, usage.outputTokens, config.model === "gpt-6.1-sol" ? 2 : 1, config.model === "gpt-6.1-sol" ? 10 : 5);
  const prepared = keys(config, reservation.id, identity, session, new Date(`${reservation.day}T12:00:00Z`));
  return Number(await redis.eval(settleScript, [
    prepared.reservation, prepared.daySpend, prepared.monthSpend, prepared.globalLeases, prepared.sessionLeases,
  ], [reservation.id, actual, usage.inputTokens, usage.outputTokens])) === 1;
}

export async function retainUncertainAssistantReservation(redis: RedisEval, config: AssistantProductionConfig, reservation: ProductionReservation, identity: string, session: string): Promise<boolean> {
  const prepared = keys(config, reservation.id, identity, session, new Date(`${reservation.day}T12:00:00Z`));
  return Number(await redis.eval(uncertainScript, [prepared.reservation, prepared.globalLeases, prepared.sessionLeases], [reservation.id])) === 1;
}
