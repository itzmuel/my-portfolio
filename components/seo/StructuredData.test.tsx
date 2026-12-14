import { cleanup, render } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { CreativeWorkStructuredData } from "./StructuredData";

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

it("escapes JSON-LD content and emits only the configured production URL", () => {
  vi.stubEnv("VERCEL_ENV", "production");
  vi.stubEnv("SITE_URL", "https://portfolio.example");
  const { container } = render(<CreativeWorkStructuredData name="Project" description="</script><script>unsafe</script>" path="/developer/fixmycity" />);
  const text = container.querySelector('script[type="application/ld+json"]')?.textContent;
  expect(text).toBeDefined();
  expect(text).not.toContain("<");
  expect(JSON.parse(text ?? "")).toMatchObject({
    "@type": "CreativeWork",
    description: "</script><script>unsafe</script>",
    url: "https://portfolio.example/developer/fixmycity",
  });
});

it("does not emit production structured data in previews", () => {
  vi.stubEnv("VERCEL_ENV", "preview");
  vi.stubEnv("SITE_URL", "https://portfolio.example");
  const { container } = render(<CreativeWorkStructuredData name="Project" description="Public project" path="/developer/fixmycity" />);
  expect(container.querySelector("script")).toBeNull();
});
