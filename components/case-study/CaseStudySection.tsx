import type { CaseStudySection as Section } from "@/types/case-study";
import type { PublicCampaignOutcome } from "@/types/portfolio";
import { CaseStudyGallery } from "@/components/case-study/CaseStudyGallery";
import { ArchitectureDiagram } from "@/components/case-study/ArchitectureDiagram";
import { formatCampaignMetric } from "@/lib/campaign-metrics";

export function CaseStudySection({ section, index, metricOutcomes }: { section: Section; index: number; metricOutcomes?: readonly PublicCampaignOutcome[] }) {
  return (
    <section id={section.id} tabIndex={-1} className="scroll-mt-24 border-b border-white/10 py-12 sm:py-16" aria-labelledby={`${section.id}-heading`}>
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate-500">
        {section.eyebrow ?? `${String(index + 1).padStart(2, "0")}`}
      </p>
      <h2 id={`${section.id}-heading`} className="mt-3 max-w-4xl break-words text-3xl font-semibold tracking-[-0.04em] text-white sm:text-4xl">{section.heading}</h2>

      {section.type === "narrative" ? (
        <div className="mt-6 max-w-3xl space-y-5 text-base leading-8 text-slate-300 sm:text-lg">{section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
      ) : null}
      {section.type === "feature-grid" ? (
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {section.items.map((item) => (
            <article key={item.title} className="min-w-0 rounded-xl border border-white/10 bg-surface-strong p-5 sm:p-6">
              <h3 className="break-words text-xl font-semibold text-white">{item.title}</h3>
              <p className="mt-3 break-words text-sm leading-7 text-slate-300">{item.description}</p>
            </article>
          ))}
        </div>
      ) : null}
      {section.type === "workflow" ? (
        <ol className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {section.steps.map((step, stepIndex) => (
            <li key={step.title} className="min-w-0 border-l border-developer/40 pl-4">
              <p className="font-mono text-[11px] text-developer-light">{String(stepIndex + 1).padStart(2, "0")}</p>
              <h3 className="mt-2 text-lg font-semibold text-white">{step.title}</h3>
              <p className="mt-2 break-words text-sm leading-6 text-slate-300">{step.description}</p>
            </li>
          ))}
        </ol>
      ) : null}
      {section.type === "architecture" ? (
        <div className="mt-8">
          {section.diagram === "fixmycity-architecture" ? <ArchitectureDiagram /> : (
          <div className="grid gap-4 md:grid-cols-3">
            {section.groups.map((group) => (
              <div key={group.title} className="min-w-0 rounded-xl border border-white/10 bg-surface-strong p-5">
                <h3 className="text-lg font-semibold text-white">{group.title}</h3>
                <ul className="mt-4 space-y-2 text-sm text-slate-300">
                  {group.items.map((item) => <li key={item}>â€¢ {item}</li>)}
                </ul>
              </div>
            ))}
          </div>
          )}
          <p className="sr-only">{section.textAlternative}</p>
        </div>
      ) : null}
      {section.type === "metrics" ? (
        <>
          <p className="mt-6 max-w-3xl text-base leading-8 text-slate-300">{section.description}</p>
          {metricOutcomes?.length ? (
            <div className="mt-8 grid gap-6 sm:grid-cols-2">
              {metricOutcomes.map((outcome) => (
                <article key={outcome.id} className="border-l border-marketing-warm/60 pl-5">
                  <p className="text-4xl font-semibold tracking-[-0.05em] text-white sm:text-5xl">{formatCampaignMetric(outcome)}</p>
                  <p className="mt-2 text-sm text-slate-300">{outcome.displayLabel}</p>
                </article>
              ))}
            </div>
          ) : null}
        </>
      ) : null}
      {section.type === "gallery" && section.items.length > 0 ? (
        <CaseStudyGallery items={section.items} mode={section.mode ?? "engineering"} />
      ) : null}
      {section.type === "recognition" ? (
        <div className="mt-8 max-w-3xl rounded-xl border border-developer/25 bg-developer/8 p-6">
          <h3 className="text-2xl font-semibold text-white">{section.title}</h3>
          <p className="mt-3 text-base leading-7 text-slate-300">{section.description}</p>
        </div>
      ) : null}
      {section.type === "reflection" ? (
        <ul className="mt-8 grid gap-3 sm:grid-cols-2">
          {section.items.map((item) => <li key={item} className="rounded-lg border border-white/10 p-4 text-sm leading-7 text-slate-300">{item}</li>)}
        </ul>
      ) : null}
      {section.type === "contribution" ? (
        <div className="mt-8 max-w-4xl rounded-xl border border-marketing/25 bg-marketing/8 p-6">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-marketing-light">Role</p>
          <h3 className="mt-3 text-2xl font-semibold text-white">{section.role}</h3>
          <p className="mt-4 text-base leading-8 text-slate-300">{section.description}</p>
          <ul className="mt-5 space-y-2 text-sm text-slate-300">{section.outcomes.map((outcome) => <li key={outcome}>â€¢ {outcome}</li>)}</ul>
        </div>
      ) : null}
    </section>
  );
}