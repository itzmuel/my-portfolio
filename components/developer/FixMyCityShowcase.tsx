import Image from "next/image";
import { ActionLink } from "@/components/action-link";
import type { SoftwareProject } from "@/types/portfolio";

interface FixMyCityShowcaseProps {
  project: SoftwareProject;
}

export function FixMyCityShowcase({ project }: FixMyCityShowcaseProps) {
  const documentedFeatures =
    project.features?.filter((feature) => feature.status === "repository-documented") ?? [];

  return (
    <article className="overflow-hidden rounded-2xl border border-white/10 bg-surface-strong">
      <div className="grid lg:grid-cols-[0.9fr_1.1fr]">
        <div className="p-6 sm:p-8 lg:p-10">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-developer-light">
            {project.category} / Mobile application
          </p>
          <h3 className="mt-4 text-3xl font-semibold tracking-[-0.05em] text-white sm:text-4xl">
            {project.name}
          </h3>
          <p className="mt-4 text-base leading-7 text-slate-300 sm:text-lg">
            {project.summary}
          </p>
          <p className="mt-5 text-sm leading-6 text-slate-400">
            The capabilities below are documented in the public project repository.
            Project lifecycle and deployment status have not been confirmed.
          </p>

          <h4 className="mt-7 text-xs font-semibold uppercase tracking-[0.16em] text-slate-300">
            Repository-documented app flows
          </h4>
          <ul className="mt-4 space-y-3">
            {documentedFeatures.map((feature) => (
              <li key={feature.id} className="flex gap-3 text-sm leading-6 text-slate-300">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-developer-light" aria-hidden="true" />
                <span>
                  <span className="font-medium text-white">{feature.title}:</span>{" "}
                  {feature.description}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap gap-3">
            {project.href ? (
              <ActionLink href={project.href} className="px-5 py-2.5 text-sm">
                View case study
              </ActionLink>
            ) : null}
            {project.repository ? (
              <a
                href={project.repository}
                target="_blank"
                rel="noopener noreferrer"
                className="site-button border border-white/15 bg-white/5 px-5 py-2.5 text-sm text-white hover:bg-white/10"
              >
                Source repository
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ) : null}
          </div>
        </div>

        <div className="relative min-h-72 overflow-hidden bg-[#0a1730] lg:min-h-full">
          <Image
            src={project.image}
            alt={project.imageAlt ?? `${project.name} visual`}
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
      </div>
    </article>
  );
}
