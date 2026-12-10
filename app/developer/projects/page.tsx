import type { Metadata } from "next";
import { ActionLink } from "@/components/action-link";
import { ProjectGallery } from "@/components/developer/ProjectGallery";
import { SectionHeading } from "@/components/section-heading";
import { portfolioProfile } from "@/data/profile";
import { publicSoftwareProjects } from "@/data/projects";

export const metadata: Metadata = {
  title: `Software Projects | ${portfolioProfile.name}`,
  description:
    "Browse software projects with verified scope, accurate summaries, and working destinations.",
};

export default function DeveloperProjectsPage() {
  return (
    <main className="min-h-screen bg-[#02050d] py-10 text-white">
      <div className="site-container">
        <SectionHeading
          title="Project Gallery"
          headingLevel="h1"
          description="Only work with verified scope, an accurate summary, and a working destination is shown here. Additional projects remain unpublished until confirmed."
          eyebrow="Developer Portfolio"
          action={
            <ActionLink href="/developer" variant="secondary" className="rounded-full px-4 py-2 text-sm">
              Back to Developer Home
            </ActionLink>
          }
          className="mb-10"
        />

        <section aria-labelledby="verified-projects-heading">
          <h2 id="verified-projects-heading" className="sr-only">
            Verified software projects
          </h2>
          <ProjectGallery projects={publicSoftwareProjects} />
        </section>
      </div>
    </main>
  );
}
