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
}

export interface AssistantProvider {
  generate(input: AssistantProviderInput): Promise<string>;
}

export const openAIAssistantProvider: AssistantProvider = {
  async generate(input) {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) throw new Error("OpenAI API key is not configured.");

    const client = new OpenAI({
      apiKey,
      maxRetries: 0,
      timeout: 20_000,
    });
    const response = await client.responses.create({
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
