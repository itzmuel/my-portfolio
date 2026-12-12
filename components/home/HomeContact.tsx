import { ActionLink } from "@/components/action-link";
import { SiteFooter } from "@/components/site-footer";
import { portfolioProfile } from "@/data/profile";

export function HomeContact() {
  return (
    <footer
      id="contact"
      tabIndex={-1}
      className="home-anchor section-space"
      aria-labelledby="home-contact-title"
    >
      <div className="site-container">
        <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
          <div className="min-w-0">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-marketing-light">
              Get in touch
            </p>
            <h2
              id="home-contact-title"
              className="mt-4 max-w-3xl break-words text-4xl font-semibold leading-[1.03] tracking-[-0.06em] text-white sm:text-5xl"
            >
              Let&apos;s build something meaningful.
            </h2>
            <p className="mt-5 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg sm:leading-8">
              Whether you&apos;re looking for a developer, a strategic thinker or someone who brings
              both perspectives, I&apos;d love to connect.
            </p>
          </div>
          <ActionLink
            href={`mailto:${portfolioProfile.email}`}
            variant="light"
            className="min-h-12 max-w-full whitespace-normal break-words justify-self-start px-6 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-marketing"
          >
            Contact Samuel
            <span aria-hidden="true" className="ml-3">↗</span>
          </ActionLink>
        </div>

        <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 border-t border-white/8 pt-6 text-sm text-slate-300">
          <a
            href={portfolioProfile.links.github}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-11 rounded-sm py-3 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-developer"
          >
            GitHub
          </a>
          <a
            href={portfolioProfile.links.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-11 rounded-sm py-3 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-developer"
          >
            LinkedIn
          </a>
          <a
            href={`mailto:${portfolioProfile.email}`}
            className="min-h-11 max-w-full break-all rounded-sm py-3 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-developer"
          >
            {portfolioProfile.email}
          </a>
        </div>

        <SiteFooter
          label=""
          tone="developer"
          links={[
            { label: "About", href: "/about" },
            { label: "Developer", href: "/developer" },
            { label: "Marketing", href: "/marketing" },
          ]}
        />
      </div>
    </footer>
  );
}
