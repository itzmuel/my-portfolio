import { pageMetadata } from "@/lib/site-metadata";
import Link from "next/link";
import { RecruiterNavigation } from "@/components/recruiter/RecruiterNavigation";
import { ResumePreview } from "@/components/recruiter/ResumePreview";
import { RoleSelector } from "@/components/recruiter/RoleSelector";
import { SiteFooter } from "@/components/site-footer";
import { buildResumeDocument } from "@/lib/resume-document-core";
import { getEligibleStaticResumeVariants } from "@/lib/resume-variants";
import {
  resolveRecruiterProfile,
  resolveRecruiterRoleOptions,
} from "@/lib/recruiter-profile";

export const metadata = pageMetadata({
  title: "Résumé Library | Samuel Onyenwe",
  description:
    "Browse role-focused résumé previews and generate a selectable-text PDF from public portfolio evidence.",
  path: "/recruiter/resumes",
  image: "recruiter",
});

interface ResumeLibraryPageProps {
  searchParams: Promise<{ role?: string | string[] }>;
}

export default async function ResumeLibraryPage({ searchParams }: ResumeLibraryPageProps) {
  const query = await searchParams;
  const requestedRole = Array.isArray(query.role) ? query.role[0] : query.role;
  const profile = resolveRecruiterProfile(requestedRole) ?? resolveRecruiterProfile("general");
  if (!profile) {
    throw new Error("The configured general recruiter profile is unavailable.");
  }
  const roles = resolveRecruiterRoleOptions();
  const document = buildResumeDocument(profile);
  const availableStaticResumes = getEligibleStaticResumeVariants(profile.role.id);

  return (
    <>
      <RecruiterNavigation currentPage="resumes" />
      <main id="main-content" tabIndex={-1} className="min-h-screen bg-background px-6 py-12 text-foreground sm:py-16">
        <div className="site-container">
          <header className="mb-9 max-w-3xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-developer-light">Recruiter resources</p>
            <h1 className="mt-4 text-4xl font-semibold tracking-[-0.055em] text-white sm:text-5xl">Résumé library</h1>
            <p className="mt-4 text-sm leading-7 text-slate-300 sm:text-base">
              Choose a role profile to preview the matching résumé content. The generated document uses the same information as the recruiter profile.
            </p>
          </header>

          <section aria-labelledby="static-resumes-heading" className="mb-10 rounded-xl border border-white/10 bg-surface-strong p-5 sm:p-7">
            <h2 id="static-resumes-heading" className="text-xl font-semibold text-white">Owner-supplied résumé files</h2>
            {availableStaticResumes.length ? (
              <ul className="mt-4 space-y-3">
                {availableStaticResumes.map((resume) => (
                  <li key={resume.id} className="flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="break-words font-medium text-white">{resume.title}</h3>
                      <p className="mt-1 text-sm text-slate-400">{resume.description}</p>
                    </div>
                    <a href={resume.filePath} download className="inline-flex min-h-11 items-center rounded-full border border-white/15 px-4 py-2 text-sm font-semibold text-white hover:bg-white/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-developer">Download PDF</a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-300">
                No owner-supplied résumé PDF is currently available for publication. The preview and generated PDF below are assembled from the same verified public profile data.
              </p>
            )}
          </section>

          <section aria-labelledby="generated-resume-heading">
            <div className="mb-6 flex min-w-0 flex-col gap-5 md:flex-row md:items-end md:justify-between">
              <div className="min-w-0">
                <h2 id="generated-resume-heading" className="text-2xl font-semibold text-white">Generated résumé preview</h2>
                <p className="mt-2 text-sm leading-6 text-slate-300">This HTML preview and the downloadable PDF are generated from one shared role profile.</p>
              </div>
              <div className="w-full min-w-0 md:max-w-sm">
                <RoleSelector roles={roles} selectedRoleId={profile.role.id} label="Choose a résumé profile" basePath="/recruiter/resumes" controlId="resume-role-selector" />
              </div>
            </div>
            <div className="mb-5 flex flex-wrap gap-3">
              <Link
                href={`/api/resume/${profile.role.id}`}
                className="inline-flex min-h-11 items-center justify-center rounded-full bg-developer px-5 py-3 text-sm font-semibold text-white hover:bg-developer/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-developer"
              >
                Download generated PDF
              </Link>
              <Link
                href={profile.role.id === "general" ? "/recruiter" : `/recruiter?role=${encodeURIComponent(profile.role.id)}`}
                className="inline-flex min-h-11 items-center justify-center rounded-full border border-white/15 px-5 py-3 text-sm font-semibold text-white hover:bg-white/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-developer"
              >
                View matching recruiter profile
              </Link>
              <Link
                href={`/assistant?mode=resume-recommendation&role=${encodeURIComponent(profile.role.id)}`}
                className="inline-flex min-h-11 items-center justify-center rounded-full border border-white/15 px-5 py-3 text-sm font-semibold text-white hover:bg-white/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-developer"
              >
                Ask Dual Edge AI for résumé guidance
              </Link>
            </div>
            <ResumePreview document={document} />
          </section>
        </div>
      </main>
      <footer className="bg-background px-6 text-foreground">
        <div className="site-container">
          <SiteFooter
            label="Résumé Library"
            tone="developer"
            links={[
              { label: "Home", href: "/" },
              { label: "About", href: "/about" },
              { label: "Recruiter Profiles", href: "/recruiter" },
              { label: "Engineering", href: "/developer" },
              { label: "Marketing", href: "/marketing" },
            ]}
          />
        </div>
      </footer>
    </>
  );
}
