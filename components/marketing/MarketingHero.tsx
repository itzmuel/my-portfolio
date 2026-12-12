import Link from "next/link";

export function MarketingHero() {
  return (
    <section className="relative isolate overflow-hidden border-b border-white/10 px-6 py-20 sm:py-24 lg:min-h-[34rem] lg:py-28" aria-labelledby="marketing-hero-heading">
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_75%_35%,rgba(139,92,246,0.22),transparent_32%),radial-gradient(circle_at_18%_80%,rgba(249,115,22,0.10),transparent_28%)]" />
      <div aria-hidden="true" className="absolute right-0 top-0 h-[18rem] w-[18rem] max-w-[70vw] rounded-full border border-[#A78BFA]/15" />
      <div className="site-container relative grid min-w-0 items-end gap-10 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="min-w-0">
          <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#A78BFA]">Brand Strategist Â· Marketing Specialist</p>
          <h1 id="marketing-hero-heading" className="mt-6 max-w-4xl break-words text-5xl font-semibold leading-[0.92] tracking-[-0.07em] text-[#F5F3FF] sm:text-7xl lg:text-[5.75rem]">
            Strategy <span className="text-[#A78BFA]">meets</span> creativity.
          </h1>
        </div>
        <div className="min-w-0 border-l border-white/12 pl-6 sm:pl-8 lg:mb-2">
          <p className="max-w-xl break-words text-lg leading-8 text-[#C8BCE5] sm:text-xl sm:leading-9">
            I&apos;m Samuel Onyenwe, a marketing professional with experience in brand strategy, experiential marketing and digital product development. I connect business objectives with creative execution, consumer engagement and technology to build meaningful brand experiences.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#work" className="site-button min-h-12 max-w-full break-words bg-[#8B5CF6] px-5 text-white hover:bg-[#7C3AED] focus-visible:outline-marketing-light">Explore my work <span aria-hidden="true" className="ml-3">â†’</span></a>
            <Link href="#contact" className="site-button min-h-12 max-w-full break-words border border-[#A78BFA]/35 bg-white/[0.03] px-5 text-[#F5F3FF] hover:bg-white/[0.07] focus-visible:outline-marketing-light">Contact me</Link>
          </div>
        </div>
      </div>
    </section>
  );
}