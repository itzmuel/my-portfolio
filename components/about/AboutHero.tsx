import Link from "next/link";
import { PersonalMonogram } from "@/components/brand/PersonalMonogram";
import { aboutProfile } from "@/data/about";
import { portfolioProfile } from "@/data/profile";

export function AboutHero() {
  return (
    <section className="relative isolate overflow-hidden border-b border-white/10 px-6 py-16 sm:py-20 lg:py-24" aria-labelledby="about-hero-heading">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_78%_30%,rgba(139,92,246,0.16),transparent_30%),radial-gradient(circle_at_20%_85%,rgba(59,130,246,0.12),transparent_28%)]" />
      <div className="site-container relative grid min-w-0 items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="min-w-0">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-developer-light">{aboutProfile.eyebrow}</p>
          <h1 id="about-hero-heading" className="mt-6 max-w-4xl break-words text-5xl font-semibold leading-[0.96] tracking-[-0.065em] text-white sm:text-6xl lg:text-7xl">
            {aboutProfile.headline}
          </h1>
          <p className="mt-6 max-w-3xl break-words text-lg leading-8 text-slate-300 sm:text-xl sm:leading-9">{aboutProfile.introduction}</p>
          {portfolioProfile.publicLocation ? (
            <p className="mt-4 flex items-center gap-2 text-sm text-slate-400">
              <span aria-hidden="true">⌖</span>
              {portfolioProfile.publicLocation.displayLabel}
            </p>
          ) : null}
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={aboutProfile.primaryCta.href} className="site-button min-h-12 max-w-full break-words bg-developer px-5 text-white hover:bg-developer/90">{aboutProfile.primaryCta.label} <span aria-hidden="true" className="ml-2">→</span></Link>
            <Link href={aboutProfile.secondaryCta.href} className="site-button min-h-12 max-w-full break-words border border-white/15 bg-white/[0.03] px-5 text-white hover:bg-white/10">{aboutProfile.secondaryCta.label}</Link>
          </div>
        </div>
        <div className="mx-auto flex min-h-72 w-full max-w-md items-center justify-center rounded-2xl border border-white/10 bg-surface-strong p-8 sm:min-h-80">
          <div className="text-center">
            <PersonalMonogram size={112} className="mx-auto" />
            <p className="mt-6 text-xl font-semibold text-white">{portfolioProfile.name}</p>
            <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.18em] text-slate-400">{portfolioProfile.role}</p>
            <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.18em] text-slate-400">{portfolioProfile.publicLocation?.displayLabel}</p>
          </div>
        </div>
      </div>
    </section>
  );
}