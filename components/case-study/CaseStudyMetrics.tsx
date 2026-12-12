import { publicMarketingCampaigns } from "@/data/marketing";
import { CampaignMetric } from "@/components/marketing/CampaignMetric";

export function CaseStudyMetrics({ sourceId, outcomeIds }: { sourceId: string; outcomeIds: readonly string[] }) {
  const campaign = publicMarketingCampaigns.find((item) => item.id === sourceId);
  if (!campaign) return null;
  const outcomes = campaign.outcomes?.filter((outcome) => outcomeIds.includes(outcome.id) && outcome.featuredMetric) ?? [];
  if (outcomes.length === 0) return null;

  return (
    <div className="mt-8 grid gap-6 sm:grid-cols-2">
      {outcomes.map((outcome) => (
        <CampaignMetric key={outcome.id} campaignName={campaign.title} outcome={outcome} />
      ))}
    </div>
  );
}
