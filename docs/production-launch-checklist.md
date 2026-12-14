# Production launch and rollback checklist

This is a checklist, not evidence that a deployment or provider account has
been verified.

## Before launch

- Confirm the final public domain and ownership. Set `SITE_URL` to that HTTPS
  origin in Vercel production only, rebuild, and verify canonical URLs, robots,
  sitemap and social images on the actual domain. Keep preview builds noindex.
  In Vercel Project Settings > Environment Variables, select the Production
  environment for `SITE_URL`; use the bare HTTPS origin with no credentials,
  path, query, fragment or non-default port. Save and redeploy the production
  build. Do not copy a preview URL into this setting. An absent or invalid
  value deliberately leaves pages noindex and the sitemap empty. Confirm that
  the domain in Vercel Project Settings > Domains is the owner's actual domain
  before configuring it.
- The owner supplied `https://my-portfolio-itzmuels-projects.vercel.app/` for
  verification. It is now publicly accessible. A local-only assistant probe
  returned 200 for its own origin and 403 for an unrelated origin. However,
  the homepage has `noindex`, no canonical or Open Graph image metadata, and
  the sitemap is empty. The response also has an `X-Robots-Tag: noindex`
  header. Confirm the intended public production domain and deployment
  environment, configure `SITE_URL` for Vercel Production as above, redeploy,
  and verify that neither application nor Vercel headers block indexing on
  the intended production deployment. Preserve noindex on preview deployments.
- Confirm Vercel free-plan eligibility and usage limits, and that no automatic
  paid upgrade or overage can occur.
- Keep external AI disabled until every prerequisite in
  [AI budget controls](ai-budget-controls.md) is verified. The deterministic
  local assistant does not require external AI credentials. Production rejects
  Ollama. In Vercel leave `AI_EXTERNAL_ENABLED=false`,
  `ASSISTANT_PRODUCTION_ENABLED=false`, and `OLLAMA_ENABLED=false`; leave
  `AI_LOCAL_ENABLED` unset or set it to `true` for the deterministic assistant.
  Do not increase existing usage ceilings.
- Keep production and preview credentials, allowed origins and Redis
  namespaces separate. Only the Turnstile site key is public; its secret and
  all provider, Redis and session credentials must remain server-side.
- Confirm the direct email links and copying work. Contact submission must
  remain disabled and `/api/contact` must return 503. Do not configure Resend
  or another email provider.
- Do not enable analytics or monitoring until the owner verifies free-plan
  terms, billing, collection, retention and compatibility with the privacy
  policy. Never collect assistant messages or job descriptions.
- Complete the outstanding Phase 7 and Phase 8 owner reviews, privacy and
  browser tests, and review all unresolved accessibility and performance
  findings. Record acceptance of remaining noncritical issues.
- Run the repository checks and the isolated Redis regression suite. Verify
  preview settings and the local fallback without invoking a real AI provider.
  Keep the previous known-good Vercel deployment available.

## Rollback and incidents

1. In Vercel, promote the previous verified deployment using the project's
   deployment controls; verify the domain points to the intended deployment.
2. Set `AI_EXTERNAL_ENABLED=false` in the relevant environment and redeploy
   when configuration changes require it. Use the existing Redis emergency
   switch described in [AI budget controls](ai-budget-controls.md); never
   expose an administrative endpoint. Confirm the local assistant remains
   available.
3. Disable any separately enabled optional analytics and restore previously
   verified environment settings without copying production secrets to
   preview. Record configuration changes securely.
4. For a provider outage, leave external inference disabled and verify the
   local fallback. For suspected privacy or security incidents, disable the
   affected integration, preserve relevant sanitized evidence, rotate
   potentially exposed credentials and follow the owner's incident process.
   Do not include visitor content or credentials in issue reports.
