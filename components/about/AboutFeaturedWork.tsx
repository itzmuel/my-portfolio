import Link from "next/link";
import { publicSoftwareProjects } from "@/data/projects";
import { publicMarketingCampaigns } from "@/data/marketing";

export function AboutFeaturedWork() {
  const fixMyCity = publicSoftwareProjects.find((item) => item.id === "fixmycity");
  const flyingFish = publicMarketingCampaigns.find((item) => item.id === "flying-fish-pool-party");
  const owCoutureProject = publicSoftwareProjects.find((item) => item.id === "ow-couture");
  const owCoutureCampaign = publicMarketingCampaigns.find((item) => item.id === "ow-couture");

  const work = [
    fixMyCity
      ? {
          id: fixMyCity.id,
          discipline: "Engineering",
          title: fixMyCity.name,
          description: "Demonstrates software development, product thinking and academic recognition.",
          href: fixMyCity.caseStudyUrl ?? "/developer/projects",
        }
      : null,
    flyingFish
      ? {
          id: flyingFish.id,
          discipline: "Marketing",
          title: flyingFish.title,
          description: "Demonstrates experiential marketing and campaign contribution.",
          href: flyingFish.caseStudyUrl ?? "/marketing#work",
        }
      : null,
    owCoutureProject || owCoutureCampaign
      ? {
          id: "ow-couture",
          discipline: "Multidisciplinary",
          title: "OW Couture",
          description: "Demonstrates responsive web development and a digital brand experience.",
          href: owCoutureProject?.caseStudyUrl ?? owCoutureCampaign?.caseStudyUrl ?? "/developer/projects",
        }
      : null,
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
                <Link href={item.href} className="mt-6 inline-flex min-h-11 items-center text-sm font-semibold text-developer-light focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-developer">Explore work <span aria-hidden="true" className="ml-2">â†’</span></Link>
              </article>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}