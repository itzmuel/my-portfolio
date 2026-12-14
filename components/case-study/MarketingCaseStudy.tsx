import type { PublicCaseStudyRecord } from "@/types/case-study";
import { publicMarketingCampaigns } from "@/data/marketing";
import { CaseStudyContents } from "@/components/case-study/CaseStudyContents";
import { CaseStudyHero } from "@/components/case-study/CaseStudyHero";
import { CaseStudyNavigation } from "@/components/case-study/CaseStudyNavigation";
import { CaseStudyRelatedWork } from "@/components/case-study/CaseStudyRelatedWork";
import { CaseStudySection } from "@/components/case-study/CaseStudySection";
import { SiteFooter } from "@/components/site-footer";
import { formatCampaignMetric } from "@/lib/campaign-metrics";

export function MarketingCaseStudy({ study }: { study: PublicCaseStudyRecord }) {
  const campaign = publicMarketingCampaigns.find((item) => item.id === study.sourceId);
  if (!campaign) return null;
  const primaryOutcome = campaign.outcomes?.find((outcome) => outcome.featuredMetric);
  const formattedMetric = primaryOutcome ? formatCampaignMetric(primaryOutcome) : undefined;
  const metadata = [
    { label: "Brand", value: campaign.brand ?? study.title },
    { label: "Agency", value: campaign.agency ?? "Not specified" },
    { label: "Period", value: campaign.period ?? "Not specified" },
    { label: "Category", value: campaign.category },
    { label: "Individual role", value: campaign.role ?? "Not specified" },
  ];

  return (
    <>
      <CaseStudyNavigation discipline="Marketing" title={study.title} />
      <main id="main-content" tabIndex={-1} className="min-h-screen bg-marketing-bg text-marketing-foreground">
        <CaseStudyHero
          study={study}
          backHref="/marketing#work"
          backLabel="Back to marketing work"
          metadata={metadata}
          heroMetric={formattedMetric && primaryOutcome ? { value: formattedMetric, label: primaryOutcome.displayLabel } : undefined}
        />
        <div className="site-container grid gap-8 lg:grid-cols-[15rem_minmax(0,1fr)]">
          <CaseStudyContents sections={study.sections} />
          <div className="min-w-0">
            {study.sections.map((section, index) => {
              const metricOutcomes = section.type === "metrics"
                ? campaign.outcomes?.filter((outcome) => section.outcomeIds.includes(outcome.id))
                : undefined;
              return <CaseStudySection key={section.id} section={section} index={index} metricOutcomes={metricOutcomes} />;
            })}
            <CaseStudyRelatedWork ids={study.relatedIds} discipline="Marketing" />
          </div>
        </div>
      </main>
      <footer className="bg-marketing-bg px-6 text-marketing-foreground">
        <div className="site-container">
          <SiteFooter label="Marketing Case Study" tone="marketing" links={[{ label: "About", href: "/about" }, { label: "Marketing portfolio", href: "/marketing" }, { label: "Home", href: "/" }]} />
        </div>
      </footer>
    </>
  );
}