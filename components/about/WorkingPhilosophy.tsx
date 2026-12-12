import { aboutProfile } from "@/data/about";

export function WorkingPhilosophy() {
  return (
    <section id="approach" tabIndex={-1} className="scroll-mt-24 border-b border-white/10 px-6 py-16 sm:py-20" aria-labelledby="about-philosophy-heading">
      <div className="site-container">
        <h2 id="about-philosophy-heading" className="max-w-3xl break-words text-4xl font-semibold leading-[1] tracking-[-0.055em] text-white sm:text-5xl">{aboutProfile.philosophyHeading}</h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {aboutProfile.philosophy.map((principle, index) => (
            <article key={principle.id} className="min-w-0 rounded-xl border border-white/10 bg-surface-strong p-4 sm:p-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-developer-light">{String(index + 1).padStart(2, "0")}</p>
              <h3 className="mt-5 break-words text-xl font-semibold text-white">{principle.title}</h3>
              <p className="mt-3 break-words text-sm leading-7 text-slate-300">{principle.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}