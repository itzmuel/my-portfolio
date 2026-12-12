import type { PublicCaseStudyRecord } from "@/types/case-study";
import { softwareProjects } from "@/data/projects";
import { recognitionRecords } from "@/data/developer";
import { CaseStudyContents } from "@/components/case-study/CaseStudyContents";
import { CaseStudyGallery } from "@/components/case-study/CaseStudyGallery";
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
    { label: "Classification", value: "Academic capstone" },
    ...(recognition ? [{ label: "Recognition", value: recognition.title }] : []),
    { label: "Platform", value: "Mobile application" },
    { label: "Technology", value: project.technologies?.slice(0, 5).join(" · ") ?? "Not specified" },
  ];

  return (
    <>
      <CaseStudyNavigation discipline="Engineering" title={study.title} />
      <main className="min-h-screen bg-background text-white">
        <CaseStudyHero study={study} backHref="/developer/projects" backLabel="Back to project gallery" metadata={metadata} repositoryUrl={project.repository} />
        <div className="site-container grid gap-8 lg:grid-cols-[15rem_minmax(0,1fr)]">
          <CaseStudyContents sections={study.sections} />
          <div className="min-w-0">
            {study.sections.map((section, index) =>
              section.type === "gallery" ? null : <CaseStudySection key={section.id} section={section} index={index} />,
            )}
            {study.sections.filter((section) => section.type === "gallery").map((section) =>
              section.type === "gallery" ? <section key={section.id} id={section.id} tabIndex={-1} className="scroll-mt-24 border-b border-white/10 py-12 sm:py-16"><p className="font-mono text-[9px] uppercase tracking-[0.18em] text-slate-500">{section.eyebrow}</p><h2 className="mt-3 text-3xl font-semibold text-white">{section.heading}</h2><CaseStudyGallery items={section.items} /></section> : null,
            )}
            <CaseStudyRelatedWork ids={study.relatedIds} />
          </div>
        </div>
      </main>
      <footer className="bg-background px-6">
        <div className="site-container">
          <SiteFooter label="Developer Case Study" tone="developer" links={[{ label: "Developer portfolio", href: "/developer" }, { label: "All projects", href: "/developer/projects" }]} />
        </div>
      </footer>
    </>
  );
}
