import { marketingCapabilities } from "@/data/marketing";

export function MarketingCapabilities() {
  const capabilities = marketingCapabilities.filter(
    (item) => item.publicVisibility && item.verificationStatus === "verified",
  );

  return (
    <section id="capabilities" tabIndex={-1} className="scroll-mt-24 border-b border-white/10 px-6 py-16 sm:py-20" aria-labelledby="marketing-capabilities-heading">
      <div className="site-container">
        <div className="max-w-2xl">
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#A78BFA]">Capabilities</p>
          <h2 id="marketing-capabilities-heading" className="mt-4 break-words text-4xl font-semibold leading-[1] tracking-[-0.055em] text-[#F5F3FF] sm:text-5xl">Commercial thinking, shaped into practical experiences.</h2>
        </div>
        <div className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 md:grid-cols-2">
          {capabilities.map((capability, index) => (
            <article key={capability.id} className="min-w-0 bg-[#211831]/75 p-[16px] sm:p-[24px]">
              <p className="font-mono text-[10px] text-[#F97316]">{String(index + 1).padStart(2, "0")}</p>
              <h3 className="mt-5 break-words text-2xl font-semibold tracking-[-0.04em] text-[#F5F3FF]">{capability.title}</h3>
              <p className="mt-4 max-w-xl break-words text-sm leading-7 text-[#C8BCE5] sm:text-base">{capability.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
