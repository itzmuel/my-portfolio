import test from "node:test";
import assert from "node:assert/strict";
import { AssistantRetryState } from "./assistant/retry-state.ts";

test("invalidating a job request removes its sensitive retry snapshot synchronously", () => {
  const state = new AssistantRetryState();
  state.set({ mode: "job-description", jobDescription: "private job description" });
  assert.equal(state.invalidateJob(), true);
  assert.equal(state.get(), null);
  assert.equal(state.invalidateJob(), false);
});

test("invalidating job context preserves ordinary question retries", () => {
  const state = new AssistantRetryState();
  const snapshot = { mode: "conversation", question: "Tell me about your work." };
  state.set(snapshot);
  assert.equal(state.invalidateJob(), false);
  assert.equal(state.get(), snapshot);
  state.set(null);
  assert.equal(state.get(), null);
});
