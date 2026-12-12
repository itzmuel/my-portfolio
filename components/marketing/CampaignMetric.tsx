import type { PublicCampaignOutcome } from "@/types/portfolio";
import { formatCampaignMetric } from "@/lib/campaign-metrics";

interface CampaignMetricProps {
  campaignName: string;
  outcome: PublicCampaignOutcome;
}

export function CampaignMetric({ campaignName, outcome }: CampaignMetricProps) {
  const value = formatCampaignMetric(outcome);

  return (
    <article className="min-w-0 border-l border-[#A78BFA]/35 pl-5 sm:pl-6">
      <p className="text-sm font-medium text-marketing-light">{campaignName}</p>
      {value ? (
        <p className="mt-3 break-words text-4xl font-semibold tracking-[-0.055em] text-marketing-foreground sm:text-5xl" aria-label={`${campaignName}: ${value}`}>
          {value}
        </p>
      ) : null}
      <p className="mt-3 max-w-sm break-words text-sm leading-6 text-marketing-muted">{outcome.displayLabel}</p>
    </article>
  );
}
