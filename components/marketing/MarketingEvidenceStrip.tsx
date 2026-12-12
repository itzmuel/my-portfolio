import { educationRecords } from "@/data/developer";
import { publicProfessionalExperience } from "@/data/experience";

export function MarketingEvidenceStrip() {
  const marketingDegree = educationRecords.find(
    (record) => record.id === "covenant-marketing" && record.verificationStatus === "verified",
  );
  const maxx = publicProfessionalExperience.find(
    (record) => record.id === "maxx-connection-brand-strategist" && record.verificationStatus === "verified",
  );

  const evidence = [
    marketingDegree
      ? { label: "Education", value: `${marketingDegree.qualification} · ${marketingDegree.institution}` }
      : null,
    maxx
      ? { label: "Professional experience", value: `${maxx.role} · ${maxx.organization}` }
      : null,
    { label: "Perspective", value: "Marketing strategy · Digital product development" },
  ].filter((item): item is { label: string; value: string } => Boolean(item));

  return (
    <section className="border-b border-white/10 bg-[#211831]/35" aria-label="Marketing credentials">
      <div className="site-container grid gap-6 py-7 md:grid-cols-3">
        {evidence.map((item) => (
          <div key={item.label} className="min-w-0 border-l border-[#A78BFA]/25 pl-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#A78BFA]">{item.label}</p>
            <p className="mt-2 break-words text-sm font-medium leading-6 text-[#F5F3FF]">{item.value}</p>
          </div>
        ))}
      </div>
    </section>
  );
}