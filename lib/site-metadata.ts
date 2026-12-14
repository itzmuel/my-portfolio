import type { Metadata } from "next";
import { isIP } from "node:net";
import { portfolioProfile } from "@/data/profile";

type SocialImage = "portfolio" | "developer" | "marketing" | "recruiter" | "fixmycity" | "flying-fish";

export function productionOrigin(
  environment: string | undefined,
  configuredUrl: string | undefined,
): string | undefined {
  if (environment !== "production" || !configuredUrl) return undefined;
  try {
    const url = new URL(configuredUrl);
    if (
      url.protocol !== "https:" ||
      url.username || url.password || url.port ||
      url.pathname !== "/" || url.search || url.hash ||
      url.hostname === "localhost" || url.hostname.endsWith(".localhost") ||
      isIP(url.hostname.replace(/^\[|\]$/g, "")) || !url.hostname.includes(".")
    ) {
      console.warn("SITE_URL must be an HTTPS production origin without a path, credentials or port; indexing is disabled.");
      return undefined;
    }
    return url.origin;
  } catch {
    console.warn("SITE_URL is invalid; indexing is disabled.");
    return undefined;
  }
}

export function siteOrigin(): string | undefined {
  return productionOrigin(process.env.VERCEL_ENV, process.env.SITE_URL);
}

export function pageMetadata({
  title,
  description,
  path,
  image = "portfolio",
}: {
  title: string;
  description: string;
  path: string;
  image?: SocialImage;
}): Metadata {
  const origin = siteOrigin();
  const url = origin ? new URL(path, origin).href : undefined;
  const socialImage = origin ? new URL(`/social/${image}`, origin).href : undefined;
  return {
    title,
    description,
    robots: { index: Boolean(origin), follow: Boolean(origin) },
    ...(url ? { alternates: { canonical: url } } : {}),
    openGraph: {
      type: "website",
      siteName: `${portfolioProfile.name} | Portfolio`,
      title,
      description,
      ...(url ? { url } : {}),
      ...(socialImage ? { images: [{ url: socialImage, width: 1200, height: 630, alt: title }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(socialImage ? { images: [socialImage] } : {}),
    },
  };
}
