"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { portfolioProfile } from "@/data/profile";

export function PersonalHero() {
  const reduceMotion = useReducedMotion();
  const shouldAnimate = reduceMotion === false;
  const initial = { opacity: 0.94, y: 8 };

  return (
    <section
      id="about"
      tabIndex={-1}
      className="home-anchor relative isolate overflow-hidden border-b border-white/8"
      aria-labelledby="home-title"
    >
      <div aria-hidden="true" className="home-hero-glow pointer-events-none absolute inset-0" />
      <div className="site-container relative grid min-h-[25rem] items-center gap-8 py-12 sm:py-16 lg:min-h-[18rem] lg:grid-cols-[0.9fr_1.1fr] lg:gap-16 lg:py-5">
        <motion.div
          className="min-w-0"
          initial={initial}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: shouldAnimate ? 0.48 : 0,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          <p className="break-words font-mono text-[11px] uppercase tracking-[0.2em] text-slate-300 sm:text-xs">
            Software Developer <span className="text-marketing-light">×</span> Marketing Specialist
          </p>
          <h1
            id="home-title"
            className="mt-5 max-w-2xl break-words text-5xl font-semibold leading-[0.94] tracking-[-0.075em] text-white sm:text-6xl lg:text-7xl"
          >
            {portfolioProfile.name}
          </h1>
        </motion.div>

        <motion.div
          className="min-w-0"
          initial={initial}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: shouldAnimate ? 0.58 : 0,
            delay: shouldAnimate ? 0.08 : 0,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          <h2 className="break-words text-4xl font-medium leading-[1.05] tracking-[-0.065em] text-white sm:text-5xl lg:text-[3.55rem]">
            I build <span className="text-developer-light">technology.</span>
            <br />
            I think <span className="text-marketing-light">business.</span>
          </h2>
          <p className="mt-5 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg sm:leading-8">
            I combine software engineering and marketing strategy to build meaningful digital
            products, solve real-world problems and connect technology with business objectives.
          </p>
          <Link
            href="#pathways"
            className="group mt-6 inline-flex min-h-11 max-w-full flex-wrap items-center gap-3 break-words rounded-sm text-sm font-medium text-white/85 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-developer"
          >
            Explore the professional pathways
            <span
              aria-hidden="true"
              className="text-developer-light transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none"
            >
              →
            </span>
          </Link>
          <Link
            href="/about"
            className="group ml-5 inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-medium text-slate-300 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-developer"
          >
            Get to know me
            <span aria-hidden="true" className="text-developer-light">→</span>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
