import Image from "next/image";
import Link from "next/link";
import type { PublicSoftwareProject, SoftwareProject } from "@/types/portfolio";

interface ProjectCardProps {
  project: SoftwareProject | PublicSoftwareProject;
  compact?: boolean;
  eagerlyLoadImage?: boolean;
  headingLevel?: "h2" | "h3" | "h4";
}

export function ProjectCard({
  project,
  compact = false,
  eagerlyLoadImage = false,
  headingLevel,
}: ProjectCardProps) {
  const Heading = headingLevel ?? (compact ? "h3" : "h2");
  const projectType =
    "projectTypeVerificationStatus" in project
      ? project.projectTypeVerificationStatus === "verified"
        ? project.projectType
        : undefined
      : project.projectType;
  const lifecycleStatus =
    "lifecycleVerificationStatus" in project
      ? project.lifecycleVerificationStatus === "verified"
        ? project.lifecycleStatus
        : undefined
      : project.lifecycleStatus;
  const deploymentStatus =
    "deploymentVerificationStatus" in project
      ? project.deploymentVerificationStatus === "verified" &&
        project.deploymentStatus !== "unconfirmed"
        ? project.deploymentStatus
        : undefined
      : project.deploymentStatus;

  return (
    <article id={`project-${project.id}`} tabIndex={-1} className="scroll-mt-24 min-w-0 overflow-hidden rounded-2xl border border-white/10 bg-surface-strong">
      <div className={`relative w-full ${compact ? "h-52" : "h-56"} bg-background`}>
        {project.image ? (
          <Image
            src={project.image}
            alt={project.imageAlt ?? `${project.name} project preview`}
            fill
            sizes={compact ? "(min-width: 768px) 50vw, 100vw" : "100vw"}
            loading={eagerlyLoadImage ? "eager" : "lazy"}
            fetchPriority={eagerlyLoadImage ? "high" : "auto"}
            className="object-cover"
          />
        ) : (
          <div
            aria-hidden="true"
            className="flex h-full items-center justify-center bg-gradient-to-br from-surface-strong via-background to-developer/10"
          >
            <span className="font-mono text-5xl font-medium tracking-[-0.08em] text-white/20">
              {project.name
                .split(/\s+/)
                .map((word) => word[0])
                .join("")
                .slice(0, 3)
                .toUpperCase()}
            </span>
          </div>
        )}
      </div>
      <div className="min-w-0 p-4 sm:p-6">
        <div className="mb-3 flex flex-wrap gap-2">
          <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-slate-300">
            {project.category}
          </span>
          {projectType ? (
            <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-slate-300">
              {projectType}
            </span>
          ) : null}
          {lifecycleStatus ? (
            <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-slate-300">
              {lifecycleStatus.replace("-", " ")}
            </span>
          ) : null}
          {deploymentStatus ? (
            <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-slate-300">
              {deploymentStatus === "deployed" ? "Deployed" : "Not deployed"}
            </span>
          ) : null}
        </div>
        <Heading className={`${compact ? "text-2xl sm:text-3xl" : "text-3xl"} break-words font-semibold tracking-[-0.03em] text-white`}>
          {project.name}
        </Heading>
        {project.summary ? (
          <p className="mt-3 break-words text-sm leading-6 text-slate-300">{project.summary}</p>
        ) : null}
        {project.technologies?.length ? (
          <ul className="mt-5 flex flex-wrap gap-2 text-xs text-slate-300" aria-label="Technologies">
            {project.technologies.map((technology) => (
              <li key={technology} className="rounded border border-white/10 bg-white/[0.03] px-2 py-1">
                {technology}
              </li>
            ))}
          </ul>
        ) : null}
        {project.caseStudyUrl || project.repository || project.liveDemoUrl ? (
          <div className="mt-7 flex flex-wrap gap-3">
          {project.caseStudyUrl ? (
            <Link
              href={project.caseStudyUrl}
              className="max-w-full break-words rounded-lg bg-developer px-3 py-2 font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-developer-light sm:px-4"
            >
              Case study
            </Link>
          ) : null}
          {project.repository ? (
            <a
              href={project.repository}
              target="_blank"
              rel="noopener noreferrer"
              className="max-w-full break-words rounded-lg border border-white/15 px-3 py-2 font-semibold text-white/85 hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-developer-light sm:px-4"
            >
              Repository
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ) : null}
          {project.liveDemoUrl ? (
            <a
              href={project.liveDemoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="max-w-full break-words rounded-lg border border-white/15 px-3 py-2 font-semibold text-white/85 hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-developer-light sm:px-4"
            >
              Live demo
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ) : null}
        </div>
        ) : null}
      </div>
    </article>
  );
}
