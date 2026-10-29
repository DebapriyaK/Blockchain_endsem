import { readFileSync, writeFileSync } from "node:fs";
import { performance } from "node:perf_hooks";
import { clients, abi } from "../lib/chain.mjs";
import { ledgerAudit, replay } from "../lib/audit.mjs";
const d = JSON.parse(
  readFileSync(
    process.env.DEPLOYMENT_FILE ?? ".runtime/deployment.json",
    "utf8",
  ),
);
const result = await ledgerAudit({
  ...clients(d.rpcUrl, d.chainId),
  d,
  abi: abi(),
});
const sizes = [10, 100, 250, 500].filter((n) => n <= result.requests.length),
  rows = [];
for (const size of sizes) {
  const ids = new Set(result.requests.slice(0, size).map((r) => r.id));
  const events = result.events.filter(
    (e) => e.eventName !== "Action" || ids.has(e.args.requestId),
  );
  const times = [];
  let graph;
  for (let i = 0; i < 3; i++) {
    const t = performance.now();
    const output = replay(events);
    if (!output.ok) throw Error("Replay failed");
    times.push(performance.now() - t);
    graph = output.graph;
  }
  const index = new Map();
  for (const edge of graph.edges) {
    if (!index.has(edge.source)) index.set(edge.source, []);
    index.get(edge.source).push(edge);
  }
  const activities = graph.nodes.filter((n) => n.type === "activity"),
    query = [];
  let found = 0;
  for (let i = 0; i < 1000; i++) {
    const id = activities[i % activities.length].id,
      t = performance.now();
    const edges = index.get(id) ?? [];
    const evidence = edges.filter(
      (e) =>
        e.type === "supportedBy" ||
        e.type === "underPolicy" ||
        e.type === "effectivePrincipal",
    );
    found += evidence.length;
    query.push(performance.now() - t);
  }
  query.sort((a, b) => a - b);
  rows.push({
    requests: size,
    events: events.length,
    nodes: graph.nodes.length,
    edges: graph.edges.length,
    replayMs: times,
    queryIterations: 1000,
    queryMedianMs: query[500],
    queryP95Ms: query[949],
    relationshipsReturned: found,
  });
}
writeFileSync(
  "evaluation/graph-benchmark.json",
  JSON.stringify(
    {
      date: new Date().toISOString(),
      deployment: d,
      rows,
      scope:
        "Pure in-process replay (3 repeats) and indexed adjacency lookups (1000 samples). Excludes network, SQL, UI and index construction from query timing.",
    },
    null,
    2,
  ),
);
console.log(JSON.stringify(rows, null, 2));
