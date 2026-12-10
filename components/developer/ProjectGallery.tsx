"use client";

import { useMemo, useState } from "react";
import { ProjectCard } from "@/components/project-card";
import type { SoftwareProject } from "@/types/portfolio";

interface ProjectGalleryProps {
  projects: readonly SoftwareProject[];
}

export function ProjectGallery({ projects }: ProjectGalleryProps) {
  const [activeCategory, setActiveCategory] = useState("all");
  const categories = useMemo(
    () => [...new Set(projects.map((project) => project.category))],
    [projects],
  );
  const visibleProjects =
    activeCategory === "all"
      ? projects
      : projects.filter((project) => project.category === activeCategory);

  return (
    <div>
      <div
        className="mb-8 flex flex-wrap gap-2"
        role="group"
        aria-label="Filter projects by category"
      >
        <button
          type="button"
          aria-pressed={activeCategory === "all"}
          onClick={() => setActiveCategory("all")}
          className={`rounded-full border px-4 py-2 text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-developer ${
            activeCategory === "all"
              ? "border-developer bg-developer text-white"
              : "border-white/15 bg-white/5 text-slate-300 hover:bg-white/10"
          }`}
        >
          All projects
        </button>
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            aria-pressed={activeCategory === category}
            onClick={() => setActiveCategory(category)}
            className={`rounded-full border px-4 py-2 text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-developer ${
              activeCategory === category
                ? "border-developer bg-developer text-white"
                : "border-white/15 bg-white/5 text-slate-300 hover:bg-white/10"
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      <p className="sr-only" aria-live="polite">
        Showing {visibleProjects.length}{" "}
        {visibleProjects.length === 1 ? "project" : "projects"}
        {activeCategory !== "all" ? ` in ${activeCategory}` : ""}.
      </p>

      {visibleProjects.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2">
          {visibleProjects.map((project, index) => (
            <ProjectCard
              key={project.id}
              project={project}
              compact
              eagerlyLoadImage={index === 0}
            />
          ))}
        </div>
      ) : (
        <p className="rounded-xl border border-white/10 bg-surface-strong p-6 text-slate-300">
          No verified projects are available in this category.
        </p>
      )}
    </div>
  );
}
