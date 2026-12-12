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
3. Keep `OPENAI_MODEL=gpt-6.1-terra` (the only allowlisted model; [current model documentation](https://developers.openai.com/api/docs/models/gpt-6.1-terra) confirms Responses API and structured-output support).
4. Restart `npm run dev` and open `/assistant`.

The OpenAI SDK runs only on the server. Requests use the Responses API with strict structured output, `store: false`, a 20-second timeout, no automatic retries or tools, at most eight short messages, a 2,500-character job description and a 450-token response ceiling. Local development has per-process request, concurrency, daily input and estimated-spend limits (approximately USD $0.40/day at the allowlisted model's documented rates). No user messages or model responses are logged or persisted by this application. OpenAI API data handling is subject to OpenAI's current API policies; `store: false` disables response storage but is not a promise of zero provider-side retention.

The assistant endpoint is deliberately disabled in production, even when `ASSISTANT_ENABLED=true`. Its development budgets are in-memory and cannot enforce global limits across server instances or restarts. Do not enable public production access until a durable shared rate limiter, concurrency guard and hard daily spend control are implemented and configured. No API key or private project data belongs in client code. `server-only` prevents runtime imports into client bundles; it does not make repository source private, so all source data must remain safe for a public GitHub repository.

Live provider checks are opt-in and incur API usage. Start the enabled local server, set `ASSISTANT_LIVE_EVALUATION=true` in `.env.local`, then run:

```bash
npm run evaluate:assistant
```

The test suite uses a mocked provider and never requires a key or sends live requests.

## Résumé rendering note

Résumé PDFs use the built-in Helvetica fonts. Accented Latin text is normalized for those fonts; code points outside their supported encoding are rendered as explicit `[U+XXXX]` markers rather than silently discarded. Full Unicode font embedding is deferred to Phase 10. Dates use the explicit employment status in the public record; a missing end date is not treated as proof that a role is current.

## Validation

```bash
npm run lint
npm run typecheck
npm run build
```
