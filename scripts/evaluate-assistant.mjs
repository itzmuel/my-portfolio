const enabled = process.env.ASSISTANT_LIVE_EVALUATION === "true";
if (!enabled) {
  throw new Error("Set ASSISTANT_LIVE_EVALUATION=true to opt in to paid live assistant checks.");
}
if (process.env.ASSISTANT_ENABLED !== "true" || !process.env.OPENAI_API_KEY) {
  throw new Error("A locally enabled assistant and OpenAI API key are required.");
}

const baseUrl = process.env.ASSISTANT_EVALUATION_BASE_URL || "http://localhost:3000";
const cases = [
  {
    roleId: "mobile-developer",
    query: "Which mobile technology stack is documented for FixMyCity?",
    expectedCitation: "project:fixmycity",
  },
  {
    roleId: "brand-strategist",
    query: "What public campaign evidence relates to the Flying Fish Pool Party?",
    expectedCitation: "campaign:flying-fish-pool-party",
  },
];

for (const [index, item] of cases.entries()) {
  const response = await fetch(new URL("/api/assistant/chat", baseUrl), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      mode: "conversation",
      roleId: item.roleId,
      jobDescription: "",
      messages: [{ role: "user", content: item.query }],
    }),
  });
  if (!response.ok) {
    throw new Error(`Live assistant check ${index + 1} failed with HTTP ${response.status}.`);
  }
  const result = await response.json();
  if (
    typeof result.answer !== "string" ||
    !result.answer.trim() ||
    !Array.isArray(result.citations) ||
    !result.citations.some((citation) => citation.id === item.expectedCitation)
  ) {
    throw new Error(`Live assistant check ${index + 1} did not return the expected public citation.`);
  }
  console.log(`Live assistant check ${index + 1}: passed.`);
}
