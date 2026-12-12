import Link from "next/link";
import { professionalExperience } from "@/data/experience";
import { publicMarketingCampaigns } from "@/data/marketing";

const timelineOrder = [
  "maxx-connection-brand-strategist",
  "itwize-application-developer",
  "helgg-e-mobility-brand-strategy",
  "fidelity-bank-production-sales-intern",
] as const;

export function ProfessionalTimeline() {
  const records = timelineOrder
    .map((id) => professionalExperience.find((record) => record.id === id))
    .filter((record): record is NonNullable<typeof record> => Boolean(record && record.verificationStatus === "verified"));

  return (
    <section id="journey" tabIndex={-1} className="scroll-mt-24 border-b border-white/10 px-6 py-16 sm:py-20" aria-labelledby="about-journey-heading">
      <div className="site-container">
        <div className="max-w-3xl">
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-marketing-light">Professional journey</p>
          <h2 id="about-journey-heading" className="mt-4 break-words text-4xl font-semibold leading-[1] tracking-[-0.055em] text-white sm:text-5xl">A multidisciplinary professional journey.</h2>
        </div>
        <div className="mt-10 space-y-4">
          {records.map((record) => (
            <article key={record.id} className="grid min-w-0 gap-4 rounded-xl border border-white/10 bg-surface-strong p-4 sm:p-6 md:grid-cols-[10rem_1fr]">
              <p className="font-mono text-[11px] uppercase leading-6 tracking-[0.12em] text-slate-400">
                {[record.startDate, record.endDate].filter(Boolean).join(" â€“ ")}
              </p>
              <div className="min-w-0">
                <h3 className="break-words text-xl font-semibold text-white">{record.role}</h3>
                <p className="mt-2 break-words text-sm text-slate-300">{record.organization}{record.employmentType ? ` Â· ${record.employmentType}` : ""}</p>
                {record.summary ?                 <p className="mt-4 min-w-0 break-words text-sm leading-7 text-slate-300">{record.summary}</p> : null}
                {record.responsibilities?.length ? (
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {record.responsibilities.map((responsibility) => (
                      <li key={responsibility} className="max-w-full break-words rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300">{responsibility}</li>
                    ))}
                  </ul>
                ) : null}
                {record.associatedCampaignIds?.length ? (
                  <div className="mt-5 flex flex-wrap gap-3">
                    {record.associatedCampaignIds.map((id) => {
                      const campaign = publicMarketingCampaigns.find((item) => item.id === id);
                      if (!campaign) return null;
                      return (
                        <Link key={id} href={`/marketing#campaign-${id}`} className="text-sm text-marketing-light underline decoration-white/20 underline-offset-4 hover:text-white">
                          {campaign.title}
                        </Link>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}