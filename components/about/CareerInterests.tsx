import Link from "next/link";
import { careerInterestCategories } from "@/data/about";
import { resolvePublicEvidenceMany } from "@/lib/public-evidence";

const categoryIcons: Record<string, string> = {
  "software-engineering": "01",
  "business-technology": "02",
  "strategy-product": "03",
  "independent-collaboration": "04",
};

export function CareerInterests() {
  const visibleCategories = careerInterestCategories
    .map((category) => ({
      ...category,
      interests: [...category.interests]
        .sort((a, b) => a.displayOrder - b.displayOrder)
        .filter((interest) => {
          if (!interest.publicVisibility) return false;
          if (category.id === "independent-collaboration") return true;
          return Boolean(resolvePublicEvidenceMany(interest.evidence ?? []).length);
        }),
    }))
    .filter((category) => category.interests.length > 0)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  return (
    <section id="opportunities" tabIndex={-1} className="scroll-mt-24 border-b border-white/10 px-6 py-16 sm:py-20" aria-labelledby="career-interests-heading">
      <div className="site-container">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-developer-light">Professional directions</p>
        <h2 id="career-interests-heading" className="mt-4 max-w-3xl break-words text-4xl font-semibold leading-[1] tracking-[-0.055em] text-white sm:text-5xl">Where I can contribute.</h2>
        <p className="mt-5 max-w-3xl text-base leading-8 text-slate-300 sm:text-lg">
          I&apos;m interested in opportunities that allow me to apply technical expertise, strategic thinking or a combination of both to meaningful business and technology challenges.
        </p>
        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {visibleCategories.map((category) => (
            <article key={category.id} className="min-w-0 rounded-xl border border-white/10 bg-surface-strong p-5 sm:p-6">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate-400">{categoryIcons[category.id] ?? ""} / {category.title}</p>
              <ul className="mt-5 space-y-4">
                {category.interests.map((interest) => (
                  <li key={interest.id} className="border-t border-white/8 pt-4 first:border-0 first:pt-0">
                    <h3 className="break-words text-lg font-semibold text-white">{interest.title}</h3>
                    <p className="mt-2 break-words text-sm leading-6 text-slate-300">{interest.description}</p>
                    {(() => {
                      const evidenceItems = interest.evidence?.length
                        ? resolvePublicEvidenceMany(interest.evidence)
                        : [];
                      if (evidenceItems.length > 0) {
                        return (
                          <div className="mt-3 flex flex-wrap gap-3">
                            {evidenceItems.map((evidence) => (
                              <Link
                                key={`${evidence.type}-${evidence.id}`}
                                href={evidence.destination}
                                className={`text-xs font-medium underline decoration-white/20 underline-offset-4 ${evidence.type === "campaign" ? "text-marketing-light" : "text-developer-light"}`}
                              >
                                {evidence.title}
                              </Link>
                            ))}
                          </div>
                        );
                      }
                      if (interest.categoryId === "independent-collaboration") {
                        return (
                          <Link href="#contact" className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-developer-light">Contact me <span aria-hidden="true" className="ml-2">→</span></Link>
                        );
                      }
                      return null;
                    })()}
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
