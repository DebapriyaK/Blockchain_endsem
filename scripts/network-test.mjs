import { spawnSync } from "node:child_process";
import {
  mkdirSync,
  writeFileSync,
  readFileSync,
  existsSync,
  copyFileSync,
} from "node:fs";
import { performance } from "node:perf_hooks";
import {
  clients,
  accounts,
  send,
  submission,
  hash,
  ZERO,
  read,
} from "../lib/chain.mjs";
import { ledgerAudit, json } from "../lib/audit.mjs";
const c = {
  ...clients("http://127.0.0.1:8546", 1337),
  d: JSON.parse(readFileSync(".runtime/besu-deployment.json", "utf8")),
  abi: JSON.parse(readFileSync("artifacts/Workflow.json", "utf8")).abi,
};
const rows = [],
  commands = [];
if (
  existsSync("evaluation/network-results.json") &&
  !existsSync("evaluation/network-results-first.json")
)
  copyFileSync(
    "evaluation/network-results.json",
    "evaluation/network-results-first.json",
  );
const docker = (...args) => {
  const r = spawnSync(
    "docker",
    ["compose", "-f", "network/compose.yml", ...args],
    { encoding: "utf8" },
  );
  commands.push({ args, status: r.status, output: r.stdout + r.stderr });
  if (r.status !== 0) throw Error("Docker command failed: " + r.stderr);
};
const block = () => c.publicClient.getBlockNumber({ cacheTime: 0 });
const delay = (ms) => new Promise((r) => setTimeout(r, ms));
async function sample(label, wait = 14000) {
  const before = await block(),
    start = performance.now();
  await delay(wait);
  const after = await block();
  const result = {
    scenario: label,
    startBlock: Number(before),
    endBlock: Number(after),
    blocksProduced: Number(after - before),
    observedMs: performance.now() - start,
  };
  rows.push(result);
  console.log(result);
  return result;
}
async function recover() {
  const before = await block(),
    start = performance.now();
  let after = before;
  while (performance.now() - start < 120000 && after === before) {
    await delay(2000);
    after = await block();
  }
  const result = {
    scenario: "recovery",
    startBlock: Number(before),
    endBlock: Number(after),
    blocksProduced: Number(after - before),
    observedMs: performance.now() - start,
  };
  rows.push(result);
  console.log(result);
  return result;
}
async function transaction(label) {
  const id = hash("network-test:" + label + ":" + Date.now()),
    start = performance.now();
  const receipt = await send(c, 1, "submit", [
    submission(id, 40000n),
    hash("network-op:" + id),
  ]);
  rows.push({
    scenario: label + "-receipt",
    transactionHash: receipt.transactionHash,
    blockNumber: Number(receipt.blockNumber),
    latencyMs: performance.now() - start,
    success: receipt.status === "success",
  });
  return id;
}
let failure;
try {
  const validators = await c.publicClient.request({
    method: "qbft_getValidatorsByBlockNumber",
    params: ["latest"],
  });
  if (validators.length !== 4) throw Error("Expected four validators");
  const peers = await c.publicClient.request({ method: "net_peerCount" });
  await sample("four-online");
  const id = await transaction("four-online");
  // Complete a high-value workflow on the actual permissioned chain.
  for (const [stage, actor] of [
    [1, 2],
    [3, 4],
    [2, 3],
    [4, 5],
    [5, 6],
    [6, 7],
  ]) {
    const r = await read(c, "requests", [id]);
    await send(c, actor, "act", [
      id,
      stage,
      true,
      hash("network-evidence"),
      hash("network-reason"),
      ZERO,
      r[6],
      hash("network-action:" + id + stage),
    ]);
  }
  if ((await read(c, "requests", [id]))[3] !== 6)
    throw Error("Besu end-to-end workflow did not complete");
  docker("stop", "validator4");
  await sample("one-offline-settling", 6000);
  const one = await sample("one-offline");
  await transaction("one-offline");
  docker("stop", "validator3");
  await sample("two-offline-settling", 6000);
  const two = await sample("two-offline", 14000);
  docker("start", "validator3", "validator4");
  const recovery = await recover();
  await transaction("recovery");
  const audit = await ledgerAudit(c);
  if (!audit.ok) throw Error(json(audit.errors));
  const passed =
    one.blocksProduced > 0 &&
    two.blocksProduced === 0 &&
    recovery.blocksProduced > 0;
  mkdirSync("evaluation", { recursive: true });
  writeFileSync(
    "evaluation/network-results.json",
    JSON.stringify(
      {
        ok: passed,
        date: new Date().toISOString(),
        image: "hyperledger/besu:26.10.1",
        deployment: c.d,
        validators,
        peers,
        rows,
        commands,
        replayVerified: audit.ok,
        completedRequest: id,
        scope:
          "Four Docker validators on one Windows host through Linux Docker Desktop; crash/outage availability only, not independent organizations or Byzantine attack proof.",
      },
      null,
      2,
    ),
  );
  if (!passed)
    throw Error(
      "Observed network availability did not match expected quorum behavior",
    );
  console.log(
    "Four-validator workflow, one-outage progress, two-outage stall and recovery verified.",
  );
} catch (error) {
  failure = error;
  console.error(error.message);
} finally {
  docker("start", "validator3", "validator4");
}
if (failure) process.exitCode = 1;
