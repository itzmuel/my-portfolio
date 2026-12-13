import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AssistantComposer, AssistantConversation, AssistantProvider } from "./AssistantProvider";
import type { RecruiterRoleOption } from "@/types/recruiter";
import type { ReactNode } from "react";

vi.mock("next/navigation", () => ({ usePathname: () => "/assistant" }));
vi.mock("next/link", () => ({
  default: ({ children, href }: { children: ReactNode; href: string }) =>
    <a href={href}>{children}</a>,
}));
vi.mock("@/components/security/TurnstileWidget", () => ({
  TurnstileWidget: ({ onToken }: { onToken: (token: string) => void }) =>
    <button type="button" onClick={() => onToken("test-turnstile-token")}>Mock human verification</button>,
}));

const roles: readonly RecruiterRoleOption[] = [{
  id: "general",
  title: "General",
  discipline: "General",
  displayOrder: 0,
}];

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function renderAssistant(requiresSession = false) {
  return render(
    <AssistantProvider
      enabled
      requiresSession={requiresSession}
      turnstileSiteKey={requiresSession ? "test-site-key" : ""}
      roles={roles}
    >
      <AssistantConversation />
      <AssistantComposer />
    </AssistantProvider>,
  );
}

describe("Dual Edge assistant interactions", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("shares local responses between the composer and conversation without a session", async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock.mockResolvedValue(jsonResponse({
      answer: "FixMyCity uses Flutter and Dart.",
      citations: [{
        id: "project:fixmycity",
        type: "project",
        title: "FixMyCity",
        href: "/developer/fixmycity",
      }],
      actions: [],
      responseMode: "local-retrieval",
    }) as Response);
    renderAssistant();

    fireEvent.change(screen.getByLabelText("Message"), {
      target: { value: "Which technologies power FixMyCity?" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send message" }));

    expect(await screen.findByText("FixMyCity uses Flutter and Dart.")).toBeTruthy();
    expect(screen.getByRole("status").textContent).toContain("verified public portfolio information");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(JSON.parse(String(fetchMock.mock.calls[0][1]?.body)).messages.at(-1).content)
      .toBe("Which technologies power FixMyCity?");
  });

  it("resets verification after session expiry and retries only after a manual action", async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock
      .mockResolvedValueOnce(jsonResponse({ ok: true }))
      .mockResolvedValueOnce(jsonResponse({
        code: "session_expired",
        error: "The assistant verification session expired. Verify again, then retry your question.",
      }, 401) as Response)
      .mockResolvedValueOnce(jsonResponse({ ok: true }))
      .mockResolvedValueOnce(jsonResponse({
        answer: "The portfolio describes verified projects.",
        citations: [],
        actions: [],
        responseMode: "local-retrieval",
      }) as Response);
    renderAssistant(true);

    fireEvent.change(screen.getByLabelText("Message"), { target: { value: "Tell me about the portfolio." } });
    fireEvent.click(screen.getByRole("button", { name: "Mock human verification" }));
    fireEvent.click(screen.getByRole("button", { name: "Send message" }));
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(fetchMock.mock.calls.filter(([url]) => url === "/api/assistant/chat")).toHaveLength(1);

    fireEvent.click(screen.getByRole("button", { name: "Retry previous question" }));
    expect((screen.getByLabelText("Message") as HTMLTextAreaElement).value).toBe("Tell me about the portfolio.");
    fireEvent.click(screen.getByRole("button", { name: "Mock human verification" }));
    fireEvent.click(screen.getByRole("button", { name: "Send message" }));

    expect(await screen.findByText("The portfolio describes verified projects.")).toBeTruthy();
    expect(fetchMock.mock.calls.filter(([url]) => url === "/api/assistant/chat")).toHaveLength(2);
    expect(fetchMock.mock.calls.filter(([url]) => url === "/api/assistant/session")).toHaveLength(2);
  });

  it("does not restore cleared job-description context after an error", async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock
      .mockResolvedValueOnce(jsonResponse({ error: "Temporary failure." }, 500) as Response)
      .mockResolvedValueOnce(jsonResponse({
        answer: "This local comparison is limited to public evidence.",
        citations: [],
        actions: [],
        responseMode: "local-analysis",
        jobAnalysis: { requirements: [] },
      }) as Response);
    renderAssistant();

    fireEvent.change(screen.getByLabelText("Explore"), { target: { value: "job-description" } });
    fireEvent.change(screen.getByLabelText(/Job description/), {
      target: { value: "PRIVATE OLD DESCRIPTION: Kubernetes required." },
    });
    fireEvent.click(screen.getByRole("button", { name: "Analyze description" }));
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Retry previous question" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Clear job description" }));
    expect(screen.queryByRole("button", { name: "Retry previous question" })).toBeNull();
    fireEvent.change(screen.getByLabelText(/Job description/), { target: { value: "Flutter required." } });
    fireEvent.click(screen.getByRole("button", { name: "Analyze description" }));

    expect(await screen.findByText("This local comparison is limited to public evidence.")).toBeTruthy();
    const bodies = fetchMock.mock.calls
      .filter(([url]) => url === "/api/assistant/chat")
      .map(([, init]) => JSON.parse(String(init?.body)));
    expect(bodies).toHaveLength(2);
    expect(bodies[1].jobDescription).toBe("Flutter required.");
    expect(JSON.stringify(bodies[1])).not.toContain("PRIVATE OLD DESCRIPTION");
  });
});
