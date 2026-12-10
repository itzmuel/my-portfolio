import { developerApproach } from "@/data/developer";

export function DeveloperApproach() {
  return (
    <section
      className="border-b border-white/10 bg-background py-16 sm:py-20"
      aria-labelledby="developer-approach-heading"
    >
      <div className="site-container">
        <div className="mb-9 max-w-2xl">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-developer-light">
            Product thinking
          </p>
          <h2
            id="developer-approach-heading"
            className="mt-3 text-3xl font-semibold tracking-[-0.05em] text-white sm:text-4xl"
          >
            A practical approach to building.
          </h2>
        </div>
        <ol className="grid gap-4 md:grid-cols-3">
          {developerApproach.map((principle, index) => (
            <li
              key={principle.title}
              className="rounded-xl border border-white/10 bg-surface-strong p-5 sm:p-6"
            >
              <p className="font-mono text-xs text-developer-light">
                0{index + 1}
              </p>
              <h3 className="mt-4 text-lg font-semibold text-white">
                {principle.title}
              </h3>
              <p className="mt-3 text-sm leading-6 text-slate-300">
                {principle.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
