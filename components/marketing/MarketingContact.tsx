import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { portfolioProfile } from "@/data/profile";

export function MarketingContact() {
  return (
    <footer id="contact" tabIndex={-1} className="scroll-mt-24 px-6 py-16 sm:py-20" aria-labelledby="marketing-contact-heading">
      <div className="site-container">
        <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
          <div className="min-w-0">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#A78BFA]">Contact</p>
            <h2 id="marketing-contact-heading" className="mt-4 max-w-3xl break-words text-5xl font-semibold leading-[1] tracking-[-0.06em] text-[#F5F3FF] sm:text-6xl">Let&apos;s create something meaningful.</h2>
            <p className="mt-5 max-w-2xl text-base leading-8 text-[#C8BCE5] sm:text-lg">Whether you&apos;re exploring a new brand direction, developing a campaign or looking for someone who connects business strategy with technology, I&apos;d love to connect.</p>
          </div>
          <a href={`mailto:${portfolioProfile.email}`} className="site-button min-h-12 max-w-full break-words justify-self-start bg-[#8B5CF6] px-6 text-white hover:bg-[#7C3AED] focus-visible:outline-marketing-light">Email me <span aria-hidden="true" className="ml-3">↗</span></a>
        </div>
        <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 border-t border-white/10 pt-6 text-sm text-[#C8BCE5]">
          <a href={portfolioProfile.links.linkedin} target="_blank" rel="noopener noreferrer" className="min-h-11 rounded-sm py-3 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marketing-light">LinkedIn<span className="sr-only"> (opens in a new tab)</span></a>
          <a href={`mailto:${portfolioProfile.email}`} className="min-h-11 max-w-full break-all rounded-sm py-3 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marketing-light">{portfolioProfile.email}</a>
          <Link href="/developer" className="min-h-11 rounded-sm py-3 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marketing-light">Developer portfolio</Link>
        </div>
        <SiteFooter label="Marketing Portfolio" tone="marketing" links={[{ label: "Home", href: "/" }, { label: "Developer", href: "/developer" }]} />
      </div>
    </footer>
  );
}
