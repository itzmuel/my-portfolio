# Security and privacy review

The existing assistant uses bounded requests, local-first processing,
canonical public-evidence reconstruction for eligible external requests,
session verification, atomic Redis budgets, a circuit breaker and a separate
emergency switch. Phase 11 does not modify those controls or enable Groq.
Assistant responses remain private and uncached. Contact submission remains
disabled and direct email does not use a delivery provider.

The application configuration adds `nosniff`, a strict-origin referrer policy,
frame denial and a restrictive camera/microphone/geolocation permissions
policy. Résumé generation failures log a fixed category rather than an
exception object. Preview builds send `X-Robots-Tag: noindex, nofollow`; this
is not an access-control mechanism.

An enforced CSP is deliberately not claimed: compatibility with Next.js
inline scripts and styles, Turnstile, and all routes needs a staged,
browser-tested policy. Verify platform HSTS and hosting headers on the real
production domain before launch. Hosting logs and telemetry settings, account
privacy and retention terms, free-plan limits and billing behaviour require
owner verification.

`npm audit` and `npm audit --omit=dev` both reported zero vulnerabilities at
the time of this review. An audit is not proof of security; repeat it before
release and after dependency changes. Full concurrent canary testing across
provider requests, logs, Redis, browser storage, URLs and caches is still a
launch gate, not established by the ordinary unit tests.

## Phase 11.10 CSP compatibility assessment

The application currently sends no CSP. Next.js emits inline scripts and the
structured-data components emit inline JSON-LD; animations and component
styles may use inline styles. `next/font` serves bundled fonts from the site.
The image configuration permits `uxmagic.blob.core.windows.net` and
`images.unsplash.com`, and optional Turnstile loads a script from
`challenges.cloudflare.com` and may require additional frame and connection
permissions. Server-side Groq and Redis requests do not justify opening those
hosts to browser connections.

Do not enforce a policy based on this inventory alone. First test an
environment-specific `Content-Security-Policy-Report-Only` policy against
every production-like route and optional Turnstile flow in supported browsers,
including nonce or hash handling for Next.js and JSON-LD, Framer Motion,
fonts, images and client navigation. Review violation reports for private URL
or query-string data before configuring any report destination; no reporting
service is configured here. Only enforce after violations are understood and
the policy and privacy implications are reviewed. The owner-supplied Vercel
URL later became publicly accessible; its homepage response included HSTS,
`nosniff`, frame denial, the referrer policy and permissions policy. Verify
the same headers again on the final production domain and deployment.
