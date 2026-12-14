import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  AssistantProviderError,
  estimateProviderInput,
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
    const groqModel = "openai/gpt-oss-20b";
    vi.stubEnv("AI_ALLOWED_MODELS", groqModel);
    vi.stubEnv("GROQ_MODEL", groqModel);
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({
      choices: [{ message: { content: '{"answer":"Verified public response.","citations":[],"actions":[]}' } }],
      usage: { prompt_tokens: 40, completion_tokens: 18, completion_tokens_details: { reasoning_tokens: 22 } },
    }), { status: 200, headers: { "Content-Type": "application/json" } }));
    vi.stubGlobal("fetch", fetchMock);
    const onUsage = vi.fn();
    const onTerminalOutcome = vi.fn();

    const result = await groqAssistantProvider.generate({
      ...providerInput(),
      model: groqModel,
      onUsage,
      onTerminalOutcome,
    });

    expect(result).toContain("Verified public response.");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe("https://api.groq.com/openai/v1/chat/completions");
    const payload = JSON.parse(String(fetchMock.mock.calls[0][1].body));
    expect(payload.model).toBe(groqModel);
    expect(payload.max_tokens).toBe(120);
    expect(payload.stream).toBe(false);
    expect(payload.messages).toEqual([
      { role: "system", content: "Use only supplied public portfolio facts." },
      { role: "user", content: "Synthesize public portfolio evidence." },
    ]);
    expect(onUsage).toHaveBeenCalledWith(40, 22);
    expect(onTerminalOutcome).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][1].redirect).toBe("error");
    const estimated = estimateProviderInput("groq", groqModel, providerInput().instructions,
      providerInput().input, 120);
    expect(estimated.inputBytes).toBe(new TextEncoder().encode(JSON.stringify(payload)).length);
    expect(estimated.inputTokens).toBe(estimated.inputBytes + 256);
  });

  it("only calls an explicitly allowed installed loopback Ollama model", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("OLLAMA_ENABLED", "true");
    vi.stubEnv("OLLAMA_MODEL", model);
    vi.stubEnv("OLLAMA_ALLOWED_MODELS", model);
    vi.stubEnv("OLLAMA_BASE_URL", "http://127.0.0.1:11434");
    vi.stubEnv("AI_FREE_ONLY", "true");
    vi.stubEnv("AI_PRIVACY_MODE", "strict");
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({ models: [{ name: model }] }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({
        message: { content: '{"answer":"Local response.","citations":[],"actions":[]}' },
        prompt_eval_count: 21,
        eval_count: 10,
      }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    const onUsage = vi.fn();

    await ollamaAssistantProvider.generate({ ...providerInput(), onUsage });

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[0][0].toString()).toBe("http://127.0.0.1:11434/api/tags");
    expect(fetchMock.mock.calls[0][1].redirect).toBe("error");
    expect(fetchMock.mock.calls[1][0].toString()).toBe("http://127.0.0.1:11434/api/chat");
    expect(fetchMock.mock.calls[1][1].redirect).toBe("error");
    expect(JSON.parse(String(fetchMock.mock.calls[1][1].body)).options.num_predict).toBe(120);
    expect(onUsage).toHaveBeenCalledWith(21, 10);
  });

  it("rejects uninstalled models and non-literal loopback hostnames", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("OLLAMA_ENABLED", "true");
    vi.stubEnv("OLLAMA_MODEL", model);
    vi.stubEnv("OLLAMA_ALLOWED_MODELS", model);
    vi.stubEnv("AI_FREE_ONLY", "true");
    vi.stubEnv("AI_PRIVACY_MODE", "strict");
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ models: [] }), { status: 200 }),
    );
    vi.stubGlobal("fetch", fetchMock);
    await expect(ollamaAssistantProvider.generate(providerInput()))
      .rejects.toMatchObject({ category: "model_unavailable" });
    expect(fetchMock).toHaveBeenCalledTimes(1);

    vi.stubEnv("OLLAMA_BASE_URL", "http://localhost:11434");
    fetchMock.mockClear();
    await expect(ollamaAssistantProvider.generate(providerInput()))
      .rejects.toMatchObject({ category: "model_unavailable" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects Ollama in production", async () => {
    vi.stubEnv("OLLAMA_ENABLED", "true");
    vi.stubEnv("OLLAMA_MODEL", model);
    await expect(ollamaAssistantProvider.generate(providerInput()))
      .rejects.toBeInstanceOf(AssistantProviderError);
  });
});
