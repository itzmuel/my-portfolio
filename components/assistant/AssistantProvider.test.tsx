import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AssistantComposer, AssistantConversation, AssistantProvider } from "./AssistantProvider";
import { AssistantWorkspace } from "./AssistantWorkspace";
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

function renderAssistant(requiresSession = false, surface: "floating" | "workspace" = "floating") {
  return render(
    <AssistantProvider
      enabled
      requiresSession={requiresSession}
      turnstileSiteKey={requiresSession ? "test-site-key" : ""}
      roles={roles}
    >
      {surface === "workspace"
        ? <AssistantWorkspace />
        : <><AssistantConversation /><AssistantComposer /></>}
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
    vi.restoreAllMocks();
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

  it("does not persist private conversation or job-description canaries in browser storage or URLs", async () => {
    const canaries = [
      "CANARY_VISITOR_MESSAGE_291",
      "CANARY_RECRUITER_JOB_813",
      "canary-contact-493@example.test",
      "+1-202-555-0118",
    ];
    const storageWrite = vi.spyOn(Storage.prototype, "setItem");
    const pushState = vi.spyOn(window.history, "pushState");
    const replaceState = vi.spyOn(window.history, "replaceState");
    const fetchMock = vi.mocked(fetch);
    fetchMock.mockImplementation(async () => jsonResponse({
      answer: "A local response based on public portfolio evidence.",
      citations: [],
      actions: [],
      responseMode: "local-retrieval",
    }) as Response);

    renderAssistant();
    fireEvent.change(screen.getByLabelText("Message"), {
      target: { value: `${canaries[0]} ${canaries[2]} ${canaries[3]}` },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send message" }));
    expect(await screen.findByText("A local response based on public portfolio evidence.")).toBeTruthy();
    cleanup();

    renderAssistant(false, "workspace");
    fireEvent.change(screen.getByLabelText("Explore"), { target: { value: "job-description" } });
    fireEvent.change(screen.getByLabelText(/Job description/), { target: { value: canaries[1] } });
    fireEvent.click(screen.getByRole("button", { name: "Analyze description" }));
    expect(await screen.findByText("A local response based on public portfolio evidence.")).toBeTruthy();

    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      "/api/assistant/chat",
      "/api/assistant/chat",
    ]);
    const observed = JSON.stringify({
      storage: storageWrite.mock.calls,
      navigation: [...pushState.mock.calls, ...replaceState.mock.calls],
      urls: fetchMock.mock.calls.map(([url]) => String(url)),
      location: window.location.href,
    });
    for (const canary of canaries) expect(observed).not.toContain(canary);
    storageWrite.mockRestore();
    pushState.mockRestore();
    replaceState.mockRestore();
  });

  it("preserves an explicitly selected response language", async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock.mockResolvedValue(jsonResponse({
      answer: "FixMyCity utilise Flutter et Dart.",
      citations: [],
      actions: [],
      responseMode: "local-retrieval",
    }) as Response);
    renderAssistant();

    fireEvent.change(screen.getByLabelText("Response language"), { target: { value: "fr" } });
    fireEvent.change(screen.getByLabelText("Message"), {
      target: { value: "Which technologies power FixMyCity?" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send message" }));

    expect(await screen.findByText("FixMyCity utilise Flutter et Dart.")).toBeTruthy();
    expect(JSON.parse(String(fetchMock.mock.calls[0][1]?.body)).responseLanguage).toBe("fr");
    expect(screen.getByRole("status").textContent).toContain("Réponse fondée");
  });

  it("keeps local portfolio questions available without verification when external inference is configured", async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock.mockResolvedValue(jsonResponse({
      answer: "FixMyCity uses Flutter and Dart.",
      citations: [],
      actions: [],
      responseMode: "local-retrieval",
    }) as Response);
    renderAssistant(true);

    fireEvent.change(screen.getByLabelText("Message"), {
      target: { value: "Which technologies power FixMyCity?" },
    });
    expect(screen.queryByRole("button", { name: "Mock human verification" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Send message" }));

    expect(await screen.findByText("FixMyCity uses Flutter and Dart.")).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe("/api/assistant/chat");
    expect(fetchMock.mock.calls[0][1]?.headers).toMatchObject({
      "x-assistant-local-only": "true",
    });
  });

  it("retries local retrieval in the floating assistant without verification", async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock
      .mockResolvedValueOnce(jsonResponse({ error: "Local retrieval temporarily failed." }, 503) as Response)
      .mockResolvedValueOnce(jsonResponse({
        answer: "The public portfolio documents FixMyCity.",
        citations: [],
        actions: [],
        responseMode: "local-retrieval",
      }) as Response);
    renderAssistant(true);

    fireEvent.change(screen.getByLabelText("Message"), {
      target: { value: "Summarize his public technical background." },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send message" }));
    expect(await screen.findByRole("alert")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Retry previous question" }));

    expect(await screen.findByText("The public portfolio documents FixMyCity.")).toBeTruthy();
    const chatCalls = fetchMock.mock.calls.filter(([url]) => url === "/api/assistant/chat");
    expect(chatCalls).toHaveLength(2);
    expect(chatCalls.every(([, init]) => init?.headers &&
      (init.headers as Record<string, string>)["x-assistant-local-only"] === "true")).toBe(true);
    expect(fetchMock.mock.calls.some(([url]) => url === "/api/assistant/session")).toBe(false);
  });

  it("runs local job analysis in the dedicated workspace without creating a session", async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock.mockResolvedValue(jsonResponse({
      answer: "The local rule-based review analyzed one requirement.",
      citations: [],
      actions: [],
      responseMode: "local-analysis",
      jobAnalysis: {
        summary: {
          extractedRequirements: 1,
          analyzedRequirements: 1,
          omittedRequirements: 0,
        },
        requirements: [{
          id: "requirement-1",
          text: "Experience with Flutter.",
          category: "Technical requirement",
          status: "documented",
          explanation: "The public portfolio documents Flutter.",
          evidence: [],
        }],
      },
    }) as Response);
    renderAssistant(true, "workspace");

    fireEvent.change(screen.getByLabelText("Explore"), { target: { value: "job-description" } });
    fireEvent.change(screen.getByLabelText(/Job description/), {
      target: { value: "Experience with Flutter." },
    });
    expect(screen.queryByRole("button", { name: "Mock human verification" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Analyze description" }));

    expect(await screen.findByText("The local rule-based review analyzed one requirement.")).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe("/api/assistant/chat");
    expect(fetchMock.mock.calls[0][1]?.headers).toMatchObject({
      "x-assistant-local-only": "true",
    });
    expect(fetchMock.mock.calls.some(([url]) => url === "/api/assistant/session")).toBe(false);
  });

  it("retries local job analysis in the dedicated workspace without verification", async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock
      .mockResolvedValueOnce(jsonResponse({ error: "Local analysis temporarily failed." }, 503) as Response)
      .mockResolvedValueOnce(jsonResponse({
        answer: "The local rule-based review analyzed one requirement.",
        citations: [],
        actions: [],
        responseMode: "local-analysis",
        jobAnalysis: {
          summary: { extractedRequirements: 1, analyzedRequirements: 1, omittedRequirements: 0 },
          requirements: [{
            id: "requirement-1",
            text: "Professional Flutter experience is required.",
            category: "mobile",
            status: "related",
            explanation: "The public portfolio documents related project evidence.",
            evidence: [],
          }],
        },
      }) as Response);
    renderAssistant(true, "workspace");

    fireEvent.change(screen.getByLabelText("Explore"), { target: { value: "job-description" } });
    fireEvent.change(screen.getByLabelText(/Job description/), {
      target: { value: "Professional Flutter experience is required." },
    });
    fireEvent.click(screen.getByRole("button", { name: "Analyze description" }));
    expect(await screen.findByRole("alert")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Retry previous question" }));

    expect(await screen.findByText("The local rule-based review analyzed one requirement.")).toBeTruthy();
    const chatCalls = fetchMock.mock.calls.filter(([url]) => url === "/api/assistant/chat");
    expect(chatCalls).toHaveLength(2);
    expect(chatCalls.every(([, init]) => init?.headers &&
      (init.headers as Record<string, string>)["x-assistant-local-only"] === "true")).toBe(true);
    expect(fetchMock.mock.calls.some(([url]) => url === "/api/assistant/session")).toBe(false);
  });

  it("keeps local résumé recommendations available without verification", async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock.mockResolvedValue(jsonResponse({
      answer: "Public résumé options are available.",
      citations: [],
      actions: [],
      responseMode: "local-retrieval",
    }) as Response);
    renderAssistant(true);

    fireEvent.change(screen.getByLabelText("Explore"), { target: { value: "resume-recommendation" } });
    fireEvent.change(screen.getByLabelText("Message"), {
      target: { value: "Recommend public résumé options." },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send message" }));

    expect(await screen.findByText("Public résumé options are available.")).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][1]?.headers).toMatchObject({
      "x-assistant-local-only": "true",
    });
    expect(fetchMock.mock.calls.some(([url]) => url === "/api/assistant/session")).toBe(false);
  });

  it("retries local résumé recommendations without verification", async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock
      .mockResolvedValueOnce(jsonResponse({ error: "Local résumé lookup temporarily failed." }, 503) as Response)
      .mockResolvedValueOnce(jsonResponse({
        answer: "Public résumé options are available.",
        citations: [],
        actions: [],
        responseMode: "local-retrieval",
      }) as Response);
    renderAssistant(true);

    fireEvent.change(screen.getByLabelText("Explore"), { target: { value: "resume-recommendation" } });
    fireEvent.change(screen.getByLabelText("Message"), {
      target: { value: "Recommend public résumé options." },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send message" }));
    expect(await screen.findByRole("alert")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Retry previous question" }));

    expect(await screen.findByText("Public résumé options are available.")).toBeTruthy();
    const chatCalls = fetchMock.mock.calls.filter(([url]) => url === "/api/assistant/chat");
    expect(chatCalls).toHaveLength(2);
    expect(chatCalls.every(([, init]) => init?.headers &&
      (init.headers as Record<string, string>)["x-assistant-local-only"] === "true")).toBe(true);
    expect(fetchMock.mock.calls.some(([url]) => url === "/api/assistant/session")).toBe(false);
  });

  it("preserves local endpoint failures after Turnstile verification fails", async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock
      .mockResolvedValueOnce(jsonResponse({ error: "Verification was rejected." }, 403) as Response)
      .mockResolvedValueOnce(jsonResponse({ error: "The local assistant is temporarily unavailable." }, 503) as Response);
    renderAssistant(true);

    fireEvent.change(screen.getByLabelText("Message"), {
      target: { value: "Summarize his public technical background." },
    });
    fireEvent.click(screen.getByRole("button", { name: "Mock human verification" }));
    fireEvent.click(screen.getByRole("button", { name: "Send message" }));

    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.getByRole("alert").textContent).toContain("The local assistant is temporarily unavailable.");
    expect(screen.getByRole("alert").textContent).not.toContain("A local answer is shown");
    expect(screen.queryByText(/answered locally without external inference/i)).toBeNull();
  });

  it("preserves local timeouts after Turnstile verification fails", async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock
      .mockResolvedValueOnce(jsonResponse({ error: "Verification was rejected." }, 403) as Response)
      .mockRejectedValueOnce(new DOMException("The local response timed out.", "TimeoutError"));
    renderAssistant(true);

    fireEvent.change(screen.getByLabelText("Message"), {
      target: { value: "Summarize his public technical background." },
    });
    fireEvent.click(screen.getByRole("button", { name: "Mock human verification" }));
    fireEvent.click(screen.getByRole("button", { name: "Send message" }));

    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.getByRole("alert").textContent).toContain("The local response timed out.");
    expect(screen.getByRole("alert").textContent).not.toContain("A local answer is shown");
  });

  it("does not claim a local answer when a verification-failed request is cancelled", async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock
      .mockResolvedValueOnce(jsonResponse({ error: "Verification was rejected." }, 403) as Response)
      .mockImplementationOnce((_input, init) => new Promise((_resolve, reject) => {
        init?.signal?.addEventListener("abort", () => reject(new DOMException("Aborted.", "AbortError")), { once: true });
      }));
    renderAssistant(true);

    fireEvent.change(screen.getByLabelText("Message"), {
      target: { value: "Summarize his public technical background." },
    });
    fireEvent.click(screen.getByRole("button", { name: "Mock human verification" }));
    fireEvent.click(screen.getByRole("button", { name: "Send message" }));
    fireEvent.click(await screen.findByRole("button", { name: "Cancel request" }));

    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.getByRole("alert").textContent).toContain("cancelled before a local answer was received");
    expect(screen.getByRole("alert").textContent).not.toContain("A local answer is shown");
  });

  it("resets verification after session expiry and retries only after a manual action", async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock
      .mockResolvedValueOnce(jsonResponse({ ok: true }))
      .mockResolvedValueOnce(jsonResponse({
        code: "session_expired",
        error: "The assistant verification session expired. Verify again, then retry your question.",
      }, 401) as Response)
      .mockResolvedValueOnce(jsonResponse({
        answer: "A local portfolio answer.",
        citations: [],
        actions: [],
        responseMode: "local-fallback",
      }) as Response)
      .mockResolvedValueOnce(jsonResponse({ ok: true }))
      .mockResolvedValueOnce(jsonResponse({
        answer: "The portfolio describes verified projects.",
        citations: [],
        actions: [],
        responseMode: "local-retrieval",
      }) as Response);
    renderAssistant(true);

    fireEvent.change(screen.getByLabelText("Message"), {
      target: { value: "Summarize his public software engineering background." },
    });
    fireEvent.click(screen.getByRole("button", { name: "Mock human verification" }));
    fireEvent.click(screen.getByRole("button", { name: "Send message" }));
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(await screen.findByText("A local portfolio answer.")).toBeTruthy();
    expect(fetchMock.mock.calls.filter(([url]) => url === "/api/assistant/chat")).toHaveLength(2);
    expect(fetchMock.mock.calls[2][1]?.headers).toMatchObject({
      "x-assistant-local-only": "true",
    });
    expect((screen.getByLabelText("Message") as HTMLTextAreaElement).value)
      .toBe("Summarize his public software engineering background.");

    fireEvent.click(screen.getByRole("button", { name: "Mock human verification" }));
    fireEvent.click(screen.getByRole("button", { name: "Retry previous question" }));

    expect(await screen.findByText("The portfolio describes verified projects.")).toBeTruthy();
    expect(fetchMock.mock.calls.filter(([url]) => url === "/api/assistant/chat")).toHaveLength(3);
    expect(fetchMock.mock.calls.filter(([url]) => url === "/api/assistant/session")).toHaveLength(2);
  });

  it("does not claim a local answer when an expired session fallback fails", async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock
      .mockResolvedValueOnce(jsonResponse({ ok: true }))
      .mockResolvedValueOnce(jsonResponse({
        code: "session_expired",
        error: "The assistant verification session expired.",
      }, 401) as Response)
      .mockResolvedValueOnce(jsonResponse({ error: "Local fallback is unavailable." }, 503) as Response);
    renderAssistant(true);

    fireEvent.change(screen.getByLabelText("Message"), {
      target: { value: "Summarize his public software engineering background." },
    });
    fireEvent.click(screen.getByRole("button", { name: "Mock human verification" }));
    fireEvent.click(screen.getByRole("button", { name: "Send message" }));

    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.getByRole("alert").textContent).toContain("Local fallback is unavailable.");
    expect(screen.getByRole("alert").textContent).not.toContain("A local answer is shown");
    expect(fetchMock.mock.calls[2][1]?.headers).toMatchObject({
      "x-assistant-local-only": "true",
    });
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
