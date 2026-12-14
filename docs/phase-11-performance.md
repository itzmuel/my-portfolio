# Performance measurements

Three sequential Lighthouse 13.8.0 mobile-simulation runs per route were
performed against local production builds using the same headless Chrome and
default Lighthouse throttling. External inference and Ollama were disabled.
The candidate used a test-only `.example` origin; it is not a deployment
domain. Tables show medians, not real-user data.
The measured candidate predates the later security-header, privacy-copy,
résumé-log and case-study structured-data changes; remeasure the final
deployment after those changes and domain configuration.

| Route | Performance before / after | Accessibility before / after | Best practices before / after | SEO before / after | LCP seconds before / after | CLS before / after |
| --- | --- | --- | --- | --- | --- | --- |
| `/` | 99 / 99 | 100 / 100 | 100 / 100 | 100 / 100 | 1.66 / 1.67 | 0 / 0 |
| `/developer` | 100 / 98 | 96 / 100 | 100 / 100 | 100 / 100 | 0.91 / 0.94 | 0 / 0 |
| `/recruiter` | 99 / 100 | 96 / 100 | 100 / 100 | 100 / 100 | 0.91 / 0.92 | 0 / 0 |

These results meet the requested laboratory targets for the sampled routes.
INP is a field metric and no real-user INP data is available. The homepage
image-delivery and render-blocking opportunities, some font preloads, and
site-wide assistant JavaScript remain candidates for further profiling; no
unmeasured optimization or external tracking service was added. In particular,
deferring the assistant provider requires regression testing shared state and
all assistant entry points before implementation.

## Phase 11.10 local remeasurement

Three sequential Lighthouse 13.8.0 mobile-simulation runs per route were
performed against the final local production build with external inference
and Ollama disabled. The build intentionally had no production `SITE_URL`,
so it emitted noindex. Medians:

| Route | Performance | Accessibility | Best practices | SEO | LCP seconds | CLS |
| --- | --- | --- | --- | --- | --- | --- |
| `/` | 100 | 100 | 100 | 66 | 1.57 | 0 |
| `/developer` | 100 | 100 | 100 | 66 | 0.94 | 0 |
| `/recruiter` | 100 | 100 | 100 | 66 | 0.93 | 0 |

The SEO score is lower because this deliberately unconfigured local build is
not indexable; it is not a measurement of a correctly configured public
deployment. Production SEO and real-user INP remain unmeasured. These are
laboratory results, not evidence of accessibility conformance or field
performance. No assistant deferral or animation redesign was made for scores.
