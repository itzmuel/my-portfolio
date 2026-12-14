import Image from "next/image";
import Link from "next/link";
import { portfolioProfile } from "@/data/profile";

export interface NavigationLink {
  label: string;
  href: string;
  emphasis?: boolean;
}

interface SiteNavigationProps {
  links: readonly NavigationLink[];
  tone: "developer" | "marketing";
}

const toneClasses = {
  developer: {
    logo: "bg-developer",
    link: "hover:text-developer-light",
  },
  marketing: {
    logo: "bg-marketing",
    link: "hover:text-marketing-light",
  },
} as const;

export function SiteNavigation({ links, tone }: SiteNavigationProps) {
  return (
    <nav className="sticky top-0 z-50 border-b border-white/10 bg-black/60 backdrop-blur-xl">
      <div className="site-container flex h-20 items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span className={`relative block h-8 w-8 overflow-hidden rounded-lg ${toneClasses[tone].logo}`}>
            <Image
              src="/images/projects/fixmycity/logo.png"
              alt={`${portfolioProfile.name} logo`}
              fill
              sizes="32px"
              className="object-cover"
            />
          </span>
          <span className="text-sm font-semibold text-white/90">{portfolioProfile.name}</span>
        </Link>
        <div className="hidden items-center gap-8 text-sm text-white/60 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={
                link.emphasis
                  ? `rounded-full px-4 py-2 font-semibold text-white ${toneClasses[tone].logo}`
                  : `transition-colors ${toneClasses[tone].link}`
              }
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
