import Image from "next/image";
import Link from "next/link";
import type { SoftwareProject } from "@/types/portfolio";

interface ProjectCardProps {
  project: SoftwareProject;
  compact?: boolean;
  eagerlyLoadImage?: boolean;
}

export function ProjectCard({
  project,
  compact = false,
  eagerlyLoadImage = false,
}: ProjectCardProps) {
  const isPending = project.verificationStatus === "needs-owner-confirmation";
  const Heading = compact ? "h3" : "h2";

  return (
    <article className="overflow-hidden rounded-2xl border border-white/10 bg-black/50">
      <div className={`relative w-full ${compact ? "h-52" : "h-56"}`}>
        <Image
          src={project.image}
          alt={project.imageAlt ?? `${project.name} project visual`}
          fill
          sizes={compact ? "(min-width: 768px) 50vw, 100vw" : "100vw"}
          loading={eagerlyLoadImage ? "eager" : "lazy"}
          fetchPriority={eagerlyLoadImage ? "high" : "auto"}
          className="object-cover"
        />
      </div>
      <div className="p-6">
        <Heading className={`${compact ? "text-2xl sm:text-3xl" : "text-3xl"} font-semibold tracking-[-0.03em]`}>
          {project.name}
        </Heading>
        {isPending ? (
          <p className="mt-3 text-sm text-white/60">
            Project details require owner confirmation.
          </p>
        ) : (
          <>
            {project.summary ? <p className="mt-3 text-white/70">{project.summary}</p> : null}
            {project.technologies?.length ? (
              <div className="mt-5 flex flex-wrap gap-2 text-xs uppercase tracking-[0.2em] text-developer">
                {project.technologies.map((technology) => (
                  <span key={technology} className="rounded bg-white/8 px-2 py-1">
                    {technology}
                  </span>
                ))}
              </div>
            ) : null}
          </>
        )}
        <div className="mt-7 flex flex-wrap gap-3">
          {project.href ? (
            <Link
              href={project.href}
              className="rounded-lg bg-developer px-4 py-2 font-semibold text-white"
            >
              View Project
            </Link>
          ) : isPending ? (
            <span className="rounded-lg border border-white/15 px-4 py-2 text-white/70">
              Details pending
            </span>
          ) : null}
          {project.repository ? (
            <a
              href={project.repository}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-white/15 px-4 py-2 font-semibold text-white/85 hover:bg-white/10"
            >
              Repository
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}
