import { DualEdgeMark } from "@/components/brand/DualEdgeMark";

export function DualEdgePhilosophy() {
  return (
    <section id="philosophy" tabIndex={-1} className="scroll-mt-24 border-b border-white/10 px-6 py-16 sm:py-20" aria-labelledby="dual-edge-heading">
      <div className="site-container grid items-center gap-10 lg:grid-cols-[0.72fr_1.28fr]">
        <div className="mx-auto w-full max-w-[17rem]">
          <DualEdgeMark className="h-auto w-full" />
          <div className="mt-5 grid grid-cols-2 gap-3 text-center text-xs text-slate-300">
            <p><span className="block font-semibold text-developer-light">Engineering</span>Technical depth</p>
            <p><span className="block font-semibold text-marketing-light">Strategy</span>Commercial understanding</p>
          </div>
        </div>
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-developer-light">My professional philosophy</p>
          <h2 id="dual-edge-heading" className="mt-4 break-words text-4xl font-semibold leading-[1] tracking-[-0.055em] text-white sm:text-5xl">The Dual Edge</h2>
          <blockquote className="mt-6 text-2xl font-semibold leading-[1.2] tracking-[-0.03em] text-slate-100 sm:text-3xl">
            “I want to be a sword, not a knife.”
          </blockquote>
          <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.16em] text-slate-400">Depth in both disciplines. Strength in their combination.</p>
          <p className="mt-6 max-w-3xl text-base leading-8 text-slate-300 sm:text-lg">
            To me, a sword represents reach, precision, strength and the discipline required to sharpen both edges. One edge represents my technical capabilities; the other represents my strategic and commercial understanding. Together, they reflect my approach to solving problems and creating meaningful solutions.
          </p>
        </div>
      </div>
    </section>
  );
}
