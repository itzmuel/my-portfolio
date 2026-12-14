import type { ReactNode } from "react";

interface SectionHeadingProps {
  title: string;
  description?: string;
  eyebrow?: string;
  action?: ReactNode;
  headingLevel?: "h1" | "h2";
  className?: string;
}

export function SectionHeading({
  title,
  description,
  eyebrow,
  action,
  headingLevel = "h2",
  className = "",
}: SectionHeadingProps) {
  const Heading = headingLevel;

  return (
    <div className={`mb-12 flex flex-col gap-6 md:flex-row md:items-end md:justify-between ${className}`}>
      <div className="min-w-0">
        {eyebrow ? (
          <p className="text-xs uppercase tracking-[0.24em] text-developer-light">{eyebrow}</p>
        ) : null}
        <Heading className="mt-3 text-4xl font-semibold tracking-[-0.05em] sm:text-5xl">
          {title}
        </Heading>
        {description ? <p className="mt-3 text-white/55">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}
