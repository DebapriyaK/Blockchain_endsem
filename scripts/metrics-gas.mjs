// Gas / cost metrics: deployment, per-path workflow cost, delegation-depth cost, grant-count scaling.
// Run on a fresh chain:  npm run metrics:gas
import { readFileSync } from "node:fs";
import { performance } from "node:perf_hooks";
import { connected } from "../lib/chain.mjs";
import {
  accounts,
  send,
  act,
  create,
  grant,
  fresh,
  summarize,
  fmt,
  mdTable,
  saveResult,
  seq,
  read,
  ZERO,
} from "../lib/metrics.mjs";
const c = connected(),
  REPS = Number(process.env.METRICS_REPS ?? 20);
const artifact = JSON.parse(readFileSync("artifacts/Workflow.json", "utf8"));
const names = [
  "submit",
  "manager",
  "finance",
  "technical",
  "order",
  "fulfilment",
  "acceptance",
];
const out = {};

// 1. Deployment
const dep = await c.publicClient.getTransactionReceipt({
  hash: c.d.deploymentTx,
});
out.deployment = {
  gasUsed: Number(dep.gasUsed),
  deployedBytes: artifact.deployedBytes,
};

// 2. Gas and wall time per workflow path (review mask 0..3 => none / finance / technical / both)
const paths = [];
const policies = [
  [0, 2, 0],
  [1, 3, 1],
  [2, 4, 2],
  [3, 5, 3],
]; // [mask, policyVersion, extraReviews]
let policyVersion = 2;
for (const [mask] of policies) {
  await send(c, 0, "publishPolicy", [policyVersion++, 25000n, mask]);
  const samples = [];
  for (let i = 0; i < REPS; i++) {
    const t0 = performance.now(),
      gas = {};
    const { id, receipt } = await create(c, 40000n);
    gas.submit = Number(receipt.gasUsed);
    gas.manager = Number((await act(c, id, 2, 1)).gasUsed);
    if (mask & 1) gas.finance = Number((await act(c, id, 3, 2)).gasUsed);
    if (mask & 2) gas.technical = Number((await act(c, id, 4, 3)).gasUsed);
    gas.order = Number((await act(c, id, 5, 4)).gasUsed);
    gas.fulfilment = Number((await act(c, id, 6, 5)).gasUsed);
    gas.acceptance = Number((await act(c, id, 7, 6)).gasUsed);
    const total = Object.values(gas).reduce((s, v) => s + v, 0);
    samples.push({
      gas,
      total,
      txs: Object.keys(gas).length,
      ms: performance.now() - t0,
    });
  }
  paths.push({
    reviewMask: mask,
    label: [
      "none (extraReviews = 0)",
      "finance only",
      "technical only",
      "finance + technical (parallel join)",
    ][mask],
    txsPerWorkflow: samples[0].txs,
    totalGas: summarize(samples.map((s) => s.total)),
    endToEndMs: summarize(samples.map((s) => s.ms)),
    perOperation: Object.fromEntries(
      names
        .filter((n) => samples[0].gas[n])
        .map((n) => [n, summarize(samples.map((s) => s.gas[n]))]),
    ),
  });
}
// low-value branch (amount below threshold => required = 0), same policy
{
  const samples = [];
  for (let i = 0; i < REPS; i++) {
    const gas = {},
      t0 = performance.now();
    const { id, receipt } = await create(c, 10000n);
    gas.submit = Number(receipt.gasUsed);
    gas.manager = Number((await act(c, id, 2, 1)).gasUsed);
    gas.order = Number((await act(c, id, 5, 4)).gasUsed);
    gas.fulfilment = Number((await act(c, id, 6, 5)).gasUsed);
    gas.acceptance = Number((await act(c, id, 7, 6)).gasUsed);
    samples.push({
      total: Object.values(gas).reduce((s, v) => s + v, 0),
      txs: 5,
      ms: performance.now() - t0,
    });
  }
  paths.push({
    reviewMask: "low-value branch",
    label: "amount <= threshold",
    txsPerWorkflow: 5,
    totalGas: summarize(samples.map((s) => s.total)),
    endToEndMs: summarize(samples.map((s) => s.ms)),
  });
}
out.paths = paths;

// 3. Gas vs delegation depth (manager stage). depth 0 = direct, 1 = one grant, 2 = two-hop chain.
const depthRows = [];
for (const depth of [0, 1, 2]) {
  const actGas = [],
    grantGas = [],
    totalGas = [];
  for (let i = 0; i < REPS; i++) {
    const { id } = await create(c, 40000n);
    let g = ZERO,
      actor = 2,
      gSum = 0;
    if (depth >= 1) {
      const r1 = await grant(c, 2, id, 8, { stage: 1 });
      g = r1.g;
      actor = 8;
      gSum += Number(r1.receipt.gasUsed);
      grantGas.push(Number(r1.receipt.gasUsed));
    }
    if (depth >= 2) {
      const r2 = await grant(c, 8, id, 9, { stage: 1, parent: g });
      g = r2.g;
      actor = 9;
      gSum += Number(r2.receipt.gasUsed);
      grantGas.push(Number(r2.receipt.gasUsed));
    }
    const gas = Number((await act(c, id, actor, 1, { grant: g })).gasUsed);
    actGas.push(gas);
    totalGas.push(gas + gSum);
  }
  depthRows.push({
    depth,
    actGas: summarize(actGas),
    grantIssueGas: grantGas.length ? summarize(grantGas) : null,
    totalGas: summarize(totalGas),
  });
}
out.delegationDepth = depthRows;

// 4. Does decision gas depend on how many grants already exist? (expect flat: mapping lookups)
const scaling = [],
  extraSteps = [0, 25, 100];
let created = 0;
for (const target of extraSteps) {
  while (created < target) {
    const { id } = await create(c, 40000n);
    await grant(c, 2, id, 8, { stage: 1 });
    created++;
  }
  const gas = [];
  for (let i = 0; i < 5; i++) {
    const { id } = await create(c, 40000n);
    const { g } = await grant(c, 2, id, 8, { stage: 1 });
    created++;
    gas.push(Number((await act(c, id, 8, 1, { grant: g })).gasUsed));
  }
  scaling.push({ existingGrants: created - 5, actGas: summarize(gas) });
}
out.grantCountScaling = scaling;

// 5. Revocation cost
{
  const gas = [];
  for (let i = 0; i < REPS; i++) {
    const { id } = await create(c, 40000n);
    const { g } = await grant(c, 2, id, 8, { stage: 1 });
    gas.push(Number((await send(c, 2, "revokeGrant", [g])).gasUsed));
  }
  out.revokeGas = summarize(gas);
}

const md = [
  `### Deployment\nDeployment gas: ${out.deployment.gasUsed.toLocaleString()}; runtime bytecode ${out.deployment.deployedBytes} bytes.`,
  `### Gas and latency per complete workflow (n = ${REPS} each)\n` +
    mdTable(
      [
        "Required reviews",
        "Txs",
        "Total gas (mean ± SD)",
        "Wall time ms (mean)",
      ],
      paths.map((p) => [
        p.label,
        p.txsPerWorkflow,
        `${fmt(p.totalGas.mean, 0)} ± ${fmt(p.totalGas.sd, 0)}`,
        fmt(p.endToEndMs.mean, 1),
      ]),
    ),
  `### Gas vs delegation depth (manager stage)\n` +
    mdTable(
      [
        "Depth",
        "Decision gas",
        "Grant issue gas (per grant)",
        "Total gas to decide",
      ],
      depthRows.map((r) => [
        r.depth === 0 ? "0 (direct)" : r.depth,
        fmt(r.actGas.mean, 0),
        r.grantIssueGas ? fmt(r.grantIssueGas.mean, 0) : "-",
        fmt(r.totalGas.mean, 0),
      ]),
    ),
  `### Decision gas vs number of existing grants\n` +
    mdTable(
      ["Existing grants", "Decision gas (mean)"],
      scaling.map((s) => [s.existingGrants, fmt(s.actGas.mean, 0)]),
    ),
  `Grant revocation gas: ${fmt(out.revokeGas.mean, 0)} ± ${fmt(out.revokeGas.sd, 0)}.`,
].join("\n\n");
console.log(md);
saveResult(
  "metrics-gas",
  { date: new Date().toISOString(), reps: REPS, ...out },
  md,
);
