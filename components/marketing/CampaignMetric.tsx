import type { PublicCampaignOutcome } from "@/types/portfolio";

interface CampaignMetricProps {
  campaignName: string;
  outcome: PublicCampaignOutcome;
}

export function CampaignMetric({ campaignName, outcome }: CampaignMetricProps) {
  const value =
    typeof outcome.numericValue === "number"
      ? `${outcome.displayPrefix ?? ""}${outcome.numericValue.toLocaleString("en-CA")}${outcome.displaySuffix ?? ""}`
      : outcome.qualitativeDescription;

  return (
    <article className="min-w-0 border-l border-[#A78BFA]/35 pl-5 sm:pl-6">
      <p className="text-sm font-medium text-[#A78BFA]">{campaignName}</p>
      {value ? (
        <p className="mt-3 break-words text-4xl font-semibold tracking-[-0.055em] text-[#F5F3FF] sm:text-5xl" aria-label={`${campaignName}: ${value}`}>
          {value}
        </p>
      ) : null}
      <p className="mt-3 max-w-sm break-words text-sm leading-6 text-[#C8BCE5]">{outcome.displayLabel}</p>
    </article>
  );
}
