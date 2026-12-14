import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { RecruiterNavigation } from "./RecruiterNavigation";

afterEach(cleanup);

it("marks the recruiter profile current only on that page", () => {
  const { rerender } = render(<RecruiterNavigation />);
  expect(screen.getByRole("link", { name: "Recruiter" }).getAttribute("aria-current")).toBeNull();
  rerender(<RecruiterNavigation currentPage="profile" />);
  expect(screen.getByRole("link", { name: "Recruiter" }).getAttribute("aria-current")).toBe("page");
  rerender(<RecruiterNavigation currentPage="resumes" />);
  expect(screen.getByRole("link", { name: "Recruiter" }).getAttribute("aria-current")).toBeNull();
  expect(screen.getByRole("link", { name: "Résumés" }).getAttribute("aria-current")).toBe("page");
});
