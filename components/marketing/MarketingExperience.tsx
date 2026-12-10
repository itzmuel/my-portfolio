import { educationRecords } from "@/data/developer";
import { professionalExperience } from "@/data/experience";

export function MarketingExperience() {
  const experience = professionalExperience.filter(
    (record) => record.verificationStatus === "verified" && record.marketingRoleRelevance?.length,
  );
  const education = educationRecords.find(
    (record) => record.id === "covenant-marketing" && record.verificationStatus === "verified",
  );

  return (
    <section id="experience" tabIndex={-1} className="scroll-mt-24 border-b border-white/10 px-6 py-16 sm:py-20" aria-labelledby="marketing-experience-heading">
      <div className="site-container">
        <div className="max-w-2xl">
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#A78BFA]">Experience</p>
          <h2 id="marketing-experience-heading" className="mt-4 break-words text-4xl font-semibold leading-[1] tracking-[-0.055em] text-[#F5F3FF] sm:text-5xl">Commercial context, backed by education.</h2>
        </div>
        <div className="mt-10 grid gap-5 lg:grid-cols-[1fr_0.55fr]">
          <div className="grid gap-4">
            {experience.map((record) => (
              <article key={record.id} className="min-w-0 rounded-2xl border border-white/10 bg-[#211831]/70 p-[16px] sm:p-[24px]">
                <p className="break-words text-xs uppercase tracking-[0.16em] text-[#F97316]">{record.organization} · {[record.startDate, record.endDate].filter(Boolean).join(" – ")}</p>
                <h3 className="mt-3 break-words text-2xl font-semibold text-[#F5F3FF]">{record.role}</h3>
                {record.summary ? <p className="mt-4 break-words text-sm leading-7 text-[#C8BCE5]">{record.summary}</p> : null}
                {record.responsibilities?.length ? (
                  <ul className="mt-5 flex flex-wrap gap-2 text-sm text-[#C8BCE5]">
                    {record.responsibilities.map((responsibility) => <li key={responsibility} className="max-w-full break-words rounded-lg border border-white/10 px-3 py-2">{responsibility}</li>)}
                  </ul>
                ) : null}
              </article>
            ))}
          </div>
          {education ? (
            <article className="min-w-0 rounded-2xl border border-[#A78BFA]/25 bg-[#211831]/55 p-[16px] sm:p-[24px]">
              <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#A78BFA]">Education</p>
              <h3 className="mt-4 break-words text-2xl font-semibold text-[#F5F3FF]">{education.qualification}</h3>
              <p className="mt-3 break-words text-sm text-[#C8BCE5]">{education.institution}</p>
            </article>
          ) : null}
        </div>
      </div>
    </section>
  );
}
