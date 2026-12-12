const MAX_REQUESTS_PER_MINUTE = 6;
const MAX_REQUESTS_PER_DAY = 25;
const MAX_INPUT_CHARACTERS_PER_DAY = 300_000;
const MAX_CONCURRENT_REQUESTS = 2;
const MAX_ESTIMATED_COST_PER_DAY_USD = 0.40;

export const ASSISTANT_DEVELOPMENT_BUDGET = {
  requestsPerMinute: MAX_REQUESTS_PER_MINUTE,
  requestsPerDay: MAX_REQUESTS_PER_DAY,
  inputCharactersPerDay: MAX_INPUT_CHARACTERS_PER_DAY,
  concurrentRequests: MAX_CONCURRENT_REQUESTS,
  estimatedCostPerDayUsd: MAX_ESTIMATED_COST_PER_DAY_USD,
  inputUsdPerMillion: 1,
  outputUsdPerMillion: 5,
} as const;

export interface AssistantDevelopmentBudget {
  requestsPerMinute: number;
  requestsPerDay: number;
  inputCharactersPerDay: number;
  concurrentRequests: number;
  estimatedCostPerDayUsd: number;
  inputUsdPerMillion: number;
  outputUsdPerMillion: number;
}

export function getAssistantDevelopmentBudget(env: NodeJS.ProcessEnv = process.env): AssistantDevelopmentBudget {
  function configured(name: string, fallback: number, integer = true): number {
    const raw = env[name];
    if (raw === undefined || raw === "") return fallback;
    const value = Number(raw);
    if (!Number.isFinite(value) || value <= 0 || (integer && !Number.isInteger(value))) {
      throw new Error(`Invalid assistant budget configuration: ${name}.`);
    }
    return value;
  }
  return {
    requestsPerMinute: configured("ASSISTANT_REQUESTS_PER_MINUTE", ASSISTANT_DEVELOPMENT_BUDGET.requestsPerMinute),
    requestsPerDay: configured("ASSISTANT_REQUESTS_PER_DAY", ASSISTANT_DEVELOPMENT_BUDGET.requestsPerDay),
    inputCharactersPerDay: configured("ASSISTANT_INPUT_BYTES_PER_DAY", ASSISTANT_DEVELOPMENT_BUDGET.inputCharactersPerDay),
    concurrentRequests: configured("ASSISTANT_CONCURRENT_REQUESTS", ASSISTANT_DEVELOPMENT_BUDGET.concurrentRequests),
    estimatedCostPerDayUsd: configured("ASSISTANT_ESTIMATED_USD_PER_DAY", ASSISTANT_DEVELOPMENT_BUDGET.estimatedCostPerDayUsd, false),
    inputUsdPerMillion: configured("ASSISTANT_INPUT_USD_PER_MILLION", ASSISTANT_DEVELOPMENT_BUDGET.inputUsdPerMillion, false),
    outputUsdPerMillion: configured("ASSISTANT_OUTPUT_USD_PER_MILLION", ASSISTANT_DEVELOPMENT_BUDGET.outputUsdPerMillion, false),
  };
}

interface BudgetState {
  minute: number;
  requestsThisMinute: number;
  day: string;
  requestsToday: number;
  inputCharactersToday: number;
  estimatedCostTodayUsd: number;
  inFlight: number;
  actualInputTokens: number;
  actualOutputTokens: number;
}

let state: BudgetState = {
  minute: 0,
  requestsThisMinute: 0,
  day: "",
  requestsToday: 0,
  inputCharactersToday: 0,
  estimatedCostTodayUsd: 0,
  inFlight: 0,
  actualInputTokens: 0,
  actualOutputTokens: 0,
};

function utcDay(now: number): string {
  return new Date(now).toISOString().slice(0, 10);
}

export type BudgetResult =
  | { allowed: true; release: () => void }
  | { allowed: false; retryAfterSeconds: number };

export function estimateAssistantCost(
  inputBytes: number,
  outputTokens: number,
  inputPrice: number,
  outputPrice: number,
  config: AssistantDevelopmentBudget = getAssistantDevelopmentBudget(),
): number {
  return (inputBytes * Math.max(inputPrice, config.inputUsdPerMillion) +
    outputTokens * Math.max(outputPrice, config.outputUsdPerMillion)) / 1_000_000;
}

export function reserveAssistantBudget(
  inputCharacters: number,
  now = Date.now(),
  options: { outputTokens?: number; inputPrice?: number; outputPrice?: number; config?: AssistantDevelopmentBudget } = {},
): BudgetResult {
  const config = options.config ?? getAssistantDevelopmentBudget();
  const minute = Math.floor(now / 60_000);
  const day = utcDay(now);
  if (state.minute !== minute) {
    state.minute = minute;
    state.requestsThisMinute = 0;
  }
  if (state.day !== day) {
    state.day = day;
    state.requestsToday = 0;
    state.inputCharactersToday = 0;
    state.estimatedCostTodayUsd = 0;
    state.actualInputTokens = 0;
    state.actualOutputTokens = 0;
  }

  const estimatedCost = estimateAssistantCost(inputCharacters, options.outputTokens ?? 1_500, options.inputPrice ?? 0, options.outputPrice ?? 0, config);
  const dailyLimit = state.requestsToday >= config.requestsPerDay ||
    state.inputCharactersToday + inputCharacters > config.inputCharactersPerDay ||
    state.estimatedCostTodayUsd + estimatedCost > config.estimatedCostPerDayUsd;
  if (
    state.requestsThisMinute >= config.requestsPerMinute ||
    dailyLimit ||
    state.inFlight >= config.concurrentRequests
  ) {
    return {
      allowed: false,
      retryAfterSeconds: dailyLimit
        ? Math.ceil((Date.parse(`${day}T00:00:00.000Z`) + 86_400_000 - now) / 1_000)
        : state.inFlight >= config.concurrentRequests ? 5 : 60 - Math.floor((now % 60_000) / 1_000),
    };
  }

  state.requestsThisMinute += 1;
  state.requestsToday += 1;
  state.inputCharactersToday += inputCharacters;
  state.estimatedCostTodayUsd += estimatedCost;
  state.inFlight += 1;
  let released = false;
  return {
    allowed: true,
    release: () => {
      if (!released) {
        state.inFlight = Math.max(0, state.inFlight - 1);
        released = true;
      }
    },
  };
}

export function recordAssistantUsage(inputTokens: number, outputTokens: number) {
  if (Number.isFinite(inputTokens) && inputTokens >= 0) state.actualInputTokens += inputTokens;
  if (Number.isFinite(outputTokens) && outputTokens >= 0) state.actualOutputTokens += outputTokens;
}

export function resetAssistantBudgetForTests() {
  state = {
    minute: 0,
    requestsThisMinute: 0,
    day: "",
    requestsToday: 0,
    inputCharactersToday: 0,
    estimatedCostTodayUsd: 0,
    inFlight: 0,
    actualInputTokens: 0,
    actualOutputTokens: 0,
  };
}
