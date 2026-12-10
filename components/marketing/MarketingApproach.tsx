const stages = [
  ["01", "Discover", "Understand the brand, audience, business objectives and market context."],
  ["02", "Define", "Clarify positioning, messaging, objectives and the intended experience."],
  ["03", "Create", "Translate strategy into creative concepts and practical campaign plans."],
  ["04", "Execute", "Coordinate stakeholders, creative assets and campaign activities."],
  ["05", "Evaluate", "Review available results, identify lessons and refine recommendations."],
] as const;

export function MarketingApproach() {
  return (
    <section id="approach" tabIndex={-1} className="scroll-mt-24 border-b border-white/10 px-6 py-16 sm:py-20" aria-labelledby="marketing-approach-heading">
      <div className="site-container">
        <div className="max-w-2xl">
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#A78BFA]">Approach</p>
          <h2 id="marketing-approach-heading" className="mt-4 break-words text-4xl font-semibold leading-[1] tracking-[-0.055em] text-[#F5F3FF] sm:text-5xl">From context to coordinated action.</h2>
        </div>
        <ol className="mt-10 grid gap-3 md:grid-cols-5">
          {stages.map(([number, title, description]) => (
            <li key={number} className="min-w-0 border-t border-[#A78BFA]/35 pt-5">
              <p className="font-mono text-[10px] text-[#F97316]">{number}</p>
              <h3 className="mt-4 text-xl font-semibold text-[#F5F3FF]">{title}</h3>
              <p className="mt-3 break-words text-sm leading-6 text-[#C8BCE5]">{description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
