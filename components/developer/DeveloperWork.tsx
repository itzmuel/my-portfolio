import Link from "next/link";
import { FixMyCityShowcase } from "@/components/developer/FixMyCityShowcase";
import { ProjectCard } from "@/components/project-card";
import {
  developerProjectConfiguration,
  publicSoftwareProjects,
} from "@/data/projects";
import type { SoftwareProject } from "@/types/portfolio";

export function DeveloperWork() {
  const project =
    publicSoftwareProjects.find(
      (item) => item.id === developerProjectConfiguration.flagshipProjectId,
    ) ??
    publicSoftwareProjects.find((item) => item.featured) ??
    publicSoftwareProjects[0];
  const selectedProjects = developerProjectConfiguration.selectedProjectIds
    .map((id) => publicSoftwareProjects.find((item) => item.id === id))
    .filter((item): item is SoftwareProject => Boolean(item && item.id !== project?.id));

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
              className="mt-3 break-words text-3xl font-semibold tracking-[-0.05em] text-white sm:text-4xl"
            >
              Building technology for better communities.
            </h2>
          </div>
          <Link
            href="/developer/projects"
            className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-slate-300 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-developer"
          >
            Browse the project gallery <span aria-hidden="true">→</span>
          </Link>
        </div>
        {project ? (
          <>
            {project.id === "fixmycity" ? (
              <FixMyCityShowcase project={project} />
            ) : (
              <ProjectCard project={project} headingLevel="h3" />
            )}
            {selectedProjects.length > 0 ? (
              <div className="mt-12">
                <h3 className="mb-6 text-2xl font-semibold tracking-[-0.04em] text-white">
                  More selected projects
                </h3>
                <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {selectedProjects.map((selectedProject) => (
                    <ProjectCard
                      key={selectedProject.id}
                      project={selectedProject}
                      compact
                      headingLevel="h4"
                    />
                  ))}
                </div>
              </div>
            ) : null}
          </>
        ) : null}
      </div>
    </section>
  );
}
