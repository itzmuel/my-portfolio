import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import ContactPage from "@/app/contact/page";
import { POST } from "@/app/api/contact/route";
import { portfolioProfile } from "@/data/profile";

vi.mock("next/link", () => ({
  default: ({ children, href }: { children: ReactNode; href: string }) =>
    <a href={href}>{children}</a>,
}));
vi.mock("@/components/recruiter/RecruiterNavigation", () => ({ RecruiterNavigation: () => null }));
vi.mock("@/components/site-footer", () => ({ SiteFooter: () => null }));

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

it("keeps the form unavailable and offers direct email even if contact is enabled", async () => {
  vi.stubEnv("CONTACT_ENABLED", "true");
  render(await ContactPage({ searchParams: Promise.resolve({}) }));

  expect(screen.getByRole("button", { name: "Send message" })).toHaveProperty("disabled", true);
  expect(screen.getByRole("link", { name: portfolioProfile.email }).getAttribute("href"))
    .toBe(`mailto:${portfolioProfile.email}`);
  expect(screen.getByRole("status").textContent).toContain("Online submission is unavailable");
});

it("fails closed at the contact endpoint without a delivery provider", async () => {
  vi.stubEnv("CONTACT_ENABLED", "true");
  const response = POST();

  expect(response.status).toBe(503);
  expect(await response.json()).toEqual({
    error: "Contact submission is unavailable. Please use the email alternative.",
  });
});
