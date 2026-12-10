import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { softwareProjects } from "@/data/projects";
import { portfolioProfile } from "@/data/profile";

const fixMyCityProject = softwareProjects.find((item) => item.id === "fixmycity");

export const metadata: Metadata = {
  title: `${fixMyCityProject?.name ?? "Project"} Case Study | ${portfolioProfile.name}`,
  description:
    fixMyCityProject?.summary ??
    `Selected software project work by ${portfolioProfile.name}.`,
};

const stack =
  fixMyCityProject?.technologyGroups?.flatMap((group) =>
    group.items.map((technology) => [group.category, technology] as const),
  ) ?? [];
const screenshots = fixMyCityProject?.screenshots ?? [];
const mobileStack =
  fixMyCityProject?.technologyGroups?.find(
    (group) => group.category === "Mobile development",
  )?.items ?? [];

export default function FixMyCityCaseStudyPage() {
  if (!fixMyCityProject) {
    return (
      <main className="min-h-screen bg-background px-6 py-20 text-white">
        <div className="site-container">
          <h1 className="text-3xl font-semibold">Project details unavailable</h1>
          <p className="mt-4 max-w-xl text-slate-300">
            This project is not currently included in the portfolio.
          </p>
          <Link
            href="/developer"
            className="mt-6 inline-flex min-h-11 items-center rounded-md border border-white/15 px-4 text-sm text-white hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-developer"
          >
            Back to Developer Portfolio
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background text-white">
      <header className="border-b border-white/10 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-developer-light">Case Study</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
              {fixMyCityProject.name}
            </h1>
          </div>
          <Link
            href="/developer"
            className="rounded-full border border-white/15 px-4 py-2 text-sm font-semibold text-white/85 hover:bg-white/10"
          >
            Back to Developer Portfolio
          </Link>
        </div>
      </header>

      <section className="border-b border-white/10 px-6 py-14">
        <div className="mx-auto grid w-full max-w-6xl gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <h2 className="text-4xl font-semibold tracking-[-0.04em] sm:text-5xl">Project Overview</h2>
            <p className="mt-6 text-lg leading-8 text-white/75 sm:text-xl sm:leading-9">
              {fixMyCityProject.summary}
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-surface-strong p-6">
            <p className="text-xs uppercase tracking-[0.2em] text-white/55">Project Details</p>
            <dl className="mt-4 space-y-3 text-sm text-white/80">
              {mobileStack.length > 0 ? (
                <div className="flex justify-between gap-4">
                  <dt className="text-white/55">Mobile stack</dt>
                  <dd>{mobileStack.join(" + ")}</dd>
                </div>
              ) : null}
              {fixMyCityProject.repository ? (
                <div className="flex justify-between gap-4">
                  <dt className="text-white/55">Repository</dt>
                  <dd>
                    <a
                      href={fixMyCityProject.repository}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-developer-light hover:text-developer"
                    >
                      View on GitHub
                    </a>
                  </dd>
                </div>
              ) : null}
            </dl>
          </div>
        </div>
      </section>

      <section className="border-b border-white/10 px-6 py-14">
        <div className="mx-auto w-full max-w-6xl">
          <h2 className="text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">App Screens</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {screenshots.map((shot) => (
              <article key={shot.title} className="rounded-2xl border border-white/10 bg-surface-strong p-6">
                <div className="relative mx-auto mb-4 w-full max-w-[240px] overflow-hidden rounded-xl border border-white/10 bg-background sm:max-w-[260px]">
                  <Image
                    src={shot.src}
                    alt={shot.alt}
                    width={768}
                    height={1664}
                    className="h-auto w-full"
                  />
                </div>
                <h3 className="text-2xl font-semibold tracking-[-0.02em]">{shot.title}</h3>
                <p className="mt-3 text-white/72">{shot.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-white/10 px-6 py-14">
        <div className="mx-auto w-full max-w-6xl">
          <h2 className="text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">Project Scope</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-surface-strong p-6">
              <h3 className="text-xl font-semibold text-developer-light">Mobile Application</h3>
              {mobileStack.length > 0 ? (
                <p className="mt-4 text-white/72">
                  Mobile technologies: {mobileStack.join(" · ")}.
                </p>
              ) : null}
            </div>
            <div className="rounded-2xl border border-white/10 bg-surface-strong p-6">
              <h3 className="text-xl font-semibold text-developer-light">
                Core application features
              </h3>
              <ul className="mt-4 space-y-3 text-sm leading-6 text-white/72">
                {(fixMyCityProject.features ?? [])
                  .filter((feature) => feature.status === "repository-documented")
                  .map((feature) => (
                    <li key={feature.id}>
                      <span className="font-semibold text-white">{feature.title}:</span>{" "}
                      {feature.description}
                    </li>
                  ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-white/10 px-6 py-14">
        <div className="mx-auto w-full max-w-6xl">
          <h2 className="text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">Technology Stack</h2>
          <div className="mt-6 overflow-hidden rounded-2xl border border-white/10">
            <table className="w-full border-collapse text-left text-sm sm:text-base">
              <thead className="bg-white/8 text-white/80">
                <tr>
                  <th className="px-5 py-3 font-semibold">Component</th>
                  <th className="px-5 py-3 font-semibold">Technology</th>
                </tr>
              </thead>
              <tbody>
                {stack.map(([component, technology], index) => (
                  <tr key={`${component}-${technology}`} className={index % 2 === 0 ? "bg-white/[0.03]" : "bg-transparent"}>
                    <td className="px-5 py-3 text-white/72">{component}</td>
                    <td className="px-5 py-3 text-white">{technology}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="px-6 py-14">
        <div className="mx-auto w-full max-w-6xl">
          <h2 className="text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">Conclusion</h2>
          <p className="mt-4 max-w-5xl text-white/72">
            FixMyCity connects residents with a clear way to submit and follow city issue reports.
          </p>
        </div>
      </section>
    </main>
  );
}
