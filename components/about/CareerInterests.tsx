import Link from "next/link";
import { careerInterestCategories } from "@/data/about";
import { publicSoftwareProjects } from "@/data/projects";
import { publicMarketingCampaigns } from "@/data/marketing";

const categoryIcons: Record<string, string> = {
  "software-engineering": "01",
  "business-technology": "02",
  "strategy-product": "03",
  "independent-collaboration": "04",
};

export function CareerInterests() {
  return (
    <section id="opportunities" tabIndex={-1} className="scroll-mt-24 border-b border-white/10 px-6 py-16 sm:py-20" aria-labelledby="career-interests-heading">
      <div className="site-container">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-developer-light">Professional directions</p>
        <h2 id="career-interests-heading" className="mt-4 max-w-3xl break-words text-4xl font-semibold leading-[1] tracking-[-0.055em] text-white sm:text-5xl">Where I can contribute.</h2>
        <p className="mt-5 max-w-3xl text-base leading-8 text-slate-300 sm:text-lg">
          I&apos;m interested in opportunities that allow me to apply technical expertise, strategic thinking or a combination of both to meaningful business and technology challenges.
        </p>
        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {careerInterestCategories.map((category) => (
            <article key={category.id} className="min-w-0 rounded-xl border border-white/10 bg-surface-strong p-5 sm:p-6">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate-400">{categoryIcons[category.id] ?? ""} / {category.title}</p>
              <ul className="mt-5 space-y-4">
                {category.interests.filter((interest) => interest.publicVisibility).map((interest) => (
                  <li key={interest.id} className="border-t border-white/8 pt-4 first:border-0 first:pt-0">
                    <h3 className="break-words text-lg font-semibold text-white">{interest.title}</h3>
                    <p className="mt-2 break-words text-sm leading-6 text-slate-300">{interest.description}</p>
                    {interest.relatedProjectIds?.length || interest.relatedCampaignIds?.length ? (
                      <div className="mt-3 flex flex-wrap gap-3">
                        {interest.relatedProjectIds?.map((id) => {
                          const project = publicSoftwareProjects.find((item) => item.id === id);
                          if (!project) return null;
                          return <Link key={id} href={project.caseStudyUrl ?? "/developer/projects"} className="text-xs font-medium text-developer-light underline decoration-white/20 underline-offset-4">{project.name}</Link>;
                        })}
                        {interest.relatedCampaignIds?.map((id) => {
                          const campaign = publicMarketingCampaigns.find((item) => item.id === id);
                          if (!campaign) return null;
                          return <Link key={id} href={campaign.caseStudyUrl ?? `/marketing#campaign-${id}`} className="text-xs font-medium text-marketing-light underline decoration-white/20 underline-offset-4">{campaign.title}</Link>;
                        })}
                      </div>
                    ) : interest.categoryId === "independent-collaboration" ? (
                      <Link href="#contact" className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-developer-light">Contact me <span aria-hidden="true" className="ml-2">→</span></Link>
                    ) : null}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
