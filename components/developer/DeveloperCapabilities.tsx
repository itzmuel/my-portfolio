import Link from "next/link";
import { developerCapabilities } from "@/data/developer";
import { softwareProjects } from "@/data/projects";

const verifiedProjectIds = new Set(
  softwareProjects
    .filter((project) => project.verificationStatus === "verified")
    .map((project) => project.id),
);

const visibleCapabilities = developerCapabilities.filter(
  (capability) =>
    capability.verificationStatus === "verified" &&
    capability.projectIds.every((projectId) => verifiedProjectIds.has(projectId)),
);

export function DeveloperCapabilities() {
  return (
    <section
      id="capabilities"
      tabIndex={-1}
      className="scroll-mt-24 border-b border-white/10 py-16 sm:py-20"
      aria-labelledby="developer-capabilities-heading"
    >
      <div className="site-container">
        <div className="mb-9 max-w-2xl">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-developer-light">
            What I build
          </p>
          <h2
            id="developer-capabilities-heading"
            className="mt-3 break-words text-3xl font-semibold tracking-[-0.05em] text-white sm:text-4xl"
          >
            Engineering for real-world workflows.
          </h2>
          <p className="mt-4 leading-7 text-slate-300">
            I build practical mobile and web experiences that help people complete
            everyday tasks with clear, dependable workflows.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleCapabilities.map((capability, index) => (
            <article
              key={capability.id}
              className="min-w-0 rounded-xl border border-white/10 bg-surface-strong p-5 sm:p-6"
            >
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-developer-light">
                {String(index + 1).padStart(2, "0")}
              </p>
              <h3 className="mt-4 break-words text-xl font-semibold tracking-[-0.03em] text-white">
                {capability.title}
              </h3>
              <p className="mt-3 break-words text-sm leading-6 text-slate-300">
                {capability.description}
              </p>
              <div className="mt-5 border-t border-white/10 pt-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500">
                  Related work
                </p>
                <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-xs">
                  {capability.evidence.map((reference) => (
                    <li key={reference.href}>
                      {reference.href.startsWith("/") ? (
                        <Link
                          href={reference.href}
                          className="text-slate-300 underline decoration-white/25 underline-offset-4 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-developer"
                        >
                          {reference.label}
                        </Link>
                      ) : (
                        <a
                          href={reference.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-slate-300 underline decoration-white/25 underline-offset-4 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-developer"
                        >
                          {reference.label}
                          <span className="sr-only"> (opens in a new tab)</span>
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
