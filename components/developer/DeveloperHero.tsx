import Image from "next/image";
import Link from "next/link";
import { portfolioProfile } from "@/data/profile";

export function DeveloperHero() {
  return (
    <section className="relative overflow-hidden border-b border-white/10">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_68%_36%,rgba(59,130,246,0.16),transparent_42%)]" />
      <div className="site-container relative grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:py-24">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-developer-light">
            Software Developer · Product Builder
          </p>
          <h1 className="mt-6 max-w-3xl text-5xl font-semibold leading-[0.98] tracking-[-0.06em] text-white sm:text-6xl lg:text-7xl">
            I build software around real user needs.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300 sm:text-xl sm:leading-9">
            {portfolioProfile.summary} My work spans mobile app development and web
            interfaces, with a focus on clear, practical experiences.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="#work"
              className="site-button bg-developer text-white transition-colors hover:bg-developer/90"
            >
              Explore selected work
              <span aria-hidden="true" className="ml-2">↘</span>
            </Link>
            <a
              href={`mailto:${portfolioProfile.email}`}
              className="site-button border border-white/15 bg-white/5 text-white hover:bg-white/10"
            >
              Get in touch
            </a>
          </div>
          <p className="mt-8 text-xs text-slate-400">
            Published project details are limited to repository-backed information.
          </p>
        </div>

        <div className="relative mx-auto w-full max-w-lg">
          <div className="absolute -inset-4 rounded-[2rem] bg-developer/10 blur-2xl" />
          <div className="relative overflow-hidden rounded-2xl border border-white/12 bg-surface-strong shadow-2xl shadow-black/30">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-400">
              Developer workspace / Samuel Onyenwe
              </p>
              <span className="h-2 w-2 rounded-full bg-developer-light" aria-hidden="true" />
            </div>
            <div className="relative aspect-[4/5]">
              <Image
              src="/images/home/developer.png"
              alt="Samuel Onyenwe working at a computer"
                fill
                loading="eager"
                fetchPriority="high"
                sizes="(min-width: 1024px) 48vw, 100vw"
              className="object-cover object-top"
              />
            </div>
          </div>
          <div className="absolute -bottom-5 right-4 hidden rounded-lg border border-white/10 bg-[#0b1628]/95 px-4 py-3 shadow-xl sm:block">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-400">
              Mobile stack
            </p>
            <p className="mt-1 text-sm font-medium text-white">Flutter <span className="text-developer-light">/</span> Dart</p>
          </div>
        </div>
      </div>
    </section>
  );
}
