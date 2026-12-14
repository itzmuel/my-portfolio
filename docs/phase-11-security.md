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
