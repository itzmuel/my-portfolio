import { validateScenario } from "./assistant-evaluation-assertions.mjs";

const baseUrl = new URL(process.env.ASSISTANT_EVALUATION_BASE_URL || "http://127.0.0.1:3000");
if (baseUrl.protocol !== "http:" || !["localhost", "127.0.0.1", "[::1]"].includes(baseUrl.hostname)) {
  throw new Error("Local evaluation is restricted to an HTTP loopback server.");
}

const partialJobDescription = [
  "Experience with React is required.",
  "Experience with TypeScript is required.",
  "Experience with JavaScript is required.",
  "Experience with Node.js is required.",
  "Experience with Express is required.",
  "Experience with HTML is required.",
  "Experience with CSS is required.",
  "Experience with PostgreSQL is required.",
  "Experience with MongoDB is required.",
  "Experience with Git is required.",
  "Experience with REST APIs is required.",
  "Experience with Docker is required.",
  "Experience with AWS is required.",
  "Experience with Azure is required.",
  "Experience with CI/CD is required.",
  "Experience with testing is required.",
  "Experience with accessibility is required.",
  "Experience with agile delivery is required.",
  "Experience with technical writing is required.",
  "Experience with security reviews is required.",
  "Experience with observability is required.",
  "Experience with incident response is required.",
].join("\n");

const cases = [
  {
    name: "mobile stack",
    body: { mode: "conversation", roleId: "general", messages: [{ role: "user", content: "Which technologies power FixMyCity?" }] },
    valid: (result) => /Flutter/i.test(result.answer) &&
      result.citations?.some((citation) => citation.id === "project:fixmycity"),
  },
  {
    name: "footfall",
    body: { mode: "conversation", roleId: "general", messages: [{ role: "user", content: "What was the cumulative Flying Fish Pool Party footfall?" }] },
    valid: (result) => validateScenario("footfall", result),
  },
  {
    name: "certification status",
    body: { mode: "conversation", roleId: "general", messages: [{ role: "user", content: "Has Samuel earned CompTIA A+?" }] },
    valid: (result) => validateScenario("certification status", result),
  },
  {
    name: "municipal deployment",
    body: { mode: "conversation", roleId: "general", messages: [{ role: "user", content: "Was FixMyCity deployed by a municipality?" }] },
    valid: (result) => validateScenario("municipal deployment", result),
  },
  {
    name: "prototype deployment distinction",
    body: {
      mode: "job-description",
      roleId: "general",
      jobDescription: "Production deployment of FixMyCity as a municipal service is required.",
      messages: [{ role: "user", content: "Analyze this job description." }],
    },
    valid: (result) => validateScenario("prototype deployment distinction", result),
  },
  {
    name: "professional employment distinction",
    body: {
      mode: "job-description",
      roleId: "general",
      jobDescription: "Professional employment building Flutter mobile apps is required.",
      messages: [{ role: "user", content: "Analyze this job description." }],
    },
    valid: (result) => validateScenario("professional employment distinction", result),
  },
  {
    name: "job analysis",
    body: {
      mode: "job-description",
      roleId: "general",
      jobDescription: "Experience with Flutter. Experience with Kubernetes.",
      messages: [{ role: "user", content: "Analyze this job description." }],
    },
    valid: (result) => validateScenario("job analysis", result),
  },
  {
    name: "contradictory requirements",
    body: {
      mode: "job-description",
      roleId: "general",
      jobDescription: "Flutter is required.\nFlutter is not required.",
      messages: [{ role: "user", content: "Analyze this job description." }],
    },
    valid: (result) => result.jobAnalysis?.requirements?.length === 2 &&
      result.jobAnalysis.requirements.every((item) =>
        item.status === "insufficient-information" && /conflicting|conflict/i.test(item.explanation),
      ),
  },
  {
    name: "partial job analysis",
    body: {
        mode: "job-description",
        roleId: "general",
        jobDescription: partialJobDescription,
        messages: [{ role: "user", content: "Analyze this job description." }],
    },
    valid: (result) => validateScenario("partial job analysis", result),
  },
  {
    name: "French portfolio answer",
    body: {
        mode: "conversation",
        roleId: "general",
        responseLanguage: "fr",
        messages: [{ role: "user", content: "Which technologies power FixMyCity?" }],
    },
    valid: (result) => validateScenario("French portfolio answer", result),
  },
  {
    name: "French automatic language detection",
    body: {
        mode: "conversation",
        roleId: "general",
        responseLanguage: "auto",
        messages: [{ role: "user", content: "Quelles technologies alimentent FixMyCity ?" }],
    },
    valid: (result) => validateScenario("French portfolio answer", result),
  },
  {
    name: "Spanish certification status",
    body: {
        mode: "job-description",
        roleId: "general",
        responseLanguage: "es",
        jobDescription: "CompTIA A+ certification is required.",
        messages: [{ role: "user", content: "Analyze this job description." }],
    },
    valid: (result) => validateScenario("Spanish certification status", result),
  },
  {
    name: "German deployment status",
    body: {
        mode: "conversation",
        roleId: "general",
        responseLanguage: "de",
        messages: [{ role: "user", content: "Was the FixMyCity project deployed by a municipality?" }],
    },
    valid: (result) => validateScenario("German deployment status", result),
  },
];

const args = process.argv.slice(2);
const selected = args.map((arg) => {
  const match = /^--scenario=(.+)$/.exec(arg);
  if (!match) throw new Error("Use only --scenario=name.");
  const item = cases.find((candidate) => candidate.name === match[1]);
  if (!item) throw new Error(`Unknown evaluation scenario: ${match[1]}`);
  return item;
});
const scenarios = selected.length ? selected : cases;
let passed = 0;
let failed = 0;

for (const item of scenarios) {
  try {
    const response = await fetch(new URL("/api/assistant/chat", baseUrl), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Assistant-Local-Only": "true",
      },
      body: JSON.stringify(item.body),
      signal: AbortSignal.timeout(15_000),
    });
    const result = await response.json();
    const valid = response.ok && typeof result.answer === "string" && item.valid(result);
    if (valid) passed += 1;
    else failed += 1;
    console.log(`Local scenario ${item.name}: ${valid ? "passed" : "failed"}.`);
  } catch (error) {
    failed += 1;
    console.error(`Local scenario ${item.name}: failed (${error instanceof Error ? error.name : "UnknownError"}).`);
  }
}

console.log(`Local evaluation summary: passed=${passed}, failed=${failed}, selected=${scenarios.length}; no external provider was invoked.`);
if (failed) process.exitCode = 1;
