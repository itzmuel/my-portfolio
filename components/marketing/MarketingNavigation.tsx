"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PersonalMonogram } from "@/components/brand/PersonalMonogram";

const links = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Dual Edge AI", href: "/assistant" },
  { label: "Recruiter profiles", href: "/recruiter" },
  { label: "Work", href: "#work" },
  { label: "Capabilities", href: "#capabilities" },
  { label: "Approach", href: "#approach" },
  { label: "Experience", href: "#experience" },
  { label: "Contact", href: "#contact" },
] as const;

function focusAnchorTarget(href: string) {
  if (!href.startsWith("#")) return;
  const target = document.querySelector(href);
  if (target instanceof HTMLElement) {
    window.requestAnimationFrame(() => target.focus({ preventScroll: true }));
  }
}

export function MarketingNavigation() {
  const [isOpen, setIsOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)");
    const handleChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        const hadMenuFocus = menuRef.current?.contains(document.activeElement) || toggleRef.current === document.activeElement;
        setIsOpen(false);
        if (hadMenuFocus) {
      window.requestAnimationFrame(() => {
        const brandLink = document.querySelector<HTMLAnchorElement>('nav[aria-label="Marketing portfolio navigation"] > a');
        brandLink?.focus();
      });
        }
      }
    };
    query.addEventListener("change", handleChange);
    return () => query.removeEventListener("change", handleChange);
  }, []);

  return (
    <header
      className="sticky top-0 z-50 border-b border-white/10 bg-marketing-bg/92 backdrop-blur-xl"
      onKeyDown={(event) => {
        if (event.key === "Escape" && isOpen) {
          event.preventDefault();
          setIsOpen(false);
          toggleRef.current?.focus();
        }
      }}
    >
      <nav className="site-container flex min-h-16 items-center justify-between gap-5" aria-label="Marketing portfolio navigation">
        <Link href="/" className="rounded-sm text-sm font-semibold tracking-[-0.02em] text-[#F5F3FF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-marketing-light">
          <span className="inline-flex items-center gap-2"><PersonalMonogram size={28} /><span>Samuel Onyenwe</span></span>
          <span className="ml-2 hidden font-mono text-[11px] uppercase tracking-[0.18em] text-[#A78BFA] sm:inline">/ Marketing</span>
        </Link>
        <div className="hidden items-center gap-5 text-sm text-[#C8BCE5] lg:flex">
          {links.map((link) => (
            link.href.startsWith("/") ? (
              <Link key={link.href} href={link.href} className="rounded-sm transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-marketing-light">{link.label}</Link>
            ) : (
              <a key={link.href} href={link.href} className="rounded-sm transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-marketing-light">{link.label}</a>
            )
          ))}
          <Link href="/developer" className="rounded-full border border-[#A78BFA]/40 px-3 py-2 text-xs font-semibold text-[#D8CCFA] hover:bg-[#8B5CF6]/12 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-marketing-light">Developer portfolio</Link>
        </div>
        <button
          ref={toggleRef}
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/15 text-white hover:bg-white/8 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marketing-light lg:hidden"
          aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={isOpen}
          aria-controls="marketing-mobile-menu"
          onClick={() => setIsOpen((open) => !open)}
        >
          <span aria-hidden="true" className="text-lg">{isOpen ? "×" : "="}</span>
        </button>
      </nav>
      <div ref={menuRef} id="marketing-mobile-menu" hidden={!isOpen} className="border-t border-white/10 bg-marketing-bg lg:hidden">
        <div className="site-container flex flex-col py-2">
          {links.map((link) => (
            link.href.startsWith("/") ? (
              <Link key={link.href} href={link.href} onClick={() => setIsOpen(false)} className="py-3 text-sm text-[#C8BCE5] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-marketing-light">{link.label}</Link>
            ) : (
              <a key={link.href} href={link.href} onClick={(event) => { setIsOpen(false); focusAnchorTarget(event.currentTarget.hash); }} className="py-3 text-sm text-[#C8BCE5] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-marketing-light">{link.label}</a>
            )
          ))}
          <Link href="/developer" onClick={() => setIsOpen(false)} className="py-3 text-sm text-[#C8BCE5] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-marketing-light">Developer portfolio</Link>
        </div>
      </div>
    </header>
  );
}