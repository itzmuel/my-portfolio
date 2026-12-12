import Link from "next/link";
import type { RecruiterProfileDTO } from "@/types/recruiter";
import { RecruiterEvidenceCard } from "./RecruiterEvidenceCard";
import { RecruiterShareProfile } from "./RecruiterShareProfile";

export function RecruiterRoleProfile({ profile }: { profile: RecruiterProfileDTO }) {
  const projectEvidence = profile.evidence.filter((item) => item.type === "project");
  const campaignEvidence = profile.evidence.filter((item) => item.type === "campaign");

  return (
    <section
      id="role-profile"
      tabIndex={-1}
      className="scroll-mt-8 border-b border-white/10 px-6 py-14 sm:py-18"
      aria-labelledby="role-profile-heading"
    >
      <div className="site-container">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_17rem]">
          <div className="min-w-0">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-developer-light">
              {profile.role.discipline} · Recruiter profile
            </p>
            <h2 id="role-profile-heading" className="mt-4 break-words text-4xl font-semibold tracking-[-0.055em] text-white sm:text-5xl">
              {profile.role.title}
            </h2>
            <p className="mt-3 break-words text-lg text-slate-300">{profile.name} · {profile.professionalIdentity}</p>
            <p className="mt-5 max-w-3xl break-words text-sm leading-7 text-slate-300 sm:text-base">
              {profile.professionalSummary}
            </p>

            <section className="mt-10" aria-labelledby="recruiter-capabilities-heading">
              <h3 id="recruiter-capabilities-heading" className="text-2xl font-semibold text-white">Relevant capabilities</h3>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {profile.capabilities.map((capability) => (
                  <article key={capability.id} className="min-w-0 rounded-xl border border-white/10 bg-surface-strong p-5">
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-400">{capability.group}</p>
                    <h4 className="mt-2 break-words text-lg font-semibold text-white">{capability.title}</h4>
                    <p className="mt-2 break-words text-sm leading-6 text-slate-300">{capability.description}</p>
                    {capability.evidence.length ? (
                      <p className="mt-3 break-words text-xs leading-5 text-slate-400">
                        Evidence: {capability.evidence.map((item) => item.title).join(" · ")}
                      </p>
                    ) : null}
                  </article>
                ))}
              </div>
            </section>

            {projectEvidence.length ? (
              <section className="mt-12" aria-labelledby="recruiter-projects-heading">
                <h3 id="recruiter-projects-heading" className="text-2xl font-semibold text-white">Supporting projects</h3>
                <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {projectEvidence.map((item) => <RecruiterEvidenceCard key={`${item.type}:${item.id}`} evidence={item} />)}
                </div>
              </section>
            ) : null}

            {campaignEvidence.length ? (
              <section className="mt-12" aria-labelledby="recruiter-campaigns-heading">
                <h3 id="recruiter-campaigns-heading" className="text-2xl font-semibold text-white">Supporting campaigns</h3>
                <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {campaignEvidence.map((item) => <RecruiterEvidenceCard key={`${item.type}:${item.id}`} evidence={item} />)}
                </div>
              </section>
            ) : null}

            {profile.experience.length ? (
              <section className="mt-12" aria-labelledby="recruiter-experience-heading">
                <h3 id="recruiter-experience-heading" className="text-2xl font-semibold text-white">Relevant employment</h3>
                <div className="mt-5 space-y-4">
                  {profile.experience.map((item) => (
                    <article key={item.id} className="min-w-0 rounded-xl border border-white/10 bg-surface-strong p-5">
                      <p className="font-mono text-xs text-slate-400">{[item.startDate, item.endDate].filter(Boolean).join(" – ")}</p>
                      <h4 className="mt-2 break-words text-lg font-semibold text-white">{item.role}</h4>
                      <p className="mt-1 break-words text-sm text-slate-300">{item.organization}</p>
                      {item.summary ? <p className="mt-3 break-words text-sm leading-6 text-slate-300">{item.summary}</p> : null}
                      {item.responsibilities.length ? (
                        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-300">
                          {item.responsibilities.map((responsibility) => <li key={responsibility}>{responsibility}</li>)}
                        </ul>
                      ) : null}
                    </article>
                  ))}
                </div>
                {profile.role.id === "general" ? (
                  <Link href="/about#journey" className="mt-4 inline-flex min-h-11 items-center text-sm font-medium text-developer-light underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-developer">
                    View the complete public professional timeline
                  </Link>
                ) : null}
              </section>
            ) : null}

            <section className="mt-12" aria-labelledby="recruiter-qualifications-heading">
              <h3 id="recruiter-qualifications-heading" className="text-2xl font-semibold text-white">Education, recognition and certification</h3>
              <div className="mt-5 grid gap-4 md:grid-cols-3">
                <article className="min-w-0 rounded-xl border border-white/10 bg-surface-strong p-5">
                  <h4 className="font-semibold text-white">Education</h4>
                  {profile.education.length ? (
                    <ul className="mt-3 space-y-3 text-sm text-slate-300">
                      {profile.education.map((item) => <li key={item.id}><span className="font-medium text-white">{item.qualification}</span><br />{item.institution}{item.completed ? " · Graduated" : ""}</li>)}
                    </ul>
                  ) : <p className="mt-3 text-sm text-slate-400">No role-specific education records are included.</p>}
                </article>
                <article className="min-w-0 rounded-xl border border-white/10 bg-surface-strong p-5">
                  <h4 className="font-semibold text-white">Recognition</h4>
                  {profile.recognition.length ? (
                    <ul className="mt-3 space-y-3 text-sm text-slate-300">
                      {profile.recognition.map((item) => <li key={item.id}><span className="font-medium text-white">{item.title}</span>{item.awardingBody ? <><br />{item.awardingBody}</> : null}{item.description ? <p className="mt-1 leading-6">{item.description}</p> : null}</li>)}
                    </ul>
                  ) : <p className="mt-3 text-sm text-slate-400">No role-specific recognition is included.</p>}
                </article>
                <article className="min-w-0 rounded-xl border border-white/10 bg-surface-strong p-5">
                  <h4 className="font-semibold text-white">Certification</h4>
                  {profile.certifications.length ? (
                    <ul className="mt-3 space-y-3 text-sm text-slate-300">
                      {profile.certifications.map((item) => <li key={item.id}><span className="font-medium text-white">{item.name}</span><br />{item.issuer} · {item.status === "in-progress" ? "In progress" : item.status}</li>)}
                    </ul>
                  ) : <p className="mt-3 text-sm text-slate-400">No role-specific certification records are included.</p>}
                </article>
              </div>
            </section>
          </div>

          <aside className="h-fit min-w-0 rounded-xl border border-white/10 bg-surface-strong p-5 lg:sticky lg:top-8">
            <h3 className="text-lg font-semibold text-white">Continue the conversation</h3>
            <p className="mt-2 text-sm leading-6 text-slate-300">Review the role-focused résumé or share this profile with your team.</p>
            <Link
              href={`/recruiter/resumes?role=${profile.role.id}`}
              className="mt-5 flex min-h-11 items-center justify-center rounded-lg bg-developer px-4 py-3 text-center text-sm font-semibold text-white hover:bg-developer/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-developer"
            >
              Preview résumé
            </Link>
            <Link
              href={`/api/resume/${profile.role.id}`}
              className="mt-2 flex min-h-11 items-center justify-center rounded-lg border border-white/15 px-4 py-3 text-center text-sm font-semibold text-white hover:bg-white/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-developer"
            >
              Download generated PDF
            </Link>
            <RecruiterShareProfile roleId={profile.role.id} />
          </aside>
        </div>
      </div>
    </section>
  );
}
