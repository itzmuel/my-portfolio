import Image from "next/image";
import Link from "next/link";
import type { PublicCaseStudyRecord } from "@/types/case-study";

interface CaseStudyHeroProps {
  study: PublicCaseStudyRecord;
  backHref: string;
  backLabel: string;
  metadata: readonly { label: string; value: string }[];
  repositoryUrl?: string;
  heroMedia?: { src: string; alt: string };
  heroMetric?: { value: string; label: string };
}

export function CaseStudyHero({ study, backHref, backLabel, metadata, repositoryUrl, heroMedia, heroMetric }: CaseStudyHeroProps) {
  const engineering = study.discipline === "Engineering";
  return (
    <header className={`relative overflow-hidden border-b ${engineering ? "border-white/10" : "border-white/10"}`}>
      <div className="site-container py-12 sm:py-16 lg:py-20">
        <Link href={backHref} className="inline-flex min-h-11 items-center text-sm text-slate-300 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-developer">
          â† {backLabel}
        </Link>
        <div className="mt-8 grid items-end gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="min-w-0">
            <p className={`font-mono text-[10px] uppercase tracking-[0.22em] ${engineering ? "text-developer-light" : "text-marketing-light"}`}>
              {study.discipline} case study
            </p>
            <h1 className="mt-5 break-words text-5xl font-semibold leading-[0.94] tracking-[-0.065em] text-white sm:text-6xl lg:text-7xl">{study.title}</h1>
            <p className="mt-5 max-w-2xl text-xl leading-8 text-slate-200 sm:text-2xl sm:leading-9">{study.subtitle}</p>
            {heroMetric ? (
              <div className="mt-7 border-l border-marketing-warm/70 pl-5">
                <p className="text-4xl font-semibold tracking-[-0.05em] text-white sm:text-5xl">{heroMetric.value}</p>
                <p className="mt-2 text-sm text-slate-300">{heroMetric.label}</p>
                <p className="mt-2 text-xs text-slate-400">Reported campaign-level outcome supplied by the portfolio owner.</p>
              </div>
            ) : null}
          </div>
          <div className="min-w-0 rounded-2xl border border-white/10 bg-surface-strong p-5 sm:p-6">
            <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
              {metadata.map((item) => (
                <div key={item.label} className="border-b border-white/8 pb-3 last:border-0 last:pb-0">
                  <dt className="font-mono text-[11px] uppercase tracking-[0.16em] text-slate-400">{item.label}</dt>
                  <dd className="mt-2 break-words text-sm font-medium text-white">{item.value}</dd>
                </div>
              ))}
            </dl>
            {heroMedia ? (
              <div className="relative mt-5 aspect-[9/16] w-full max-w-[14rem] overflow-hidden rounded-xl border border-white/10 bg-background">
                <Image src={heroMedia.src} alt={heroMedia.alt} fill sizes="(min-width: 1024px) 224px, 50vw" className="object-contain" />
              </div>
            ) : null}
            {repositoryUrl ? (
              <a href={repositoryUrl} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex min-h-11 items-center rounded-lg border border-white/15 px-4 text-sm font-semibold text-white hover:bg-white/10">
                View repository<span className="sr-only"> (opens in a new tab)</span>
              </a>
            ) : null}
          </div>
        </div>
        <p className="mt-10 max-w-4xl text-lg leading-8 text-slate-300 sm:text-xl sm:leading-9">{study.overview}</p>
      </div>
    </header>
  );
}