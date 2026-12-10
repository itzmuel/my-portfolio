import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import type { CareerPathContent } from "@/types/portfolio";

interface CareerPathCardProps {
  path: CareerPathContent;
  active: boolean;
  canExpand: boolean;
  onActivate: (id: CareerPathContent["id"] | null) => void;
  eagerlyLoad?: boolean;
}

const toneClasses = {
  developer: {
    glow: "from-developer/30 via-developer/5",
    scrim: "bg-black/25",
    gradient: "from-background via-background/35 to-transparent",
    title: "text-developer-light",
    link: "text-developer-light",
    focus: "focus-visible:outline-developer",
  },
  marketing: {
    glow: "from-marketing/30 via-marketing/5",
    scrim: "bg-black/55",
    gradient: "from-background via-background/75 to-background/30",
    title: "text-marketing-light",
    link: "text-marketing-light",
    focus: "focus-visible:outline-marketing",
  },
} as const;

export function CareerPathCard({
  path,
  active,
  canExpand,
  onActivate,
  eagerlyLoad = false,
}: CareerPathCardProps) {
  const tone = toneClasses[path.id];

  return (
    <motion.article
      className="group relative flex min-h-[24rem] min-w-0 flex-1 overflow-hidden rounded-xl border border-white/10 bg-background md:min-h-[17rem]"
      animate={{ flexGrow: canExpand && active ? 1.08 : 1 }}
      transition={{
        duration: canExpand ? 0.36 : 0,
        ease: [0.22, 1, 0.36, 1],
      }}
      onHoverStart={() => canExpand && onActivate(path.id)}
      onHoverEnd={() => canExpand && onActivate(null)}
      onFocus={() => canExpand && onActivate(path.id)}
      onBlur={() => canExpand && onActivate(null)}
    >
      <Image
        src={path.image}
        alt={path.imageAlt}
        fill
        sizes="(min-width: 1280px) 640px, (min-width: 768px) 50vw, 100vw"
        quality={75}
        loading={eagerlyLoad ? "eager" : "lazy"}
        fetchPriority={eagerlyLoad ? "high" : "auto"}
        className={`object-cover ${path.id === "developer" ? "object-[center_18%]" : "object-center"} transition-transform duration-500 ease-out md:group-hover:scale-[1.035] motion-reduce:transform-none motion-reduce:transition-none`}
      />
      <div aria-hidden="true" className={`pointer-events-none absolute inset-0 ${tone.scrim}`} />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 bg-gradient-to-t ${tone.gradient}`}
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${tone.glow} to-transparent opacity-70 transition-opacity duration-300 group-hover:opacity-100 motion-reduce:transition-none`}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 border border-white/0 transition-colors duration-300 group-hover:border-white/10 motion-reduce:transition-none"
      />

      <Link
        href={path.href}
        className={`relative z-10 flex min-w-0 flex-1 flex-col justify-end rounded-xl p-4 outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-4px] sm:p-8 lg:p-9 ${tone.focus}`}
      >
        <div className="min-w-0">
          <p className="break-words font-mono text-[11px] uppercase tracking-[0.2em] text-slate-200/85">
            {path.number} <span className="px-1 text-white/35">/</span> {path.discipline}
          </p>
          <h3 className="mt-4 max-w-xl break-words text-3xl font-semibold leading-[1.02] tracking-[-0.055em] text-white sm:text-4xl lg:text-[2.75rem]">
            <span className={tone.title}>{path.title}</span>
          </h3>
          <p className="mt-4 max-w-xl break-words text-sm leading-6 text-slate-200 sm:text-base sm:leading-7">
            {path.description}
          </p>
          <span className={`mt-6 inline-flex min-h-11 max-w-full flex-wrap items-center gap-3 break-words text-sm font-semibold ${tone.link}`}>
            {path.cta}
            <span
              aria-hidden="true"
              className="transition-transform duration-300 md:group-hover:translate-x-1 motion-reduce:transition-none"
            >
              →
            </span>
          </span>
        </div>
      </Link>
    </motion.article>
  );
}
