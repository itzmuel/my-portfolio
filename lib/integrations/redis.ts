import "server-only";
import { Redis } from "@upstash/redis";
import type { ContactConfig } from "./config";

export function contactRedis(config: ContactConfig): Redis {
  return new Redis({
    url: config.redisUrl,
    token: config.redisToken,
    retry: false,
    signal: () => AbortSignal.timeout(5_000),
  });
}

export function redisKey(config: ContactConfig, suffix: string): string {
  const environment = process.env.VERCEL_ENV === "production" ? "production"
    : process.env.VERCEL_ENV === "preview" ? "preview" : "development";
  return `dual-edge:${environment}:${config.namespace}:v1:${suffix}`;
}
