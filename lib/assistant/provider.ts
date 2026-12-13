import "server-only";

import OpenAI from "openai";
export interface AssistantProviderInput {
  model: string;
  instructions: string;
  input: string;
  signal?: AbortSignal;
  maxOutputTokens: number;
  schema: Record<string, unknown>;
  onUsage?: (inputTokens: number, outputTokens: number) => void;
  onTerminalOutcome?: () => void;
  timeoutMs?: number;
}

export interface AssistantProvider {
  generate(input: AssistantProviderInput): Promise<string>;
}

export const openAIAssistantProvider: AssistantProvider = {
  async generate(input) {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) throw new Error("OpenAI API key is not configured.");
    if (input.signal?.aborted) throw new DOMException("Assistant request was cancelled.", "AbortError");
    const timeoutMs = input.timeoutMs ?? 20_000;
    if (!Number.isSafeInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > 20_000) {
      throw new Error("Invalid assistant provider timeout.");
    }

    const client = new OpenAI({
      apiKey,
      maxRetries: 0,
      timeout: timeoutMs,
    });
    let response: Awaited<ReturnType<typeof client.responses.create>>;
    try {
      response = await client.responses.create({
        model: input.model,
        instructions: input.instructions,
        input: input.input,
        store: false,
        max_output_tokens: input.maxOutputTokens,
        text: {
          format: {
            type: "json_schema",
            name: "dual_edge_assistant_reply",
            strict: true,
            schema: input.schema,
          },
        },
      }, { signal: input.signal });
    } catch (error) {
      const status = error && typeof error === "object" && "status" in error && typeof error.status === "number"
        ? error.status : null;
      if (status !== null && status >= 400 && status < 500 && status !== 408) {
        input.onTerminalOutcome?.();
      }
      throw error;
    }
    input.onTerminalOutcome?.();
    if (response.usage) input.onUsage?.(response.usage.input_tokens, response.usage.output_tokens);
    if (response.status !== "completed") {
      throw new Error("The OpenAI response was incomplete.");
    }
    if (response.output.some((item) => item.type === "message" && item.content.some((part) => part.type === "refusal"))) {
      throw new Error("The OpenAI provider refused the request.");
    }
    if (!response.output_text) {
      throw new Error("The OpenAI response did not contain structured text.");
    }
    return response.output_text;
  },
};
