export interface RedisConfiguration {
  redisUrl: string;
  redisToken: string;
  namespace: string;
}

export function redisKey(config: RedisConfiguration, suffix: string): string {
  const environment = process.env.VERCEL_ENV === "production" ? "production"
    : process.env.VERCEL_ENV === "preview" ? "preview"
      : process.env.NODE_ENV === "production" ? "production" : "development";
  return `dual-edge:${environment}:${config.namespace}:v1:${suffix}`;
}
