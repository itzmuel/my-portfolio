import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const run = promisify(execFile);

test("local evaluation explicitly avoids external providers", async () => {
  let observedRequest;
  const server = createServer((request, response) => {
    let body = "";
    request.setEncoding("utf8");
    request.on("data", (chunk) => { body += chunk; });
    request.on("end", () => {
      observedRequest = {
        localOnly: request.headers["x-assistant-local-only"],
        contentType: request.headers["content-type"],
        body: JSON.parse(body),
      };
      response.writeHead(200, { "Content-Type": "application/json" });
      response.end(JSON.stringify({
        answer: "FixMyCity uses Flutter and Dart.",
        citations: [{ id: "project:fixmycity" }],
        actions: [],
        responseMode: "local-retrieval",
      }));
    });
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  try {
    const env = {
      ...process.env,
      ASSISTANT_EVALUATION_BASE_URL: `http://127.0.0.1:${server.address().port}`,
      GROQ_API_KEY: "",
    };
    const result = await run(process.execPath, [
      "scripts/evaluate-assistant.mjs",
      "--scenario=mobile stack",
    ], { env });
    assert.match(result.stdout, /passed=1, failed=0/);
    assert.match(result.stdout, /no external provider was invoked/);
    assert.equal(observedRequest.localOnly, "true");
    assert.equal(observedRequest.contentType, "application/json");
    assert.match(observedRequest.body.messages[0].content, /FixMyCity/);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
