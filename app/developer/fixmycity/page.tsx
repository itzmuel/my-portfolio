import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { resolvePublicCaseStudy } from "@/data/case-studies";
import { EngineeringCaseStudy } from "@/components/case-study/EngineeringCaseStudy";

const study = resolvePublicCaseStudy("fixmycity", "Engineering");

export const metadata: Metadata = study
  ? { title: "FixMyCity — Mobile Application Case Study | Samuel Onyenwe", description: study.seoDescription }
  : { title: "Project unavailable | Samuel Onyenwe" };

export default function FixMyCityCaseStudyPage() {
  if (!study) notFound();
  return <EngineeringCaseStudy study={study} />;
}
