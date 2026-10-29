import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { keccak256 } from "viem";
const processes = [];
const start = (file, args) => {
  const p = spawn(process.execPath, [file, ...args], {
    stdio: "inherit",
    env: {
      ...process.env,
      ...(file === "server/index.mjs"
        ? { APP_ORIGIN: process.env.APP_ORIGIN ?? "http://127.0.0.1:5173" }
        : {}),
    },
  });
  processes.push(p);
  return p;
};
const stop = () => {
  for (const p of processes) p.kill();
};
process.on("SIGINT", () => {
  stop();
  process.exit();
});
process.on("SIGTERM", () => {
  stop();
  process.exit();
});
try {
  let rpcReady = false;
  try {
    const r = await fetch("http://127.0.0.1:8545", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "eth_chainId",
        params: [],
      }),
    });
    rpcReady = (await r.json()).result === "0x7a69";
  } catch {}
  if (!rpcReady) {
    start("node_modules/hardhat/dist/src/cli.js", [
      "node",
      "--hostname",
      "127.0.0.1",
    ]);
    for (let i = 0; i < 60; i++) {
      await new Promise((r) => setTimeout(r, 500));
      try {
        const r = await fetch("http://127.0.0.1:8545", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            jsonrpc: "2.0",
            id: 1,
            method: "eth_chainId",
            params: [],
          }),
        });
        if ((await r.json()).result === "0x7a69") {
          rpcReady = true;
          break;
        }
      } catch {}
    }
  }
  if (!rpcReady) throw Error("Local chain did not start");
  const run = async (file) =>
    new Promise((resolve, reject) => {
      const p = start(file, []);
      p.on("exit", (code) =>
        code === 0 ? resolve() : reject(Error(file + " failed")),
      );
    });
  await run("scripts/compile.mjs");
  let valid = false;
  if (existsSync(".runtime/deployment.json")) {
    const { connected } = await import("../lib/chain.mjs");
    const c = connected();
    try {
      valid =
        (await c.publicClient.readContract({
          address: c.d.address,
          abi: c.abi,
          functionName: "runId",
        })) === c.d.runId &&
        c.d.sourceHash ===
          JSON.parse(readFileSync("artifacts/Workflow.json", "utf8"))
            .sourceHash &&
        c.d.codeHash ===
          keccak256(await c.publicClient.getCode({ address: c.d.address }));
    } catch {}
  }
  if (!valid) await run("scripts/setup.mjs");
  start("server/index.mjs", []);
  start("node_modules/vite/bin/vite.js", []);
  console.log(
    "\nTracework opens at http://127.0.0.1:5173 — connect a browser wallet to Localhost 8545.\n",
  );
} catch (error) {
  console.error(error);
  stop();
  process.exit(1);
}
