"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { portfolioProfile } from "@/data/profile";
import { homepageFeaturedWork } from "@/data/homepage";
import { PersonalMonogram } from "@/components/brand/PersonalMonogram";

const navigationLinks = [
  {
    label: "Work",
    href: homepageFeaturedWork.length > 0 ? "#work" : "/developer/projects",
  },
  { label: "About", href: "/about" },
  { label: "Dual Edge AI", href: "/assistant" },
  { label: "Recruiter profiles", href: "/recruiter" },
  { label: "Contact", href: "#contact" },
] as const;

function focusAnchorTarget(href: string) {
  if (!href.startsWith("#")) {
    return;
  }
  const target = document.getElementById(href.slice(1));
  if (target) {
    window.requestAnimationFrame(() => target.focus({ preventScroll: true }));
  }
}

export function HomeNavigation() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuToggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const brandLinkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const desktopQuery = window.matchMedia("(min-width: 768px)");
    const closeMenuOnDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setIsMenuOpen(false);
        if (
          menuToggleRef.current === document.activeElement ||
          menuRef.current?.contains(document.activeElement)
        ) {
          brandLinkRef.current?.focus();
        }
      }
    };

    desktopQuery.addEventListener("change", closeMenuOnDesktop);
    return () => desktopQuery.removeEventListener("change", closeMenuOnDesktop);
  }, []);

  return (
    <header
      className="home-navigation sticky top-0 z-50 border-b border-white/8 bg-background/85 backdrop-blur-md"
      onKeyDown={(event) => {
        if (event.key === "Escape" && isMenuOpen) {
          event.preventDefault();
          setIsMenuOpen(false);
          menuToggleRef.current?.focus();
        }
      }}
    >
      <nav
        className="site-container flex h-16 items-center justify-between"
        aria-label="Main navigation"
      >
        <Link
          ref={brandLinkRef}
          href="/"
          className="rounded-sm text-sm font-semibold tracking-[-0.02em] text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-developer"
          onClick={() => setIsMenuOpen(false)}
        >
          <span className="flex items-center gap-2"><PersonalMonogram size={28} /><span>{portfolioProfile.name}</span></span>
        </Link>

        <div className="hidden items-center gap-8 text-sm text-slate-300 md:flex">
          {navigationLinks.map((item) => item.href.startsWith("/") ? (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setIsMenuOpen(false)}
              className="rounded-sm transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-developer"
            >
              {item.label}
            </Link>
          ) : (
            <a
              key={item.href}
              href={item.href}
              className="rounded-sm transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-developer"
            >
              {item.label}
            </a>
          ))}
        </div>

        <button
          ref={menuToggleRef}
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/15 text-white transition-colors hover:bg-white/8 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-developer md:hidden"
          aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={isMenuOpen}
          aria-controls="home-mobile-menu"
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            className="h-5 w-5"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          >
            {isMenuOpen ? (
              <path d="m6 6 12 12M18 6 6 18" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" />
            )}
          </svg>
        </button>
      </nav>

      <div
        ref={menuRef}
        id="home-mobile-menu"
        hidden={!isMenuOpen}
        className="border-t border-white/8 bg-background md:hidden"
      >
        <div className="site-container flex flex-col py-2">
          {navigationLinks.map((item) => item.href.startsWith("/") ? (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setIsMenuOpen(false)}
              className="rounded-sm py-3 text-sm text-slate-200 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-developer"
            >
              {item.label}
            </Link>
          ) : (
            <a
              key={item.href}
              href={item.href}
              className="rounded-sm py-3 text-sm text-slate-200 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-developer"
              onClick={(event) => {
                setIsMenuOpen(false);
                focusAnchorTarget(event.currentTarget.hash);
              }}
            >
              {item.label}
            </a>
          ))}
        </div>
      </div>
    </header>
  );
}
