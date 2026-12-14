import { pageMetadata } from "@/lib/site-metadata";
import { ContactPanel } from "@/components/contact/ContactPanel";
import { RecruiterNavigation } from "@/components/recruiter/RecruiterNavigation";
import { SiteFooter } from "@/components/site-footer";
import { portfolioProfile } from "@/data/profile";
import { CONTACT_TYPES } from "@/lib/contact/schema";
import { resolveRecruiterRoleOptions } from "@/lib/recruiter-profile";

export const metadata = pageMetadata({
  title: "Contact | Samuel Onyenwe",
  description: "Contact Samuel Onyenwe about employment, freelance work, networking or collaboration.",
  path: "/contact",
});
export const dynamic = "force-dynamic";

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ type?: string; role?: string }> }) {
  const query = await searchParams;
  const roles = resolveRecruiterRoleOptions();
  const type = CONTACT_TYPES.find((value) => value === query.type) ?? "general";
  const role = roles.find((item) => item.id === query.role);
  return <>
    <RecruiterNavigation />
    <main id="main-content" tabIndex={-1} className="site-container min-h-screen py-16 text-white">
      <div className="grid gap-12 lg:grid-cols-2">
        <section>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-developer-light">Start a conversation</p>
          <h1 className="mt-5 text-4xl font-semibold tracking-tight sm:text-6xl">Great work starts with a conversation.</h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-slate-300">I&apos;m interested in opportunities at the intersection of software development, product thinking, marketing strategy and business operations.</p>
          <div className="mt-8 space-y-3 text-slate-200">
            <p><a className="underline" href={`mailto:${portfolioProfile.email}`}>{portfolioProfile.email}</a></p>
            <p><a className="underline" href={portfolioProfile.links.linkedin}>LinkedIn</a> · <a className="underline" href={portfolioProfile.links.github}>GitHub</a></p>
            <p>{portfolioProfile.publicLocation.displayLabel}</p>
          </div>
        </section>
        <ContactPanel email={portfolioProfile.email} initialType={type} roleTitle={role?.title} />
      </div>
      <SiteFooter label="Contact" tone="developer" links={[{ label: "Home", href: "/" }, { label: "Recruiter", href: "/recruiter" }]} />
    </main>
  </>;
}
