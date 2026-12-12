import Image from "next/image";
import Link from "next/link";
import { homepageFeaturedWork } from "@/data/homepage";
import { ScrollReveal } from "@/components/home/ScrollReveal";

export function FeaturedWork() {
  if (homepageFeaturedWork.length === 0) {
    return null;
  }

  return (
    <section
      id="work"
      tabIndex={-1}
      className="home-anchor section-space border-b border-white/8"
      aria-labelledby="featured-work-title"
    >
      <div className="site-container">
        <ScrollReveal>
          <div className="mb-8 flex flex-col gap-3 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-developer-light">
                Selected work
              </p>
              <h2
                id="featured-work-title"
                className="mt-3 break-words text-3xl font-semibold tracking-[-0.055em] text-white sm:text-4xl"
              >
                Selected work across disciplines.
              </h2>
            </div>
            <Link
              href="/developer/projects"
              className="group inline-flex min-h-11 max-w-full flex-wrap items-center gap-2 self-start break-words text-sm font-medium text-slate-300 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-developer sm:self-auto"
            >
              Explore more work
              <span
                aria-hidden="true"
                className="text-developer-light transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none"
              >
                →
              </span>
            </Link>
          </div>
        </ScrollReveal>

        <div className="grid gap-5">
          {homepageFeaturedWork.map((work) => (
            <ScrollReveal key={work.id} delay={0.06}>
              <article className="group min-w-0 overflow-hidden rounded-xl border border-white/10 bg-surface-strong transition-colors hover:border-white/20">
                <Link
                  href={work.href}
                  target={work.external ? "_blank" : undefined}
                  rel={work.external ? "noopener noreferrer" : undefined}
                  className="grid h-full min-w-0 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-developer lg:grid-cols-[1.05fr_0.95fr]"
                >
                  <div className="relative aspect-[16/9] overflow-hidden bg-surface-strong lg:aspect-auto lg:min-h-[18rem]">
                    {work.image ? (
                      <Image
                        src={work.image}
                        alt={`${work.title} ${work.kind === "campaign" ? "campaign" : "project"}`}
                        fill
                        sizes="(min-width: 1280px) 672px, (min-width: 1024px) 50vw, 100vw"
                        quality={75}
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.025] motion-reduce:transform-none motion-reduce:transition-none"
                      />
                    ) : (
                      <div
                        aria-hidden="true"
                        className="flex h-full items-center justify-center bg-gradient-to-br from-surface-strong via-background to-developer/10"
                      >
                        <span className="font-mono text-5xl font-medium tracking-[-0.08em] text-white/20">
                          {work.title
                            .split(/\s+/)
                            .map((word) => word[0])
                            .join("")
                            .slice(0, 3)
                            .toUpperCase()}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="flex min-w-0 flex-col justify-center p-5 sm:p-7 lg:p-9">
                    <p
                      className={`font-mono text-[10px] uppercase tracking-[0.2em] ${
                        work.kind === "campaign"
                          ? "text-marketing-light"
                          : "text-developer-light"
                      }`}
                    >
                      {work.kind === "campaign"
                        ? work.campaign.category
                        : work.category}
                    </p>
                    <div className="mt-3 flex min-w-0 items-start justify-between gap-4">
                      <h3 className="break-words text-2xl font-semibold tracking-[-0.04em] text-white sm:text-3xl">
                        {work.title}
                      </h3>
                      <span
                        aria-hidden="true"
                        className="mt-1 text-lg text-developer-light transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none"
                      >
                        →
                      </span>
                    </div>
                    <p className="mt-3 max-w-2xl break-words text-sm leading-6 text-slate-300">
                      {work.description}
                    </p>
                    {work.external ? (
                      <span className="sr-only"> (opens in a new tab)</span>
                    ) : null}
                    {work.kind === "project" && work.technologies?.length ? (
                      <p className="mt-5 break-words text-xs text-slate-400">
                        {work.technologies.join(" · ")}
                      </p>
                    ) : null}
                    {work.kind === "campaign" && work.campaign.primaryMetric ? (
                      <p className="mt-5 break-words text-xs font-medium text-marketing-light">
                        {typeof work.campaign.primaryMetric.numericValue === "number"
                          ? `${work.campaign.primaryMetric.displayPrefix ?? ""}${work.campaign.primaryMetric.numericValue.toLocaleString("en-CA")}${work.campaign.primaryMetric.displaySuffix ?? ""}`
                          : work.campaign.primaryMetric.qualitativeDescription}
                        {work.campaign.primaryMetric.displayLabel
                          ? ` · ${work.campaign.primaryMetric.displayLabel}`
                          : ""}
                      </p>
                    ) : work.kind === "campaign" && work.campaign.channels?.length ? (
                      <p className="mt-5 break-words text-xs text-slate-400">
                        {work.campaign.channels.join(" · ")}
                      </p>
                    ) : null}
                  </div>
                </Link>
              </article>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
