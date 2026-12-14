# Phase 11 baseline audit

Baseline: commit `5d91162`, before Phase 11 changes. The existing production
build completed successfully (Next.js 16.5.1); the existing test suite passed
102 unit and 27 React tests. No external inference was enabled for the
measurements.

## Existing capabilities

The public routes cover the homepage, About, engineering and marketing
portfolios, projects and case studies, recruiter profiles and résumés,
contact, privacy, and the assistant. APIs provide assistant chat/session and
PDF generation; contact submissions deliberately return 503. The direct email
panel is the public contact path. The assistant has a deterministic local
fallback, restricted public-evidence provider requests, session protection,
distributed budgets and an emergency switch. Existing tests cover these
mechanisms; external account settings have not been independently verified.

## Baseline mobile Lighthouse

Three sequential Lighthouse 13.8.0 runs per route against the local production
build on loopback, using headless Chrome and Lighthouse's default mobile
simulation. Values below are medians, not field data.

| Route | Performance | Accessibility | Best practices | SEO | LCP (s) | CLS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `/` | 99 | 100 | 100 | 100 | 1.66 | 0 |
| `/developer` | 100 | 96 | 100 | 100 | 0.91 | 0 |
| `/recruiter` | 99 | 96 | 100 | 100 | 0.91 | 0 |

INP field data is unavailable. These scores are laboratory snapshots, not
proof of real-user performance, accessibility compliance or complete SEO.
Contrast findings occurred on developer and recruiter pages. Lighthouse also
identified image-delivery, legacy-JavaScript and render-blocking opportunities.

## Findings and priorities

| Priority | Finding | Status at baseline |
| --- | --- | --- |
| P1 launch gate | Production domain, Vercel free-plan eligibility and external-provider privacy, billing and quota settings lack independent owner confirmation. | Owner verification required; external inference remains disabled. |
| P2 | No configured canonical origin, sitemap, robots policy, structured data or branded social previews; preview indexing is not explicitly controlled. | Missing; do not infer a production domain from a preview URL. |
| P2 | Some routes lack a skip link; shared recruiter navigation marks the recruiter link current even on unrelated pages. | Confirmed in source. |
| P2 | Lighthouse identifies contrast failures on representative developer and recruiter pages. | Requires element-level review. |
| P2 | The root assistant provider loads substantial interactive code site-wide. | Candidate for measured, regression-tested deferred loading. |
| P2 | Several source images are large; image optimization is already used and changes require visual and measured verification. | Review actual usage before replacing assets. |
| P2 | No comprehensive browser-level, cross-browser, zoom or manual accessibility audit has been completed. | Do not claim WCAG conformance. |
| P2 | Application-wide security headers and a verified CSP strategy are not configured in `next.config.ts`. | Review compatibility before enforcement. |
| P3 | Résumé PDF text uses built-in fonts and cannot faithfully render full Unicode. | Existing documented limitation. |
| P3 | No application analytics or monitoring integration is configured; hosting telemetry and retention are unverified. | Keep disabled pending privacy and free-plan review. |

No evidence was found requiring a new email provider. The retained contact
form and disabled API are intentional. Existing navigation components have
overlapping patterns but distinct behaviour and styling; consolidation must
not change keyboard behaviour or visual identity. The two configured remote
image hosts had no direct references in searched application source; verify
all data-driven use before narrowing the allowlist. Dependency advisories
remain to be checked with both requested npm audits.

## Previous-phase backlog and sequence

The README retains Phase 7 professional-correction and Phase 8
factual-grounding review gates, the Unicode PDF limitation, and incomplete
browser testing. Reviewed local evaluations are not a substitute for owner
approval. Implement SEO and indexing safeguards first, then measured
performance and accessibility changes, recruiter and assistant verification,
privacy/security review, and final validation and deployment documentation.
Do not enable Groq, deploy, increase usage ceilings or add paid services as
part of this audit.
