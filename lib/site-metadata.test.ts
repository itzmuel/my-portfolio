import { afterEach, describe, expect, it, vi } from "vitest";
import { pageMetadata, productionOrigin } from "./site-metadata";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("production search metadata", () => {
  it("uses only a configured HTTPS production origin", () => {
    expect(productionOrigin("production", "https://portfolio.example")).toBe("https://portfolio.example");
    expect(productionOrigin("preview", "https://portfolio.example")).toBeUndefined();
    expect(productionOrigin("production", undefined)).toBeUndefined();
    vi.spyOn(console, "warn").mockImplementation(() => {});
    for (const invalid of ["http://portfolio.example", "https://portfolio.example/path", "https://user:pass@portfolio.example", "https://127.0.0.1", "not a URL"]) {
      expect(productionOrigin("production", invalid)).toBeUndefined();
    }
  });

  it("keeps preview pages unindexed and omits canonical and sitemap URLs", () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv("SITE_URL", "https://portfolio.example");
    const metadata = pageMetadata({ title: "Test", description: "Test page", path: "/about" });
    expect(metadata.robots).toEqual({ index: false, follow: false });
    expect(metadata.alternates).toBeUndefined();
    expect(robots().sitemap).toBeUndefined();
    expect(sitemap()).toEqual([]);
  });

  it("uses canonical paths, branded social images and a public-only sitemap in production", () => {
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("SITE_URL", "https://portfolio.example");
    const metadata = pageMetadata({ title: "Test", description: "Test page", path: "/about", image: "developer" });
    expect(metadata.alternates).toEqual({ canonical: "https://portfolio.example/about" });
    expect(metadata.openGraph).toMatchObject({ images: [{ url: "https://portfolio.example/social/developer" }] });
    expect(robots().sitemap).toBe("https://portfolio.example/sitemap.xml");
    expect(sitemap().map((entry) => entry.url)).toContain("https://portfolio.example/developer/fixmycity");
    expect(sitemap().every((entry) => !entry.url.includes("/api/") && !entry.url.includes("?"))).toBe(true);
  });
});
