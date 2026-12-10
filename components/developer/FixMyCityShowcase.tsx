import Image from "next/image";
import { ActionLink } from "@/components/action-link";
import type { SoftwareProject } from "@/types/portfolio";
import { recognitionRecords } from "@/data/developer";

interface FixMyCityShowcaseProps {
  project: SoftwareProject;
}

export function FixMyCityShowcase({ project }: FixMyCityShowcaseProps) {
  const documentedFeatures =
    project.features?.filter((feature) => feature.status === "repository-documented") ?? [];
  const projectType =
    project.projectTypeVerificationStatus === "verified"
      ? project.projectType
      : undefined;
  const lifecycleStatus =
    project.lifecycleVerificationStatus === "verified"
      ? project.lifecycleStatus
      : undefined;
  const screenshots = project.screenshots ?? [];
  const recognition = recognitionRecords.find(
    (record) =>
      record.projectId === project.id && record.verificationStatus === "verified",
  );

  return (
    <article className="overflow-hidden rounded-2xl border border-white/10 bg-surface-strong">
      <div className="grid lg:grid-cols-[0.9fr_1.1fr]">
        <div className="min-w-0 p-4 sm:p-8 lg:p-10">
          <div className="flex flex-wrap gap-2">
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
            {recognition ? (
              <span className="rounded-full border border-developer/30 bg-developer/10 px-3 py-1 text-xs text-developer-light">
                {recognition.title}
              </span>
            ) : null}
          </div>
          <h3 className="mt-4 break-words text-3xl font-semibold tracking-[-0.05em] text-white sm:text-4xl">
            {project.name}
          </h3>
          <p className="mt-4 text-base leading-7 text-slate-300 sm:text-lg">
            {project.summary}
          </p>
          {project.roleVerificationStatus === "verified" && project.role ? (
            <p className="mt-4 text-sm text-slate-300">
              <span className="font-medium text-white">Role:</span> {project.role}
              {project.contribution ? ` — ${project.contribution}` : ""}
            </p>
          ) : null}

          {documentedFeatures.length > 0 ? (
            <>
              <h4 className="mt-7 text-xs font-semibold uppercase tracking-[0.16em] text-slate-300">
                Core application features
              </h4>
              <ul className="mt-4 space-y-3">
                {documentedFeatures.map((feature) => (
                  <li key={feature.id} className="flex min-w-0 gap-3 text-sm leading-6 text-slate-300">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-developer-light" aria-hidden="true" />
                    <span className="min-w-0 break-words">
                      <span className="font-medium text-white">{feature.title}:</span>{" "}
                      {feature.description}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          ) : null}

          <div className="mt-8 flex flex-wrap gap-3">
            {project.caseStudyUrl ? (
              <ActionLink href={project.caseStudyUrl} className="max-w-full break-words px-4 py-2.5 text-sm sm:px-5">
                View case study
              </ActionLink>
            ) : null}
            {project.repository ? (
              <a
                href={project.repository}
                target="_blank"
                rel="noopener noreferrer"
                className="site-button max-w-full break-words border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-white hover:bg-white/10 sm:px-5"
              >
                Source repository
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ) : null}
            {project.liveDemoUrl ? (
              <a
                href={project.liveDemoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="site-button max-w-full break-words border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-white hover:bg-white/10 sm:px-5"
              >
                Live demo
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ) : null}
          </div>
        </div>

        {screenshots.length > 0 ? (
          <div className="grid min-w-0 grid-cols-1 items-start gap-3 bg-background p-4 sm:grid-cols-2 sm:gap-4 sm:p-6">
            {screenshots.map((screenshot) => (
              <figure key={screenshot.src} className="min-w-0">
                <div className="relative mx-auto aspect-[9/16] w-full max-w-[14rem] overflow-hidden rounded-xl border border-white/10 bg-surface-strong">
                  <Image
                    src={screenshot.src}
                    alt={screenshot.alt}
                    fill
                    sizes="(min-width: 1024px) 20vw, 45vw"
                    className="object-contain"
                  />
                </div>
                <figcaption className="mt-2 break-words text-center text-xs text-slate-400">
                  {screenshot.title}
                </figcaption>
              </figure>
            ))}
          </div>
        ) : project.image ? (
          <div className="relative min-h-72 overflow-hidden bg-surface-strong lg:min-h-full">
            <Image
              src={project.image}
              alt={project.imageAlt ?? `${project.name} project preview`}
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
        ) : (
          <div
            aria-hidden="true"
            className="flex min-h-72 items-center justify-center bg-gradient-to-br from-surface-strong via-background to-developer/10"
          >
            <span className="font-mono text-5xl font-medium tracking-[-0.08em] text-white/20">
              {project.name.slice(0, 3).toUpperCase()}
            </span>
          </div>
        )}
      </div>
    </article>
  );
}
