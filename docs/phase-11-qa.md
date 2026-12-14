# Phase 11 QA and remaining gates

## Phase 11.10 validation

The following checks used the local final build with external inference and
Ollama disabled. No real inference request was made.

| Check | Result |
| --- | --- |
| `npm ci` | Passed; 471 packages installed, zero audit findings. The transitive `whatwg-encoding` deprecation warning remains. |
| `npm run lint`, `npm run typecheck`, `npm run build` | Passed. |
| `npm test` | Passed: 102 Node tests and 53 Vitest tests. |
| `npm run test:assistant:redis` | Passed 17/17 against isolated loopback Redis in WSL. |
| `npm run evaluate:assistant` | Passed 13/13, local-only. |
| `npm audit`, `npm audit --omit=dev` | Passed, zero reported vulnerabilities. |
| Local SEO and navigation | Exact homepage title, noindex without a production origin, six PNG social routes, custom 404, and 17 unique internal URL responses checked. Production/preview metadata and external sharing previews remain unverified. |
| Recruiter and PDF | All ten PDF endpoints returned the expected attachment filenames; role titles and owner name were extracted from every PDF and invalid role returned 404. All ten recruiter selections exposed role-specific preview, download and contact links. One mobile-developer preview and contact flow was exercised. PDF visual clipping, selectable text in readers, every complete journey and independent factual review remain outstanding. |
| Browser | Chromium smoke-checked 12 pages plus 404 at 320px with no document overflow, mobile contact actions, keyboard skip/menu/assistant focus restoration and reduced-motion rendering. Firefox rendered the homepage in a headless screenshot; Firefox interactions, WebKit, screen readers and browser zoom remain untested. |
| Security | HSTS and configured security headers appeared on the publicly accessible Vercel homepage. CSP compatibility is inventoried but not enforced or browser-tested. |
| Performance | Three local Lighthouse runs per sampled route; see [performance](phase-11-performance.md). Production and field measurements remain outstanding. |

### Origin discrepancy

For `next start --hostname 127.0.0.1 --port 38924`, requests sent to either
`localhost` or `127.0.0.1` returned 200 with a `localhost` Origin and 403 with
a numeric-loopback Origin. An unrelated HTTPS Origin returned 403. The Next.js
request adapter constructs the route request URL from server request metadata
rather than simply using the browser's URL; in this local configuration the
observed origin comparison behaves as if that URL is `localhost`. Direct
handler tests accept matching `localhost` and numeric-loopback URLs and reject
a mismatched origin and spoofed forwarded host. No forwarded host is newly
trusted and no origin check was relaxed. This local mismatch remains unresolved
for numeric-loopback visitors and must not be extrapolated to Vercel.

The owner-supplied Vercel URL initially returned a login redirect. On a
subsequent check it was publicly accessible: local-only assistant POST probes
returned 200 for its own origin and 403 for an unrelated origin. All 12 public
routes and six social PNG endpoints returned 200, unknown routes returned 404,
and contact submission returned 503. The homepage carried noindex, no
canonical, no Open Graph image metadata and no JSON-LD; the sitemap was empty
and Vercel also returned `X-Robots-Tag: noindex`. This is consistent with the
fail-closed configuration, but the exact deployment environment and cause
require owner verification. Production indexing and social previews remain
unverified.

### Privacy-canary scope

Isolated route tests used mocked provider and Redis boundaries with unique
message, history, recruiter, email, phone and injection canaries, including
concurrent requests. Provider payloads, mocked Redis calls, response cache
headers and captured error logs were checked; job descriptions stayed on the
local path. React tests checked intercepted fetch URLs, history writes and
browser storage writes with synthetic canaries. Missing credentials, an
unapproved model, disabled emergency switch, quota denial, Redis failure,
provider 429, timeout and malformed response produced deterministic local
behavior. An invalid configured session instead returns 401 so the UI can
request renewed verification. These tests do not establish hosting telemetry,
all browser APIs, actual Redis persistence, third-party retention or shared
cache behavior; the full independent privacy review remains an activation gate.

## Subphase status

| Phase | Status |
| --- | --- |
| 11.0 Audit | Complete; baseline and priorities are documented. |
| 11.1 SEO | Implemented and locally checked; final domain, independent schema validation and deployed previews remain unverified. |
| 11.2 Performance | Sampled targets met; assistant deferral and final-deployment measurements remain outstanding. |
| 11.3 Accessibility | Targeted fixes and Chromium smoke checks completed; comprehensive manual and cross-browser review remains outstanding. |
| 11.4 Recruiter | Role PDF response smoke tests completed; full journeys and owner approval remain outstanding. |
| 11.5 Assistant | Local evaluation and isolated Redis tests passed; comprehensive privacy-canary testing and factual review remain outstanding. |
| 11.6 Monitoring | No SDK added; account eligibility, privacy and billing remain unverified. |
| 11.7 Security | Selected headers and sanitized PDF failure logging added; CSP and independent production review remain outstanding. |
| 11.8 Testing | Requested automated commands passed locally; broader E2E and deployed preview checks remain outstanding. |
| 11.9 Launch | Checklist and rollback documented; launch approval is pending the gates below. |

## Verified locally

- After `npm ci`, lint, TypeScript, the production build and the complete
  regression suite passed: 102 unit tests and 33 Vitest tests. The baseline
  suite had 102 unit and 27 Vitest tests.
- All 12 public page responses, both metadata routes, and six social cards
  returned 200 in the local production build with a test-only origin; an
  unknown social card returned 404. Page titles, descriptions, canonicals and
  Open Graph image references were checked; homepage JSON-LD parsed as JSON.
- A separate preview build returned noindex metadata and headers on all 12
  pages, without canonicals or sitemap entries. Security headers were present.
  The disabled contact API returned 503. The final custom 404 returned 404,
  exposed a main landmark and noindex, and omitted a canonical URL.
- Chromium showed no document overflow for 12 pages at seven requested widths.
  The homepage skip link, mobile menu Escape/focus return, floating assistant
  question and focus return, and mobile contact link/controls were checked.
  The contact panel had no form. These are smoke checks, not full E2E coverage.
- All 10 supported résumé routes returned PDF responses with attachment
  filenames; an invalid role returned 404. This check did not independently
  inspect every PDF's rendered content or text selection.
- The local assistant evaluation passed 13 of 13 scenarios with no provider
  request. The isolated WSL Redis harness passed 16 of 16 real-Redis tests.
  The WSL Redis instance was temporary and loopback-only, not production
  Upstash. No Resend dependency was found in the manifests.
- Both npm audits reported zero vulnerabilities after the clean install.
- npm emitted a deprecation warning for the transitive `whatwg-encoding`
  package. Vitest emitted a warning about the configuration loader's future
  default; neither warning alone establishes a runtime failure.

The local assistant browser check succeeded on `localhost`. A numeric
`127.0.0.1` origin was rejected by the same-origin check with this local Next
server configuration; deployment-origin handling still needs explicit preview
testing. No origin validation was weakened to make the test pass.

## Not yet verified

- **P1 launch gate:** The final production domain, production deployment, account plans, billing,
  provider privacy settings, Turnstile, Upstash and hosting telemetry.
- **P1 external-AI activation gate:** Comprehensive concurrent privacy-canary coverage across network, logs,
  Redis, browser storage, cache and URLs; existing unit and Redis tests do not
  replace it. External inference must remain disabled until all activation
  gates are met.
- **P2:** Full role-by-role PDF content/selection review, owner confirmation of Phase 7
  corrections and Phase 8 factual grounding, and comprehensive recruiter
  journey testing.
- Owner confirmation of the unpublished Supremelink role's title, dates,
  responsibilities and technologies, and the freelance record's dates,
  scope and public-safe details. These records must remain unverified until
  the owner approves them.
- **P2:** Firefox, WebKit, screen readers, zoom, full keyboard flow, all-page contrast
  and launcher-overlap testing. Automated scores do not establish WCAG
  compliance.
- **P2:** Assistant JavaScript deferral, CSP enforcement, independent structured-data
  validation and public social-card previews on the actual production domain.
- **P3:** Full Unicode PDF rendering remains unsupported.

See [performance](phase-11-performance.md), [accessibility](phase-11-accessibility.md),
[security](phase-11-security.md), and the
[launch checklist](production-launch-checklist.md) for details.

## Changed files

- Configuration and documentation: `.env.example`, `README.md`,
  `next.config.ts`, `vitest.config.ts`, and the six Phase 11/launch documents
  under `docs/`.
- Search: `lib/site-metadata.ts`, `lib/site-metadata.test.ts`,
  `components/seo/StructuredData.tsx`, `components/seo/StructuredData.test.tsx`,
  `app/robots.ts`, `app/sitemap.ts`, and `app/social/[kind]/route.tsx`.
- Page metadata and landmarks: `app/layout.tsx`, `app/page.tsx`,
  `app/about/page.tsx`, `app/developer/page.tsx`,
  `app/developer/projects/page.tsx`, `app/developer/fixmycity/page.tsx`,
  `app/marketing/page.tsx`, `app/marketing/flying-fish-pool-party/page.tsx`,
  `app/recruiter/page.tsx`, `app/recruiter/resumes/page.tsx`,
  `app/contact/page.tsx`, `app/assistant/page.tsx`, and `app/privacy/page.tsx`.
- Accessible not-found page: `app/not-found.tsx`.
- Accessibility: `app/globals.css`,
  `components/assistant/AssistantWorkspace.tsx`,
  `components/case-study/EngineeringCaseStudy.tsx`,
  `components/case-study/MarketingCaseStudy.tsx`,
  `components/developer/DeveloperCapabilities.tsx`,
  `components/developer/DeveloperHero.tsx`,
  `components/recruiter/RecruiterNavigation.tsx`,
  `components/recruiter/RecruiterNavigation.test.tsx`,
  `components/section-heading.tsx`, `components/site-footer.tsx`, and
  `components/site-navigation.tsx`.
- Sanitized PDF failure logging: `app/api/resume/[role]/route.ts`.
