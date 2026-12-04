import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { mkdirSync, writeFileSync } from "node:fs";
import { setTimeout as delay } from "node:timers/promises";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

export async function isolated(mode = "test") {
  mkdirSync("evaluation", { recursive: true });
  mkdirSync(".runtime", { recursive: true });
  const listener = createServer();
  await new Promise((resolve, reject) => {
    listener.once("error", reject);
    listener.listen(0, "127.0.0.1", resolve);
  });
  const port = listener.address().port;
  await new Promise((resolve) => listener.close(resolve));
  const env = {
    ...process.env,
    RPC_URL: `http://127.0.0.1:${port}`,
    CHAIN_ID: "31337",
    DEPLOYMENT_FILE: `.runtime/${mode}-deployment.json`,
  };
  const processes = [];
  const spawnNode = (args, options = {}) => {
    const p = spawn(process.execPath, args, {
      env,
      stdio: ["ignore", "pipe", "pipe"],
      ...options,
    });
    processes.push(p);
    p.on("error", (error) => console.error(error.message));
    return p;
  };
  const run = async (args, extraEnv = {}) => {
    const p = spawnNode(args, { env: { ...env, ...extraEnv } });
    let stdout = "",
      stderr = "";
    p.stdout.on("data", (s) => {
      stdout += s;
      process.stdout.write(s);
    });
    p.stderr.on("data", (s) => {
      stderr += s;
      process.stderr.write(s);
    });
    const code = await new Promise((resolve, reject) => {
      p.once("error", reject);
      p.once("exit", resolve);
    });
    if (code !== 0) throw Error(`${args[0]} failed (exit ${code})`);
    return { stdout, stderr };
  };
  const stop = () => {
    for (const p of processes) if (p.exitCode === null) p.kill();
  };
  const interrupted = () => {
    stop();
    process.exit(130);
  };
  process.once("SIGINT", interrupted);
  process.once("SIGTERM", interrupted);
  try {
    await run(["scripts/compile.mjs"]);
    const chain = spawnNode([
      "node_modules/hardhat/dist/src/cli.js",
      "node",
      "--hostname",
      "127.0.0.1",
      "--port",
      String(port),
    ]);
    let chainLog = "";
    chain.stdout.on("data", (s) => {
      chainLog += s;
    });
    chain.stderr.on("data", (s) => {
      chainLog += s;
    });
    let ready = false;
    for (let i = 0; i < 100; i++) {
      if (chain.exitCode !== null)
        throw Error("Isolated chain failed: " + chainLog.slice(-1500));
      try {
        const r = await fetch(env.RPC_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            jsonrpc: "2.0",
            id: 1,
            method: "eth_chainId",
            params: [],
          }),
        });
        ready = (await r.json()).result === "0x7a69";
      } catch {}
      if (ready) break;
      await delay(200);
    }
    if (!ready) throw Error("Isolated chain did not become ready");
    await run(["scripts/setup.mjs"]);
    if (mode === "test") {
      await run([
        "--test",
        "--test-concurrency=1",
        "--test-reporter=tap",
        "--test-reporter-destination=evaluation/tests.tap",
        "test/*.test.mjs",
      ]);
      const { readFileSync } = await import("node:fs");
      const tap = readFileSync("evaluation/tests.tap", "utf8");
      const match = tap.match(
        /# tests (\d+)[\s\S]*# pass (\d+)[\s\S]*# fail (\d+)/,
      );
      if (!match || Number(match[3]) !== 0)
        throw Error("Incomplete or failing test report");
      writeFileSync(
        "evaluation/test-summary.json",
        JSON.stringify(
          {
            date: new Date().toISOString(),
            isolated: true,
            total: Number(match[1]),
            passed: Number(match[2]),
            failed: Number(match[3]),
          },
          null,
          2,
        ),
      );
      console.log(
        `Passed ${match[2]}/${match[1]} tests on a fresh isolated deployment. See evaluation/tests.tap.`,
      );
    } else if (mode === "benchmark") {
      await run(["scripts/benchmark.mjs"]);
      // Query scaling is measured against this exact corpus, not an interactive deployment.
      await run(["scripts/graph-benchmark.mjs"]);
    } else if (mode.startsWith("metrics-")) {
      const scripts = {
        "metrics-gas": "scripts/metrics-gas.mjs",
        "metrics-security": "scripts/metrics-security.mjs",
        "metrics-audit": "scripts/metrics-audit-scaling.mjs",
      };
      if (!scripts[mode]) throw Error("Unknown metrics mode");
      await run([scripts[mode]]);
    } else if (mode === "bench-repeat") {
      const runs = Number(process.env.BENCH_RUNS ?? 5);
      const prefixes = [];
      for (let i = 1; i <= runs; i++) {
        prefixes.push(`hardhat-run${i}`);
        await run(["scripts/benchmark.mjs"], { BENCH_PREFIX: prefixes.at(-1) });
      }
      await run(["scripts/metrics-stats.mjs", ...prefixes, "--blocks"]);
    } else throw Error("Unknown isolated mode");
  } finally {
    stop();
    process.removeListener("SIGINT", interrupted);
    process.removeListener("SIGTERM", interrupted);
  }
}
if (
  process.argv[1] &&
  pathToFileURL(resolve(process.argv[1])).href === import.meta.url
) {
  try {
    await isolated(process.argv[2] ?? "test");
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
