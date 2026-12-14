import type { PublicCaseStudyRecord } from "@/types/case-study";
import { softwareProjects } from "@/data/projects";
import { recognitionRecords } from "@/data/developer";
import { CaseStudyContents } from "@/components/case-study/CaseStudyContents";
import { CaseStudyHero } from "@/components/case-study/CaseStudyHero";
import { CaseStudyRelatedWork } from "@/components/case-study/CaseStudyRelatedWork";
import { CaseStudyNavigation } from "@/components/case-study/CaseStudyNavigation";
import { SiteFooter } from "@/components/site-footer";
import { CaseStudySection } from "@/components/case-study/CaseStudySection";

export function EngineeringCaseStudy({ study }: { study: PublicCaseStudyRecord }) {
  const project = softwareProjects.find((item) => item.id === study.sourceId);
  if (!project) return null;
  const recognition = recognitionRecords.find((item) => item.projectId === project.id && item.verificationStatus === "verified");
  const metadata = [
    ...(project.projectTypeVerificationStatus === "verified" && project.projectType
      ? [{ label: "Classification", value: project.projectType === "capstone" ? "Academic capstone" : project.projectType }]
      : []),
    ...(recognition ? [{ label: "Recognition", value: recognition.title }] : []),
    ...(project.category ? [{ label: "Category", value: project.category }] : []),
    ...(project.technologies?.length
      ? [{ label: "Technology", value: project.technologies.join(" · ") }]
      : []),
  ];

  return (
    <>
      <CaseStudyNavigation discipline="Engineering" title={study.title} />
      <main id="main-content" tabIndex={-1} className="min-h-screen bg-background text-white">
        <CaseStudyHero
          study={study}
          backHref="/developer/projects"
          backLabel="Back to project gallery"
          metadata={metadata}
          repositoryUrl={project.repository}
          heroMedia={study.heroMedia}
        />
        <div className="site-container grid gap-8 lg:grid-cols-[15rem_minmax(0,1fr)]">
          <CaseStudyContents sections={study.sections} />
          <div className="min-w-0">
            {study.sections.map((section, index) => {
              if (section.type === "gallery") {
                if (!section.items.length) return null;
                return <CaseStudySection key={section.id} section={section} index={index} />;
              }
              const renderedSection = section.type === "recognition" && recognition
                ? { ...section, title: recognition.title, description: recognition.description ?? "" }
                : section;
              return <CaseStudySection key={section.id} section={renderedSection} index={index} />;
            })}
            <CaseStudyRelatedWork ids={study.relatedIds} discipline="Engineering" />
          </div>
        </div>
      </main>
      <footer className="bg-background px-6">
        <div className="site-container">
          <SiteFooter label="Developer Case Study" tone="developer" links={[{ label: "About", href: "/about" }, { label: "Developer portfolio", href: "/developer" }, { label: "All projects", href: "/developer/projects" }]} />
        </div>
      </footer>
    </>
  );
}