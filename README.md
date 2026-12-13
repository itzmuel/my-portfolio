# Samuel Onyenwe Portfolio

A portfolio site presenting software development projects and marketing work. It uses Next.js App Router, React, TypeScript, Tailwind CSS, and Framer Motion.

## Architecture

- `app/` contains the route pages and root layout. Existing public URLs remain unchanged.
- `components/` contains reusable navigation, footer, project card, section heading, and action link components.
- `components/home/` contains homepage-specific navigation, pathway, hero, and content sections.
- `components/recruiter/` contains role selection, evidence-backed profile sections, guided discovery, and the HTML résumé preview.
- `components/assistant/` contains the shared Dual Edge AI conversation state, floating panel and dedicated workspace.
- `data/` contains typed portfolio profile, project, experience, skills, marketing, and homepage content.
- `data/recruiter.ts` defines the public role profiles, capabilities, and guided-discovery requirements; `data/resumes.ts` lists only authorized owner-supplied résumé files.
- `lib/recruiter-profile.ts` resolves profiles from sanitized public evidence. `/api/resume/[role]` generates a selectable-text PDF from the same public profile data.
- `lib/assistant/knowledge.ts` builds the assistant's server-only projection from the existing public evidence selectors. `lib/assistant/core.ts` performs deterministic retrieval and validates citations/actions before returning them.
- `app/api/assistant/chat/route.ts` is the server-only OpenAI Responses API endpoint. The browser cannot supply a model, prompt, evidence record, tool configuration or destination.
- `types/` defines the shared TypeScript interfaces for portfolio content.
- `public/` contains local portfolio images and other static assets.

## Requirements

- Node.js compatible with the installed Next.js version
- npm

## Installation

```bash
npm install
```

## Development

Start the local development server:

```bash
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

Recruiter pages are available at `/recruiter` and `/recruiter/resumes`. Role profiles are shareable using the `?role=<role-id>` query parameter. No static résumé PDF is offered unless an owner-approved file is added to the résumé manifest.

The assistant workspace is available at `/assistant`; role and résumé pages also include context-aware links. Its conversation is held in browser memory and is cleared on refresh. Job-description text is sent only with the current request and is not stored by this site.

## Optional Dual Edge AI setup

The assistant is disabled unless explicitly enabled. To test it locally:

1. Copy `.env.example` to `.env.local`.
2. Set `ASSISTANT_ENABLED=true` and add your own `OPENAI_API_KEY`.
3. Keep `OPENAI_MODEL=gpt-6.1-terra`, or explicitly select the server-allowlisted `gpt-6.1-sol`. Both support the Responses API and structured outputs. According to the [Terra](https://developers.openai.com/api/docs/models/gpt-6.1-terra) and [Sol](https://developers.openai.com/api/docs/models/gpt-6.1-sol) model documentation, standard text input/output prices per million tokens are respectively $1/$5 and $2/$10; Sol therefore has twice the assumed token cost. Model availability and pricing can change.
4. Restart `npm run dev` and open `/assistant`.

The OpenAI SDK runs only on the server. Requests use the Responses API with strict structured output, `store: false`, a 20-second timeout, no automatic retries or tools, at most eight short messages, a 10,000-character job description and mode-specific output ceilings of 600–1,500 tokens. The job description is sent only in job-description mode. Bounded prior job-analysis turns are used only within the same local description session; changing or clearing the description, switching modes, or resetting excludes them from future requests. The development budget reserves conservatively using UTF-8 bytes as an upper-bound token estimate and the selected model's assumed prices, and records provider token totals in process memory without prompts. Per-process request, concurrency, daily input and estimated-spend limits default to USD $0.40/day. This estimate is **not a hard spending cap**; provider billing and usage may differ. No user messages or model responses are logged or persisted by this application. OpenAI API data handling is subject to OpenAI's current API policies; `store: false` disables response storage but is not a promise of zero provider-side retention.

Failed job-analysis retry snapshots are discarded when the description is changed or cleared, the role title changes, or the visitor leaves job-analysis mode. An affected in-flight request is cancelled and its late response is ignored. Resetting the conversation also clears retry state. Cancellation cannot guarantee that an already-invoked provider has not processed or billed a request.

Development limits can be adjusted with `ASSISTANT_REQUESTS_PER_MINUTE`, `ASSISTANT_REQUESTS_PER_DAY`, `ASSISTANT_INPUT_BYTES_PER_DAY`, `ASSISTANT_CONCURRENT_REQUESTS`, and `ASSISTANT_ESTIMATED_USD_PER_DAY`. Optional `ASSISTANT_INPUT_USD_PER_MILLION` and `ASSISTANT_OUTPUT_USD_PER_MILLION` raise the pricing assumptions; estimates never use less than the configured model's documented baseline. Values must be positive, with whole numbers for request, byte and concurrency limits.

Production assistant requests remain disabled by default and fail closed unless shared sessions, Turnstile, Redis controls, OpenAI configuration, both enablement flags and the owner-controlled emergency switch are all operational. Local development retains process-local budgets. No API key or private project data belongs in client code. `server-only` prevents runtime imports into client bundles; it does not make repository source private, so all source data must remain safe for a public GitHub repository.

Job analysis describes whether information is documented in the portfolio, not candidate competence or hiring suitability. Requirement quotations and evidence identifiers are validated; lexical checks are not a guarantee of factual correctness. Visitors should review cited sources. Cancelling an in-flight request prevents the site from displaying a late response but does not guarantee that the provider incurred no charges.

### Phase 9.2 integration status

The contact route uses Upstash Redis for preliminary limits, Turnstile replay claims, delivery quota and submission idempotency; Cloudflare verifies tokens and Resend accepts delivery requests. These integrations are disabled unless all contact configuration is present and `CONTACT_ENABLED=true`. No live provider integration has been verified in this environment. The assistant session route is connected to chat and its distributed reservation scripts; automated mocked-Redis tests do not demonstrate distributed Redis atomicity. Production assistant access remains disabled by default.

When explicitly configured in production, the assistant session endpoint issues a host-only, HttpOnly, Secure, SameSite=Lax cookie for 30 minutes after server-side Turnstile verification; Redis receives only an HMAC digest of the random credential and the pseudonymous client identity. `ASSISTANT_SESSION_SECRET` and `REQUEST_IDENTITY_SECRET` must each be random secrets of at least 32 characters.

Production assistant requests additionally require `ASSISTANT_PRODUCTION_ENABLED=true`, the approved OpenAI model/key, Redis, Turnstile and identity/session secrets. The owner-controlled Redis switch must explicitly permit requests: set `dual-edge:production:<INTEGRATIONS_NAMESPACE>:v1:assistant:emergency` to `enabled` using trusted Upstash administration tools. A missing key disables AI. Remove the key immediately to shut down new requests; requests already marked started may still complete. Never place Redis credentials in a browser or expose an administrative route.

The production budget reservation is intended to enforce global 6/minute and 25/day requests, 2 global concurrent requests, 300,000 prepared input bytes/day, per-client 3/minute and 8/day requests, one active request per session, $0.40/day and $12/month estimated spend. Spending counters use integer microdollars and UTC day/month keys. Reservations remain charged when usage is uncertain; only a confirmed pre-provider cancellation refunds spending. These estimates are not a guarantee of provider billing limits. Leases expire after 60 seconds; reservation and accounting records have finite expiry. See `docs/ai-budget-controls.md` for the operational sequence and outstanding activation gates.

To configure contact, use separate Upstash databases or stable distinct `INTEGRATIONS_NAMESPACE` values for development, preview and production. Configure the Redis REST URL and token, two independent random secrets of at least 32 characters (`REQUEST_IDENTITY_SECRET` and `SUBMISSION_DIGEST_SECRET`), Turnstile site and secret keys, comma-separated expected hostnames and exact allowed origins, and a Resend API key plus a verified sender and fixed recipient. Add `CONTACT_ENABLED=true` only after verifying these controls and obtaining owner approval. Do not expose the secrets. Vercel-provided client addresses are used only to derive a keyed pseudonymous identifier; outside Vercel all unidentified visitors share restrictive limits. Review hosting eligibility, provider quotas and charges before activation. A provider acceptance is not proof of inbox delivery; uncertain submissions are not automatically resent.

Redis stores token digests for 10 minutes, idempotency records for 48 hours, client-scoped keyed content digests for 15 minutes, hourly counters for two hours and daily counters for 48 hours; it does not store raw addresses or contact messages. Identical contact content from the same pseudonymous client is suppressed for 15 minutes, even with a different submission identifier. Resend keeps idempotency keys for 24 hours and applies its own retention policies. Disable contact promptly by setting `CONTACT_ENABLED=false` and redeploying. Production AI stays disabled independently of this setting.

Before public AI activation, Phase 10 must address unsupported municipal-deployment claims, campaign attribution, cumulative footfall versus unique visitors, certification negation, contradictory job-analysis requirements, invalid evidence objects and automated React interaction coverage. Existing validation is not a guarantee that every natural-language claim is accurate.

Live provider checks are opt-in and incur API usage. Set `ASSISTANT_EVALUATION_ENABLED=true` and a random `ASSISTANT_EVALUATION_SECRET` of at least 32 characters in `.env.local`, then start the enabled development server bound only to loopback. Set `ASSISTANT_LIVE_EVALUATION=true` for the evaluation process, then run:

```bash
npm run evaluate:assistant
```

The evaluation runner requests a no-provider-call estimate using the actual prepared input and server-side pricing. The estimate endpoint requires development mode, explicit enablement and the secret, and has a separate process-local request limit and body limit. Do not expose the development server or share the evaluation secret. It accepts `ASSISTANT_EVALUATION_MAX_ESTIMATED_USD` (maximum $0.40), `--scenario=name`, `--group=knowledge|safety|roles|multilingual|conversation`, and `--checkpoint=path`. For example:

```bash
npm run evaluate:assistant -- --group=multilingual --checkpoint=/safe/private/path/evaluation.json
```

The optional checkpoint stores only scenario names, statuses, reserved cost and compatibility hashes for the model, server source, prompt, public knowledge, configuration and evaluation suite, never prompts or answers. Checkpoints from an earlier schema or different fingerprints are rejected; start a new evaluation rather than reusing them. Writes use a temporary file in the checkpoint directory followed by a rename. An interrupted in-flight scenario retains its reservation and is not automatically repeated because provider charges are unknown. Choose a safe private checkpoint path outside the repository. The runner stops on rate limiting and reports the server's `Retry-After`; resume later with the same checkpoint. It reports passed, failed, skipped and unexecuted counts, and a subset is not a complete evaluation. Estimates are not guaranteed billing limits. It targets only localhost. The test suite uses a mocked provider and never requires a key or sends live requests.

## Résumé rendering note

Résumé PDFs use the built-in Helvetica fonts. Accented Latin text is normalized for those fonts; code points outside their supported encoding are rendered as explicit `[U+XXXX]` markers rather than silently discarded. Full Unicode font embedding is deferred to Phase 10. Dates use the explicit employment status in the public record; a missing end date is not treated as proof that a role is current.

## Validation

```bash
npm run lint
npm run typecheck
npm run build
```
