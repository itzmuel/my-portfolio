import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { portfolioProfile } from "@/data/profile";

export function DeveloperContact() {
  return (
    <footer
      id="contact"
      tabIndex={-1}
      className="scroll-mt-24 bg-background py-16 sm:py-20"
      aria-labelledby="developer-contact-heading"
    >
      <div className="site-container">
        <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
          <div className="min-w-0">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-developer-light">
              Contact
            </p>
            <h2
              id="developer-contact-heading"
              className="mt-3 max-w-3xl break-words text-4xl font-semibold tracking-[-0.06em] text-white sm:text-5xl"
            >
              Let&apos;s build something useful.
            </h2>
            <p className="mt-4 max-w-xl leading-7 text-slate-300">
              I&apos;m open to software engineering opportunities and conversations about
              building useful mobile and web products.
            </p>
          </div>
          <a
            href={`mailto:${portfolioProfile.email}`}
            className="site-button w-fit max-w-full break-words bg-developer px-6 py-3 text-white hover:bg-developer/90"
          >
            Email Samuel
            <span className="sr-only"> at {portfolioProfile.email}</span>
          </a>
        </div>

        <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-300">
          <a
            href={portfolioProfile.links.github}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-sm hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-developer"
          >
            GitHub <span className="sr-only">(opens in a new tab)</span>
          </a>
          <a
            href={portfolioProfile.links.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-sm hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-developer"
          >
            LinkedIn <span className="sr-only">(opens in a new tab)</span>
          </a>
          <Link
            href="/"
            className="rounded-sm hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-developer"
          >
            Main portfolio
          </Link>
          <Link
            href="/marketing"
            className="rounded-sm hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-developer"
          >
            Marketing portfolio
          </Link>
        </div>

        <SiteFooter
          label="Developer Portfolio"
          tone="developer"
          links={[{ label: "About", href: "/about" }, { label: "Back to top", href: "#top" }]}
        />
      </div>
    </footer>
  );
}
