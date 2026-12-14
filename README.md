# Samuel Onyenwe Portfolio

A portfolio site presenting software development projects, recruiter resources and marketing work. It uses Next.js App Router, React, TypeScript, Tailwind CSS and Framer Motion.

## Architecture

- `app/` contains public routes and API handlers; existing portfolio URLs are preserved.
- `components/` contains shared site, recruiter, assistant and security UI.
- `data/` contains typed public portfolio, project, experience, skills, marketing and recruiter content.
- `lib/recruiter-profile.ts` resolves profiles from sanitized public evidence. `/api/resume/[role]` generates selectable-text PDFs from that content.
- `lib/assistant/core.ts` validates bounded requests and public evidence. `lib/assistant/local-answer.ts` provides deterministic portfolio retrieval and recruiter analysis.
- `lib/assistant/knowledge.ts` creates a server-only projection from approved public sources. `lib/assistant/privacy.ts` reconstructs the only request shape permitted for external inference.
- `app/api/assistant/chat/route.ts` runs local responses first, keeps job-description analysis local, and only considers Groq after all explicit production gates pass.
- `lib/assistant/production-budget.ts` holds the atomic Redis Lua request, byte, token and concurrency reservations. `app/api/assistant/session/route.ts` creates the Turnstile-verified 30-minute session.
- The contact form's Redis controls are retained independently of assistant inference, but online submission is unavailable; visitors can use direct email.

## Requirements and commands

- Node.js supported by the installed Next.js version
- npm

```bash
npm ci
npm run dev
npm run lint
npm run typecheck
npm test
npm run test:assistant:redis
npm run build
```

Open [http://localhost:3000](http://localhost:3000). Recruiter resources are at `/recruiter` and `/recruiter/resumes`; the assistant workspace is at `/assistant`.

## Search configuration

The owner must confirm the final production domain before setting the optional,
server-side `SITE_URL` to its HTTPS origin (without a path, credentials or port)
in Vercel's production environment and rebuilding. It is unset by default.
Only a Vercel production build with a valid `SITE_URL` emits indexable metadata,
canonical URLs, structured data and sitemap entries. When it is absent or
invalid, pages are noindex and canonical URLs and sitemap entries are omitted.
Preview and development builds are noindex, including an `X-Robots-Tag` header,
and do not use the production domain as their own canonical URL. Social cards
use public, non-personal portfolio information. Verify the production URLs and
images after deployment; local test origins are not deployment domains.

For the Phase 11 baseline, measured results, remaining checks and deployment
gates, see [the audit](docs/phase-11-audit.md),
[QA report](docs/phase-11-qa.md) and
[production launch checklist](docs/production-launch-checklist.md).

The dependency review updated Next.js and `eslint-config-next` to 16.5.1, Vitest to 4.1.12, and affected compatible transitive packages without forced major upgrades. At this correction, both `npm audit` and `npm audit --omit=dev` report zero advisories; rerun both before provider activation and after dependency changes.

## Dual Edge assistant

### Local-first behavior

The deterministic local assistant is enabled by default and requires no provider key, Redis or Turnstile. It answers from published portfolio evidence, supports role and project navigation, and compares job descriptions against published evidence. Portfolio questions, job-description analysis and résumé recommendations remain available without verification. Turnstile is optional and is requested only before an eligible public question can use an explicitly enabled production provider. A job description is sent to this site's same-origin route for processing, held only for the current browser session/request, not written to Redis, and never forwarded to an external inference provider. Request bodies, descriptions, extracted requirements and local request frequency are bounded; a best-effort per-runtime limit of 120 requests per minute protects the Redis-independent local path. This in-memory limit is not a distributed quota. Rule-based matching is not equivalent to generative AI reasoning and does not assess hiring suitability.

Conversation content is not persisted by this application. No analytics or error-monitoring SDK is configured to collect assistant prompts. Error logging records only error categories/names, not messages, job descriptions or model responses.

Responses are not cached. Local retrieval does not need a cache, and avoiding one prevents retention of recruiter-provided content. Local language detection can select a canonical provider response language, while deterministic source excerpts may remain in their published English wording.

### Optional local Ollama development

Ollama is optional and is never needed by production. Install and run Ollama locally, then set `OLLAMA_ENABLED=true`, `OLLAMA_MODEL` to an installed model's exact name, `OLLAMA_ALLOWED_MODELS` to an explicit comma-separated allowlist containing that name, `AI_FREE_ONLY=true`, and `AI_PRIVACY_MODE=strict` in `.env.local`. The application accepts only literal loopback HTTP addresses, rejects redirects and cloud model names, confirms the model appears in Ollama's local `/api/tags` response, applies the configured in-memory request/token/output limits, and rejects Ollama in production. No remote endpoint or personal computer is required by the live website. Local model output may be inaccurate; verify factual claims against citations.

### Groq production inference: unverified and disabled

Repository defaults keep `AI_EXTERNAL_ENABLED=false`, the approval flags false, and provider credentials/model blank. Deployment-specific settings and account verification must be checked separately; production inference must stay off until the activation checklist is complete. Do not treat "free tier" as verified zero-cost service.

Before any activation, the owner must:

1. Confirm account eligibility and that the selected plan has no paid fallback or billable overage; verify quotas directly in the account.
2. Review current provider privacy, training, retention, deletion, regional processing and incident terms. Record the review outside this public repository.
3. Choose and test an approved Groq model and confirm current API compatibility, context/output limits and free-plan availability.
4. Configure separate production Upstash/Turnstile credentials, namespace, origin/hostname allowlists, and 32-character-or-longer identity/session secrets.
5. Set `GROQ_MODEL` and `AI_ALLOWED_MODELS` to the exact same approved model, then set `GROQ_API_KEY`, `AI_FREE_PLAN_VERIFIED=true`, `AI_PROVIDER_PRIVACY_VERIFIED=true`, `AI_MODEL_APPROVED=true`, `AI_EXTERNAL_ENABLED=true`, `AI_PRIMARY_PROVIDER=groq`, `AI_FALLBACK_PROVIDER=local`, `AI_MAX_PROVIDER_ATTEMPTS=1`, `ASSISTANT_ENABLED=true` and `ASSISTANT_PRODUCTION_ENABLED=true`.
6. Only after every Phase 7 correction, Phase 8 factual-grounding evaluation, production security review and isolated Redis test is accepted, enable the Redis emergency switch described below.

External requests are limited to fixed canonical intent templates for approved public portfolio topics and evidence identifiers selected from the verified public knowledge base. Raw visitor messages, prior conversation history, job descriptions, recruiter content and uploaded résumé data are not sent. Unknown or ambiguous requests stay local. Job-description matching stays in the deterministic local path. Provider usage is reserved before invocation; unknown usage retains the maximum token reservation. No provider requests are needed for repository tests.

### Distributed production ceilings

The limits are upper bounds; environment values may only lower them.

| Scope | Production ceiling |
| --- | ---: |
| Global requests | 6/minute; 25/UTC day |
| Pseudonymous client requests | 3/minute; 8/UTC day |
| Per-session requests | 3/minute; 10/UTC day |
| Global concurrency | 2 provider requests |
| Per-session concurrency | 1 provider request |
| Prepared input | 300,000 bytes/UTC day; 4,000 estimated tokens/request |
| Output | 500 tokens/request |
| Global token allowance | 50,000 estimated/reserved tokens/UTC day |
| Session token allowance | 5,000 estimated/reserved tokens/UTC day |
| Provider | 8-second timeout; one attempt; no automatic retry |

Token reservations are conservative estimates calculated from the exact serialized provider request body plus a fixed margin; the configured output limit is passed unchanged through reservation and provider execution. Provider-reported reasoning tokens are included where exposed. Quotas are not claims about provider billing. Redis Lua scripts reserve and settle token and input-byte counters atomically, bind reservations to the session/client, preserve original UTC-day attribution, and fail closed on missing accounting data. A confirmed terminal provider response without usage retains the reservation but releases concurrency; uncertain timeouts/cancellations retain the reservation and bounded concurrency lease. A namespaced Redis circuit breaker honors bounded `Retry-After`, cools down on provider/auth/model failures, and permits only one half-open recovery probe. Records and leases expire; no raw prompt or job-description record is stored in Redis. See [docs/ai-budget-controls.md](./docs/ai-budget-controls.md).

Production sessions use an `assistant_session` Turnstile action and the existing host-only, HttpOnly, Secure, SameSite=Lax `__Host-dual-edge-session` cookie. Redis holds only an HMAC digest bound to a pseudonymous client identity; session records expire after 30 minutes. Floating and dedicated assistant surfaces share the same cookie/session.

### Emergency switch

There is no public administrative endpoint. In trusted Upstash administration, set this namespaced key to `enabled` to permit new production reservations:

```text
dual-edge:production:<INTEGRATIONS_NAMESPACE>:v1:assistant:emergency
```

A missing key disables external AI. Delete the key or change its value to disable new requests. The switch is checked during reservation and again immediately before provider invocation. In-flight provider calls may still finish.

Do not set the switch or enable provider flags until the owner completes the [manual production activation checklist](./docs/ai-budget-controls.md#manual-production-activation-checklist). External inference remains disabled by default.

## Contact configuration

The contact page opens a pre-addressed email with a subject based on the selected enquiry type and any supported recruiter role. Visitors can also copy the address. Online contact form submission is unavailable because no delivery provider is configured. The form and its Redis, verification and idempotency infrastructure are retained for future use; the contact API fails closed even if `CONTACT_ENABLED=true`.

Redis stores only contact token digests, idempotency records, client-scoped keyed content digests and bounded counters; it does not store raw addresses or contact messages. Review provider retention and operational requirements before activation.

## Evaluation and regression tests

`npm run evaluate:assistant` runs the deterministic local regression scenarios against a loopback development server. It sends `X-Assistant-Local-Only: true`, requires no provider key, evaluation secret, paid API request or checkpoint. Use `-- --scenario="job analysis"` to select one scenario. The automated test suite uses mocked providers; `npm run test:assistant:redis` starts a temporary isolated Redis with persistence disabled and executes the actual Lua scripts. It exits nonzero and states tests were not run if `redis-server` is unavailable.

## Release readiness

- Production activation remains blocked on owner verification of Groq's free-plan quotas, no-billing behavior, privacy settings and approved model; the manual activation checklist remains authoritative.
- The shared Redis provider circuit breaker has isolated real-Redis regression tests. Those tests must pass before activation; mocked providers and unit tests do not replace them.
- Owner review of every published evidence source remains required. Automated evaluation does not certify the accuracy of portfolio content.
- The current full and production dependency audits report no advisories. Re-run both after dependency changes and do not activate while any production-exploitable advisory remains unmitigated.
- Production external inference remains disabled by default. Local-only use requires no AI provider credentials.

## Previous-phase backlog

- Phase 7 corrections and Phase 8 factual-grounding evaluations remain in the project backlog. The current code and local evaluation cover municipal deployment claims, campaign attribution, cumulative-versus-unique footfall, certification negation, contradictory requirements and evidence validation, but do not close those prior-phase review items.
- Résumé PDFs do not support full Unicode font rendering: text is normalized to ASCII and unsupported code points are written as `[U+XXXX]`.
- No application analytics or performance-monitoring SDK is configured. Hosting-platform telemetry and retention settings have not been independently reviewed; do not add private assistant content to analytics or error monitoring.
- Mocked React interaction tests cover local retries, verification failures, session expiry, and both assistant surfaces. Broader browser-level end-to-end coverage remains outstanding.
- A response cache remains intentionally deferred.

## Résumé rendering note

Résumé PDFs use built-in Helvetica fonts. Accented Latin text is normalized; unsupported Unicode code points are rendered as `[U+XXXX]` markers. Dates use explicit employment status; a missing end date is not treated as proof that a role is current.
