import Link from "next/link";
import { PersonalMonogram } from "@/components/brand/PersonalMonogram";
import { portfolioProfile } from "@/data/profile";

const links = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Engineering", href: "/developer" },
  { label: "Marketing", href: "/marketing" },
  { label: "Recruiter", href: "/recruiter" },
  { label: "Dual Edge AI", href: "/assistant" },
  { label: "Résumés", href: "/recruiter/resumes" },
  { label: "Contact", href: "/recruiter#recruiter-contact" },
] as const;

export function RecruiterNavigation({ currentPage = "profile" }: { currentPage?: "profile" | "resumes" }) {
  const activeHref = currentPage === "resumes" ? "/recruiter/resumes" : "/recruiter";
  return (
    <header className="border-b border-white/10 bg-background/90">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-white focus:px-4 focus:py-3 focus:font-semibold focus:text-background focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-developer"
      >
        Skip to main content
      </a>
      <nav
        className="site-container flex flex-wrap items-center justify-between gap-4 py-4"
        aria-label="Recruiter navigation"
      >
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-sm text-sm font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-developer"
        >
          <PersonalMonogram size={30} />
          {portfolioProfile.name}
        </Link>
        <ul className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-300 md:gap-x-5">
          {links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={link.href === activeHref ? "page" : undefined}
                className={`rounded-sm transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-developer ${
                  link.href === activeHref ? "text-white underline decoration-developer-light underline-offset-4" : ""
                }`}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
