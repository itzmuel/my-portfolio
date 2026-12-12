import { publicMarketingCampaigns } from "@/data/marketing";
import { CampaignMetric } from "@/components/marketing/CampaignMetric";

export function MarketingImpact() {
  const campaignIds = [
    "flying-fish-pool-party",
    "castle-lite-nba-24",
    "helgg-e-mobility",
  ] as const;

  const metrics = campaignIds.flatMap((campaignId) => {
    const campaign = publicMarketingCampaigns.find((item) => item.id === campaignId);
    if (!campaign) return [];
    const outcome = campaign.outcomes?.find((item) => item.featuredMetric);
    return outcome ? [{ campaignName: campaign.title, outcome }] : [];
  });

  return (
    <section id="impact" tabIndex={-1} className="scroll-mt-24 border-b border-white/10 px-6 py-16 sm:py-20" aria-labelledby="marketing-impact-heading">
      <div className="site-container">
        <div className="max-w-3xl">
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#A78BFA]">Campaign impact</p>
          <h2 id="marketing-impact-heading" className="mt-4 break-words text-4xl font-semibold leading-[1] tracking-[-0.055em] text-[#F5F3FF] sm:text-5xl">
            Creativity with commercial impact.
          </h2>
          <p className="mt-5 max-w-2xl text-base leading-8 text-[#C8BCE5]">
            Selected outcomes from brand activation, consumer engagement and market development initiatives I contributed to.
          </p>
        </div>
        {metrics.length > 0 ? (
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {metrics.map((metric) => (
              <CampaignMetric key={metric.outcome.id} campaignName={metric.campaignName} outcome={metric.outcome} />
            ))}
          </div>
        ) : null}
        <p className="mt-8 max-w-3xl text-xs leading-5 text-[#C8BCE5]/75">
          Reported campaign-level outcomes supplied by the portfolio owner. Individual contributions are separate from campaign-wide results.
        </p>
      </div>
    </section>
  );
}
