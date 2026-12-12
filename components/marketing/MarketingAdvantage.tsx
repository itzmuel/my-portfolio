import Link from "next/link";

export function MarketingAdvantage() {
  return (
    <section className="border-b border-white/10 px-6 py-16 sm:py-20" aria-labelledby="marketing-advantage-heading">
      <div className="site-container">
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
          <div className="min-w-0">
            <p className="break-words font-mono text-[10px] uppercase tracking-[0.22em] text-[#A78BFA]">Multidisciplinary advantage</p>
            <h2 id="marketing-advantage-heading" className="mt-4 break-words text-4xl font-semibold leading-[1] tracking-[-0.055em] text-[#F5F3FF] sm:text-5xl">Business thinking. Creative execution. Technical capability.</h2>
          </div>
          <p className="max-w-2xl min-w-0 break-words text-base leading-8 text-[#C8BCE5] sm:text-lg">Understanding a business problem is only part of the solution. My background in software development allows me to translate strategic ideas into practical digital experiences.</p>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          <div className="rounded-2xl border border-[#A78BFA]/25 bg-[#211831]/55 p-[16px] sm:p-[24px]">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#A78BFA]">Marketing mindset</p>
            <ul className="mt-5 flex flex-wrap gap-3 text-sm text-[#F5F3FF]">
              {["Audience understanding", "Positioning", "Brand strategy", "Commercial objectives"].map((item) => <li key={item} className="max-w-full break-words border-l border-[#F97316]/60 pl-3">{item}</li>)}
            </ul>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#211831]/55 p-[16px] sm:p-[24px]">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#A78BFA]">Engineering mindset</p>
            <ul className="mt-5 flex flex-wrap gap-3 text-sm text-[#F5F3FF]">
              {["Digital products", "Web applications", "Mobile development", "Business automation"].map((item) => <li key={item} className="max-w-full break-words border-l border-[#8B5CF6]/70 pl-3">{item}</li>)}
            </ul>
          </div>
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/developer" className="inline-flex min-h-12 items-center rounded-lg border border-[#A78BFA]/35 px-5 text-sm font-semibold text-[#F5F3FF] hover:bg-[#8B5CF6]/12 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-marketing-light">View the Developer portfolio <span aria-hidden="true" className="ml-2">â†’</span></Link>
          <Link href="/about" className="inline-flex min-h-12 items-center rounded-lg px-5 text-sm font-semibold text-[#A78BFA] hover:text-[#F5F3FF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-marketing-light">More about my background <span aria-hidden="true" className="ml-2">â†’</span></Link>
        </div>
      </div>
    </section>
  );
}