import type { Metadata } from "next";
import { ContactForm } from "@/components/contact/ContactForm";
import { RecruiterNavigation } from "@/components/recruiter/RecruiterNavigation";
import { SiteFooter } from "@/components/site-footer";
import { portfolioProfile } from "@/data/profile";
import { CONTACT_TYPES } from "@/lib/contact/schema";
import { getContactConfig } from "@/lib/integrations/config";
import { resolveRecruiterRoleOptions } from "@/lib/recruiter-profile";

export const metadata: Metadata = { title: "Contact | Samuel Onyenwe" };
export const dynamic = "force-dynamic";

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ type?: string; role?: string }> }) {
  const query = await searchParams;
  const roles = resolveRecruiterRoleOptions();
  const type = CONTACT_TYPES.find((value) => value === query.type) ?? "general";
  const role = roles.find((item) => item.id === query.role)?.id ?? "";
  const enabled = getContactConfig() !== null;
  return <>
    <RecruiterNavigation />
    <main id="main-content" className="site-container min-h-screen py-16 text-white">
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
        <ContactForm enabled={enabled} siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? ""} roles={roles} initialType={type} initialRole={role} />
      </div>
      <SiteFooter label="Contact" tone="developer" links={[{ label: "Home", href: "/" }, { label: "Recruiter", href: "/recruiter" }]} />
    </main>
  </>;
}
