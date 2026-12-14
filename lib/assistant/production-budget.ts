import { randomUUID } from "node:crypto";
import type { AssistantProductionConfig } from "./production-config";
import { redisKey } from "../integrations/redis-key.ts";

export const ASSISTANT_PRODUCTION_LIMITS = {
  requestsPerMinute: 6,
  requestsPerDay: 25,
  concurrentRequests: 2,
  inputBytesPerDay: 300_000,
  inputTokensPerRequest: 4_000,
  outputTokensPerRequest: 500,
  tokensPerDay: 50_000,
  clientRequestsPerMinute: 3,
  clientRequestsPerDay: 8,
  sessionRequestsPerMinute: 3,
  sessionRequestsPerDay: 10,
  sessionTokensPerDay: 5_000,
  reservationLeaseSeconds: 60,
  providerLeaseSeconds: 90,
  concurrencyKeyTtlSeconds: 180,
} as const;

export type AssistantProductionLimits = {
  -readonly [Key in keyof typeof ASSISTANT_PRODUCTION_LIMITS]: number;
};

export function getAssistantProductionLimits(env: NodeJS.ProcessEnv = process.env): AssistantProductionLimits {
  const names: Record<keyof AssistantProductionLimits, string> = {
    requestsPerMinute: "AI_GLOBAL_REQUESTS_PER_MINUTE",
    requestsPerDay: "AI_GLOBAL_REQUESTS_PER_DAY",
    concurrentRequests: "AI_GLOBAL_CONCURRENT_REQUESTS",
    inputBytesPerDay: "AI_GLOBAL_DAILY_INPUT_BYTES",
    inputTokensPerRequest: "AI_MAX_INPUT_TOKENS",
    outputTokensPerRequest: "AI_MAX_OUTPUT_TOKENS",
    tokensPerDay: "AI_GLOBAL_DAILY_TOKEN_BUDGET",
    clientRequestsPerMinute: "AI_CLIENT_REQUESTS_PER_MINUTE",
    clientRequestsPerDay: "AI_CLIENT_REQUESTS_PER_DAY",
    sessionRequestsPerMinute: "AI_SESSION_REQUESTS_PER_MINUTE",
    sessionRequestsPerDay: "AI_SESSION_REQUESTS_PER_DAY",
    sessionTokensPerDay: "AI_SESSION_DAILY_TOKEN_BUDGET",
    reservationLeaseSeconds: "AI_RESERVATION_LEASE_SECONDS",
    providerLeaseSeconds: "AI_PROVIDER_LEASE_SECONDS",
    concurrencyKeyTtlSeconds: "AI_CONCURRENCY_KEY_TTL_SECONDS",
  };
  const limits = {} as AssistantProductionLimits;
  for (const key of Object.keys(ASSISTANT_PRODUCTION_LIMITS) as (keyof AssistantProductionLimits)[]) {
    const raw = env[names[key]];
    const value = raw === undefined || raw === "" ? ASSISTANT_PRODUCTION_LIMITS[key] : Number(raw);
    if (!Number.isSafeInteger(value) || value <= 0 || value > ASSISTANT_PRODUCTION_LIMITS[key]) {
      throw new Error(`Invalid or unsafe assistant quota configuration: ${names[key]}.`);
    }
    limits[key] = value;
  }
  if (limits.providerLeaseSeconds <= limits.reservationLeaseSeconds ||
      limits.concurrencyKeyTtlSeconds <= limits.providerLeaseSeconds) {
    throw new Error("Assistant concurrency lease TTLs are inconsistent.");
  }
  return limits;
}

export interface RedisEval {
  eval(script: string, keys: string[], args: (string | number)[]): Promise<unknown>;
}

export interface ProductionReservation {
  id: string;
  inputBytes: number;
  inputTokens: number;
  maxOutputTokens: number;
  reservedTokens: number;
  day: string;
}

export const reserveScript = `
if redis.call('GET', KEYS[2]) ~= ARGV[1] or redis.call('TTL', KEYS[2]) <= 0 then return {'invalid_session', 0} end
if redis.call('GET', KEYS[1]) ~= 'enabled' then return {'disabled', 0} end
if redis.call('EXISTS', KEYS[13]) == 1 then return {'accounting_blocked', 0} end
if redis.call('EXISTS', KEYS[14]) == 1 and redis.call('EXISTS', KEYS[5]) == 0 then
  redis.call('SET', KEYS[13], 'unexpected_missing_global_token_counter')
  return {'accounting_blocked', 0}
end
if redis.call('EXISTS', KEYS[15]) == 1 and redis.call('EXISTS', KEYS[10]) == 0 then
  redis.call('SET', KEYS[13], 'unexpected_missing_session_token_counter')
  return {'accounting_blocked', 0}
end
if redis.call('EXISTS', KEYS[18]) == 1 and redis.call('EXISTS', KEYS[17]) == 0 then
  redis.call('SET', KEYS[13], 'unexpected_missing_input_byte_counter')
  return {'accounting_blocked', 0}
end
local time = redis.call('TIME')
local now = tonumber(time[1])
redis.call('ZREMRANGEBYSCORE', KEYS[8], '-inf', now)
redis.call('ZREMRANGEBYSCORE', KEYS[9], '-inf', now)
local inputTokens = tonumber(ARGV[9])
local outputTokens = tonumber(ARGV[10])
local reserved = inputTokens + outputTokens
if inputTokens > tonumber(ARGV[4]) or outputTokens > tonumber(ARGV[5]) then return {'token_limit', 60} end
if tonumber(redis.call('GET', KEYS[3]) or '0') >= tonumber(ARGV[2]) then return {'global_minute', 60 - (now % 60)} end
if tonumber(redis.call('GET', KEYS[4]) or '0') >= tonumber(ARGV[3]) then return {'global_day', 86400} end
if tonumber(redis.call('GET', KEYS[6]) or '0') >= tonumber(ARGV[6]) then return {'client_minute', 60 - (now % 60)} end
if tonumber(redis.call('GET', KEYS[7]) or '0') >= tonumber(ARGV[7]) then return {'client_day', 86400} end
if tonumber(redis.call('GET', KEYS[11]) or '0') >= tonumber(ARGV[15]) then return {'session_minute', 60 - (now % 60)} end
if tonumber(redis.call('GET', KEYS[12]) or '0') >= tonumber(ARGV[16]) then return {'session_day', 86400} end
if tonumber(redis.call('GET', KEYS[5]) or '0') + reserved > tonumber(ARGV[18]) then return {'token_budget', 86400} end
if tonumber(redis.call('GET', KEYS[10]) or '0') + reserved > tonumber(ARGV[17]) then return {'session_token_budget', 86400} end
if tonumber(redis.call('GET', KEYS[17]) or '0') + tonumber(ARGV[20]) > tonumber(ARGV[21]) then return {'input_day', 86400} end
if redis.call('ZCARD', KEYS[8]) >= tonumber(ARGV[8]) then return {'global_concurrency', 5} end
if redis.call('ZCARD', KEYS[9]) >= 1 then return {'session_concurrency', 5} end
local function increment(key, ttl)
  local value = redis.call('INCRBY', key, 1)
  if value == 1 then redis.call('EXPIRE', key, ttl) end
end
increment(KEYS[3], 120)
increment(KEYS[4], 172800)
increment(KEYS[6], 120)
increment(KEYS[7], 172800)
increment(KEYS[11], 120)
increment(KEYS[12], 172800)
redis.call('INCRBY', KEYS[5], reserved)
if redis.call('TTL', KEYS[5]) < 0 then redis.call('EXPIRE', KEYS[5], 172800) end
redis.call('INCRBY', KEYS[10], reserved)
if redis.call('TTL', KEYS[10]) < 0 then redis.call('EXPIRE', KEYS[10], 172800) end
redis.call('INCRBY', KEYS[17], tonumber(ARGV[20]))
if redis.call('TTL', KEYS[17]) < 0 then redis.call('EXPIRE', KEYS[17], 172800) end
redis.call('SET', KEYS[14], '1', 'NX', 'EX', 3456000)
redis.call('SET', KEYS[15], '1', 'NX', 'EX', 3456000)
redis.call('SET', KEYS[18], '1', 'NX', 'EX', 3456000)
local expires = now + tonumber(ARGV[11])
redis.call('ZADD', KEYS[8], expires, ARGV[12])
redis.call('ZADD', KEYS[9], expires, ARGV[12])
redis.call('EXPIRE', KEYS[8], tonumber(ARGV[13]))
redis.call('EXPIRE', KEYS[9], tonumber(ARGV[13]))
redis.call('HSET', KEYS[16], 'id', ARGV[12], 'state', 'reserved', 'reservedTokens', reserved,
  'inputTokens', inputTokens, 'maxOutputTokens', outputTokens, 'identity', ARGV[1],
  'session', ARGV[19], 'day', ARGV[14], 'inputBytes', ARGV[20])
redis.call('EXPIRE', KEYS[16], 3456000)
return {'reserved', expires, ARGV[14]}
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
if redis.call('HGET', KEYS[1], 'state') ~= ARGV[2] then return 0 end
if redis.call('HGET', KEYS[1], 'identity') ~= ARGV[3] or redis.call('HGET', KEYS[1], 'session') ~= ARGV[4] then return 0 end
local amount = tonumber(redis.call('HGET', KEYS[1], 'reservedTokens') or '-1')
local inputBytes = tonumber(redis.call('HGET', KEYS[1], 'inputBytes') or '-1')
if amount < 0 or inputBytes < 0 or redis.call('EXISTS', KEYS[2]) == 0 or redis.call('EXISTS', KEYS[3]) == 0 or
   redis.call('EXISTS', KEYS[4]) == 0 or redis.call('EXISTS', KEYS[5]) == 0 or
   redis.call('EXISTS', KEYS[9]) == 0 or redis.call('EXISTS', KEYS[10]) == 0 or
   tonumber(redis.call('GET', KEYS[2]) or '-1') < amount or tonumber(redis.call('GET', KEYS[3]) or '-1') < amount or
   tonumber(redis.call('GET', KEYS[9]) or '-1') < inputBytes then
  redis.call('SET', KEYS[6], 'refund_token_accounting_missing')
  return -1
end
redis.call('DECRBY', KEYS[2], amount)
redis.call('DECRBY', KEYS[3], amount)
redis.call('DECRBY', KEYS[9], inputBytes)
redis.call('HSET', KEYS[1], 'state', 'refunded')
redis.call('ZREM', KEYS[7], ARGV[1])
redis.call('ZREM', KEYS[8], ARGV[1])
return 1
`;

export const settleScript = `
if redis.call('HGET', KEYS[1], 'id') ~= ARGV[1] or redis.call('HGET', KEYS[1], 'state') ~= 'started' then return 0 end
if redis.call('HGET', KEYS[1], 'identity') ~= ARGV[4] or redis.call('HGET', KEYS[1], 'session') ~= ARGV[5] then return 0 end
local reserved = tonumber(redis.call('HGET', KEYS[1], 'reservedTokens') or '-1')
local actualInput = tonumber(ARGV[2])
local actualOutput = tonumber(ARGV[3])
local actual = actualInput + actualOutput
local inputBytes = tonumber(redis.call('HGET', KEYS[1], 'inputBytes') or '-1')
if reserved < 0 or inputBytes < 0 or actualInput < 0 or actualOutput < 0 or redis.call('EXISTS', KEYS[2]) == 0 or
   redis.call('EXISTS', KEYS[3]) == 0 or redis.call('EXISTS', KEYS[4]) == 0 or redis.call('EXISTS', KEYS[5]) == 0 or
   redis.call('EXISTS', KEYS[9]) == 0 or redis.call('EXISTS', KEYS[10]) == 0 then
  redis.call('SET', KEYS[6], 'settlement_token_accounting_missing')
  return -1
end
if tonumber(redis.call('GET', KEYS[2]) or '-1') < reserved or tonumber(redis.call('GET', KEYS[3]) or '-1') < reserved or
   tonumber(redis.call('GET', KEYS[9]) or '-1') < inputBytes then
  redis.call('SET', KEYS[6], 'settlement_token_underflow')
  return -1
end
if actual < reserved then
  redis.call('DECRBY', KEYS[2], reserved - actual)
  redis.call('DECRBY', KEYS[3], reserved - actual)
elseif actual > reserved then
  redis.call('INCRBY', KEYS[2], actual - reserved)
  redis.call('INCRBY', KEYS[3], actual - reserved)
end
redis.call('HSET', KEYS[1], 'state', 'settled', 'actualTokens', actual,
  'actualInputTokens', actualInput, 'actualOutputTokens', actualOutput)
redis.call('ZREM', KEYS[7], ARGV[1])
redis.call('ZREM', KEYS[8], ARGV[1])
return 1
`;

export const uncertainScript = `
if redis.call('HGET', KEYS[1], 'id') ~= ARGV[1] then return 0 end
if redis.call('HGET', KEYS[1], 'state') ~= 'started' then return 0 end
if redis.call('HGET', KEYS[1], 'identity') ~= ARGV[2] or redis.call('HGET', KEYS[1], 'session') ~= ARGV[3] then return 0 end
redis.call('HSET', KEYS[1], 'state', 'uncertain')
return 1
`;

export const terminalUnknownUsageScript = `
if redis.call('HGET', KEYS[1], 'id') ~= ARGV[1] or redis.call('HGET', KEYS[1], 'state') ~= 'started' then return 0 end
if redis.call('HGET', KEYS[1], 'identity') ~= ARGV[2] or redis.call('HGET', KEYS[1], 'session') ~= ARGV[3] then return 0 end
redis.call('HSET', KEYS[1], 'state', 'terminal_unknown')
redis.call('ZREM', KEYS[2], ARGV[1])
redis.call('ZREM', KEYS[3], ARGV[1])
return 1
`;

export const acquireProviderCircuitScript = `
local generationValue = redis.call('GET', KEYS[3])
if not generationValue then
  local previous = tonumber(redis.call('HGET', KEYS[1], 'generation') or '0')
  generationValue = tostring(previous + 1)
  redis.call('SET', KEYS[3], generationValue)
  if redis.call('EXISTS', KEYS[1]) == 1 then
    redis.call('HSET', KEYS[1], 'generation', generationValue)
  end
end
local generation = tonumber(generationValue)
if redis.call('EXISTS', KEYS[1]) == 0 then
  generation = redis.call('INCR', KEYS[3])
  redis.call('HSET', KEYS[1], 'openUntil', 0, 'generation', generation, 'failures', 0)
  redis.call('EXPIRE', KEYS[1], 86400)
else
  local stateGeneration = tonumber(redis.call('HGET', KEYS[1], 'generation') or '0')
  if stateGeneration > generation then
    generation = stateGeneration + 1
    redis.call('SET', KEYS[3], generation)
    redis.call('HSET', KEYS[1], 'generation', generation)
  elseif stateGeneration ~= generation then
    redis.call('HSET', KEYS[1], 'generation', generation)
  end
end
local time = redis.call('TIME')
local now = tonumber(time[1])
local openUntil = tonumber(redis.call('HGET', KEYS[1], 'openUntil') or '0')
if openUntil > now then return {'open', openUntil - now, generation} end
if openUntil > 0 then
  if redis.call('SET', KEYS[2], ARGV[1], 'NX', 'EX', tonumber(ARGV[2])) then
    return {'probe', 0, generation, ARGV[1]}
  end
  return {'open', math.max(1, tonumber(redis.call('TTL', KEYS[2]) or '1')), generation}
end
return {'allowed', 0, generation, ARGV[1]}
`;

export const recordProviderCircuitSuccessScript = `
if redis.call('EXISTS', KEYS[1]) == 0 then return 0 end
local generation = tonumber(redis.call('GET', KEYS[3]) or '-1')
if generation ~= tonumber(ARGV[1]) or redis.call('EXISTS', KEYS[4]) == 1 then return 0 end
local openUntil = tonumber(redis.call('HGET', KEYS[1], 'openUntil') or '0')
local probe = ARGV[3] == '1'
if probe then
  local time = redis.call('TIME')
  if redis.call('GET', KEYS[2]) ~= ARGV[2] or openUntil == 0 or openUntil > tonumber(time[1]) then return 0 end
elseif openUntil > 0 or redis.call('EXISTS', KEYS[2]) == 1 then
  return 0
end
if not redis.call('SET', KEYS[4], 'success', 'NX', 'EX', 86400) then return 0 end
if probe then
  generation = redis.call('INCR', KEYS[3])
  redis.call('HSET', KEYS[1], 'openUntil', 0, 'generation', generation, 'failures', 0)
  redis.call('DEL', KEYS[2])
else
  redis.call('HSET', KEYS[1], 'failures', 0)
end
redis.call('EXPIRE', KEYS[1], 86400)
return 1
`;

export const releaseProviderCircuitPermitScript = `
if redis.call('EXISTS', KEYS[1]) == 0 then return 0 end
local generation = tonumber(redis.call('GET', KEYS[3]) or '-1')
if generation ~= tonumber(ARGV[1]) or redis.call('EXISTS', KEYS[4]) == 1 then return 0 end
local probe = ARGV[3] == '1'
if probe then
  local time = redis.call('TIME')
  local openUntil = tonumber(redis.call('HGET', KEYS[1], 'openUntil') or '0')
  if redis.call('GET', KEYS[2]) ~= ARGV[2] or openUntil == 0 or openUntil > tonumber(time[1]) then return 0 end
elseif tonumber(redis.call('HGET', KEYS[1], 'openUntil') or '0') > 0 or redis.call('EXISTS', KEYS[2]) == 1 then
  return 0
end
if not redis.call('SET', KEYS[4], 'released', 'NX', 'EX', 86400) then return 0 end
if probe then redis.call('DEL', KEYS[2]) end
return 1
`;

export const recordProviderCircuitFailureScript = `
if redis.call('EXISTS', KEYS[1]) == 0 then return 0 end
local generation = tonumber(redis.call('GET', KEYS[3]) or '-1')
if generation ~= tonumber(ARGV[2]) or redis.call('EXISTS', KEYS[4]) == 1 then return 0 end
local probe = ARGV[3] == '1'
local openUntil = tonumber(redis.call('HGET', KEYS[1], 'openUntil') or '0')
if probe then
  local time = redis.call('TIME')
  if redis.call('GET', KEYS[2]) ~= ARGV[1] or openUntil == 0 or openUntil > tonumber(time[1]) then return 0 end
elseif openUntil > 0 or redis.call('EXISTS', KEYS[2]) == 1 then
  return 0
end
if not redis.call('SET', KEYS[4], 'failure', 'NX', 'EX', 86400) then return 0 end
local failures = redis.call('HINCRBY', KEYS[1], 'failures', 1)
local cooldown = 0
if ARGV[4] == 'rate_limited' then
  cooldown = math.min(tonumber(ARGV[9]), tonumber(ARGV[6]))
elseif ARGV[4] == 'authentication' or ARGV[4] == 'access' or ARGV[4] == 'model_unavailable' then
  cooldown = tonumber(ARGV[8])
elseif probe or failures >= tonumber(ARGV[5]) then
  local exponent = math.min(failures - tonumber(ARGV[5]), 8)
  cooldown = math.min(tonumber(ARGV[6]), tonumber(ARGV[7]) * (2 ^ exponent))
end
if cooldown > 0 then
  local time = redis.call('TIME')
  local now = tonumber(time[1])
  generation = redis.call('INCR', KEYS[3])
  redis.call('HSET', KEYS[1], 'openUntil', now + cooldown, 'generation', generation)
  if probe then redis.call('DEL', KEYS[2]) end
end
redis.call('EXPIRE', KEYS[1], 86400)
return 1
`;

function keys(config: AssistantProductionConfig, id: string, identity: string, session: string, now: Date) {
  const day = now.toISOString().slice(0, 10);
  const minute = Math.floor(now.getTime() / 60_000);
  const prefix = (value: string) => redisKey(config, value);
  return {
    day,
    reserve: [
      prefix("assistant:emergency"),
      prefix(`assistant:session:${session}`),
      prefix(`assistant:quota:global:minute:${minute}`),
      prefix(`assistant:quota:global:day:${day}`),
      prefix(`assistant:tokens:day:${day}`),
      prefix(`assistant:quota:client:minute:${identity}:${minute}`),
      prefix(`assistant:quota:client:day:${identity}:${day}`),
      prefix("assistant:leases:global"),
      prefix(`assistant:leases:session:${session}`),
      prefix(`assistant:tokens:session:${session}:${day}`),
      prefix(`assistant:quota:session:minute:${session}:${minute}`),
      prefix(`assistant:quota:session:day:${session}:${day}`),
      prefix("assistant:accounting:blocked"),
      prefix(`assistant:accounting:guard:tokens:day:${day}`),
      prefix(`assistant:accounting:guard:tokens:session:${session}:${day}`),
      prefix(`assistant:reservation:${id}`),
      prefix(`assistant:input:day:${day}`),
      prefix(`assistant:accounting:guard:input:day:${day}`),
    ],
    globalLeases: prefix("assistant:leases:global"),
    sessionLeases: prefix(`assistant:leases:session:${session}`),
    reservation: prefix(`assistant:reservation:${id}`),
  };
}

export interface ProviderCircuitPermit {
  generation: number;
  token: string;
  probe: boolean;
}

export const PROVIDER_CIRCUIT_PROBE_LEASE_SECONDS = 30;

export async function acquireAssistantProviderPermit(
  redis: RedisEval,
  config: AssistantProductionConfig,
): Promise<{ allowed: true; permit: ProviderCircuitPermit } | { allowed: false; retryAfter: number }> {
  const token = randomUUID();
  const reply = await redis.eval(acquireProviderCircuitScript, [
    redisKey(config, "assistant:circuit:groq"),
    redisKey(config, "assistant:circuit:groq:probe"),
    redisKey(config, "assistant:circuit:groq:generation"),
  ], [token, PROVIDER_CIRCUIT_PROBE_LEASE_SECONDS]);
  if (!Array.isArray(reply) || typeof reply[0] !== "string") {
    throw new Error("Invalid assistant circuit-breaker response.");
  }
  const generation = Number(reply[2]);
  if (!Number.isSafeInteger(generation) || generation < 0) {
    throw new Error("Invalid assistant circuit-breaker generation.");
  }
  if (reply[0] === "open") {
    return { allowed: false, retryAfter: Math.max(1, Number(reply[1]) || 1) };
  }
  if (reply[0] !== "allowed" && reply[0] !== "probe") {
    throw new Error("Invalid assistant circuit-breaker state.");
  }
  return {
    allowed: true,
    permit: {
      generation,
      token: typeof reply[3] === "string" ? reply[3] : token,
      probe: reply[0] === "probe",
    },
  };
}

function providerCircuitKeys(config: AssistantProductionConfig, permit: ProviderCircuitPermit) {
  return [
    redisKey(config, "assistant:circuit:groq"),
    redisKey(config, "assistant:circuit:groq:probe"),
    redisKey(config, "assistant:circuit:groq:generation"),
    redisKey(config, `assistant:circuit:groq:permit:${permit.token}`),
  ];
}

export async function recordAssistantProviderSuccess(
  redis: RedisEval,
  config: AssistantProductionConfig,
  permit: ProviderCircuitPermit,
): Promise<boolean> {
  return Number(await redis.eval(recordProviderCircuitSuccessScript, providerCircuitKeys(config, permit), [
    permit.generation, permit.token, permit.probe ? 1 : 0,
  ])) === 1;
}

export async function releaseAssistantProviderPermit(
  redis: RedisEval,
  config: AssistantProductionConfig,
  permit: ProviderCircuitPermit,
): Promise<boolean> {
  return Number(await redis.eval(releaseProviderCircuitPermitScript, providerCircuitKeys(config, permit), [
    permit.generation, permit.token, permit.probe ? 1 : 0,
  ])) === 1;
}

export async function recordAssistantProviderFailure(
  redis: RedisEval,
  config: AssistantProductionConfig,
  permit: ProviderCircuitPermit,
  failure: {
    category: string;
    retryAfterSeconds?: number;
  },
): Promise<boolean> {
  const retryAfter = Math.max(1, Math.min(3_600, Math.ceil(failure.retryAfterSeconds ?? 60)));
  return Number(await redis.eval(recordProviderCircuitFailureScript, providerCircuitKeys(config, permit), [
    permit.token, permit.generation, permit.probe ? 1 : 0,
    failure.category, 3, 3_600, 30, 300, retryAfter,
  ])) === 1;
}

function limitsFor(config: AssistantProductionConfig): AssistantProductionLimits {
  return config.limits ?? ASSISTANT_PRODUCTION_LIMITS;
}

export async function reserveProductionAssistantBudget(
  redis: RedisEval,
  config: AssistantProductionConfig,
  input: { identity: string; session: string; inputBytes: number; inputTokens: number; maxOutputTokens: number; now?: Date },
): Promise<{ ok: true; reservation: ProductionReservation } | { ok: false; reason: string; retryAfter: number }> {
  if (!Number.isSafeInteger(input.inputBytes) || input.inputBytes < 0 ||
      !Number.isSafeInteger(input.inputTokens) || input.inputTokens < 0 ||
      !Number.isSafeInteger(input.maxOutputTokens) || input.maxOutputTokens < 0) {
    throw new Error("Invalid assistant token reservation.");
  }
  const limits = limitsFor(config);
  const now = input.now ?? new Date();
  const id = randomUUID();
  const prepared = keys(config, id, input.identity, input.session, now);
  const reply = await redis.eval(reserveScript, prepared.reserve, [
    input.identity,
    limits.requestsPerMinute,
    limits.requestsPerDay,
    limits.inputTokensPerRequest,
    limits.outputTokensPerRequest,
    limits.clientRequestsPerMinute,
    limits.clientRequestsPerDay,
    limits.concurrentRequests,
    input.inputTokens,
    input.maxOutputTokens,
    limits.reservationLeaseSeconds,
    id,
    limits.concurrencyKeyTtlSeconds,
    prepared.day,
    limits.sessionRequestsPerMinute,
    limits.sessionRequestsPerDay,
    limits.sessionTokensPerDay,
    limits.tokensPerDay,
    input.session,
    input.inputBytes,
    limits.inputBytesPerDay,
  ]);
  if (!Array.isArray(reply) || typeof reply[0] !== "string") throw new Error("Invalid reservation response.");
  if (reply[0] !== "reserved") return { ok: false, reason: reply[0], retryAfter: Number(reply[1]) || 60 };
  const day = typeof reply[2] === "string" ? reply[2] : prepared.day;
  return {
    ok: true,
    reservation: {
      id,
      inputBytes: input.inputBytes,
      inputTokens: input.inputTokens,
      maxOutputTokens: input.maxOutputTokens,
      reservedTokens: input.inputTokens + input.maxOutputTokens,
      day,
    },
  };
}

export type ProviderStartResult = "started" | "disabled" | "accounting_blocked" | "invalid_session" | "invalid_reservation" | "expired" | "duplicate";

export async function markAssistantProviderStarted(
  redis: RedisEval,
  config: AssistantProductionConfig,
  identity: string,
  session: string,
  id: string,
): Promise<ProviderStartResult> {
  const prepared = keys(config, id, identity, session, new Date());
  const reply = await redis.eval(startProviderScript, [
    redisKey(config, "assistant:emergency"),
    redisKey(config, `assistant:session:${session}`),
    prepared.reservation,
    prepared.globalLeases,
    prepared.sessionLeases,
    redisKey(config, "assistant:accounting:blocked"),
  ], [id, identity, session, limitsFor(config).providerLeaseSeconds, limitsFor(config).concurrencyKeyTtlSeconds]);
  if (!Array.isArray(reply) || typeof reply[0] !== "string") throw new Error("Invalid provider-start response.");
  const result = reply[0] as ProviderStartResult;
  if (!["started", "disabled", "accounting_blocked", "invalid_session", "invalid_reservation", "expired", "duplicate"].includes(result)) {
    throw new Error("Invalid provider-start response.");
  }
  return result;
}

async function refundAssistantReservation(
  redis: RedisEval,
  config: AssistantProductionConfig,
  reservation: ProductionReservation,
  identity: string,
  session: string,
  state: "reserved" | "started",
): Promise<boolean> {
  const prepared = keys(config, reservation.id, "", session, new Date(`${reservation.day}T12:00:00Z`));
  return Number(await redis.eval(refundUnstartedScript, [
    prepared.reservation,
    redisKey(config, `assistant:tokens:day:${reservation.day}`),
    redisKey(config, `assistant:tokens:session:${session}:${reservation.day}`),
    redisKey(config, `assistant:accounting:guard:tokens:day:${reservation.day}`),
    redisKey(config, `assistant:accounting:guard:tokens:session:${session}:${reservation.day}`),
    redisKey(config, "assistant:accounting:blocked"),
    prepared.globalLeases,
    prepared.sessionLeases,
    redisKey(config, `assistant:input:day:${reservation.day}`),
    redisKey(config, `assistant:accounting:guard:input:day:${reservation.day}`),
  ], [reservation.id, state, identity, session])) === 1;
}

export function refundUnstartedAssistantReservation(redis: RedisEval, config: AssistantProductionConfig, reservation: ProductionReservation, identity: string, session: string): Promise<boolean> {
  return refundAssistantReservation(redis, config, reservation, identity, session, "reserved");
}

export function refundConfirmedUninvokedAssistantReservation(redis: RedisEval, config: AssistantProductionConfig, reservation: ProductionReservation, identity: string, session: string): Promise<boolean> {
  return refundAssistantReservation(redis, config, reservation, identity, session, "started");
}

export async function settleAssistantReservation(
  redis: RedisEval,
  config: AssistantProductionConfig,
  reservation: ProductionReservation,
  identity: string,
  session: string,
  usage: { inputTokens: number; outputTokens: number },
): Promise<boolean> {
  if (![usage.inputTokens, usage.outputTokens].every((value) => Number.isSafeInteger(value) && value >= 0)) {
    throw new Error("Invalid assistant usage data.");
  }
  const prepared = keys(config, reservation.id, identity, session, new Date(`${reservation.day}T12:00:00Z`));
  return Number(await redis.eval(settleScript, [
    prepared.reservation,
    redisKey(config, `assistant:tokens:day:${reservation.day}`),
    redisKey(config, `assistant:tokens:session:${session}:${reservation.day}`),
    redisKey(config, `assistant:accounting:guard:tokens:day:${reservation.day}`),
    redisKey(config, `assistant:accounting:guard:tokens:session:${session}:${reservation.day}`),
    redisKey(config, "assistant:accounting:blocked"),
    prepared.globalLeases,
    prepared.sessionLeases,
    redisKey(config, `assistant:input:day:${reservation.day}`),
    redisKey(config, `assistant:accounting:guard:input:day:${reservation.day}`),
  ], [reservation.id, usage.inputTokens, usage.outputTokens, identity, session])) === 1;
}

export async function retainUncertainAssistantReservation(redis: RedisEval, config: AssistantProductionConfig, reservation: ProductionReservation, identity: string, session: string): Promise<boolean> {
  const prepared = keys(config, reservation.id, identity, session, new Date(`${reservation.day}T12:00:00Z`));
  return Number(await redis.eval(uncertainScript, [prepared.reservation], [reservation.id, identity, session])) === 1;
}

export async function retainTerminalUnknownAssistantUsage(redis: RedisEval, config: AssistantProductionConfig, reservation: ProductionReservation, identity: string, session: string): Promise<boolean> {
  const prepared = keys(config, reservation.id, identity, session, new Date(`${reservation.day}T12:00:00Z`));
  return Number(await redis.eval(terminalUnknownUsageScript,
    [prepared.reservation, prepared.globalLeases, prepared.sessionLeases], [reservation.id, identity, session])) === 1;
}
