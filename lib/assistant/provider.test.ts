import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  AssistantProviderError,
  groqAssistantProvider,
  ollamaAssistantProvider,
} from "./provider";

const model = "approved-test-model";

function providerInput() {
  return {
    model,
    instructions: "Use only supplied public portfolio facts.",
    input: "Synthesize public portfolio evidence.",
    maxOutputTokens: 120,
    schema: {},
  };
}

describe("production provider allowlist", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  beforeEach(() => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("AI_EXTERNAL_ENABLED", "true");
    vi.stubEnv("AI_FREE_ONLY", "true");
    vi.stubEnv("AI_FREE_PLAN_VERIFIED", "true");
    vi.stubEnv("AI_PROVIDER_PRIVACY_VERIFIED", "true");
    vi.stubEnv("AI_MODEL_APPROVED", "true");
    vi.stubEnv("AI_PRIMARY_PROVIDER", "groq");
    vi.stubEnv("AI_ALLOWED_MODELS", model);
    vi.stubEnv("GROQ_MODEL", model);
    vi.stubEnv("GROQ_API_KEY", "gsk_test_key_not_used_abcdefghijklmnopqrstuvwxyz");
  });

  it("rejects unapproved models before making a request", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    await expect(groqAssistantProvider.generate({
      ...providerInput(),
      model: "unapproved-model",
    })).rejects.toMatchObject({ category: "model_unavailable" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("sends one bounded request to the fixed Groq endpoint and records usage", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({
      choices: [{ message: { content: '{"answer":"Verified public response.","citations":[],"actions":[]}' } }],
      usage: { prompt_tokens: 40, completion_tokens: 18 },
    }), { status: 200, headers: { "Content-Type": "application/json" } }));
    vi.stubGlobal("fetch", fetchMock);
    const onUsage = vi.fn();
    const onTerminalOutcome = vi.fn();

    const result = await groqAssistantProvider.generate({
      ...providerInput(),
      onUsage,
      onTerminalOutcome,
    });

    expect(result).toContain("Verified public response.");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe("https://api.groq.com/openai/v1/chat/completions");
    const payload = JSON.parse(String(fetchMock.mock.calls[0][1].body));
    expect(payload.model).toBe(model);
    expect(payload.max_tokens).toBe(120);
    expect(payload.stream).toBe(false);
    expect(payload.messages).toEqual([
      { role: "system", content: "Use only supplied public portfolio facts." },
      { role: "user", content: "Synthesize public portfolio evidence." },
    ]);
    expect(onUsage).toHaveBeenCalledWith(40, 18);
    expect(onTerminalOutcome).toHaveBeenCalledTimes(1);
  });

  it("rejects Ollama in production", async () => {
    vi.stubEnv("OLLAMA_ENABLED", "true");
    vi.stubEnv("OLLAMA_MODEL", model);
    await expect(ollamaAssistantProvider.generate(providerInput()))
      .rejects.toBeInstanceOf(AssistantProviderError);
  });
});
