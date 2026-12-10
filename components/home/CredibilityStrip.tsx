import { credibilityHighlights } from "@/data/homepage";

const verifiedHighlights = credibilityHighlights.filter(
  (highlight) => highlight.verificationStatus === "verified",
);

export function CredibilityStrip() {
  if (verifiedHighlights.length === 0) {
    return null;
  }

  return (
    <section
      className="border-y border-white/8 bg-background/70"
      aria-label="Professional capabilities"
    >
      <ul className="site-container grid gap-0 divide-y divide-white/8 sm:grid-cols-2 sm:divide-y-0 sm:divide-x lg:grid-cols-2">
        {verifiedHighlights.map((highlight) => (
          <li
            key={highlight.id}
            className="flex min-h-16 items-center gap-3 py-4 text-sm text-slate-200 sm:px-6 sm:first:pl-0 sm:last:pr-0"
          >
            <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-developer-light" />
            {highlight.text}
          </li>
        ))}
      </ul>
    </section>
  );
}
