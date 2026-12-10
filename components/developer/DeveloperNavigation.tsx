"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { portfolioProfile } from "@/data/profile";
import { educationRecords, recognitionRecords } from "@/data/developer";
import { professionalExperience } from "@/data/experience";

const baseLinks = [
  { label: "Work", href: "#work" },
  { label: "Capabilities", href: "#capabilities" },
  { label: "Skills", href: "#skills" },
  { label: "Contact", href: "#contact" },
] as const;

const hasPublishedCredentials = [
  ...educationRecords,
  ...recognitionRecords,
  ...professionalExperience,
].some((record) => record.verificationStatus === "verified");
const links = [
  ...baseLinks,
  ...(hasPublishedCredentials
    ? [{ label: "Experience & education", href: "#credentials" }]
    : []),
];

function focusAnchorTarget(href: string) {
  if (!href.startsWith("#")) {
    return;
  }
  const target = document.getElementById(href.slice(1));
  if (target) {
    window.requestAnimationFrame(() => target.focus({ preventScroll: true }));
  }
}

export function DeveloperNavigation() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuToggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const brandLinkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const desktopQuery = window.matchMedia("(min-width: 768px)");
    const closeMenuOnDesktop = (event: MediaQueryListEvent) => {
      if (
        event.matches &&
        (menuToggleRef.current === document.activeElement ||
          menuRef.current?.contains(document.activeElement))
      ) {
        setIsMenuOpen(false);
        brandLinkRef.current?.focus();
      } else if (event.matches) {
        setIsMenuOpen(false);
      }
    };

    desktopQuery.addEventListener("change", closeMenuOnDesktop);
    return () => desktopQuery.removeEventListener("change", closeMenuOnDesktop);
  }, []);

  return (
    <header
      className="sticky top-0 z-50 border-b border-white/10 bg-background/90 backdrop-blur-xl"
      onKeyDown={(event) => {
        if (event.key === "Escape" && isMenuOpen) {
          event.preventDefault();
          setIsMenuOpen(false);
          menuToggleRef.current?.focus();
        }
      }}
    >
      <nav
        className="site-container flex min-h-16 items-center justify-between gap-5 py-3"
        aria-label="Developer portfolio navigation"
      >
        <Link
          ref={brandLinkRef}
          href="/"
          className="rounded-sm font-semibold tracking-[-0.02em] text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-developer"
        >
          {portfolioProfile.name}
          <span className="ml-2 hidden font-mono text-[10px] uppercase tracking-[0.18em] text-white/45 sm:inline">
            / Engineering
          </span>
        </Link>

        <div className="hidden items-center gap-7 text-sm text-slate-300 md:flex">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-sm transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-developer"
            >
              {link.label}
            </a>
          ))}
        </div>

        <button
          ref={menuToggleRef}
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/15 text-white transition-colors hover:bg-white/8 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-developer md:hidden"
          aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={isMenuOpen}
          aria-controls="developer-mobile-menu"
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
        id="developer-mobile-menu"
        hidden={!isMenuOpen}
        className="border-t border-white/10 bg-background md:hidden"
      >
        <div className="site-container flex flex-col py-2">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-sm py-3 text-sm text-slate-200 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-developer"
              onClick={(event) => {
                setIsMenuOpen(false);
                focusAnchorTarget(event.currentTarget.hash);
              }}
            >
              {link.label}
            </a>
          ))}
        </div>
      </div>
    </header>
  );
}
