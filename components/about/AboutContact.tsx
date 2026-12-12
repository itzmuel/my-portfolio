import Link from "next/link";
import { portfolioProfile } from "@/data/profile";

export function AboutContact() {
  return (
    <section id="contact" tabIndex={-1} className="scroll-mt-24 px-6 py-16 sm:py-20" aria-labelledby="about-contact-heading">
      <div className="site-container grid min-w-0 gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
        <div className="min-w-0">
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-developer-light">Contact</p>
          <h2 id="about-contact-heading" className="mt-4 max-w-3xl break-words text-4xl font-semibold leading-[1] tracking-[-0.06em] text-white sm:text-5xl">Let&apos;s build something meaningful.</h2>
          <p className="mt-5 max-w-2xl break-words text-base leading-8 text-slate-300 sm:text-lg">Whether you&apos;re looking for technical expertise, strategic thinking or a professional who brings both perspectives together, I&apos;d welcome the opportunity to connect.</p>
          {portfolioProfile.publicLocation ? <p className="mt-4 flex items-center gap-2 text-sm text-slate-400"><span aria-hidden="true">⌖</span>{portfolioProfile.publicLocation.displayLabel}</p> : null}
        </div>
        <div className="flex flex-wrap gap-3">
          <a href={`mailto:${portfolioProfile.email}`} className="site-button min-h-12 bg-developer px-5 text-white hover:bg-developer/90">Email Samuel</a>
          <Link href="/developer" className="site-button min-h-12 border border-white/15 bg-white/5 px-5 text-white hover:bg-white/10">Engineering</Link>
          <Link href="/marketing" className="site-button min-h-12 border border-marketing/35 bg-marketing/8 px-5 text-white hover:bg-marketing/15">Marketing</Link>
        </div>
      </div>
      <div className="site-container mt-10 flex flex-wrap gap-x-7 gap-y-3 border-t border-white/10 pt-6 text-sm text-slate-300">
        <a href={portfolioProfile.links.linkedin} target="_blank" rel="noopener noreferrer" className="min-h-11 py-3 hover:text-white">LinkedIn<span className="sr-only"> (opens in a new tab)</span></a>
        <a href={portfolioProfile.links.github} target="_blank" rel="noopener noreferrer" className="min-h-11 py-3 hover:text-white">GitHub<span className="sr-only"> (opens in a new tab)</span></a>
        <a href={`mailto:${portfolioProfile.email}`} className="min-h-11 break-all py-3 hover:text-white">{portfolioProfile.email}</a>
      </div>
    </section>
  );
}