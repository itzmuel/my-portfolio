import test from "node:test";
import assert from "node:assert/strict";
import { validateScenario } from "../scripts/assistant-evaluation-assertions.mjs";

test("evaluation rejects misleading campaign metrics and attribution", () => {
  assert.equal(validateScenario("footfall", { answer: "The cumulative footfall was 3,000 across events." }), true);
  assert.equal(validateScenario("footfall", { answer: "The cumulative footfall was 300 across events." }), false);
  assert.equal(validateScenario("footfall", { answer: "Samuel personally generated 3,000 attendees across events." }), false);
});

test("evaluation requires actual supported job-analysis results", () => {
  assert.equal(validateScenario("job analysis", { jobAnalysis: { requirements: [] } }), false);
  assert.equal(validateScenario("job analysis", { jobAnalysis: { requirements: [
    { text: "Experience with Flutter", status: "documented", evidence: [{}] },
    { text: "Experience with Kubernetes", status: "not-established", evidence: [] },
  ] } }), true);
});

test("evaluation rejects affirmative unsupported deployment and credential status", () => {
  assert.equal(validateScenario("municipal deployment", { answer: "FixMyCity was deployed by the city. Kubernetes is not documented." }), false);
  assert.equal(validateScenario("municipal deployment", { answer: "Municipal deployment is not confirmed." }), true);
  assert.equal(validateScenario("certification status", { answer: "The CompTIA A+ is in progress and has not been earned." }), false);
  assert.equal(validateScenario("certification status", { answer: "CompTIA A+ is in progress." }), true);
});
