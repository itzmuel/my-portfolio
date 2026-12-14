import { pageMetadata } from "@/lib/site-metadata";
import { ActionLink } from "@/components/action-link";
import { ProjectGallery } from "@/components/developer/ProjectGallery";
import { SectionHeading } from "@/components/section-heading";
import { portfolioProfile } from "@/data/profile";
import { publicSoftwareProjectData } from "@/data/projects";

export const metadata = pageMetadata({
  title: `Software Projects | ${portfolioProfile.name}`,
  description:
    "Selected applications, tools, and experiments built across software engineering.",
  path: "/developer/projects",
  image: "developer",
});

export default function DeveloperProjectsPage() {
  return (
    <main id="main-content" tabIndex={-1} className="min-h-screen bg-background py-10 text-white">
      <div className="site-container">
        <SectionHeading
          title="Project Gallery"
          headingLevel="h1"
          description="A collection of applications, tools, and experiments across software engineering."
          eyebrow="Developer Portfolio"
          action={
            <ActionLink href="/developer" variant="secondary" className="rounded-full px-4 py-2 text-sm">
              Back to Developer Home
            </ActionLink>
          }
          className="mb-10"
        />

        <section aria-labelledby="software-projects-heading">
          <h2 id="software-projects-heading" className="sr-only">
            Software projects
          </h2>
          <ProjectGallery projects={publicSoftwareProjectData} />
        </section>
      </div>
    </main>
  );
}
