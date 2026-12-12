import Image from "next/image";
import Link from "next/link";
import type { PublicEvidenceRecord } from "@/types/portfolio";
import { formatCampaignMetric } from "@/lib/campaign-metrics";

function isExternal(href: string) {
  return /^https?:\/\//i.test(href);
}

export function RecruiterEvidenceCard({ evidence }: { evidence: PublicEvidenceRecord }) {
  const accent = evidence.type === "campaign" ? "text-marketing-light" : "text-developer-light";
  const fallbackAccent = evidence.type === "campaign"
    ? "text-marketing-light/40"
    : "text-developer-light/40";
  const campaignMetric = evidence.campaignOutcome
    ? formatCampaignMetric(evidence.campaignOutcome)
    : undefined;

  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-white/10 bg-surface-strong">
      <div className="relative aspect-[16/8] overflow-hidden bg-[linear-gradient(135deg,#10213b,#171429)]">
        {evidence.image ? (
          <Image
            src={evidence.image}
            alt={evidence.imageAlt ?? ""}
            fill
            sizes="(min-width: 1024px) 360px, 100vw"
            className="object-cover"
          />
        ) : (
          <div aria-hidden="true" className="flex h-full items-center justify-center">
            <span className={`font-mono text-4xl font-medium tracking-[-0.08em] ${fallbackAccent}`}>
              {evidence.title.split(/\s+/).map((part) => part[0]).join("").slice(0, 3).toUpperCase()}
            </span>
          </div>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col p-5">
        <p className={`font-mono text-[10px] uppercase tracking-[0.16em] ${accent}`}>
          {evidence.type} {evidence.category ? `· ${evidence.category}` : ""}
        </p>
        <h3 className="mt-3 break-words text-xl font-semibold text-white">{evidence.title}</h3>
        {evidence.type === "experience" && evidence.period ? (
          <p className="mt-2 break-words text-xs text-slate-400">
            {evidence.employmentRole} · {evidence.organization} · {evidence.period}
          </p>
        ) : null}
        {evidence.projectType || evidence.lifecycleStatus ? (
          <p className="mt-2 break-words text-xs capitalize text-slate-400">
            {[evidence.projectType, evidence.lifecycleStatus].filter(Boolean).join(" · ")}
          </p>
        ) : null}
        <p className="mt-3 break-words text-sm leading-6 text-slate-300">{evidence.summary}</p>
        {evidence.technologies?.length ? (
          <p className="mt-4 break-words text-xs leading-5 text-slate-400">
            {evidence.technologies.join(" · ")}
          </p>
        ) : null}
        {campaignMetric ? (
          <p className="mt-4 border-l border-marketing-light/60 pl-3 text-sm text-white">
            <span className="font-semibold">{campaignMetric}</span>
            <span className="mt-1 block text-xs text-slate-400">
              {evidence.campaignOutcome?.displayLabel} · campaign-level outcome reported by the portfolio owner; not attributed solely to Samuel.
            </span>
          </p>
        ) : null}
        <div className="mt-auto pt-5">
          {isExternal(evidence.destination) ? (
            <a
              href={evidence.destination}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex min-h-11 items-center text-sm font-semibold ${accent} focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-developer`}
            >
              View {evidence.type === "project" ? "project source" : evidence.type === "campaign" ? "campaign" : "experience"}
              <span aria-hidden="true" className="ml-2">↗</span>
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ) : (
            <Link
              href={evidence.destination}
              className={`inline-flex min-h-11 items-center text-sm font-semibold ${accent} focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-developer`}
            >
              Explore {evidence.title}
              <span aria-hidden="true" className="ml-2">→</span>
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
