import { spawn, spawnSync } from "node:child_process";
import net from "node:net";
import { createRedisClient } from "./redis-test-client.mjs";

const probe = spawnSync("redis-server", ["--version"], { encoding: "utf8", windowsHide: true });
if (probe.error || probe.status !== 0) {
  console.error("Redis integration tests were not run: install redis-server and ensure it is on PATH.");
  process.exitCode = 2;
} else {
  const port = await getFreePort();
  const namespace = `assistant-test-${Math.random().toString(36).slice(2, 12)}`;
  const server = spawn("redis-server", [
    "--bind", "127.0.0.1",
    "--port", String(port),
    "--protected-mode", "yes",
    "--save", "",
    "--appendonly", "no",
    "--loglevel", "warning",
  ], {
    cwd: process.env.TEMP ?? process.cwd(),
    stdio: "ignore",
    windowsHide: true,
  });
  let serverError;
  server.once("error", (error) => { serverError = error; });
  try {
    await waitUntilReady(port, server);
    const result = await runTests(port, namespace);
    process.exitCode = result;
  } catch (error) {
    console.error(`Redis integration tests could not start: ${serverError?.message ?? error.message}`);
    process.exitCode = 2;
  } finally {
    if (server.exitCode === null) {
      server.kill("SIGTERM");
      await Promise.race([
        new Promise((resolve) => server.once("exit", resolve)),
        new Promise((resolve) => setTimeout(resolve, 3_000)),
      ]);
      if (server.exitCode === null) server.kill("SIGKILL");
    }
  }
}

async function getFreePort() {
  const listener = net.createServer();
  await new Promise((resolve, reject) => {
    listener.once("error", reject);
    listener.listen(0, "127.0.0.1", resolve);
  });
  const { port } = listener.address();
  await new Promise((resolve, reject) => listener.close((error) => error ? reject(error) : resolve()));
  return port;
}

async function waitUntilReady(port, child) {
  const client = createRedisClient(port);
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (child.exitCode !== null || child.signalCode !== null) throw new Error("redis-server exited during startup.");
    try {
      if (await client.command("PING") === "PONG") return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
  }
  throw new Error("redis-server did not become ready.");
}

function runTests(port, namespace) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [
      "--disable-warning=MODULE_TYPELESS_PACKAGE_JSON",
      "--experimental-strip-types",
      "--test",
      "scripts/assistant-production-budget.redis.test.mjs",
    ], {
      cwd: process.cwd(),
      env: {
        ...process.env,
        ASSISTANT_TEST_REDIS_PORT: String(port),
        ASSISTANT_TEST_REDIS_NAMESPACE: namespace,
        NODE_ENV: "test",
        VERCEL_ENV: "development",
      },
      stdio: ["ignore", "inherit", "inherit"],
      windowsHide: true,
    });
    child.once("error", reject);
    child.once("exit", (code) => resolve(code ?? 1));
  });
}
