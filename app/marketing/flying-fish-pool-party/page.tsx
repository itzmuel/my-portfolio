import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { resolvePublicCaseStudy } from "@/data/case-studies";
import { MarketingCaseStudy } from "@/components/case-study/MarketingCaseStudy";

const study = resolvePublicCaseStudy("flying-fish-pool-party");

export const metadata: Metadata = study
  ? { title: `${study.title} Case Study | Samuel Onyenwe`, description: study.seoDescription }
  : { title: "Campaign unavailable | Samuel Onyenwe" };

export default function FlyingFishCaseStudyPage() {
  if (!study) notFound();
  return <MarketingCaseStudy study={study} />;
}
