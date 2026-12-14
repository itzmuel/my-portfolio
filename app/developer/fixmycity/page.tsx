import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site-metadata";
import { notFound } from "next/navigation";
import { resolvePublicCaseStudy } from "@/data/case-studies";
import { EngineeringCaseStudy } from "@/components/case-study/EngineeringCaseStudy";
import { BreadcrumbStructuredData, CreativeWorkStructuredData } from "@/components/seo/StructuredData";

const study = resolvePublicCaseStudy("fixmycity", "Engineering");

export const metadata: Metadata = study
  ? pageMetadata({ title: "FixMyCity — Mobile Application Case Study | Samuel Onyenwe", description: study.seoDescription, path: "/developer/fixmycity", image: "fixmycity" })
  : { title: "Project unavailable | Samuel Onyenwe", robots: { index: false, follow: false } };

export default function FixMyCityCaseStudyPage() {
  if (!study) notFound();
  return (
    <>
      <BreadcrumbStructuredData parent={{ name: "Software Development", path: "/developer" }} current={{ name: "FixMyCity", path: "/developer/fixmycity" }} />
      <CreativeWorkStructuredData name="FixMyCity" description={study.seoDescription} path="/developer/fixmycity" />
      <EngineeringCaseStudy study={study} />
    </>
  );
}
