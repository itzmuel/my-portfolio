import "server-only";
import { Redis } from "@upstash/redis";

export interface RedisConfiguration {
  redisUrl: string;
  redisToken: string;
  namespace: string;
}

export function contactRedis(config: RedisConfiguration): Redis {
  return new Redis({
    url: config.redisUrl,
    token: config.redisToken,
    retry: false,
    signal: () => AbortSignal.timeout(5_000),
  });
}

export function redisKey(config: RedisConfiguration, suffix: string): string {
  const environment = process.env.VERCEL_ENV === "production" ? "production"
    : process.env.VERCEL_ENV === "preview" ? "preview" : "development";
  return `dual-edge:${environment}:${config.namespace}:v1:${suffix}`;
}
