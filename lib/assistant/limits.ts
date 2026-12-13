const DEFAULTS = {
  requestsPerMinute: 5,
  requestsPerDay: 30,
  inputTokensPerRequest: 4_000,
  outputTokensPerRequest: 500,
  tokensPerDay: 20_000,
  concurrentRequests: 1,
} as const;

export interface AssistantDevelopmentBudget {
  requestsPerMinute: number;
  requestsPerDay: number;
  inputTokensPerRequest: number;
  outputTokensPerRequest: number;
  tokensPerDay: number;
  concurrentRequests: number;
}

export const ASSISTANT_DEVELOPMENT_BUDGET = DEFAULTS;

export function getAssistantDevelopmentBudget(env: NodeJS.ProcessEnv = process.env): AssistantDevelopmentBudget {
  const names: Record<keyof AssistantDevelopmentBudget, string> = {
    requestsPerMinute: "AI_DEV_REQUESTS_PER_MINUTE",
    requestsPerDay: "AI_DEV_REQUESTS_PER_DAY",
    inputTokensPerRequest: "AI_DEV_MAX_INPUT_TOKENS",
    outputTokensPerRequest: "AI_DEV_MAX_OUTPUT_TOKENS",
    tokensPerDay: "AI_DEV_DAILY_TOKEN_BUDGET",
    concurrentRequests: "AI_DEV_CONCURRENT_REQUESTS",
  };
  const result = {} as AssistantDevelopmentBudget;
  for (const key of Object.keys(DEFAULTS) as (keyof AssistantDevelopmentBudget)[]) {
    const raw = env[names[key]];
    const value = raw === undefined || raw === "" ? DEFAULTS[key] : Number(raw);
    if (!Number.isSafeInteger(value) || value <= 0 || value > DEFAULTS[key]) {
      throw new Error(`Invalid or unsafe local AI limit: ${names[key]}.`);
    }
    result[key] = value;
  }
  return result;
}

interface BudgetState {
  minute: number;
  requestsThisMinute: number;
  day: string;
  requestsToday: number;
  tokensToday: number;
  inFlight: number;
}

let state: BudgetState = {
  minute: 0,
  requestsThisMinute: 0,
  day: "",
  requestsToday: 0,
  tokensToday: 0,
  inFlight: 0,
};

function utcDay(now: number): string {
  return new Date(now).toISOString().slice(0, 10);
}

export type BudgetResult =
  | {
      allowed: true;
      settle: (actualInputTokens: number, actualOutputTokens: number) => void;
      retain: () => void;
      release: () => void;
    }
  | { allowed: false; retryAfterSeconds: number };

export function reserveAssistantBudget(
  inputTokens: number,
  outputTokens: number,
  now = Date.now(),
  config: AssistantDevelopmentBudget = getAssistantDevelopmentBudget(),
): BudgetResult {
  if (!Number.isSafeInteger(inputTokens) || inputTokens < 0 ||
      !Number.isSafeInteger(outputTokens) || outputTokens < 0) {
    throw new Error("Invalid local assistant token reservation.");
  }
  const minute = Math.floor(now / 60_000);
  const day = utcDay(now);
  if (state.minute !== minute) {
    state.minute = minute;
    state.requestsThisMinute = 0;
  }
  if (state.day !== day) {
    state.day = day;
    state.requestsToday = 0;
    state.tokensToday = 0;
  }
  const estimate = inputTokens + outputTokens;
  const dailyLimit = state.requestsToday >= config.requestsPerDay ||
    state.tokensToday + estimate > config.tokensPerDay;
  if (inputTokens > config.inputTokensPerRequest ||
      outputTokens > config.outputTokensPerRequest ||
      state.requestsThisMinute >= config.requestsPerMinute ||
      dailyLimit ||
      state.inFlight >= config.concurrentRequests) {
    return {
      allowed: false,
      retryAfterSeconds: dailyLimit
        ? Math.ceil((Date.parse(`${day}T00:00:00.000Z`) + 86_400_000 - now) / 1_000)
        : state.inFlight >= config.concurrentRequests ? 5 : 60 - Math.floor((now % 60_000) / 1_000),
    };
  }

  state.requestsThisMinute += 1;
  state.requestsToday += 1;
  state.tokensToday += estimate;
  state.inFlight += 1;
  let completed = false;
  let released = false;
  const freeLease = () => {
    if (!released) {
      state.inFlight = Math.max(0, state.inFlight - 1);
      released = true;
    }
  };
  return {
    allowed: true,
    settle(actualInputTokens, actualOutputTokens) {
      if (completed) return;
      if (![actualInputTokens, actualOutputTokens].every((value) =>
        Number.isSafeInteger(value) && value >= 0,
      )) throw new Error("Invalid local assistant usage.");
      const actual = actualInputTokens + actualOutputTokens;
      state.tokensToday = Math.max(0, state.tokensToday - estimate + actual);
      completed = true;
      freeLease();
    },
    retain() {
      completed = true;
      freeLease();
    },
    release() {
      if (completed) return;
      state.tokensToday = Math.max(0, state.tokensToday - estimate);
      completed = true;
      freeLease();
    },
  };
}

export function resetAssistantBudgetForTests() {
  state = { minute: 0, requestsThisMinute: 0, day: "", requestsToday: 0, tokensToday: 0, inFlight: 0 };
}
