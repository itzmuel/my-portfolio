import { educationRecords, recognitionRecords } from "@/data/developer";

export function AboutEvidenceStrip() {
  const education = educationRecords.filter((record) => record.verificationStatus === "verified");
  const recognition = recognitionRecords.find(
    (record) => record.id === "fixmycity-best-project" && record.verificationStatus === "verified",
  );

  const evidence = [
    { label: "Engineering", value: "Mobile, web and business automation" },
    { label: "Strategy", value: "Brand positioning and campaign development" },
    recognition
      ? { label: "Recognition", value: `${recognition.title} Â· ${recognition.awardingBody}` }
      : null,
    education.length > 0
      ? { label: "Education", value: education.map((record) => record.qualification).filter(Boolean).join(" Â· ") }
      : null,
  ].filter((item): item is { label: string; value: string } => Boolean(item));

  return (
    <section className="border-b border-white/10" aria-label="Professional evidence">
      <div className="site-container grid gap-px overflow-hidden rounded-none border-x border-white/8 bg-white/8 md:grid-cols-2 lg:grid-cols-4">
        {evidence.map((item) => (
          <div key={item.label} className="min-w-0 bg-background px-5 py-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-400">{item.label}</p>
            <p className="mt-3 break-words text-sm font-medium leading-6 text-slate-200">{item.value}</p>
          </div>
        ))}
      </div>
    </section>
  );
}