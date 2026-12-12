import Link from "next/link";
import { publicMarketingCampaigns } from "@/data/marketing";
import { publicSoftwareProjects } from "@/data/projects";

export function CaseStudyRelatedWork({ ids, discipline = "Engineering" }: { ids: readonly string[]; discipline?: "Engineering" | "Marketing" }) {
  const items = ids.flatMap((id) => {
    const campaign = publicMarketingCampaigns.find((item) => item.id === id);
    if (campaign) {
      return [{ id, title: campaign.title, category: campaign.category, href: campaign.caseStudyUrl ?? `/marketing#campaign-${campaign.id}`, external: false }];
    }
    const project = publicSoftwareProjects.find((item) => item.id === id);
    if (project) {
      return [{ id, title: project.name, category: project.category, href: project.caseStudyUrl ?? project.repository ?? "/developer/projects", external: !project.caseStudyUrl && Boolean(project.repository) }];
    }
    return [];
  });

  if (items.length === 0) return null;

  return (
    <section className="border-t border-white/10 py-12 sm:py-16" aria-labelledby="related-work-heading">
      <h2 id="related-work-heading" className="text-3xl font-semibold tracking-[-0.04em] text-white">Related work</h2>
      <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <Link key={item.id} href={item.href} target={item.external ? "_blank" : undefined} rel={item.external ? "noopener noreferrer" : undefined}           className={`min-w-0 rounded-xl border border-white/10 bg-surface-strong p-5 transition-colors hover:border-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 ${discipline === "Marketing" ? "focus-visible:outline-marketing-light" : "focus-visible:outline-developer"}`}>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-slate-400">{item.category}</p>
            <h3 className="mt-3 break-words text-xl font-semibold text-white">{item.title}</h3>
            {item.external ? <span className="sr-only"> (opens in a new tab)</span> : null}
          </Link>
        ))}
      </div>
    </section>
  );
}
