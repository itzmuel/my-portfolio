import test from "node:test";
import assert from "node:assert/strict";
import { escapeContactHtml, validateContactSubmission } from "./contact/schema.ts";
import { readLimitedBody } from "./security/request-body.ts";

const valid = {
  name: " Ada Example ", email: "ada@example.com", type: "employment",
  message: "I would like to discuss an opportunity.", token: "test-token",
  submissionId: "7b398331-e75d-4c28-a7aa-5a3777814b93", role: "mobile-developer",
};
const check = (input) => validateContactSubmission(input, (role) => role === "mobile-developer");

test("validates and trims an allowed contact submission", () => {
  const result = check(valid);
  assert.equal(result.valid, true);
  assert.equal(result.value.name, "Ada Example");
  assert.equal(result.value.company, "");
  const uppercase = check({ ...valid, submissionId: valid.submissionId.toUpperCase() });
  assert.equal(uppercase.value.submissionId, valid.submissionId);
});

test("rejects header injection, invalid categories, roles, IDs and extra fields", () => {
  for (const change of [
    { email: "ada@example.com\r\nBcc: other@example.com" },
    { email: "bad@@example.com" },
    { email: ".ada@example.com" },
    { email: "ada.@example.com" },
    { email: "ada@bad-.example.com" },
    { email: "ada@bad.-example.com" },
    { type: "unknown" },
    { role: "private-role" },
    { submissionId: "not-a-uuid" },
    { recipient: "other@example.com" },
    { attachments: [] },
    { message: "short" },
    { token: "x".repeat(2049) },
  ]) assert.equal(check({ ...valid, ...change }).valid, false, JSON.stringify(change));
});

test("escapes all HTML-special characters", () => {
  assert.equal(escapeContactHtml(`<a href="x">' &`), "&lt;a href=&quot;x&quot;&gt;&#39; &amp;");
});

test("enforces body byte limits without trusting Content-Length", async () => {
  const request = new Request("http://localhost", { method: "POST", body: "€€", headers: { "content-length": "1" } });
  assert.deepEqual(await readLimitedBody(request, 5), { tooLarge: true });
  const within = new Request("http://localhost", { method: "POST", body: "€€" });
  assert.deepEqual(await readLimitedBody(within, 6), { text: "€€" });
  const invalid = new Request("http://localhost", { method: "POST", body: new Uint8Array([0xff]) });
  await assert.rejects(readLimitedBody(invalid, 6), TypeError);
});
