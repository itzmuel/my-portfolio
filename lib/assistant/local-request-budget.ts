const LOCAL_REQUESTS_PER_MINUTE = 120;
let windowMinute = -1;
let requestsInWindow = 0;

export function reserveLocalAssistantRequest(
  now = Date.now(),
): { allowed: true } | { allowed: false; retryAfterSeconds: number } {
  const minute = Math.floor(now / 60_000);
  if (minute !== windowMinute) {
    windowMinute = minute;
    requestsInWindow = 0;
  }
  if (requestsInWindow >= LOCAL_REQUESTS_PER_MINUTE) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil(((minute + 1) * 60_000 - now) / 1_000)),
    };
  }
  requestsInWindow += 1;
  return { allowed: true };
}
