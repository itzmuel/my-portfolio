export interface AssistantConfiguration {
  enabled: boolean;
  model: string;
  reason: "disabled" | "missing-key" | "production-guard" | null;
}

export function getAssistantConfiguration(
  env: NodeJS.ProcessEnv = process.env,
): AssistantConfiguration {
  const model = env.OPENAI_MODEL?.trim() || "gpt-6.1-terra";
  if (env.ASSISTANT_ENABLED !== "true") {
    return { enabled: false, model, reason: "disabled" };
  }
  if (env.NODE_ENV === "production") {
    return { enabled: false, model, reason: "production-guard" };
  }
  if (!env.OPENAI_API_KEY) {
    return { enabled: false, model, reason: "missing-key" };
  }
  if (model !== "gpt-6.1-terra") {
    return { enabled: false, model: "gpt-6.1-terra", reason: "disabled" };
  }
  return { enabled: true, model, reason: null };
}
