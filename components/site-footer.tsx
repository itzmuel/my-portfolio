import Link from "next/link";
import { portfolioProfile } from "@/data/profile";
import type { NavigationLink } from "@/components/site-navigation";
import { PersonalMonogram } from "@/components/brand/PersonalMonogram";

interface SiteFooterProps {
  label: string;
  links: readonly NavigationLink[];
  tone: "developer" | "marketing";
}

const toneClasses = {
  developer: "hover:text-developer-light",
  marketing: "hover:text-marketing-light",
} as const;

export function SiteFooter({ label, links, tone }: SiteFooterProps) {
  return (
    <div className="mt-20 flex flex-col gap-4 border-t border-white/10 pt-8 text-xs uppercase tracking-[0.2em] text-white/45 md:flex-row md:items-center md:justify-between">
      <p className="flex items-center gap-3">
        <PersonalMonogram size={28} />
        <span>© {new Date().getFullYear()} {portfolioProfile.name}{label ? ` - ${label}` : ""}</span>
      </p>
      <div className="flex flex-wrap gap-8">
        {links.map((link) => (
          <Link key={link.href} href={link.href} className={toneClasses[tone]}>
            {link.label}
          </Link>
        ))}
        {!links.some((link) => link.href === "/privacy") && <Link href="/privacy" className={toneClasses[tone]}>Privacy</Link>}
      </div>
    </div>
  );
}
