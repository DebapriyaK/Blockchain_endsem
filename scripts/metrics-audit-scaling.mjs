// End-to-end audit cost vs ledger size (RPC retrieval + replay + ledger-state comparison), bundle size, evidence verification.
// Run on a fresh chain:  npm run metrics:audit
import { randomBytes } from "node:crypto";
import { performance } from "node:perf_hooks";
import { connected } from "../lib/chain.mjs";
import { ledgerAudit, commitment, json } from "../lib/audit.mjs";
import {
  send,
  act,
  create,
  summarize,
  fmt,
  mdTable,
  saveResult,
} from "../lib/metrics.mjs";
const c = connected();
const sizes = (process.env.AUDIT_SIZES ?? "10,50,100,250")
    .split(",")
    .map(Number),
  REPS = 3;
const steps = [
  [2, 1],
  [3, 2],
  [4, 3],
  [5, 4],
  [6, 5],
  [7, 6],
];
let total = 0;
const rows = [];
for (const target of sizes) {
  while (total < target) {
    const { id } = await create(c, 40000n);
    for (const [who, stage] of steps) await act(c, id, who, stage);
    total++;
  }
  const times = [];
  let audit;
  for (let i = 0; i < REPS; i++) {
    const t = performance.now();
    audit = await ledgerAudit(c);
    times.push(performance.now() - t);
  }
  if (!audit.ok) throw Error("audit failed: " + json(audit.errors));
  const t = performance.now();
  const text = json(audit.events);
  const serialize = performance.now() - t;
  const s = summarize(times);
  rows.push({
    requests: total,
    events: audit.events.length,
    auditMs: s,
    msPerEvent: s.mean / audit.events.length,
    bundleBytes: Buffer.byteLength(text),
    serializeMs: serialize,
  });
  console.log(
    `requests=${total} events=${audit.events.length} audit=${fmt(s.mean, 1)}ms`,
  );
}
// Linear fit time = a + b * events
const xs = rows.map((r) => r.events),
  ys = rows.map((r) => r.auditMs.mean),
  n = xs.length;
const mx = xs.reduce((a, b) => a + b, 0) / n,
  my = ys.reduce((a, b) => a + b, 0) / n;
const b =
  xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0) /
  xs.reduce((s, x) => s + (x - mx) ** 2, 0);
const a = my - b * mx;
const ssTot = ys.reduce((s, y) => s + (y - my) ** 2, 0),
  ssRes = ys.reduce((s, y, i) => s + (y - (a + b * xs[i])) ** 2, 0);
const fit = { interceptMs: a, msPerEvent: b, r2: 1 - ssRes / ssTot };
// Evidence verification time vs number/size of documents
const evidence = [];
for (const docs of [1, 7, 50])
  for (const kb of [64, 1024]) {
    const items = Array.from({ length: docs }, () => ({
      salt: randomBytes(32).toString("hex"),
      bytes: randomBytes(kb * 1024),
    }));
    const digests = items.map((d) => commitment(d.salt, d.bytes));
    const ts = [];
    for (let i = 0; i < 20; i++) {
      const t = performance.now();
      items.every((d, k) => commitment(d.salt, d.bytes) === digests[k]);
      ts.push(performance.now() - t);
    }
    evidence.push({ documents: docs, sizeKB: kb, verifyMs: summarize(ts) });
  }
const md = [
  "### Full-ledger audit cost vs history size (3 repeats; includes RPC log retrieval, replay and per-request state check)",
  mdTable(
    [
      "Requests",
      "Events",
      "Audit time ms (mean ± SD)",
      "ms / event",
      "Event history JSON (KB)",
    ],
    rows.map((r) => [
      r.requests,
      r.events,
      `${fmt(r.auditMs.mean, 1)} ± ${fmt(r.auditMs.sd, 1)}`,
      fmt(r.msPerEvent, 3),
      fmt(r.bundleBytes / 1024, 1),
    ]),
  ),
  `Linear fit: audit_ms ≈ ${fmt(a, 1)} + ${fmt(b, 4)} × events (R² = ${fmt(fit.r2, 4)}).`,
  "### Evidence verification (SHA-256(salt‖bytes), 20 repeats)",
  mdTable(
    ["Documents", "Size each (KB)", "Verify ms (mean ± SD)"],
    evidence.map((e) => [
      e.documents,
      e.sizeKB,
      `${fmt(e.verifyMs.mean, 2)} ± ${fmt(e.verifyMs.sd, 2)}`,
    ]),
  ),
].join("\n\n");
console.log("\n" + md);
saveResult(
  "metrics-audit-scaling",
  { date: new Date().toISOString(), rows, fit, evidence },
  md,
);
