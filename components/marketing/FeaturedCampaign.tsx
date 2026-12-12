import Image from "next/image";
import Link from "next/link";
import type { PublicMarketingCampaign } from "@/types/portfolio";

export function FeaturedCampaign({ campaign }: { campaign?: PublicMarketingCampaign }) {
  if (!campaign) {
    return (
      <div className="grid min-h-72 overflow-hidden rounded-2xl border border-white/10 bg-[#211831]/70 lg:grid-cols-[1fr_1fr]">
        <div className="flex min-h-72 items-center justify-center bg-[linear-gradient(145deg,#211831,#110D20)]">
          <span className="font-mono text-5xl font-semibold tracking-[-0.08em] text-[#A78BFA]/25">WORK</span>
        </div>
        <div className="flex flex-col justify-center p-[16px] sm:p-[24px]">
          <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#A78BFA]">Marketing work overview</p>
          <h3 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-[#F5F3FF]">Strategy supported by real-world delivery.</h3>
          <p className="mt-4 text-sm leading-7 text-[#C8BCE5]">Selected work and experience are presented only where accurate public information is available.</p>
          <Link href="#experience" className="mt-6 inline-flex min-h-11 items-center text-sm font-semibold text-[#A78BFA]">View experience <span aria-hidden="true" className="ml-2">→</span></Link>
        </div>
      </div>
    );
  }

  return (
    <article className="grid min-w-0 overflow-hidden rounded-2xl border border-white/10 bg-[#211831]/70 lg:grid-cols-[1.15fr_0.85fr]">
      <div className="relative min-h-72 overflow-hidden bg-[linear-gradient(145deg,#211831,#110D20)]">
        {campaign.image ? (
          <Image src={campaign.image} alt={campaign.imageAlt ?? `${campaign.title} project imagery`} fill sizes="(min-width: 1024px) 58vw, 100vw" className="object-cover" />
        ) : (
          <div aria-hidden="true" className="flex h-full min-h-72 items-center justify-center">
            <span className="font-mono text-5xl font-semibold tracking-[-0.08em] text-[#A78BFA]/25">{campaign.title.split(/\s+/).map((word) => word[0]).join("").slice(0, 3).toUpperCase()}</span>
          </div>
        )}
      </div>
      <div className="flex min-w-0 flex-col justify-center p-[16px] sm:p-[24px] lg:p-[32px]">
        <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#A78BFA]">{campaign.category}</p>
        <h3 className="mt-4 break-words text-4xl font-semibold leading-[1] tracking-[-0.05em] text-[#F5F3FF]">{campaign.title}</h3>
        {campaign.brand ? <p className="mt-3 text-sm text-[#C8BCE5]">{campaign.brand}{campaign.agency ? ` · ${campaign.agency}` : ""}{campaign.period ? ` · ${campaign.period}` : ""}</p> : null}
        <p className="mt-5 break-words text-base leading-8 text-[#C8BCE5]">{campaign.summary}</p>
        {campaign.role ? <p className="mt-5 text-sm text-[#F97316]">Individual role: {campaign.role}</p> : null}
        {campaign.outcomes?.find((outcome) => outcome.featuredMetric) ? (() => {
          const metric = campaign.outcomes?.find((outcome) => outcome.featuredMetric);
          if (!metric) return null;
          const value = typeof metric.numericValue === "number"
            ? `${metric.displayPrefix ?? ""}${metric.numericValue.toLocaleString("en-CA")}${metric.displaySuffix ?? ""}`
            : metric.qualitativeDescription;
          return value ? (
            <div className="mt-6 border-l border-[#F97316]/60 pl-5">
              <p className="text-4xl font-semibold tracking-[-0.05em] text-[#F5F3FF]">{value}</p>
              <p className="mt-2 text-sm text-[#C8BCE5]">{metric.displayLabel}</p>
            </div>
          ) : null;
        })() : null}
        {campaign.contributions?.length ? (
          <ul className="mt-5 space-y-2 text-sm leading-6 text-[#C8BCE5]">
            {campaign.contributions.map((item) => <li key={item} className="break-words">• {item}</li>)}
          </ul>
        ) : null}
        {campaign.outcomeDescriptions?.length ? (
          <ul className="mt-5 space-y-2 text-sm leading-6 text-[#C8BCE5]">
            {campaign.outcomeDescriptions.slice(0, 3).map((item) => <li key={item} className="break-words">• {item}</li>)}
          </ul>
        ) : null}
        {campaign.externalCampaignUrl || campaign.caseStudyUrl ? (
          <a href={campaign.externalCampaignUrl ?? campaign.caseStudyUrl} target={campaign.externalCampaignUrl ? "_blank" : undefined} rel={campaign.externalCampaignUrl ? "noopener noreferrer" : undefined} className="mt-7 inline-flex min-h-12 max-w-full items-center justify-center rounded-lg border border-[#A78BFA]/35 px-5 text-sm font-semibold text-[#F5F3FF] hover:bg-[#8B5CF6]/12 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-marketing-light">
            View work <span aria-hidden="true" className="ml-2">→</span>{campaign.externalCampaignUrl ? <span className="sr-only"> (opens in a new tab)</span> : null}
          </a>
        ) : null}
      </div>
    </article>
  );
}
