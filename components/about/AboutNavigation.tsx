"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PersonalMonogram } from "@/components/brand/PersonalMonogram";

function focusAnchorTarget(href: string) {
  if (!href.startsWith("#")) return;
  const target = document.querySelector(href);
  if (target instanceof HTMLElement) {
    window.requestAnimationFrame(() => target.focus({ preventScroll: true }));
  }
}

const links = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Dual Edge AI", href: "/assistant" },
  { label: "Engineering", href: "/developer" },
  { label: "Marketing", href: "/marketing" },
  { label: "Recruiter profiles", href: "/recruiter" },
  { label: "Contact", href: "#contact" },
] as const;

export function AboutNavigation() {
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const brandRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)");
    const handle = (event: MediaQueryListEvent) => {
      if (event.matches) {
        const hadFocus = menuRef.current?.contains(document.activeElement) || toggleRef.current === document.activeElement;
        setOpen(false);
        if (hadFocus) window.requestAnimationFrame(() => brandRef.current?.focus());
      }
    };
    query.addEventListener("change", handle);
    return () => query.removeEventListener("change", handle);
  }, []);

  return (
    <header
      className="sticky top-0 z-50 border-b border-white/10 bg-background/90 backdrop-blur-xl"
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.preventDefault();
          setOpen(false);
          toggleRef.current?.focus();
        }
      }}
    >
      <nav className="site-container flex min-h-16 items-center justify-between gap-5" aria-label="About navigation">
        <Link ref={brandRef} href="/" className="flex items-center gap-2 rounded-sm text-sm font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-developer">
          <PersonalMonogram size={32} />
          <span>Samuel Onyenwe</span>
        </Link>
        <div className="hidden items-center gap-5 text-sm text-slate-300 lg:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={link.href === "/about" ? "page" : undefined}
              className={`rounded-sm transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-developer ${link.href === "/about" ? "border-b border-developer-light pb-1 text-white" : ""}`}
            >
              {link.label}
            </Link>
          ))}
        </div>
        <button
          ref={toggleRef}
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/15 text-white lg:hidden"
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={open}
          aria-controls="about-mobile-menu"
          onClick={() => setOpen((value) => !value)}
        >
          <span aria-hidden="true">{open ? "×" : "="}</span>
        </button>
      </nav>
      <div ref={menuRef} id="about-mobile-menu" hidden={!open} className="border-t border-white/10 bg-background lg:hidden">
        <div className="site-container flex flex-col py-2">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={link.href === "/about" ? "page" : undefined}
              onClick={(event) => {
                setOpen(false);
                if (link.href.startsWith("#")) {
                  focusAnchorTarget(event.currentTarget.hash);
                }
              }}
              className={`py-3 text-sm text-slate-200 hover:text-white ${link.href === "/about" ? "border-l-2 border-developer-light pl-3 text-white" : ""}`}
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </header>
  );
}