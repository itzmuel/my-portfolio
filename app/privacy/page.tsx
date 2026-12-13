import type { Metadata } from "next";
import { RecruiterNavigation } from "@/components/recruiter/RecruiterNavigation";
import { SiteFooter } from "@/components/site-footer";
import { portfolioProfile } from "@/data/profile";

export const metadata: Metadata = { title: "Privacy | Samuel Onyenwe" };

export default function PrivacyPage() {
  return <><RecruiterNavigation /><main id="main-content" className="site-container min-h-screen py-16 text-white">
    <article className="max-w-3xl space-y-6 leading-7 text-slate-300">
      <h1 className="text-4xl font-semibold text-white">Privacy</h1>
      <p>This portfolio is operated by {portfolioProfile.name}. For privacy enquiries, email <a className="underline" href={`mailto:${portfolioProfile.email}`}>{portfolioProfile.email}</a>.</p>
      <h2 className="text-xl font-semibold text-white">Contact</h2>
      <p>When enabled, the contact form sends the information you enter to Resend for email delivery to Samuel. The message may remain in his mailbox. Cloudflare Turnstile processes verification information. Upstash Redis temporarily stores pseudonymous request counters, keyed submission and content digests and verification-token digests, not the message or your email address. Token digests expire after 10 minutes; content-deduplication records after 15 minutes; submission records and daily counters after 48 hours; hourly counters after two hours.</p>
      <h2 className="text-xl font-semibold text-white">Dual Edge AI</h2>
      <p>When the assistant is enabled, your questions and any job description are sent to OpenAI to generate a response. Do not submit confidential or sensitive information. Conversations and job descriptions remain in browser memory and are not saved by this application or stored in Redis. In production, a 30-minute host-only HttpOnly assistant session cookie authorizes requests; Redis stores a digest of its random credential bound to a pseudonymous client identity until it expires. OpenAI and other providers have their own data handling and retention policies; application non-persistence does not imply zero provider retention. Production assistant access remains disabled unless all infrastructure and owner-controlled flags are configured.</p>
      <h2 className="text-xl font-semibold text-white">Your choices</h2>
      <p>You may use direct email instead of the form, or browse the portfolio without using the assistant. Provider services may process technical information needed to deliver their services. Review their current privacy terms for details.</p>
    </article>
    <SiteFooter label="Privacy" tone="developer" links={[{ label: "Home", href: "/" }, { label: "Contact", href: "/contact" }]} />
  </main></>;
}
