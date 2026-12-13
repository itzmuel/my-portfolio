export interface AssistantConfiguration {
  enabled: boolean;
  model: string;
  reason: "disabled" | "missing-key" | "production-guard" | null;
  requiresSession: boolean;
}

export const ASSISTANT_MODELS: Readonly<Record<string, { inputPrice: number; outputPrice: number }>> = {
  "gpt-6.1-terra": { inputPrice: 1, outputPrice: 5 },
  "gpt-6.1-sol": { inputPrice: 2, outputPrice: 10 },
};

export function getAssistantConfiguration(
  env: NodeJS.ProcessEnv = process.env,
): AssistantConfiguration {
  const model = env.OPENAI_MODEL?.trim() || "gpt-6.1-terra";
  if (env.ASSISTANT_ENABLED !== "true") {
    return { enabled: false, model, reason: "disabled", requiresSession: false };
  }
  if (!Object.hasOwn(ASSISTANT_MODELS, model)) {
    return { enabled: false, model: "gpt-6.1-terra", reason: "disabled", requiresSession: false };
  }
  if (!env.OPENAI_API_KEY?.trim()) {
    return { enabled: false, model, reason: "missing-key", requiresSession: false };
  }
  if (env.NODE_ENV === "production") {
    const enabled = env.ASSISTANT_PRODUCTION_ENABLED === "true" &&
      /^sk-[A-Za-z0-9_-]{20,}$/.test(env.OPENAI_API_KEY);
    return enabled
      ? { enabled: true, model, reason: null, requiresSession: true }
      : { enabled: false, model, reason: "production-guard", requiresSession: false };
  }
  return { enabled: true, model, reason: null, requiresSession: false };
}
