// Repeats the Besu outage experiment N times and aggregates mean ± SD per scenario.
// Needs Docker + the four-validator network running (see README).  npm run metrics:network -- 5
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync } from "node:fs";
import { readFileSync } from "node:fs";
import { summarize, fmt, mdTable, saveResult } from "../lib/metrics.mjs";
const N = Number(process.argv[2] ?? process.env.NETWORK_RUNS ?? 3);
const runs = [];
for (let i = 1; i <= N; i++) {
  console.log(`--- network run ${i}/${N} ---`);
  const r = spawnSync(process.execPath, ["scripts/network-test.mjs"], {
    stdio: "inherit",
  });
  if (!existsSync("evaluation/network-results.json")) {
    runs.push({ run: i, ok: false, rows: [] });
    continue;
  }
  copyFileSync(
    "evaluation/network-results.json",
    `evaluation/network-run-${i}.json`,
  );
  const data = JSON.parse(
    readFileSync(`evaluation/network-run-${i}.json`, "utf8"),
  );
  runs.push({ run: i, ok: r.status === 0 && data.ok, rows: data.rows });
}
const scenarios = [
  ...new Set(runs.flatMap((r) => r.rows.map((x) => x.scenario))),
];
const table = scenarios.map((s) => {
  const rows = runs.flatMap((r) => r.rows.filter((x) => x.scenario === s));
  const blocks = rows
    .filter((x) => x.blocksProduced !== undefined)
    .map((x) => x.blocksProduced);
  const secs = rows
    .filter((x) => x.observedMs !== undefined)
    .map((x) => x.observedMs / 1000);
  const lat = rows
    .filter((x) => x.latencyMs !== undefined)
    .map((x) => x.latencyMs / 1000);
  const rate = rows
    .filter((x) => x.blocksProduced !== undefined && x.observedMs)
    .map((x) => x.blocksProduced / (x.observedMs / 1000));
  return {
    scenario: s,
    runs: rows.length,
    blocks: blocks.length ? summarize(blocks) : null,
    seconds: secs.length ? summarize(secs) : null,
    blocksPerSecond: rate.length ? summarize(rate) : null,
    receiptLatencySeconds: lat.length ? summarize(lat) : null,
  };
});
const md = [
  `### Validator-outage experiment, ${N} repeated run(s); runs passing: ${runs.filter((r) => r.ok).length}/${N}`,
  mdTable(
    [
      "Scenario",
      "n",
      "Blocks produced (mean ± SD)",
      "Blocks/s (mean ± SD)",
      "Window or recovery s (mean ± SD)",
      "Receipt latency s (mean ± SD)",
    ],
    table.map((t) => [
      t.scenario,
      t.runs,
      t.blocks ? `${fmt(t.blocks.mean, 1)} ± ${fmt(t.blocks.sd, 1)}` : "-",
      t.blocksPerSecond
        ? `${fmt(t.blocksPerSecond.mean, 3)} ± ${fmt(t.blocksPerSecond.sd, 3)}`
        : "-",
      t.seconds ? `${fmt(t.seconds.mean, 1)} ± ${fmt(t.seconds.sd, 1)}` : "-",
      t.receiptLatencySeconds
        ? `${fmt(t.receiptLatencySeconds.mean, 2)} ± ${fmt(t.receiptLatencySeconds.sd, 2)}`
        : "-",
    ]),
  ),
].join("\n\n");
console.log(md);
saveResult(
  "metrics-network-repeat",
  {
    date: new Date().toISOString(),
    runs: N,
    passed: runs.filter((r) => r.ok).length,
    table,
  },
  md,
);
