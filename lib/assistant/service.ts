import type { AssistantKnowledge, AssistantRequest, AssistantReply } from "@/types/assistant";
import {
  buildAssistantProviderInput,
  createAssistantActions,
  getAssistantInstructions,
  parseAssistantProviderOutput,
  retrieveAssistantContext,
  ASSISTANT_OUTPUT_TOKENS,
  getAssistantOutputSchema,
  resolveAssistantRoles,
} from "./core.ts";
import type { AssistantProvider } from "./provider.ts";

export function prepareAssistantRequest(
  request: AssistantRequest,
  knowledge: AssistantKnowledge,
  staticResumes: (roleId: string) => readonly { id: string; title: string; filePath: string }[] = () => [],
) {
  const context = retrieveAssistantContext(knowledge, request);
  const actions = createAssistantActions(context.role);
  for (const role of resolveAssistantRoles(knowledge, request)) {
    if (role.id !== context.role.id) {
      actions.push(...createAssistantActions(role)
        .filter((action) => action.roleId)
        .map((action) => ({ ...action, id: `${action.id}:${role.id}` })));
    }
    for (const resume of staticResumes(role.id)) {
      actions.push({
        id: `static-resume:${role.id}:${resume.id}`,
        label: `Open ${resume.title}`,
        href: resume.filePath,
        type: "static-resume",
        roleId: role.id,
      });
    }
  }
  for (const item of context.evidence) {
    actions.push({
      id: `evidence:${item.key}`,
      label: `View ${item.title}`,
      href: item.destination,
      type: "evidence",
      evidenceId: item.key,
    });
  }
  const input = buildAssistantProviderInput(
    request.messages,
    context.promptContext,
    request.mode === "job-description" ? request.jobDescription : "",
    request.mode === "job-description" ? request.jobTitle : "",
    request.responseLanguage,
    actions,
  );
  const instructions = getAssistantInstructions(request.mode, context.role);
  return { request, context, actions, input, instructions };
}

export async function executeAssistantRequest(
  prepared: ReturnType<typeof prepareAssistantRequest>,
  provider: AssistantProvider,
  model: string,
  signal?: AbortSignal,
  onUsage?: (inputTokens: number, outputTokens: number) => void,
  onTerminalOutcome?: () => void,
  timeoutMs?: number,
): Promise<AssistantReply> {
  const { request, context, actions, input, instructions } = prepared;
  const output = await provider.generate({
    model, instructions, input, signal, onUsage, onTerminalOutcome, timeoutMs,
    maxOutputTokens: ASSISTANT_OUTPUT_TOKENS[request.mode],
    schema: getAssistantOutputSchema(request.mode),
  });
  const reply = parseAssistantProviderOutput(output, context.evidence, actions, request);
  const wantsResume = request.mode === "resume-recommendation" ||
    /(?:^|[^\p{L}])(?:resume|résumé|curriculum vitae|cv)(?:$|[^\p{L}])/iu.test(request.messages.at(-1)?.content ?? "");
  if (!wantsResume) return reply;
  const resumeActions = actions.filter((action) =>
    action.type === "resume-preview" || action.type === "resume-download" ||
    action.type === "resume-library" || action.type === "static-resume",
  );
  return {
    ...reply,
    actions: [...new Map([...resumeActions, ...reply.actions].map((action) => [action.id, action])).values()]
      .slice(0, 12),
  };
}

export async function createAssistantReply(
  request: AssistantRequest,
  knowledge: AssistantKnowledge,
  provider: AssistantProvider,
  model: string,
  signal?: AbortSignal,
): Promise<AssistantReply> {
  return executeAssistantRequest(prepareAssistantRequest(request, knowledge), provider, model, signal);
}
