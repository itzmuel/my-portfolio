"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PersonalMonogram } from "@/components/brand/PersonalMonogram";

interface CaseStudyNavigationProps {
  discipline: "Engineering" | "Marketing";
  title: string;
}

export function CaseStudyNavigation({ discipline, title }: CaseStudyNavigationProps) {
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const brandRef = useRef<HTMLAnchorElement>(null);
  const engineering = discipline === "Engineering";
  const links = engineering
    ? [
        { label: "Home", href: "/" },
        { label: "About", href: "/about" },
        { label: "Developer portfolio", href: "/developer" },
        { label: "All projects", href: "/developer/projects" },
      ]
    : [
        { label: "Home", href: "/" },
        { label: "About", href: "/about" },
        { label: "Marketing portfolio", href: "/marketing" },
        { label: "Selected campaigns", href: "/marketing#work" },
      ];

  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)");
    const handleChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        const hadMenuFocus = menuRef.current?.contains(document.activeElement) || toggleRef.current === document.activeElement;
        setOpen(false);
        if (hadMenuFocus) brandRef.current?.focus();
      }
    };
    query.addEventListener("change", handleChange);
    return () => query.removeEventListener("change", handleChange);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 border-b backdrop-blur-xl ${engineering ? "border-white/10 bg-background/90" : "border-white/10 bg-marketing-bg/92"}`}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.preventDefault();
          setOpen(false);
          toggleRef.current?.focus();
        }
      }}
    >
      <nav className="site-container flex min-h-16 items-center justify-between gap-5" aria-label={`${discipline} case study navigation`}>
        <Link ref={brandRef} href={engineering ? "/developer" : "/marketing"} className="min-w-0 rounded-sm text-sm font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-developer">
          <span className="flex items-center gap-2"><PersonalMonogram size={28} /><span className="block max-w-[11rem] truncate sm:max-w-none">{title}</span></span>
        </Link>
        <div className="hidden items-center gap-5 text-sm text-slate-300 lg:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="rounded-sm transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-developer">
              {link.label}
            </Link>
          ))}
          <Link href={engineering ? "/developer#contact" : "/marketing#contact"} className="rounded-full border border-white/15 px-3 py-2 text-xs font-semibold text-white hover:bg-white/10">Contact</Link>
        </div>
        <button
          ref={toggleRef}
          type="button"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-white/15 text-white lg:hidden"
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={open}
          aria-controls="case-study-mobile-menu"
          onClick={() => setOpen((value) => !value)}
        >
          <span aria-hidden="true">{open ? "×" : "="}</span>
        </button>
      </nav>
      <div ref={menuRef} id="case-study-mobile-menu" hidden={!open} className="border-t border-white/10 lg:hidden">
        <div className="site-container flex flex-col py-2">
          {[...links, { label: "Contact", href: engineering ? "/developer#contact" : "/marketing#contact" }].map((link) => (
            <Link key={`${link.href}-${link.label}`} href={link.href} onClick={() => setOpen(false)} className="py-3 text-sm text-slate-200 hover:text-white">{link.label}</Link>
          ))}
        </div>
      </div>
    </header>
  );
}