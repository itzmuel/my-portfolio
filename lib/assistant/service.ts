import type {
  AssistantAction,
  AssistantKnowledge,
  AssistantRequest,
  AssistantReply,
} from "@/types/assistant";
import {
  buildAssistantProviderInput,
  createAssistantActions,
  getAssistantInstructions,
  parseAssistantProviderOutput,
  retrieveAssistantContext,
  ASSISTANT_OUTPUT_TOKENS,
  getAssistantOutputSchema,
  resolveAssistantRoles,
  type RetrievedAssistantContext,
} from "./core.ts";
import type { AssistantProvider } from "./provider.ts";

export interface PreparedAssistantRequest {
  request: AssistantRequest;
  context: RetrievedAssistantContext;
  actions: AssistantAction[];
  input: string;
  instructions: string;
}

export function resolveAssistantOutputTokenLimit(
  mode: AssistantRequest["mode"],
  configuredLimit: number,
): number {
  if (!Number.isSafeInteger(configuredLimit) || configuredLimit < 1) {
    throw new Error("Invalid assistant output token limit.");
  }
  return Math.min(ASSISTANT_OUTPUT_TOKENS[mode], configuredLimit);
}

export function prepareAssistantRequest(
  request: AssistantRequest,
  knowledge: AssistantKnowledge,
  staticResumes: (roleId: string) => readonly { id: string; title: string; filePath: string }[] = () => [],
): PreparedAssistantRequest {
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

export function prepareBoundedPublicProviderRequest(
  prepared: PreparedAssistantRequest,
): PreparedAssistantRequest {
  const evidence = prepared.context.evidence.slice(0, 4);
  const evidenceIds = new Set<string>(evidence.map((item) => item.key));
  const actions = prepared.actions
    .filter((action) => action.type !== "evidence" || Boolean(action.evidenceId && evidenceIds.has(action.evidenceId)))
    .slice(0, 12);
  const facts = evidence.map((item) => ({
    id: item.key,
    type: item.reference.type,
    title: item.title.slice(0, 120),
    summary: item.summary.slice(0, 280),
    details: item.details.slice(0, 3).map((detail) => detail.slice(0, 160)),
  }));
  const input = JSON.stringify({
    canonicalQuestion: prepared.request.messages.at(-1)?.content ?? "",
    responseLanguage: prepared.request.responseLanguage ?? "auto",
    approvedPublicEvidence: facts,
    availableActionIds: actions.map((action) => action.id),
  });
  return {
    ...prepared,
    context: { ...prepared.context, evidence },
    actions,
    input,
    instructions: prepared.instructions.slice(0, 3_000),
  };
}

export async function executeAssistantRequest(
  prepared: ReturnType<typeof prepareAssistantRequest>,
  provider: AssistantProvider,
  model: string,
  signal?: AbortSignal,
  onUsage?: (inputTokens: number, outputTokens: number) => void,
  onTerminalOutcome?: () => void,
  timeoutMs?: number,
  maxOutputTokens = ASSISTANT_OUTPUT_TOKENS[prepared.request.mode],
): Promise<AssistantReply> {
  const { request, context, actions, input, instructions } = prepared;
  if (!Number.isSafeInteger(maxOutputTokens) || maxOutputTokens < 1 ||
      maxOutputTokens > ASSISTANT_OUTPUT_TOKENS[request.mode]) {
    throw new Error("Invalid assistant output token limit.");
  }
  const output = await provider.generate({
    model, instructions, input, signal, onUsage, onTerminalOutcome, timeoutMs,
    maxOutputTokens,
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
