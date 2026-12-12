import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { AssistantKnowledge } from "@/types/assistant";
import { getAssistantDevelopmentBudget } from "./limits";

function digest(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export async function getEvaluationFingerprint(knowledge: AssistantKnowledge, model: string) {
  const files = [
    "app/api/assistant/chat/route.ts",
    "lib/assistant/core.ts",
    "lib/assistant/service.ts",
    "lib/assistant/provider.ts",
    "lib/assistant/knowledge-core.ts",
    "lib/assistant/limits.ts",
    "lib/assistant/config.ts",
    "lib/assistant/evaluation-fingerprint.ts",
    "lib/security/request-body.ts",
    "lib/recruiter-profile-core.ts",
    "lib/resume-variants.ts",
    "data/resumes.ts",
  ];
  const contents = await Promise.all(files.map(async (file) =>
    [file, await readFile(join(/* turbopackIgnore: true */ process.cwd(), file), "utf8")] as const,
  ));
  const prompt = contents.find(([file]) => file === "lib/assistant/core.ts");
  if (!prompt) throw new Error("Missing assistant prompt source.");
  return {
    model,
    build: digest(JSON.stringify(contents)),
    prompt: digest(prompt[1]),
    knowledge: digest(JSON.stringify(knowledge)),
    configuration: digest(JSON.stringify({ model, budget: getAssistantDevelopmentBudget() })),
  };
}
