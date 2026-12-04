import { writeFileSync, mkdirSync } from "node:fs";
import { performance } from "node:perf_hooks";
import { randomBytes } from "node:crypto";
import {
  connected,
  accounts,
  send,
  read,
  submission,
  hash,
  ZERO,
} from "../lib/chain.mjs";
import { ledgerAudit, json, commitment } from "../lib/audit.mjs";
import { SignedBaseline } from "../lib/baseline.mjs";
const c = connected(),
  fresh = () => "0x" + randomBytes(32).toString("hex"),
  rows = [];
const n = Number(process.env.BENCH_REQUESTS ?? 30),
  repeats = Number(process.env.BENCH_REPEATS ?? 3);
const prefix = process.env.BENCH_PREFIX ?? "hardhat";
const evidence = hash("benchmark quote"),
  reason = hash("benchmark reason");
mkdirSync("evaluation", { recursive: true });
const batches = [];
const start = performance.now();
for (const concurrency of [1, 5, 10])
  for (let repeat = 1; repeat <= repeats; repeat++) {
    // Each lane uses its own requester. All reviews are phased by stage with explicit nonces.
    // This avoids nonce collisions and measures offered concurrency across independent requests.
    const ids = Array.from({ length: n }, fresh),
      batchStart = performance.now();
    async function phase(stage, index) {
      let next = 0;
      const nonce = await c.publicClient.getTransactionCount({
        address: accounts[index].account.address,
        blockTag: "pending",
      });
      const release = [];
      const gates = Array.from(
        { length: n + 1 },
        (_, i) =>
          new Promise((resolve) => {
            release[i] = resolve;
          }),
      );
      release[0]();
      const one = async () => {
        while (next < n) {
          const k = next++,
            id = ids[k];
          const t = performance.now();
          try {
            const args =
              stage === 0
                ? [submission(id, 40000n, ZERO, evidence), fresh()]
                : [
                    id,
                    stage,
                    true,
                    evidence,
                    reason,
                    ZERO,
                    BigInt(stage),
                    fresh(),
                  ];
            const { request } = await c.publicClient.simulateContract({
              address: c.d.address,
              abi: c.abi,
              account: accounts[index].account,
              functionName: stage === 0 ? "submit" : "act",
              args,
            });
            await gates[k];
            let tx;
            try {
              tx = await c.wallet(accounts[index].account).writeContract({
                ...request,
                nonce: nonce + k,
                gas: stage === 0 ? 900000n : 400000n,
              });
            } finally {
              release[k + 1]();
            }
            const receipt = await c.publicClient.waitForTransactionReceipt({
              hash: tx,
              timeout: 120000,
            });
            rows.push({
              system: prefix,
              concurrency,
              repeat,
              requestId: id,
              operation: stage,
              latencyMs: performance.now() - t,
              gas: Number(receipt.gasUsed),
              success: receipt.status === "success",
              transactionHash: tx,
            });
          } catch (error) {
            rows.push({
              system: prefix,
              concurrency,
              repeat,
              requestId: id,
              operation: stage,
              latencyMs: performance.now() - t,
              success: false,
              error: error.shortMessage ?? error.message,
            });
            throw error;
          }
        }
      };
      await Promise.all(Array.from({ length: concurrency }, one));
    }
    await phase(0, 1);
    for (const [stage, index] of [
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 7],
    ])
      await phase(stage, index);
    batches.push({
      concurrency,
      repeat,
      operations: n * 7,
      durationMs: performance.now() - batchStart,
    });
    console.log(
      `${prefix}: concurrency ${concurrency}, repeat ${repeat}: ${n * 7} operations in ${((performance.now() - batchStart) / 1000).toFixed(2)} s`,
    );
  }
const chainDuration = performance.now() - start,
  t = performance.now(),
  audit = await ledgerAudit(c),
  replayMs = performance.now() - t;
if (!audit.ok) throw Error(json(audit.errors));
const selectedIds = new Set(rows.map((r) => r.requestId)),
  events = audit.events.filter(
    (e) => e.eventName === "Action" && selectedIds.has(e.args.requestId),
  );
const registry = audit.events.filter((e) => e.eventName !== "Action");
const baseline = new SignedBaseline(registry, ":memory:", {
    isolatedRequests: true,
  }),
  central = [];
for (const event of events) {
  const index = accounts.findIndex(
    (a) => a.account.address.toLowerCase() === event.args.actor.toLowerCase(),
  );
  const t = performance.now();
  const signature = await accounts[index].account.signMessage({
    message: "Tracework centralized baseline v1\n" + json(event),
  });
  await baseline.append(event, signature);
  central.push({
    operation: event.args.kind,
    latencyMs: performance.now() - t,
  });
}
const baselineVerified = await baseline.verify();
baseline.close();
const stats = (values) => {
  const a = values.slice().sort((x, y) => x - y);
  return {
    n: a.length,
    medianMs: a[Math.floor(a.length * 0.5)],
    p95Ms: a[Math.min(a.length - 1, Math.ceil(a.length * 0.95) - 1)],
  };
};
const hashing = [];
for (const bytes of [1024, 65536, 1048576, 2097152]) {
  const data = randomBytes(bytes),
    salt = randomBytes(32).toString("hex"),
    times = [];
  for (let i = 0; i < 100; i++) {
    const t = performance.now();
    commitment(salt, data);
    times.push(performance.now() - t);
  }
  hashing.push({ bytes, ...stats(times) });
}
const summary = {
  date: new Date().toISOString(),
  system: prefix,
  chainId: c.d.chainId,
  requestsPerRepeat: n,
  repeats,
  concurrency: [1, 5, 10],
  batches,
  operations: rows.length,
  successful: rows.filter((r) => r.success).length,
  chainDurationMs: chainDuration,
  throughputOpsPerSecond: rows.length / (chainDuration / 1000),
  groups: [1, 5, 10].map((concurrency) => ({
    concurrency,
    ...stats(
      rows.filter((r) => r.concurrency === concurrency).map((r) => r.latencyMs),
    ),
  })),
  byOperation: Array.from({ length: 7 }, (_, operation) => ({
    operation,
    ...stats(
      rows.filter((r) => r.operation === operation).map((r) => r.latencyMs),
    ),
    meanGas:
      rows
        .filter((r) => r.operation === operation)
        .reduce((s, r) => s + r.gas, 0) /
      rows.filter((r) => r.operation === operation).length,
  })),
  baseline: {
    ...stats(central.map((r) => r.latencyMs)),
    verified: baselineVerified,
    scope:
      "Same successful direct workflow events under fixed registry and policy, actor signatures, per-request replay and global duplicate-operation checks, in-memory SQLite append log. No network service, durable database, revision/delegation workload or multi-operator consensus.",
  },
  audit: {
    requestCount: audit.requests.length,
    eventCount: audit.events.length,
    replayMs,
  },
  hashing,
  runtime: {
    node: process.version,
    platform: process.platform,
    arch: process.arch,
  },
};
const fields = [
  "system",
  "concurrency",
  "repeat",
  "requestId",
  "operation",
  "latencyMs",
  "gas",
  "success",
  "transactionHash",
];
writeFileSync(
  `evaluation/${prefix}-transactions.csv`,
  fields.join(",") +
    "\n" +
    rows.map((r) => fields.map((f) => r[f] ?? "").join(",")).join("\n") +
    "\n",
);
writeFileSync(
  `evaluation/${prefix}-baseline.csv`,
  "operation,latencyMs\n" +
    central.map((r) => `${r.operation},${r.latencyMs}`).join("\n") +
    "\n",
);
writeFileSync(
  `evaluation/${prefix}-benchmark.json`,
  JSON.stringify(summary, null, 2),
);
console.log(JSON.stringify(summary, null, 2));
