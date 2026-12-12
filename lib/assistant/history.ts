import type { AssistantMessage, AssistantMode } from "@/types/assistant";
import { ASSISTANT_LIMITS } from "./core.ts";

export const ASSISTANT_REQUEST_BYTE_LIMIT = ASSISTANT_LIMITS.requestBytes;
export const ASSISTANT_JOB_DESCRIPTION_CHARACTER_LIMIT = ASSISTANT_LIMITS.jobDescriptionCharacters;

export interface AssistantHistoryBudget {
  mode: AssistantMode;
  roleId: string;
  jobDescription?: string;
  jobTitle?: string;
  responseLanguage?: "auto" | "en" | "fr" | "es" | "de";
  maxMessages?: number;
  maxMessageCharacters?: number;
  maxTotalCharacters?: number;
  maxRequestBytes?: number;
}

function utf8ByteLength(value: string): number {
  return new TextEncoder().encode(value).byteLength;
}

function normalizeHistory(messages: readonly AssistantMessage[], maxCharacters: number): AssistantMessage[] {
  const latestUserIndex = messages.findLastIndex((message) => message.role === "user" && message.content.trim());
  return messages.flatMap((message, index) => {
    if (
      !message ||
      (message.role !== "user" && message.role !== "assistant") ||
      typeof message.content !== "string"
    ) {
      return [];
    }

    const content = message.content.replace(/\r\n?/g, "\n").trim();
    if (!content) return [];

    if (content.length <= maxCharacters) return [{ role: message.role, content }];
    if (message.role === "user") {
      if (index === latestUserIndex) throw new Error("A visitor question exceeds the conversation limit.");
      return [];
    }

    const marker = "\n[Earlier reply shortened for conversation limits.]";
    return [{
      role: message.role,
      content: `${content.slice(0, Math.max(0, maxCharacters - marker.length))}${marker}`.slice(0, maxCharacters),
    }];
  });
}

function buildRequest(
  messages: readonly AssistantMessage[],
  options: AssistantHistoryBudget,
): Record<string, unknown> {
  return {
    mode: options.mode,
    roleId: options.roleId,
    ...(options.mode === "job-description"
      ? {
          jobDescription: options.jobDescription ?? "",
          ...(options.jobTitle?.trim() ? { jobTitle: options.jobTitle.trim() } : {}),
        }
      : {}),
    ...(options.responseLanguage && options.responseLanguage !== "auto"
      ? { responseLanguage: options.responseLanguage }
      : {}),
    messages,
  };
}

function fitsBudget(
  messages: readonly AssistantMessage[],
  options: AssistantHistoryBudget,
  maxTotalCharacters: number,
  maxRequestBytes: number,
): boolean {
  if (messages.reduce((total, message) => total + message.content.length, 0) > maxTotalCharacters) {
    return false;
  }
  return utf8ByteLength(JSON.stringify(buildRequest(messages, options))) <= maxRequestBytes;
}

/**
 * Keeps the newest question and as many recent complete user/assistant turns as fit.
 * The serialized request size includes its mode, role profile, and mode-scoped job description.
 */
export function budgetAssistantHistory(
  history: readonly AssistantMessage[],
  options: AssistantHistoryBudget,
): AssistantMessage[] {
  const maxMessages = options.maxMessages ?? ASSISTANT_LIMITS.messages;
  const maxMessageCharacters = options.maxMessageCharacters ?? ASSISTANT_LIMITS.messageCharacters;
  const maxTotalCharacters = options.maxTotalCharacters ?? ASSISTANT_LIMITS.totalConversationCharacters;
  const maxRequestBytes = options.maxRequestBytes ?? ASSISTANT_REQUEST_BYTE_LIMIT;
  const normalized = normalizeHistory(history, maxMessageCharacters);
  const latestQuestionIndex = normalized.findLastIndex((message) => message.role === "user");
  if (latestQuestionIndex < 0) return [];

  const latestQuestion = normalized[latestQuestionIndex];
  const priorTurns: AssistantMessage[][] = [];
  for (let index = 0; index < latestQuestionIndex - 1; index += 1) {
    const user = normalized[index];
    const assistant = normalized[index + 1];
    if (user.role === "user" && assistant?.role === "assistant") {
      priorTurns.push([user, assistant]);
      index += 1;
    }
  }

  const selected: AssistantMessage[] = [latestQuestion];
  if (!fitsBudget(selected, options, maxTotalCharacters, maxRequestBytes)) {
    throw new Error("The latest question and request exceed the conversation limit.");
  }
  for (let index = priorTurns.length - 1; index >= 0; index -= 1) {
    const turn = priorTurns[index];
    const candidate = [...turn, ...selected];
    if (
      candidate.length <= maxMessages &&
      fitsBudget(candidate, options, maxTotalCharacters, maxRequestBytes)
    ) {
      selected.unshift(...turn);
    } else {
      break;
    }
  }

  return selected;
}
