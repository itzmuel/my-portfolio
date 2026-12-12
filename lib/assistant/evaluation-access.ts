import { timingSafeEqual } from "node:crypto";

const WINDOW_MS = 60_000;
const MAX_ESTIMATES = 6;
export const EVALUATION_REQUEST_BYTES = 48_000;

let windowStart = 0;
let requests = 0;

export function authorizeEvaluationEstimate(
  token: string | null,
  env: NodeJS.ProcessEnv = process.env,
): boolean {
  const expected = env.ASSISTANT_EVALUATION_SECRET;
  if (env.NODE_ENV !== "development" || env.ASSISTANT_EVALUATION_ENABLED !== "true" ||
      !expected || expected.length < 32 || !token) return false;
  const receivedBytes = Buffer.from(token);
  const expectedBytes = Buffer.from(expected);
  return receivedBytes.length === expectedBytes.length && timingSafeEqual(receivedBytes, expectedBytes);
}

export function reserveEvaluationEstimate(now = Date.now()): number | null {
  if (now < windowStart || now >= windowStart + WINDOW_MS) {
    windowStart = now;
    requests = 0;
  }
  if (requests >= MAX_ESTIMATES) return Math.max(1, Math.ceil((windowStart + WINDOW_MS - now) / 1_000));
  requests += 1;
  return null;
}
