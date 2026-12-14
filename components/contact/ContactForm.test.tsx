import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import ContactPage from "@/app/contact/page";
import { POST } from "@/app/api/contact/route";
import { portfolioProfile } from "@/data/profile";
import { resolveRecruiterRoleOptions } from "@/lib/recruiter-profile";
import { ContactForm } from "./ContactForm";

vi.mock("next/link", () => ({
  default: ({ children, href }: { children: ReactNode; href: string }) =>
    <a href={href}>{children}</a>,
}));
vi.mock("@/components/recruiter/RecruiterNavigation", () => ({ RecruiterNavigation: () => null }));
vi.mock("@/components/site-footer", () => ({ SiteFooter: () => null }));

const originalClipboard = Object.getOwnPropertyDescriptor(navigator, "clipboard");

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  if (originalClipboard) Object.defineProperty(navigator, "clipboard", originalClipboard);
  else Reflect.deleteProperty(navigator, "clipboard");
});

it("shows direct contact, not the disabled form, regardless of contact settings", async () => {
  vi.stubEnv("CONTACT_ENABLED", "true");
  render(await ContactPage({ searchParams: Promise.resolve({}) }));

  expect(screen.queryByRole("button", { name: "Send message" })).toBeNull();
  expect(screen.queryByRole("textbox")).toBeNull();
  expect(screen.getByRole("link", { name: portfolioProfile.email }).getAttribute("href"))
    .toBe(`mailto:${portfolioProfile.email}`);
  expect(screen.getByRole("link", { name: "LinkedIn" }).getAttribute("href")).toBe(portfolioProfile.links.linkedin);
  expect(screen.getByRole("link", { name: "GitHub" }).getAttribute("href")).toBe(portfolioProfile.links.github);
  expect(screen.getByRole("link", { name: "Email Me" }).getAttribute("href"))
    .toBe(`mailto:${portfolioProfile.email}?subject=Portfolio%20enquiry`);
});

it("updates email subjects for each enquiry type and preserves validated recruiter roles", async () => {
  const role = resolveRecruiterRoleOptions().find((item) => item.id !== "general");
  expect(role).toBeDefined();
  if (!role) throw new Error("Expected a recruiter role.");
  render(await ContactPage({ searchParams: Promise.resolve({ type: "employment", role: role.id }) }));

  const select = screen.getByRole("combobox", { name: "Enquiry type" });
  const email = screen.getByRole("link", { name: "Email Me" });
  expect(screen.getByText(`Regarding: ${role.title}`)).toBeTruthy();
  for (const [type, subject] of [
    ["employment", "Employment opportunity"],
    ["freelance", "Freelance opportunity"],
    ["networking", "Professional networking"],
    ["collaboration", "Project collaboration"],
  ]) {
    fireEvent.change(select, { target: { value: type } });
    expect(email.getAttribute("href"))
      .toBe(`mailto:${portfolioProfile.email}?subject=${encodeURIComponent(`${subject} - ${role.title}`)}`);
  }
});

it("ignores unrecognized enquiry types and roles", async () => {
  render(await ContactPage({ searchParams: Promise.resolve({ type: "invalid", role: "unpublished-role" }) }));

  expect(screen.getByRole("link", { name: "Email Me" }).getAttribute("href"))
    .toBe(`mailto:${portfolioProfile.email}?subject=Portfolio%20enquiry`);
  expect(screen.queryByText(/Regarding:/)).toBeNull();
});

it("copies the email address and announces success", async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
  render(await ContactPage({ searchParams: Promise.resolve({}) }));

  fireEvent.click(screen.getByRole("button", { name: "Copy Email Address" }));
  await waitFor(() => expect(screen.getByRole("status").textContent).toBe("Email address copied."));
  expect(writeText).toHaveBeenCalledWith(portfolioProfile.email);
});

it.each(["denied", "unavailable"])("offers a manual fallback when copying is %s", async (failure) => {
  const clipboard = failure === "denied"
    ? { writeText: vi.fn().mockRejectedValue(new Error("Clipboard permission denied")) }
    : undefined;
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: clipboard });
  render(await ContactPage({ searchParams: Promise.resolve({}) }));

  fireEvent.click(screen.getByRole("button", { name: "Copy Email Address" }));
  await waitFor(() => expect(screen.getByRole("status").textContent).toContain("copy it manually"));
});

it("does not process a programmatically submitted disabled form", () => {
  const fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
  const { container } = render(<ContactForm enabled={false} siteKey="" roles={[]} initialType="general" initialRole="" />);
  const form = container.querySelector("form");
  expect(form).not.toBeNull();
  if (!form) throw new Error("Expected the retained contact form.");

  fireEvent.submit(form);
  expect(screen.getByRole("status").textContent).toBe("Online submission is unavailable; please use email.");
  expect(fetchMock).not.toHaveBeenCalled();
});

it("fails closed at the contact endpoint without a delivery provider", async () => {
  vi.stubEnv("CONTACT_ENABLED", "true");
  const response = POST();

  expect(response.status).toBe(503);
  expect(await response.json()).toEqual({
    error: "Contact submission is unavailable. Please use the email alternative.",
  });
});
