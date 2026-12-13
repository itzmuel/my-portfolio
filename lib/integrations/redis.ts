import "server-only";
import { Redis } from "@upstash/redis";
import type { RedisConfiguration } from "./redis-key";
import { redisKey } from "./redis-key";

export function contactRedis(config: RedisConfiguration): Redis {
  return new Redis({
    url: config.redisUrl,
    token: config.redisToken,
    retry: false,
    signal: () => AbortSignal.timeout(5_000),
  });
}

export { redisKey };
