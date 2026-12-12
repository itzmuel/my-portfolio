import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { mkdtemp, readFile, rm, rmdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const run = promisify(execFile);

test("live evaluation selection and checkpoint use actual server estimates without saving prompts", async () => {
  const directory = await mkdtemp(join(tmpdir(), "assistant-evaluation-"));
  const checkpoint = join(directory, "checkpoint.json");
  let estimates = 0;
  let requests = 0;
  let model = "mock-model";
  const server = createServer((request, response) => {
    if (request.headers["x-assistant-estimate"] === "1") {
      estimates += 1;
      response.writeHead(200, { "Content-Type": "application/json" });
      response.end(JSON.stringify({
        estimatedUsd: 0.01,
        model,
        fingerprint: { model, build: "a".repeat(64), prompt: "b".repeat(64), knowledge: "c".repeat(64), configuration: "d".repeat(64) },
      }));
      return;
    }
    requests += 1;
    response.writeHead(200, { "Content-Type": "application/json" });
    response.end(JSON.stringify({ answer: "Samuel is a software developer and marketing strategist.", citations: [], actions: [] }));
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const env = {
    ...process.env,
    ASSISTANT_LIVE_EVALUATION: "true",
    ASSISTANT_ENABLED: "true",
    ASSISTANT_EVALUATION_ENABLED: "true",
    ASSISTANT_EVALUATION_SECRET: "test-only-evaluation-secret-32-characters",
    OPENAI_API_KEY: "mock-not-a-real-key",
    ASSISTANT_EVALUATION_BASE_URL: `http://127.0.0.1:${server.address().port}`,
    ASSISTANT_EVALUATION_MAX_ESTIMATED_USD: "0.05",
  };
  try {
    const args = ["scripts/evaluate-assistant.mjs", "--scenario=identity", `--checkpoint=${checkpoint}`];
    const first = await run(process.execPath, args, { env });
    assert.match(first.stdout, /passed=1, failed=0, skipped=0, unexecuted=0/);
    const saved = await readFile(checkpoint, "utf8");
    assert.doesNotMatch(saved, /professional background|software developer/i);
    assert.equal(JSON.parse(saved).reservedUsd, 0.01);
    const second = await run(process.execPath, args, { env });
    assert.match(second.stdout, /passed=0, failed=0, skipped=1, unexecuted=0/);
    assert.equal(estimates, 2);
    assert.equal(requests, 1);
    model = "different-model";
    await assert.rejects(run(process.execPath, args, { env }), (error) => {
      assert.match(error.stderr, /checkpoint is incompatible/i);
      assert.match(error.stdout, /unexecuted=1/);
      return true;
    });
    assert.equal(requests, 1);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    await rm(checkpoint, { force: true });
    await rmdir(directory);
  }
});
