// Statistical summary over several benchmark runs, plus block-level metrics.
//   BENCH_PREFIX=hardhat-run1 node scripts/benchmark.mjs      (repeat with run2, run3, ...)
//   node scripts/metrics-stats.mjs hardhat-run1 hardhat-run2 hardhat-run3 [--blocks]
// --blocks reads the transaction receipts/blocks from the deployment's RPC (use for Besu).
import { readFileSync, existsSync } from "node:fs";
import { connected } from "../lib/chain.mjs";
import { summarize, fmt, mdTable, saveResult } from "../lib/metrics.mjs";
const args = process.argv.slice(2),
  withBlocks = args.includes("--blocks");
const prefixes = args.filter((a) => !a.startsWith("--"));
if (!prefixes.length) {
  console.error("usage: node scripts/metrics-stats.mjs <prefix>... [--blocks]");
  process.exit(2);
}
const num = (v) => (v === "" || v === undefined ? NaN : Number(v));
const load = (prefix) => {
  const lines = readFileSync(`evaluation/${prefix}-transactions.csv`, "utf8")
      .trim()
      .split("\n"),
    head = lines[0].split(",");
  const rows = lines
    .slice(1)
    .map((l) => Object.fromEntries(l.split(",").map((v, i) => [head[i], v])));
  const summary = JSON.parse(
    readFileSync(`evaluation/${prefix}-benchmark.json`, "utf8"),
  );
  return { prefix, rows, summary };
};
const runs = prefixes.map(load);
const levels = [1, 5, 10];
const perLevel = levels.map((level) => {
  // Per-run percentile, then spread of that percentile across independent runs.
  const perRun = runs.map((r) =>
    summarize(
      r.rows
        .filter((x) => num(x.concurrency) === level && x.success === "true")
        .map((x) => num(x.latencyMs)),
    ),
  );
  const tps = runs.flatMap((r) =>
    (r.summary.batches ?? [])
      .filter((b) => b.concurrency === level)
      .map((b) => b.operations / (b.durationMs / 1000)),
  );
  const pooled = summarize(
    runs.flatMap((r) =>
      r.rows
        .filter((x) => num(x.concurrency) === level && x.success === "true")
        .map((x) => num(x.latencyMs)),
    ),
  );
  return {
    level,
    runs: runs.length,
    pooled,
    p50AcrossRuns: summarize(perRun.map((s) => s.p50)),
    p95AcrossRuns: summarize(perRun.map((s) => s.p95)),
    p99AcrossRuns: summarize(perRun.map((s) => s.p99)),
    batchThroughput: tps.length ? summarize(tps) : null,
  };
});
const overall = summarize(runs.map((r) => r.summary.throughputOpsPerSecond));
const failures = runs.reduce(
  (s, r) => s + r.rows.filter((x) => x.success !== "true").length,
  0,
);
let blocks = null;
if (withBlocks) {
  const c = connected(),
    hashes = runs
      .flatMap((r) => r.rows.map((x) => x.transactionHash))
      .filter(Boolean);
  const blockOf = new Map();
  let i = 0;
  await Promise.all(
    Array.from({ length: 16 }, async () => {
      while (i < hashes.length) {
        const h = hashes[i++];
        const r = await c.publicClient.getTransactionReceipt({ hash: h });
        blockOf.set(h, r.blockNumber);
      }
    }),
  );
  const uniq = [...new Set(blockOf.values())].sort((a, b) => (a < b ? -1 : 1));
  const info = new Map(
    await Promise.all(
      uniq.map(async (n) => {
        const b = await c.publicClient.getBlock({ blockNumber: n });
        return [
          n,
          {
            ts: Number(b.timestamp),
            txs: b.transactions.length,
            gasUsed: Number(b.gasUsed),
            gasLimit: Number(b.gasLimit),
          },
        ];
      }),
    ),
  );
  const intervals = uniq
    .slice(1)
    .map((n, k) => info.get(n).ts - info.get(uniq[k]).ts)
    .filter((v) => v >= 0);
  const ours = new Map();
  for (const n of blockOf.values()) ours.set(n, (ours.get(n) ?? 0) + 1);
  blocks = {
    blocksContainingBenchmarkTxs: uniq.length,
    txsPerBlock: summarize([...ours.values()]),
    blockIntervalSeconds: summarize(intervals),
    blockGasUtilisation: summarize(
      uniq.map((n) => info.get(n).gasUsed / info.get(n).gasLimit),
    ),
  };
}
const md = [
  `### Latency across ${runs.length} independent run(s) (successful ops; failures: ${failures})`,
  mdTable(
    [
      "Concurrency",
      "Pooled n",
      "p50 ms (mean ± SD across runs)",
      "p95 ms (mean ± SD)",
      "p99 ms (mean ± SD)",
      "Throughput ops/s (mean ± 95% CI over batches)",
    ],
    perLevel.map((l) => [
      l.level,
      l.pooled.n,
      `${fmt(l.p50AcrossRuns.mean)} ± ${fmt(l.p50AcrossRuns.sd)}`,
      `${fmt(l.p95AcrossRuns.mean)} ± ${fmt(l.p95AcrossRuns.sd)}`,
      `${fmt(l.p99AcrossRuns.mean)} ± ${fmt(l.p99AcrossRuns.sd)}`,
      l.batchThroughput
        ? `${fmt(l.batchThroughput.mean)} ± ${fmt(l.batchThroughput.ci95)}`
        : "n/a (no batch data)",
    ]),
  ),
  `Whole-benchmark throughput: ${fmt(overall.mean)} ± ${fmt(overall.sd)} ops/s (SD over ${overall.n} run(s))${overall.n > 1 ? `, 95% CI ± ${fmt(overall.ci95)}` : ""}.`,
  blocks
    ? `### Block-level (from receipts)\nBlocks containing benchmark txs: ${blocks.blocksContainingBenchmarkTxs}; benchmark txs per block mean ${fmt(blocks.txsPerBlock.mean)} (max ${blocks.txsPerBlock.max}); block interval ${fmt(blocks.blockIntervalSeconds.mean)} s ± ${fmt(blocks.blockIntervalSeconds.sd)}; gas utilisation ${fmt(blocks.blockGasUtilisation.mean * 100)}%.`
    : "",
].join("\n\n");
console.log(md);
saveResult(
  "metrics-stats",
  {
    date: new Date().toISOString(),
    prefixes,
    perLevel,
    overall,
    failures,
    blocks,
  },
  md,
);
