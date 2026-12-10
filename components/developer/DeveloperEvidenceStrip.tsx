const evidence = [
  { label: "Mobile app", value: "Flutter · Dart" },
  { label: "Documented product", value: "Civic issue reporting" },
  { label: "Web stack", value: "Next.js · TypeScript" },
] as const;

export function DeveloperEvidenceStrip() {
  return (
    <section
      className="border-b border-white/10 bg-white/[0.02]"
      aria-label="Evidence-backed work and technologies"
    >
      <div className="site-container grid gap-5 py-6 sm:grid-cols-3 sm:gap-8">
        {evidence.map((item) => (
          <div key={item.label}>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-500">
              {item.label}
            </p>
            <p className="mt-2 text-sm font-medium text-slate-200">{item.value}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
