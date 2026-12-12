import { featuredCampaignId, publicMarketingCampaigns, selectedCampaignIds } from "@/data/marketing";
import { CampaignCard } from "@/components/marketing/CampaignCard";
import { FeaturedCampaign } from "@/components/marketing/FeaturedCampaign";

export function MarketingWork() {
  const featured = publicMarketingCampaigns.find((campaign) => campaign.id === featuredCampaignId) ?? publicMarketingCampaigns.find((campaign) => campaign.featured) ?? publicMarketingCampaigns[0];
  const selected = selectedCampaignIds
    .map((id) => publicMarketingCampaigns.find((campaign) => campaign.id === id))
    .filter((campaign): campaign is NonNullable<typeof campaign> => Boolean(campaign && campaign.id !== featured?.id));
  const selectedIds = new Set(selected.map((campaign) => campaign.id));
  const additionalPublicCampaigns = publicMarketingCampaigns.filter(
    (campaign) => campaign.id !== featured?.id && !selectedIds.has(campaign.id),
  );
  const visibleSelected = [...selected, ...additionalPublicCampaigns];

  return (
    <section id="work" tabIndex={-1} className="scroll-mt-24 border-b border-white/10 px-6 py-16 sm:py-20" aria-labelledby="marketing-work-heading">
      <div className="site-container">
        <div className="mb-9 max-w-2xl">
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#A78BFA]">Selected work</p>
          <h2 id="marketing-work-heading" className="mt-4 break-words text-4xl font-semibold leading-[1] tracking-[-0.055em] text-[#F5F3FF] sm:text-5xl">Brand work with a clear point of view.</h2>
        </div>
        {featured ? (
          <div id={`campaign-${featured.id}`} className="scroll-mt-24">
            <FeaturedCampaign campaign={featured} />
          </div>
        ) : (
          <FeaturedCampaign />
        )}
        {visibleSelected.length > 0 ? (
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {visibleSelected.map((campaign) => (
              <div key={campaign.id} id={`campaign-${campaign.id}`} className="scroll-mt-24">
                <CampaignCard campaign={campaign} />
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}