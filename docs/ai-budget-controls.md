# Production Dual Edge AI controls

## Default and activation

Production assistant access is off unless both `ASSISTANT_ENABLED=true` and `ASSISTANT_PRODUCTION_ENABLED=true`. The application also requires a valid approved OpenAI model/key, Upstash Redis, a Turnstile site/secret key, configured hostnames/origins, and 32-character-or-longer `ASSISTANT_SESSION_SECRET` and `REQUEST_IDENTITY_SECRET`. Keep all credentials in the hosting provider's secret manager; do not copy production credentials to `.env.example` or commit them.

The session endpoint verifies the `assistant_session` Turnstile action, atomically claims the token digest for 10 minutes, then issues a random 30-minute `__Host-dual-edge-session` cookie. Redis stores only its HMAC digest and a pseudonymous client identity. Session records expire after 30 minutes. Conversations and job descriptions remain in browser memory and are not written to Redis.

## Budget ceilings

| Scope | Limit |
| --- | ---: |
| Global requests | 6/minute; 25/UTC day |
| Global concurrent provider calls | 2 |
| Prepared input | 300,000 UTF-8 bytes/UTC day |
| Estimated spend | $0.40/UTC day; $12/UTC month |
| Per pseudonymous client | 3/minute; 8/UTC day |
| Per session concurrent calls | 1 |
| Provider invocation | 20 seconds; no automatic retries |

Budgets use integer microdollars. Reservations are unique and stored under a UTC day/month. Settlement adjusts the original periods with actual provider token usage, including excess above the estimate. Unknown usage retains the estimate; it is not refunded. A refund is allowed only while Redis confirms the reservation is still in its pre-provider `reserved` state. Concurrency leases expire after 60 seconds and release only their own reservation; lease expiry never refunds cost. Redis quota, reservation, and session records have finite expiry. Global/per-client minute counters expire after 120 seconds, daily/input counters after 48 hours, monthly counters and reservation hashes after 40 days, and session records after 30 minutes. Emergency and token-claim keys are not permanent accounting records; token claims expire after 10 minutes.

These are application-side estimated cost controls, not provider billing guarantees. Check actual provider pricing and usage separately. Never test with production credentials or enable public requests before reviewing all Phase 10 factual and evaluation issues listed in the README.

## Emergency shutdown

The application has no public administrative endpoint. Using trusted Upstash administration tools, create this namespaced key with value exactly `enabled` to allow a configured production assistant to reserve a request:

```text
dual-edge:production:<INTEGRATIONS_NAMESPACE>:v1:assistant:emergency
```

The key is checked in the atomic reservation and again immediately before transitioning a reservation to provider-started. A missing key or any other value blocks requests. To shut down new work, delete the key or change its value away from `enabled`. Calls already marked started may still finish; do not assume the switch cancels an active OpenAI request. Do not expose the Redis token or key management to a browser.

## Validation boundary

The repository tests mock Redis/provider interactions and verify wrapper integration and state handling. No isolated Redis instance is available in this environment, so these tests do not prove Lua script execution or distributed atomicity. Do not activate production AI until the scripts have been exercised against a compatible isolated Redis service and the operational credentials and provider configuration have been independently verified.
