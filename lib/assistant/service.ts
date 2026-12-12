import type { AssistantKnowledge, AssistantRequest, AssistantReply } from "@/types/assistant";
import {
  buildAssistantProviderInput,
  createAssistantActions,
  getAssistantInstructions,
  parseAssistantProviderOutput,
  retrieveAssistantContext,
} from "./core.ts";
import type { AssistantProvider } from "./provider.ts";

export async function createAssistantReply(
  request: AssistantRequest,
  knowledge: AssistantKnowledge,
  provider: AssistantProvider,
  model: string,
): Promise<AssistantReply> {
  const context = retrieveAssistantContext(knowledge, request);
  const actions = createAssistantActions(context.role);
  const input = buildAssistantProviderInput(
    request.messages,
    context.promptContext,
    request.jobDescription,
  );
  const instructions = getAssistantInstructions(request.mode, context.role);
  const output = await provider.generate({ model, instructions, input });
  return parseAssistantProviderOutput(output, context.evidence, actions);
}
