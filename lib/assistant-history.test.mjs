import test from "node:test";
import assert from "node:assert/strict";
import { budgetAssistantHistory } from "./assistant/history.ts";

const requestOptions = {
  mode: "conversation",
  roleId: "general",
};

test("keeps the newest question and drops older complete turns first", () => {
  const history = [
    { role: "user", content: "first question" },
    { role: "assistant", content: "first answer" },
    { role: "user", content: "second question" },
    { role: "assistant", content: "second answer" },
    { role: "user", content: "latest question" },
  ];

  assert.deepEqual(budgetAssistantHistory(history, {
    ...requestOptions,
    maxMessages: 3,
    maxTotalCharacters: 80,
  }), [
    { role: "user", content: "second question" },
    { role: "assistant", content: "second answer" },
    { role: "user", content: "latest question" },
  ]);
});

test("enforces message and total character limits while retaining the latest question", () => {
  const history = [
    { role: "user", content: "x".repeat(2_001) },
    { role: "assistant", content: "answer" },
    { role: "user", content: "latest" },
  ];

  const result = budgetAssistantHistory(history, {
    ...requestOptions,
    maxMessages: 2,
    maxMessageCharacters: 12,
    maxTotalCharacters: 18,
  });
  assert.deepEqual(result, [{ role: "user", content: "latest" }]);
  assert.ok(result.every((message) => message.content.length <= 12));
});

test("bounds oversized assistant history with a shortening marker", () => {
  const result = budgetAssistantHistory([
    { role: "user", content: "question" },
    { role: "assistant", content: "a".repeat(200) },
    { role: "user", content: "latest" },
  ], {
    ...requestOptions,
    maxMessageCharacters: 100,
  });
  assert.equal(result.length, 3);
  assert.match(result[1].content, /\[Earlier reply shortened for conversation limits\.\]$/);
  assert.ok(result[1].content.length <= 100);
});

test("budgets UTF-8 bytes for the serialized request envelope", () => {
  const history = [
    { role: "user", content: "older question" },
    { role: "assistant", content: "older answer" },
    { role: "user", content: "最新の質問" },
  ];

  const result = budgetAssistantHistory(history, {
    ...requestOptions,
    maxRequestBytes: 120,
  });
  assert.deepEqual(result, [{ role: "user", content: "最新の質問" }]);
});

test("includes job description in the byte budget only in comparison mode", () => {
  const history = [
    { role: "user", content: "older question" },
    { role: "assistant", content: "older answer" },
    { role: "user", content: "compare this role" },
  ];
  const description = "é".repeat(60);

  const withoutDescription = budgetAssistantHistory(history, {
    ...requestOptions,
    jobDescription: description,
    maxRequestBytes: 270,
  });
  const withDescription = budgetAssistantHistory(history, {
    ...requestOptions,
    mode: "job-description",
    jobDescription: description,
    maxRequestBytes: 270,
  });

  test("rejects an oversized latest question rather than silently truncating it", () => {
    assert.throws(() => budgetAssistantHistory([{ role: "user", content: "x".repeat(2_001) }], requestOptions), /exceeds/);
  });
  assert.equal(withoutDescription.length, 3);
  assert.deepEqual(withDescription, [history[2]]);
});

test("does not serialize citation or action metadata", () => {
  const history = [
    { role: "user", content: "question", citations: [{ id: "private" }], actions: [{ href: "/private" }] },
    { role: "assistant", content: "answer", citations: [{ id: "internal" }], actions: [{ href: "/internal" }] },
    { role: "user", content: "latest" },
  ];

  assert.deepEqual(budgetAssistantHistory(history, requestOptions), [
    { role: "user", content: "question" },
    { role: "assistant", content: "answer" },
    { role: "user", content: "latest" },
  ]);
});
