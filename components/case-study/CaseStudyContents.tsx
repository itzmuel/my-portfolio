import type { CaseStudySection } from "@/types/case-study";

export function CaseStudyContents({ sections }: { sections: readonly CaseStudySection[] }) {
  return (
    <>
      <details className="my-6 rounded-xl border border-white/10 p-4 lg:hidden">
        <summary className="cursor-pointer text-sm font-semibold text-white">Contents</summary>
        <nav className="mt-4" aria-label="Table of contents">
          <ol className="space-y-2">
            {sections.filter((section) => section.type !== "gallery" || section.items.length > 0).map((section, index) => (
              <li key={section.id}>
                <a href={`#${section.id}`} className="block rounded-sm text-sm leading-6 text-slate-300 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-developer">
                  <span className="mr-2 font-mono text-[11px] text-slate-500">{String(index + 1).padStart(2, "0")}</span>{section.heading}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </details>
      <aside className="hidden lg:block" aria-label="Case study contents">
      <div className="sticky top-24 rounded-xl border border-white/10 p-5">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate-400">Contents</p>
        <nav className="mt-4" aria-label="Table of contents">
          <ol className="space-y-2">
            {sections.filter((section) => section.type !== "gallery" || section.items.length > 0).map((section, index) => (
              <li key={section.id}>
                <a href={`#${section.id}`} className="block rounded-sm text-sm leading-6 text-slate-300 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-developer">
                  <span className="mr-2 font-mono text-[11px] text-slate-500">{String(index + 1).padStart(2, "0")}</span>{section.heading}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </aside>
    </>
  );
}