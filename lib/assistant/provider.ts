import "server-only";

import OpenAI from "openai";
import {
  ASSISTANT_LIMITS,
  getAssistantOutputSchema,
} from "./core";

export interface AssistantProviderInput {
  model: string;
  instructions: string;
  input: string;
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
      max_output_tokens: ASSISTANT_LIMITS.outputTokens,
      text: {
        format: {
          type: "json_schema",
          name: "dual_edge_assistant_reply",
          strict: true,
          schema: getAssistantOutputSchema(),
        },
      },
    });
    if (!response.output_text) {
      throw new Error("The OpenAI response did not contain structured text.");
    }
    return response.output_text;
  },
};
