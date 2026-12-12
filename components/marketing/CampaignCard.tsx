import Image from "next/image";
import type { PublicMarketingCampaign } from "@/types/portfolio";

interface CampaignCardProps {
  campaign: PublicMarketingCampaign;
  headingLevel?: "h2" | "h3";
}

export function CampaignCard({ campaign, headingLevel = "h3" }: CampaignCardProps) {
  const Heading = headingLevel;
  return (
    <article className="min-w-0 overflow-hidden rounded-2xl border border-white/10 bg-[#211831]/72">
      <div className="relative min-h-56 overflow-hidden bg-[linear-gradient(145deg,#211831,#110D20)]">
        {campaign.image ? (
          <Image src={campaign.image} alt={campaign.imageAlt ?? `${campaign.title} campaign`} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
        ) : (
          <div aria-hidden="true" className="flex min-h-56 items-center justify-center">
            <span className="font-mono text-4xl font-semibold tracking-[-0.08em] text-[#A78BFA]/25">{campaign.title.split(/\s+/).map((word) => word[0]).join("").slice(0, 3).toUpperCase()}</span>
          </div>
        )}
      </div>
      <div className="p-[16px] sm:p-[24px]">
        <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#A78BFA]">{campaign.category}</p>
        <Heading className="mt-3 break-words text-2xl font-semibold tracking-[-0.04em] text-[#F5F3FF]">{campaign.title}</Heading>
        {campaign.brand ? <p className="mt-2 break-words text-sm text-[#C8BCE5]">{campaign.brand}{campaign.agency ? ` · ${campaign.agency}` : ""}{campaign.period ? ` · ${campaign.period}` : ""}</p> : null}
        <p className="mt-4 break-words text-sm leading-7 text-[#C8BCE5]">{campaign.summary}</p>
        {campaign.role ? <p className="mt-4 break-words text-sm text-[#F97316]">Role: {campaign.role}</p> : null}
        {campaign.outcomes?.find((outcome) => outcome.featuredMetric) ? (() => {
          const metric = campaign.outcomes?.find((outcome) => outcome.featuredMetric);
          if (!metric) return null;
          const value = typeof metric.numericValue === "number"
            ? `${metric.displayPrefix ?? ""}${metric.numericValue.toLocaleString("en-CA")}${metric.displaySuffix ?? ""}`
            : undefined;
          return value ? (
            <div className="mt-5 border-l border-[#F97316]/60 pl-4">
              <p className="text-3xl font-semibold tracking-[-0.04em] text-[#F5F3FF]">{value}</p>
              <p className="mt-1 text-xs text-[#C8BCE5]">{metric.displayLabel}</p>
            </div>
          ) : null;
        })() : null}
        {campaign.channels?.length ? <p className="mt-5 text-xs uppercase tracking-[0.12em] text-[#A78BFA]">{campaign.channels.join(" · ")}</p> : null}
        {campaign.externalCampaignUrl || campaign.caseStudyUrl ? (
          <a href={campaign.externalCampaignUrl ?? campaign.caseStudyUrl} target={campaign.externalCampaignUrl ? "_blank" : undefined} rel={campaign.externalCampaignUrl ? "noopener noreferrer" : undefined} className="mt-6 inline-flex min-h-11 items-center rounded-lg border border-[#A78BFA]/35 px-4 text-sm font-semibold text-[#F5F3FF] hover:bg-[#8B5CF6]/12 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-marketing-light">
            View work <span aria-hidden="true" className="ml-2">→</span>{campaign.externalCampaignUrl ? <span className="sr-only"> (opens in a new tab)</span> : null}
          </a>
        ) : null}
      </div>
    </article>
  );
}
