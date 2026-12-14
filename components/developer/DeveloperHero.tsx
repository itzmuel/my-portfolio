import Image from "next/image";
import Link from "next/link";
import { portfolioProfile } from "@/data/profile";
import { softwareProjects } from "@/data/projects";

export function DeveloperHero() {
  const mobileStack = softwareProjects
    .find(
      (project) =>
        project.id === "fixmycity" &&
        project.verificationStatus === "verified" &&
        project.visibility === "public",
    )
    ?.technologyGroups?.find((group) => group.category === "Mobile development")
    ?.items.slice(0, 2);

  return (
    <section id="top" className="relative overflow-hidden border-b border-white/10">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_68%_36%,rgba(59,130,246,0.16),transparent_42%)]" />
      <div className="site-container relative grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:py-24">
        <div className="min-w-0">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-developer-light">
            Software Developer · Product Builder
          </p>
          <h1 className="mt-6 max-w-3xl break-words text-5xl font-semibold leading-[0.98] tracking-[-0.06em] text-white sm:text-6xl lg:text-7xl">
            Engineering solutions with a business mindset.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300 sm:text-xl sm:leading-9">
            I&apos;m Samuel Onyenwe, a software developer with a multidisciplinary background in
            mobile development, web engineering, business automation and marketing strategy. I
            combine technical expertise with commercial understanding to build practical,
            user-focused digital products.
          </p>
          <div className="mt-8 flex min-w-0 flex-wrap gap-3">
            <Link
              href="#work"
              className="site-button max-w-full whitespace-normal break-words bg-developer text-white transition-colors hover:bg-developer/90"
            >
              Explore selected work
              <span aria-hidden="true" className="ml-2">↘</span>
            </Link>
            <Link
              href="/about"
              className="site-button max-w-full whitespace-normal break-words border border-white/15 bg-white/5 text-white hover:bg-white/10"
            >
              More about my background
            </Link>
            <Link
              href="/contact?type=collaboration"
              className="site-button max-w-full whitespace-normal break-words border border-white/15 bg-white/5 text-white hover:bg-white/10"
            >
              Get in touch
            </Link>
            <a
              href={portfolioProfile.links.github}
              target="_blank"
              rel="noopener noreferrer"
              className="site-button max-w-full whitespace-normal break-words border border-white/15 bg-white/5 text-white hover:bg-white/10"
            >
              GitHub
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </div>

        <div className="relative mx-auto w-full min-w-0 max-w-lg">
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
          {mobileStack?.length ? (
            <div className="absolute -bottom-5 right-4 hidden rounded-lg border border-white/10 bg-surface-strong px-4 py-3 shadow-xl sm:block">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-400">
                Mobile stack
              </p>
              <p className="mt-1 text-sm font-medium text-white">
                {mobileStack.map((technology, index) => (
                  <span key={technology}>
                    {index > 0 ? <span className="text-developer-light"> / </span> : null}
                    {technology}
                  </span>
                ))}
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
