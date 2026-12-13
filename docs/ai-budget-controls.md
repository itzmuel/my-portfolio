# Production assistant quotas and operations

## Status and activation

Production generative inference is intentionally disabled. No Groq account, free-plan eligibility, privacy configuration or model has been verified. Keep `AI_EXTERNAL_ENABLED=false`, the verification/approval flags false, and provider credentials/model unset until owner review is complete. `ASSISTANT_ENABLED` and `ASSISTANT_PRODUCTION_ENABLED` must also both be explicitly enabled; none of these switches alone activates inference.

The production config additionally requires Groq as the primary provider, a one-attempt local fallback policy, an exact model match in `GROQ_MODEL` and `AI_ALLOWED_MODELS`, an API key, Upstash Redis, Turnstile, HTTPS origins, allowed hostnames and 32-character-or-longer `ASSISTANT_SESSION_SECRET` and `REQUEST_IDENTITY_SECRET`. Ollama and other configured external providers are rejected in production. Keep all secrets in the hosting provider's secret manager.

The owner must verify account eligibility and quotas, absence of billable overage/fallback, current provider privacy/retention terms, model availability and all security/evaluation acceptance criteria before enabling any production provider. Re-run `npm audit --omit=dev` and `npm audit` after dependency changes; resolve or explicitly mitigate every production-exploitable advisory before activation. A "free tier" label is not proof of zero cost.

## Upper-bound quotas

Values may be lowered through environment variables, never increased beyond code defaults.

| Scope | Upper bound |
| --- | ---: |
| Global requests | 6/minute; 25/UTC day |
| Pseudonymous client requests | 3/minute; 8/UTC day |
| Session requests | 3/minute; 10/UTC day |
| Global concurrent provider calls | 2 |
| Concurrent provider calls per session | 1 |
| Prepared input | 300,000 UTF-8 bytes/UTC day |
| Estimated input tokens | 4,000/request |
| Output tokens | 500/request |
| Global token allowance | 50,000 reserved/actual tokens/UTC day |
| Session token allowance | 5,000 reserved/actual tokens/UTC day |
| Provider | 8-second timeout; one attempt; no automatic retry |

Production configuration variables are listed in `.env.example`. The token allowance is accounting for free-plan quotas, not a financial guarantee. Input tokens are conservatively estimated from the exact serialized provider request body's UTF-8 byte length plus a fixed margin. The output cap reserved in Redis is the exact cap passed to the provider, including any lower configured cap. Provider-reported input/output usage replaces the reservation when available; exposed reasoning tokens are included in output usage. Unknown usage retains the maximum reservation.

## Redis reservation behavior and retention

The server validates the host-only `__Host-dual-edge-session` credential against an HMAC-digested Redis record and its pseudonymous client identity. Turnstile verification is required only for production session creation; the `assistant_session` action is replay-protected. Session records expire after 30 minutes. Raw questions, conversation history, job descriptions and résumé files are not stored in Redis.

Lua scripts reserve global/client/session request counters, prepared input bytes, estimated token budgets, and unique concurrency leases atomically. Reservation IDs are unique. Day-based quota keys are selected using the application server's UTC date; Redis `TIME` governs lease validity and provider-start transitions. Settlement/refund uses the reservation's original UTC day. Provider start revalidates the session and identity, emergency switch, reservation state, and lease expiry before renewing both concurrency leases.

| Record | TTL / behavior |
| --- | --- |
| Minute counters | 120 seconds |
| Daily request, byte and token counters | 48 hours |
| Token/input accounting guards | 40 days |
| Reservation hash | 40 days |
| Global/session sorted-set leases | 180 seconds; members expire according to the renewed 90-second provider lease |
| Session record | 30 minutes |
| Turnstile token replay claim | 10 minutes |
| Accounting block latch | No expiry; operator action required |
| Provider circuit state | 24 hours; reset on a successful provider response |
| Half-open probe lease | 15 seconds; only one concurrent recovery probe |

A valid terminal provider response with usage settles to actual tokens, including usage above the reservation. A confirmed terminal response without usage retains the maximum reservation and releases concurrency. A timeout, cancellation or network interruption has uncertain remote outcome: retain reserved tokens and let the bounded concurrency lease expire; never assume lease expiry means provider usage was zero. Refunds are permitted only when execution is confirmed never invoked and Redis confirms the reservation state. Settlement/refund is identity-bound and idempotent, and Lua checks for underflow/missing counters before modifying them.

If accounting keys/guards unexpectedly disappear or counters are inconsistent, the script sets `assistant:accounting:blocked` and rejects further reservations. Keep the emergency switch disabled while investigating counters, guards and reservation state in the same namespace. Reconcile against trusted provider usage; do not lower or recreate a counter based only on the block reason. Delete the accounting-block key through trusted Redis administration only after verifying all affected records. A missing accounting value never authorizes more requests.

The shared provider circuit is stored in the same isolated Redis namespace. A provider 429 opens the circuit for the parsed `Retry-After`, bounded to one hour. Authentication, access and unavailable-model errors use a five-minute cooldown. Provider outages and timeouts open after three failures, starting at 30 seconds and backing off to at most one hour. After cooldown, an atomic probe lease permits only one recovery attempt. Successful responses reset the state; failed probes reopen it. When open, requests are served locally without a provider call. There are no provider retries.

The chat handler has a 50-second end-to-end deadline, reserves time for final Redis settlement, and exports `maxDuration = 60`. The provider timeout is dynamically bounded by the remaining time and capped at eight seconds.

The Redis-independent deterministic local route also bounds request bytes, question/history/job-description sizes and extraction work. A best-effort process-local cap of 120 chat requests per minute protects a single runtime from bursts; it is not a shared or distributed quota and does not depend on Redis.

## Emergency shutdown

There is no public administrative endpoint. Using trusted Upstash administration tools, set this namespaced key to exactly `enabled` only after all activation gates are accepted:

```text
dual-edge:production:<INTEGRATIONS_NAMESPACE>:v1:assistant:emergency
```

Reservation and the immediately pre-provider-start Lua script both check the switch. An absent key or any other value blocks provider invocation. To disable new work, delete the key or change its value away from `enabled`. Requests already started may still complete. Do not expose Redis credentials or switch administration to a browser.

## Isolated Redis tests

Run `npm run test:assistant:redis` on a machine with `redis-server` on `PATH`. The runner creates a loopback-only Redis process with persistence disabled on an automatically selected non-default port, sets a random `assistant-test-*` namespace, executes the production Lua scripts and stops the server. Tests delete only keys matching that unique namespace; they do not call `FLUSHDB` or connect to configured application Redis. If `redis-server` is unavailable, the command exits nonzero and explicitly reports that real-Redis tests were not run.

No paid provider request is made by unit, local evaluation or Redis integration tests.

### Ollama development provider

Ollama is development-only. Configure `OLLAMA_MODEL` and explicitly include the same exact local model name in `OLLAMA_ALLOWED_MODELS`. Each generation verifies that model against the loopback daemon's `/api/tags`; both tags and chat requests reject redirects. Only `http://127.0.0.1` and `http://[::1]` are accepted. Model names containing `cloud` are rejected, and both `AI_FREE_ONLY=true` and `AI_PRIVACY_MODE=strict` are required. Production always rejects Ollama.
