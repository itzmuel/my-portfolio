import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site-metadata";
import { notFound } from "next/navigation";
import { resolvePublicCaseStudy } from "@/data/case-studies";
import { MarketingCaseStudy } from "@/components/case-study/MarketingCaseStudy";
import { BreadcrumbStructuredData, CreativeWorkStructuredData } from "@/components/seo/StructuredData";

const study = resolvePublicCaseStudy("flying-fish-pool-party", "Marketing");

export const metadata: Metadata = study
  ? pageMetadata({ title: "Flying Fish Pool Party — Marketing Case Study | Samuel Onyenwe", description: study.seoDescription, path: "/marketing/flying-fish-pool-party", image: "flying-fish" })
  : { title: "Campaign unavailable | Samuel Onyenwe", robots: { index: false, follow: false } };

export default function FlyingFishCaseStudyPage() {
  if (!study) notFound();
  return (
    <>
      <BreadcrumbStructuredData parent={{ name: "Marketing", path: "/marketing" }} current={{ name: "Flying Fish Pool Party", path: "/marketing/flying-fish-pool-party" }} />
      <CreativeWorkStructuredData name="Flying Fish Pool Party" description={study.seoDescription} path="/marketing/flying-fish-pool-party" />
      <MarketingCaseStudy study={study} />
    </>
  );
}
