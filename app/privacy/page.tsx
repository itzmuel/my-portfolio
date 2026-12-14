import { pageMetadata } from "@/lib/site-metadata";
import { RecruiterNavigation } from "@/components/recruiter/RecruiterNavigation";
import { SiteFooter } from "@/components/site-footer";
import { portfolioProfile } from "@/data/profile";

export const metadata = pageMetadata({
  title: "Privacy | Samuel Onyenwe",
  description: "Learn how this portfolio handles contact, assistant requests and visitor privacy.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return <><RecruiterNavigation /><main id="main-content" tabIndex={-1} className="site-container min-h-screen py-16 text-white">
    <article className="max-w-3xl space-y-6 leading-7 text-slate-300">
      <h1 className="text-4xl font-semibold text-white">Privacy</h1>
      <p>This portfolio is operated by {portfolioProfile.name}. For privacy enquiries, email <a className="underline" href={`mailto:${portfolioProfile.email}`}>{portfolioProfile.email}</a>.</p>
      <h2 className="text-xl font-semibold text-white">Contact</h2>
      <p>The contact page opens your email application with a prefilled subject; it does not send a message for you. Any message you send may remain in your mailbox and Samuel&apos;s mailbox. You can also copy the email address to your clipboard.</p>
      <h2 className="text-xl font-semibold text-white">Dual Edge AI</h2>
      <p>Portfolio questions, job descriptions and recruiter-provided content are handled by this application for local retrieval and matching. Job descriptions are sent to the same-origin application server for processing, but are never sent to Groq or another external inference provider. An optional developer-enabled Ollama model can process content on the developer&apos;s loopback computer; production rejects Ollama. Conversation content and job descriptions are processed transiently by the browser UI and same-origin application server; the application does not persist them in browser storage, logs or Redis. A 30-minute host-only HttpOnly session cookie and Redis-digested session identifier are used only if owner-verified external inference is configured. Groq external inference is currently disabled because no free-plan account, privacy setting or model has been verified. If enabled later, only a narrow canonical public-portfolio request and approved public facts may be sent; raw visitor messages, job descriptions and conversation history remain excluded. Provider retention policies must be reviewed before activation.</p>
      <h2 className="text-xl font-semibold text-white">Analytics and hosting</h2>
      <p>This application does not currently configure an analytics or error-monitoring SDK. Hosting providers may process technical information to deliver the site; their telemetry and retention settings require separate review.</p>
      <h2 className="text-xl font-semibold text-white">Your choices</h2>
      <p>You may contact Samuel by email or browse the portfolio without using the assistant. Provider services may process technical information needed to deliver their services. Review their current privacy terms for details.</p>
    </article>
    <SiteFooter label="Privacy" tone="developer" links={[{ label: "Home", href: "/" }, { label: "Contact", href: "/contact" }]} />
  </main></>;
}
