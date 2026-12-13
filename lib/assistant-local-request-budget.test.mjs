import assert from "node:assert/strict";
import test from "node:test";
import { reserveLocalAssistantRequest } from "./assistant/local-request-budget.ts";

test("local assistant requests are bounded per runtime minute and recover on the next minute", () => {
  for (let request = 0; request < 120; request += 1) {
    assert.deepEqual(reserveLocalAssistantRequest(60_000), { allowed: true });
  }
  assert.deepEqual(reserveLocalAssistantRequest(60_000), {
    allowed: false,
    retryAfterSeconds: 60,
  });
  assert.deepEqual(reserveLocalAssistantRequest(120_000), { allowed: true });
});
