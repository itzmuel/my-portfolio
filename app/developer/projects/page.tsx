import { ActionLink } from "@/components/action-link";
import { ProjectCard } from "@/components/project-card";
import { SectionHeading } from "@/components/section-heading";
import { softwareProjects } from "@/data/projects";

export default function DeveloperProjectsPage() {
  return (
    <main className="min-h-screen bg-[#02050d] py-10 text-white">
      <div className="site-container">
        <SectionHeading
          title="All Projects"
          headingLevel="h1"
          description="Development projects across civic technology, mobile applications, and systems-focused products."
          eyebrow="Developer Portfolio"
          action={
            <ActionLink href="/developer" variant="secondary" className="rounded-full px-4 py-2 text-sm">
              Back to Developer Home
            </ActionLink>
          }
          className="mb-10"
        />

        <section className="grid gap-6 md:grid-cols-2">
          {softwareProjects.map((project) => (
            <ProjectCard key={project.name} project={project} />
          ))}
        </section>
      </div>
    </main>
  );
}
