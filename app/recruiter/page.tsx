import { pageMetadata } from "@/lib/site-metadata";
import { redirect } from "next/navigation";
import Link from "next/link";
import { GuidedDiscovery } from "@/components/recruiter/GuidedDiscovery";
import { RecruiterHero } from "@/components/recruiter/RecruiterHero";
import { RecruiterNavigation } from "@/components/recruiter/RecruiterNavigation";
import { RecruiterRoleProfile } from "@/components/recruiter/RecruiterRoleProfile";
import { SiteFooter } from "@/components/site-footer";
import {
  resolveRecruiterDiscoveryData,
  isPublicRecruiterRole,
  resolveRecruiterProfileOrGeneral,
  resolveRecruiterRoleOptions,
} from "@/lib/recruiter-profile";

export const metadata = pageMetadata({
  title: "Recruiter Profiles | Samuel Onyenwe",
  description:
    "Explore role-focused professional profiles, public project evidence and experience for Samuel Onyenwe.",
  path: "/recruiter",
  image: "recruiter",
});

interface RecruiterPageProps {
  searchParams: Promise<{ role?: string | string[] }>;
}

export default async function RecruiterPage({ searchParams }: RecruiterPageProps) {
  const query = await searchParams;
  const requestedRole = Array.isArray(query.role) ? query.role[0] : query.role;
  if (requestedRole && !isPublicRecruiterRole(requestedRole)) {
    redirect("/recruiter");
  }
  if (requestedRole === "general") {
    redirect("/recruiter");
  }
  const profile = resolveRecruiterProfileOrGeneral(requestedRole);
  if (!profile) throw new Error("The configured general recruiter profile is unavailable.");

  const roleOptions = resolveRecruiterRoleOptions();
  const discovery = resolveRecruiterDiscoveryData();

  return (
    <>
      <RecruiterNavigation currentPage="profile" />
      <main id="main-content" tabIndex={-1} className="min-h-screen bg-background text-foreground">
        <RecruiterHero roles={roleOptions} selectedRoleId={profile.role.id} />
        <RecruiterRoleProfile profile={profile} />
        <GuidedDiscovery
          roles={discovery.roles}
          capabilities={discovery.capabilities}
          requirements={discovery.requirements}
          disciplines={discovery.disciplines}
        />
        <section
          id="recruiter-contact"
          tabIndex={-1}
          className="scroll-mt-24 px-6 py-14 sm:py-18"
          aria-labelledby="recruiter-contact-heading"
        >
          <div className="site-container flex min-w-0 flex-col gap-6 rounded-2xl border border-white/10 bg-surface-strong p-6 sm:p-9 md:flex-row md:items-center md:justify-between">
            <div className="min-w-0">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-developer-light">Contact</p>
              <h2 id="recruiter-contact-heading" className="mt-3 break-words text-3xl font-semibold tracking-[-0.05em] text-white">Let&apos;s discuss your opening.</h2>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">For role details, availability or a conversation about relevant experience, please get in touch.</p>
            </div>
            <Link
              href={`/contact?type=employment&role=${encodeURIComponent(profile.role.id)}`}
              className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-full bg-developer px-6 py-3 text-sm font-semibold text-white hover:bg-developer/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-developer"
            >
              Contact Samuel
            </Link>
          </div>
        </section>
      </main>
      <footer className="bg-background px-6 text-foreground">
        <div className="site-container">
          <SiteFooter
            label="Recruiter Profiles"
            tone="developer"
            links={[
              { label: "Home", href: "/" },
              { label: "About", href: "/about" },
              { label: "Engineering", href: "/developer" },
              { label: "Marketing", href: "/marketing" },
              { label: "Résumé collection", href: "/recruiter/resumes" },
            ]}
          />
        </div>
      </footer>
    </>
  );
}
