import Link from "next/link";
import { FixMyCityShowcase } from "@/components/developer/FixMyCityShowcase";
import { softwareProjects } from "@/data/projects";
import type { SoftwareProject } from "@/types/portfolio";

function getVerifiedFixMyCityProject(): SoftwareProject {
  const project = softwareProjects.find(
    (item) => item.id === "fixmycity" && item.verificationStatus === "verified",
  );
  if (!project) {
    throw new Error("The verified FixMyCity project record is missing.");
  }
  return project;
}

export function DeveloperWork() {
  const project = getVerifiedFixMyCityProject();

  return (
    <section
      id="work"
      tabIndex={-1}
      className="scroll-mt-24 border-b border-white/10 py-16 sm:py-20"
      aria-labelledby="developer-work-heading"
    >
      <div className="site-container">
        <div className="mb-9 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-developer-light">
              Selected work
            </p>
            <h2
              id="developer-work-heading"
              className="mt-3 text-3xl font-semibold tracking-[-0.05em] text-white sm:text-4xl"
            >
              A civic product, grounded in its source.
            </h2>
          </div>
          <Link
            href="/developer/projects"
            className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-slate-300 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-developer"
          >
            Browse the project gallery <span aria-hidden="true">→</span>
          </Link>
        </div>
        <FixMyCityShowcase project={project} />
      </div>
    </section>
  );
}
