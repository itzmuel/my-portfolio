"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { careerPaths } from "@/data/homepage";
import type { CareerPathContent } from "@/types/portfolio";
import { CareerPathCard } from "@/components/home/CareerPathCard";

export function CareerPaths() {
  const reduceMotion = useReducedMotion();
  const [activePath, setActivePath] = useState<CareerPathContent["id"] | null>(null);
  const [canExpand, setCanExpand] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 768px) and (hover: hover)");
    const updateHoverCapability = () => setCanExpand(mediaQuery.matches);

    updateHoverCapability();
    mediaQuery.addEventListener("change", updateHoverCapability);
    return () => mediaQuery.removeEventListener("change", updateHoverCapability);
  }, []);

  const interactionEnabled = canExpand && reduceMotion === false;

  return (
    <section
      id="pathways"
      className="home-anchor site-container py-8 sm:py-10 md:py-6"
      aria-labelledby="pathways-title"
    >
      <h2 id="pathways-title" className="sr-only">
        Professional pathways
      </h2>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 md:mb-3">
        <p className="min-w-0 break-words font-mono text-[10px] uppercase tracking-[0.22em] text-slate-400 sm:text-[11px]">
          Two perspectives. One practice.
        </p>
        <span aria-hidden="true" className="hidden h-px flex-1 bg-white/10 sm:block" />
        <p className="min-w-0 break-words text-xs text-slate-400">Choose a pathway</p>
      </div>
      <div className="grid grid-cols-1 gap-4 md:flex">
        {careerPaths.map((path) => (
          <CareerPathCard
            key={path.id}
            path={path}
            active={activePath === path.id}
            canExpand={interactionEnabled}
            onActivate={setActivePath}
            eagerlyLoad={path.id === "developer"}
          />
        ))}
      </div>
    </section>
  );
}
