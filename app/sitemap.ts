import type { MetadataRoute } from "next";
import { resolvePublicCaseStudy } from "@/data/case-studies";
import { siteOrigin } from "@/lib/site-metadata";

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = siteOrigin();
  if (!origin) return [];
  const paths = [
    "/", "/about", "/developer", "/developer/projects", "/marketing",
    "/recruiter", "/recruiter/resumes", "/contact", "/assistant", "/privacy",
    ...(resolvePublicCaseStudy("fixmycity", "Engineering") ? ["/developer/fixmycity"] : []),
    ...(resolvePublicCaseStudy("flying-fish-pool-party", "Marketing") ? ["/marketing/flying-fish-pool-party"] : []),
  ];
  return paths.map((path) => ({ url: new URL(path, origin).href }));
}
