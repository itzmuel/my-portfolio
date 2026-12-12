import Link from "next/link";
import { publicSoftwareProjects } from "@/data/projects";
import { publicMarketingCampaigns } from "@/data/marketing";
import { aboutProfile } from "@/data/about";

export function AboutFeaturedWork() {
  const work = [
    ...aboutProfile.featuredProjectIds.flatMap((id) => {
      const project = publicSoftwareProjects.find((item) => item.id === id);
      if (!project) return [];
      const discipline = id === "ow-couture" ? "Multidisciplinary" : "Engineering";
      const description = project.summary ?? "Public software project work.";
      return [{
        id: project.id,
        discipline,
        title: project.name,
        description,
        href: project.caseStudyUrl ?? "/developer/projects",
      }];
    }),
    ...aboutProfile.featuredCampaignIds.flatMap((id) => {
      const campaign = publicMarketingCampaigns.find((item) => item.id === id);
      if (!campaign) return [];
      return [{
        id: campaign.id,
        discipline: "Marketing",
        title: campaign.title,
        description: campaign.summary,

        href: campaign.caseStudyUrl ?? "/marketing#work",
      }];
    }),
  ].filter((item): item is { id: string; discipline: string; title: string; description: string; href: string } => Boolean(item));

  return (
    <section id="work" tabIndex={-1} className="scroll-mt-24 border-b border-white/10 px-6 py-16 sm:py-20" aria-labelledby="about-work-heading">
      <div className="site-container">
        <h2 id="about-work-heading" className="max-w-3xl break-words text-4xl font-semibold leading-[1] tracking-[-0.055em] text-white sm:text-5xl">See my approach in practice.</h2>
        {work.length > 0 ? (
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {work.map((item) => (
              <article key={item.id} className="min-w-0 rounded-xl border border-white/10 bg-surface-strong p-4 sm:p-6">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-400">{item.discipline}</p>
                <h3 className="mt-4 break-words text-2xl font-semibold text-white">{item.title}</h3>
                <p className="mt-3 break-words text-sm leading-7 text-slate-300">{item.description}</p>
                <Link href={item.href} aria-label={`Explore ${item.title}`} className="mt-6 inline-flex min-h-11 items-center text-sm font-semibold text-developer-light focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-developer">Explore {item.title} <span aria-hidden="true" className="ml-2">→</span></Link>
              </article>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}