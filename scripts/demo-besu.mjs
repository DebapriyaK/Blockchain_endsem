import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { setTimeout as delay } from "node:timers/promises";
import { encodeAbiParameters, keccak256 } from "viem";
import { accounts, clients } from "../lib/chain.mjs";
import { deploymentInputMatches } from "../lib/deployment.mjs";

const port = 3002,
  origin = `http://127.0.0.1:${port}`,
  descriptor = ".runtime/besu-deployment.json",
  rpcUrl = "http://127.0.0.1:8546",
  chainId = 1337;
const env = {
  ...process.env,
  DEPLOYMENT_FILE: descriptor,
  RPC_URL: rpcUrl,
  CHAIN_ID: String(chainId),
  STORE_DIR: ".runtime/besu-app",
  PORT: String(port),
  APP_ORIGIN: origin,
  ALLOW_BESU_DEMO: "1",
};
const shutdown = new AbortController();
const run = (command, args, quiet = false) =>
  new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      env,
      stdio: quiet ? "ignore" : "inherit",
      signal: shutdown.signal,
    });
    child.once("error", reject);
    child.once("exit", (code) =>
      code === 0
        ? resolve()
        : reject(Error(`${command} ${args[0]} failed (exit ${code})`)),
    );
  });
const node = (file, args = []) => run(process.execPath, [file, ...args]);
let server;
const stop = () => {
  shutdown.abort();
  server?.kill();
};
const interrupt = () => {
  process.exitCode = 130;
  stop();
};
process.once("SIGINT", interrupt);
process.once("SIGTERM", interrupt);

try {
  const listener = createServer();
  await new Promise((resolve, reject) => {
    listener.once("error", () =>
      reject(
        Error(
          `Port ${port} is occupied. Open ${origin} or stop its existing server first.`,
        ),
      ),
    );
    listener.listen(port, "127.0.0.1", resolve);
  });
  await new Promise((resolve) => listener.close(resolve));
  if (!existsSync("network/generated/genesis.json"))
    throw Error(
      "Besu configuration is missing. Generate a NEW network with npm run besu:generate first.",
    );
  const genesis = JSON.parse(
    readFileSync("network/generated/genesis.json", "utf8"),
  );
  if (
    genesis.config.chainId !== chainId ||
    !genesis.config.qbft ||
    accounts.some(
      (a) => !genesis.alloc[a.account.address.slice(2).toLowerCase()],
    )
  )
    throw Error(
      "This demo requires the project's local QBFT genesis with its public fixture accounts.",
    );
  try {
    await run("docker", ["version", "--format", "{{.Server.Version}}"], true);
  } catch {
    throw Error(
      "Open Docker Desktop, wait for its Linux engine to run, then retry npm run demo:besu.",
    );
  }
  await run("docker", ["compose", "-f", "network/compose.yml", "up", "-d"]);
  const readers = [8546, 8547, 8548, 8549].map(
    (port) => clients(`http://127.0.0.1:${port}`, chainId).publicClient,
  );
  const start = Date.now();
  let ready = false;
  let firstHeight;
  console.log("Waiting for all four Besu readers and block agreement...");
  while (Date.now() - start < 180000) {
    shutdown.signal.throwIfAborted();
    try {
      const ids = await Promise.all(readers.map((p) => p.getChainId()));
      const heights = await Promise.all(
        readers.map((p) => p.getBlockNumber({ cacheTime: 0 })),
      );
      const height = heights.reduce((a, b) => (a < b ? a : b));
      firstHeight ??= height;
      const blocks = await Promise.all(
        readers.map((p) => p.getBlock({ blockNumber: height })),
      );
      const validators = await readers[0].request({
        method: "qbft_getValidatorsByBlockNumber",
        params: ["latest"],
      });
      if (
        ids.every((id) => id === chainId) &&
        height > firstHeight &&
        new Set(blocks.map((b) => b.hash)).size === 1 &&
        validators.length === 4
      ) {
        ready = true;
        break;
      }
    } catch {}
    await delay(2000, undefined, { signal: shutdown.signal });
  }
  if (!ready)
    throw Error(
      "All four Besu readers did not become ready within 180 seconds. Check Docker container logs.",
    );
  const sourceHash = createHash("sha256")
    .update(readFileSync("contracts/Workflow.sol"))
    .digest("hex");
  if (
    !existsSync("artifacts/Workflow.json") ||
    JSON.parse(readFileSync("artifacts/Workflow.json", "utf8")).sourceHash !==
      sourceHash
  )
    await node("scripts/compile.mjs");
  if (!existsSync(descriptor)) await node("scripts/setup.mjs");
  const d = JSON.parse(readFileSync(descriptor, "utf8")),
    artifact = JSON.parse(readFileSync("artifacts/Workflow.json", "utf8")),
    reader = readers[0];
  const [block0, runId, tx, receipt, code] = await Promise.all([
    reader.getBlock({ blockNumber: 0n }),
    reader.readContract({
      address: d.address,
      abi: artifact.abi,
      functionName: "runId",
    }),
    reader.getTransaction({ hash: d.deploymentTx }),
    reader.getTransactionReceipt({ hash: d.deploymentTx }),
    reader.getCode({ address: d.address }),
  ]);
  const creationMatches = deploymentInputMatches(
    tx.input,
    artifact.bytecode,
    encodeAbiParameters([{ type: "bytes32" }], [d.runId]),
  );
  if (
    d.chainId !== chainId ||
    d.rpcUrl !== rpcUrl ||
    block0.hash !== d.genesisHash ||
    runId !== d.runId ||
    tx.to !== null ||
    receipt.status !== "success" ||
    receipt.contractAddress?.toLowerCase() !== d.address.toLowerCase() ||
    receipt.blockNumber !== BigInt(d.startBlock) ||
    !creationMatches ||
    !code ||
    (d.codeHash && keccak256(code) !== d.codeHash)
  )
    throw Error(
      "Saved Besu deployment does not match the current source/network. Preserved it; review the deployment before continuing.",
    );
  await node("node_modules/vite/bin/vite.js", ["build"]);
  console.log(
    `\nBesu procurement demo: ${origin}\nChain 1337, four local validators. Choose Requester → Use demo wallet.\nPublic fixture keys; synthetic data only. Ctrl+C stops the website; validator data is retained.\n`,
  );
  server = spawn(process.execPath, ["server/index.mjs"], {
    env,
    stdio: "inherit",
    signal: shutdown.signal,
  });
  server.once("error", (error) => {
    if (shutdown.signal.aborted) return;
    console.error(error.message);
    process.exitCode = 1;
  });
  await new Promise((resolve) =>
    server.once("exit", (code) => {
      if (code) process.exitCode = code;
      resolve();
    }),
  );
} catch (error) {
  if (!shutdown.signal.aborted) {
    console.error(error.message);
    process.exitCode = 1;
  }
  stop();
}
