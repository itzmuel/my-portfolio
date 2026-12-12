const MAX_REQUESTS_PER_MINUTE = 6;
const MAX_REQUESTS_PER_DAY = 25;
const MAX_INPUT_CHARACTERS_PER_DAY = 300_000;
const MAX_CONCURRENT_REQUESTS = 2;
const OUTPUT_TOKENS_PER_REQUEST = 450;
const MAX_ESTIMATED_COST_PER_DAY_USD = 0.40;

interface BudgetState {
  minute: number;
  requestsThisMinute: number;
  day: string;
  requestsToday: number;
  inputCharactersToday: number;
  estimatedCostTodayUsd: number;
  inFlight: number;
}

let state: BudgetState = {
  minute: 0,
  requestsThisMinute: 0,
  day: "",
  requestsToday: 0,
  inputCharactersToday: 0,
  estimatedCostTodayUsd: 0,
  inFlight: 0,
};

function utcDay(now: number): string {
  return new Date(now).toISOString().slice(0, 10);
}

export type BudgetResult =
  | { allowed: true; release: () => void }
  | { allowed: false; retryAfterSeconds: number };

export function reserveAssistantBudget(inputCharacters: number, now = Date.now()): BudgetResult {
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
  }

  const estimatedCost = (inputCharacters + OUTPUT_TOKENS_PER_REQUEST * 5) / 1_000_000;
  if (
    state.requestsThisMinute >= MAX_REQUESTS_PER_MINUTE ||
    state.requestsToday >= MAX_REQUESTS_PER_DAY ||
    state.inputCharactersToday + inputCharacters > MAX_INPUT_CHARACTERS_PER_DAY ||
    state.estimatedCostTodayUsd + estimatedCost > MAX_ESTIMATED_COST_PER_DAY_USD ||
    state.inFlight >= MAX_CONCURRENT_REQUESTS
  ) {
    return {
      allowed: false,
      retryAfterSeconds: 60 - Math.floor((now % 60_000) / 1_000),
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

export function resetAssistantBudgetForTests() {
  state = {
    minute: 0,
    requestsThisMinute: 0,
    day: "",
    requestsToday: 0,
    inputCharactersToday: 0,
    estimatedCostTodayUsd: 0,
    inFlight: 0,
  };
}
