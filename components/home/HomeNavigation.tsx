"use client";

import Link from "next/link";
import { useState } from "react";
import { portfolioProfile } from "@/data/profile";

const navigationLinks = [
  { label: "Work", href: "#work" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
] as const;

export function HomeNavigation() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="home-navigation sticky top-0 z-50 border-b border-white/8 bg-background/85 backdrop-blur-md">
      <nav
        className="site-container flex h-16 items-center justify-between"
        aria-label="Main navigation"
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            setIsMenuOpen(false);
          }
        }}
      >
        <Link
          href="/"
          className="rounded-sm text-sm font-semibold tracking-[-0.02em] text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-developer"
          onClick={() => setIsMenuOpen(false)}
        >
          {portfolioProfile.name}
        </Link>

        <div className="hidden items-center gap-8 text-sm text-slate-300 md:flex">
          {navigationLinks.map((item) => (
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
        id="home-mobile-menu"
        hidden={!isMenuOpen}
        className="border-t border-white/8 bg-background md:hidden"
      >
        <div className="site-container flex flex-col py-2">
          {navigationLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-sm py-3 text-sm text-slate-200 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-developer"
              onClick={() => setIsMenuOpen(false)}
            >
              {item.label}
            </a>
          ))}
        </div>
      </div>
    </header>
  );
}
