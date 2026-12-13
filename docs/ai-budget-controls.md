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
| Provider invocation | Up to 20 seconds; no automatic retries |

Budgets use integer microdollars. Reservations are unique and stored under their original UTC day/month. Redis server time is used for reservation validity and lease expiry. Starting a provider call atomically revalidates the session identity and expiry, rechecks the emergency switch and reservation, and renews its global and per-session lease for 90 seconds. Lease sorted-set keys expire after 180 seconds. A terminal provider response with missing usage retains the estimated spend but releases concurrency; a timeout, cancellation, or network error retains estimated spend and leaves concurrency protected until the lease expires. Neither kind of unknown usage is refunded. A refund is allowed only while Redis confirms the reservation is still in its pre-provider `reserved` state. Settlement uses the reservation's original UTC day/month, is idempotent, and refuses underflow. If a spend key or guard is missing or inconsistent, a persistent accounting-block key prevents all new reservations until an operator investigates. Redis quota, reservation, and session records have finite expiry. Global/per-client minute counters expire after 120 seconds, daily/input counters after 48 hours, monthly counters and reservation hashes after 40 days, daily accounting guards after 40 days, monthly guards after about 81 days, and session records after 30 minutes. Emergency and token-claim keys are not permanent accounting records; token claims expire after 10 minutes.

If `assistant:accounting:blocked` is set, keep the emergency switch disabled while investigating the day/month spend counters, their accounting guards, and outstanding reservation states in the same production namespace. Reconcile from trusted provider usage and reservation records; do not lower or recreate a spend counter based only on the block reason. Delete the accounting-block key through trusted Redis administration only after verifying the counters and guards are consistent. The block key intentionally has no expiry, so uncertainty cannot silently restore spending.

The route enforces a 50-second end-to-end deadline and reserves time for final Redis accounting; its Next.js `maxDuration` is 60 seconds. The provider timeout is dynamically bounded by the remaining request time and never exceeds 20 seconds.

These are application-side estimated cost controls, not provider billing guarantees. Check actual provider pricing and usage separately. Never test with production credentials or enable public requests before reviewing all Phase 10 factual and evaluation issues listed in the README.

## Emergency shutdown

The application has no public administrative endpoint. Using trusted Upstash administration tools, create this namespaced key with value exactly `enabled` to allow a configured production assistant to reserve a request:

```text
dual-edge:production:<INTEGRATIONS_NAMESPACE>:v1:assistant:emergency
```

The key is checked in the atomic reservation and again immediately before transitioning a reservation to provider-started. A missing key or any other value blocks requests. To shut down new work, delete the key or change its value away from `enabled`. Calls already marked started may still finish; do not assume the switch cancels an active OpenAI request. Do not expose the Redis token or key management to a browser.

## Real Redis integration tests

Run `npm run test:assistant:redis` on a machine with `redis-server` available on `PATH`. The runner starts a temporary, loopback-only Redis process on a dynamically selected non-default port with persistence disabled, assigns a random `assistant-test-*` namespace, runs real Lua integration tests, and terminates that isolated server. Tests scan/delete only keys matching their unique namespace; they never issue `FLUSHDB`/`FLUSHALL` and will not connect to a configured production Redis. If `redis-server` is missing, the command exits nonzero and explicitly reports that the tests were not run.

## Validation boundary

The standard `npm test` suite retains its mocked Redis/provider tests. The separate command above executes the production Lua scripts against an isolated real Redis process. No production service or paid provider is used by either suite. Do not activate production AI until the real Redis tests, operational credentials, provider configuration, and outstanding Phase 7/8 factual-grounding work are independently verified. Existing README factual-validation blockers remain open.
