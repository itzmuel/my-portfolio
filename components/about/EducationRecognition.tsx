import Link from "next/link";
import { certificationRecords, educationRecords, recognitionRecords } from "@/data/developer";

const certificationStatusLabels = {
  "in-progress": "In progress",
  earned: "Earned",
  expired: "Expired",
} as const;

export function EducationRecognition() {
  const education = educationRecords.filter((record) => record.verificationStatus === "verified");
  const recognition = recognitionRecords.find((record) => record.id === "fixmycity-best-project" && record.verificationStatus === "verified");
  const certifications = certificationRecords.filter((record) => record.verificationStatus === "verified" && record.publicVisibility);

  return (
    <section id="education" tabIndex={-1} className="scroll-mt-24 border-b border-white/10 px-6 py-16 sm:py-20" aria-labelledby="about-education-heading">
      <div className="site-container">
        <h2 id="about-education-heading" className="max-w-3xl break-words text-4xl font-semibold leading-[1] tracking-[-0.055em] text-white sm:text-5xl">Education and continuous learning.</h2>
        <div className="mt-10 grid min-w-0 gap-5 lg:grid-cols-2">
          <div className="grid gap-4">
            {education.map((record) => (
              <article key={record.id} className="min-w-0 rounded-xl border border-white/10 bg-surface-strong p-4 sm:p-6">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-developer-light">Education</p>
                <h3 className="mt-4 break-words text-xl font-semibold text-white">{record.qualification}</h3>
                <p className="mt-2 break-words text-sm text-slate-300">{record.institution}</p>
                {record.completed ? <p className="mt-3 text-sm text-slate-400">Graduated</p> : null}
              </article>
            ))}
          </div>
          <div className="grid gap-4">
            {recognition ? (
              <article className="min-w-0 rounded-xl border border-developer/25 bg-developer/8 p-4 sm:p-6">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-developer-light">Recognition</p>
                <h3 className="mt-4 break-words text-xl font-semibold text-white">{recognition.title}</h3>
                <p className="mt-3 break-words text-sm leading-7 text-slate-300">{recognition.description}</p>
                <Link href="/developer/fixmycity" className="mt-5 inline-flex min-h-11 items-center text-sm font-semibold text-developer-light">View FixMyCity <span aria-hidden="true" className="ml-2">→</span></Link>
              </article>
            ) : null}
            {certifications.map((record) => (
              <article key={record.id} className="min-w-0 rounded-xl border border-white/10 bg-surface-strong p-4 sm:p-6">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-marketing-light">Professional development</p>
                <h3 className="mt-4 break-words text-xl font-semibold text-white">{record.name}</h3>
                <p className="mt-2 break-words text-sm text-slate-300">{record.issuer} · {certificationStatusLabels[record.status]}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}