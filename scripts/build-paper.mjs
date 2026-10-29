import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { marked } from "marked";
import { json } from "../lib/audit.mjs";
const load = (file) => JSON.parse(readFileSync(file, "utf8"));
const b = load("evaluation/hardhat-benchmark.json"),
  n = load("evaluation/network-results.json"),
  g = load("evaluation/graph-benchmark.json"),
  t = load("evaluation/test-summary.json");
const papers = load("research/papers.json");
const table = (headers, rows) =>
  "| " +
  headers.join(" | ") +
  " |\n| " +
  headers.map(() => "---").join(" | ") +
  " |\n" +
  rows.map((row) => "| " + row.join(" | ") + " |").join("\n");
const f = (number, digits = 2) => Number(number).toFixed(digits);
const operationNames = [
  "Submission",
  "Manager review",
  "Finance review",
  "Technical review",
  "Order",
  "Fulfillment",
  "Buyer acceptance",
];
function initials(full) {
  const parts = full.split(/\s+/);
  return (
    parts
      .slice(0, -1)
      .map((p) => p.replace(/[^\p{L}]/gu, "").slice(0, 1) + ".")
      .join(" ") +
    " " +
    parts.at(-1)
  );
}
const journalAbbrev = {
  "Automation in Construction": "Autom. Construction",
  Mathematics: "Mathematics",
  "Journal of King Saud University - Computer and Information Sciences":
    "J. King Saud Univ. Comput. Inf. Sci.",
  "Business Process Management Journal": "Bus. Process Manage. J.",
  "Blockchain: Research and Applications": "Blockchain Res. Appl.",
  "Journal of Systems Architecture": "J. Syst. Archit.",
  "International Journal of Information Security": "Int. J. Inf. Secur.",
  "IEEE Access": "IEEE Access",
  "ACM Computing Surveys": "ACM Comput. Surv.",
  "Datenbank-Spektrum": "Datenbank-Spektrum",
};
const references = papers.map((p, i) => {
  const names = p.bib_authors.split(" and ").map((name) => {
    const [surname, given] = name.split(",").map((v) => v.trim());
    return given
      ? given
          .split(/\s+/)
          .map((v) => v.replace(/[^\p{L}]/gu, "").slice(0, 1) + ".")
          .join(" ") +
          " " +
          surname
      : name;
  });
  const authors = names.length > 6 ? names[0] + " et al." : names.join(", ");
  const article =
    p.article_number || (p.pages && !p.pages.includes("--") ? p.pages : "");
  const pages = p.pages?.includes("--")
    ? ", pp. " + p.pages.replace("--", "–")
    : "";
  return `[${i + 1}] ${authors}, “${p.title},” *${journalAbbrev[p.journal] ?? p.journal}*, vol. ${p.volume}${p.issue ? ", no. " + p.issue : ""}${article ? ", Art. no. " + article : ""}${pages}, ${p.year}, doi: [${p.doi}](https://doi.org/${p.doi}).`;
});
references.push(
  "[11] W. Chang, G. Rocco, B. Millegan, N. Johnson, and O. Terbu, “ERC-4361: Sign-In with Ethereum,” Ethereum Improvement Proposals, 2021. [Online]. Available: https://eips.ethereum.org/EIPS/eip-4361. Accessed: Oct. 29, 2026.",
);
references.push(
  "[12] Besu contributors, “Create a private network using QBFT,” Besu Documentation. [Online]. Available: https://docs.besu-eth.org/private-networks/tutorials/qbft. Accessed: Oct. 29, 2026.",
);
references.push(
  "[13] T. Lebo, S. Sahoo, and D. McGuinness, Eds., “PROV-O: The PROV Ontology,” W3C Recommendation, Apr. 30, 2013. [Online]. Available: https://www.w3.org/TR/prov-o/.",
);
const last = b.hashing.at(-1);
const values = {
  TESTS: t.total,
  TRANSACTIONS: b.operations.toLocaleString("en-US"),
  THROUGHPUT: f(b.throughputOpsPerSecond),
  DURATION: f(b.chainDurationMs / 1000),
  BASELINE_P50: f(b.baseline.medianMs),
  BASELINE_P95: f(b.baseline.p95Ms),
  HASH_MAX_BYTES: last.bytes.toLocaleString("en-US"),
  HASH_P50: f(last.medianMs, 3),
  HASH_P95: f(last.p95Ms, 3),
  LATENCY_TABLE: table(
    ["Offered concurrency", "Samples", "p50 (ms)", "p95 (ms)"],
    b.groups.map((r) => [r.concurrency, r.n, f(r.medianMs), f(r.p95Ms)]),
  ),
  GAS_TABLE: table(
    ["Operation", "Samples", "Mean gas"],
    b.byOperation.map((r) => [
      operationNames[r.operation],
      r.n,
      f(r.meanGas, 0),
    ]),
  ),
  GRAPH_TABLE: table(
    ["Requests", "Events", "Mean replay (ms)", "Indexed query p95 (ms)"],
    g.rows.map((r) => [
      r.requests,
      r.events,
      f(r.replayMs.reduce((s, v) => s + v, 0) / r.replayMs.length),
      f(r.queryP95Ms, 6),
    ]),
  ),
  NETWORK_TABLE: table(
    ["Configuration", "Blocks produced", "Observation (s)", "Interpretation"],
    n.rows
      .filter((r) =>
        ["four-online", "one-offline", "two-offline", "recovery"].includes(
          r.scenario,
        ),
      )
      .map((r) => [
        r.scenario,
        r.blocksProduced,
        f(r.observedMs / 1000),
        r.scenario === "two-offline"
          ? "No progress observed"
          : r.scenario === "recovery"
            ? "First advancing height"
            : "Progress observed",
      ]),
  ),
  REFERENCES: references.join("\n\n"),
};
let source = readFileSync("paper/content.md", "utf8").replace(
  /\{\{(\w+)\}\}/g,
  (_, key) => {
    if (!(key in values)) throw Error("Unknown paper field " + key);
    return String(values[key]);
  },
);
if (source.includes("{{")) throw Error("Unresolved paper values");
mkdirSync("paper", { recursive: true });
writeFileSync("paper/ieee_paper.md", source);
const tokens = marked.lexer(source),
  title = tokens.find((t) => t.type === "heading" && t.depth === 1).text;
const contentTokens = tokens.filter(
  (t) => !(t.type === "heading" && t.depth === 1),
);
const authors = [1, 2, 3].map((i) => ({
  name: `Author ${i}`,
  department: "Department Name",
  institution: "Institution Name",
  location: "City, Country",
  email: `author${i}@example.com`,
}));
const escape = (s) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
let body = marked.parser(contentTokens);
body = body.replace(
  /<p><strong>Fig\.(.*?)<\/p>/gs,
  '<p class="figure-caption"><strong>Fig.$1</p>',
);
body = body.replace(
  /<p><strong>TABLE (.*?)<\/p>/gs,
  '<p class="table-caption"><strong>TABLE $1</p>',
);
// Let the architecture fill the column so labels remain readable in print.
body = body.replace(
  '<img src="../research/architecture.png"',
  '<img style="max-height:none" src="../research/architecture.png"',
);
const refHeading = body.indexOf("<h2>References</h2>");
if (refHeading < 0) throw Error("Missing references");
body =
  body.slice(0, refHeading) +
  '<div class="references">' +
  body.slice(refHeading) +
  "</div>";
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${escape(title)}</title><meta name="viewport" content="width=device-width,initial-scale=1"><style>@page{size:letter;margin:19mm 18mm 19mm}*{box-sizing:border-box}body{font-family:'Times New Roman',Times,serif;font-size:10.5pt;line-height:1.17;color:#000;margin:0 auto;max-width:7.08in;background:white;column-count:1}header{text-align:center}h1{font-weight:400;font-size:24pt;line-height:1.07;margin:4pt 0 20pt} .authors{display:flex;justify-content:space-between;gap:12pt;margin:0 0 21pt}.author{flex:1;font-size:10pt;line-height:1.25}.author b{font-size:11pt;font-weight:400;display:block;margin-bottom:4pt}.author span{display:block;font-style:italic}.author .email{font-style:normal}h2{text-align:center;font-size:10.5pt;font-weight:400;font-variant:small-caps;margin:16pt 0 9pt;break-after:avoid}h3{font-size:10.5pt;font-style:italic;font-weight:400;margin:11pt 0 5pt;break-after:avoid}p{margin:0 0 6pt;text-align:justify;orphans:3;widows:3}p:not(:has(strong:first-child)){text-indent:1em}strong{font-weight:bold}a{color:inherit;text-decoration:none;overflow-wrap:anywhere}table{width:100%;border-collapse:collapse;font-size:8.7pt;line-height:1.15;margin:5pt 0 12pt;table-layout:fixed}thead{display:table-header-group}th,td{padding:5pt 4pt;vertical-align:top;border-top:.5pt solid #333;border-bottom:.5pt solid #aaa;overflow-wrap:anywhere}th{font-weight:600;text-align:left;border-bottom:.8pt solid #222}tr{break-inside:avoid}.table-caption{font-size:9pt;text-align:center;text-indent:0!important;margin:13pt 0 3pt;break-after:avoid}.table-caption strong{font-weight:400}img{display:block;width:100%;height:auto;max-height:3.7in;object-fit:contain;margin:8pt auto 4pt}.figure-caption{text-align:center;text-indent:0!important;font-size:9pt;margin:3pt 0 11pt;break-before:avoid}.figure-caption strong{font-weight:400}.references p{font-size:9pt;line-height:1.2;padding-left:1.6em;text-indent:-1.6em!important;margin:0 0 5pt}.references h2{margin-top:15pt}@media screen{body{padding:35px 0}html{background:#eef0f2}body{box-shadow:0 1px 12px #ddd;padding:40px;max-width:8.5in}}@media print{body{max-width:none;padding:0;box-shadow:none}header{break-inside:avoid}}</style></head><body><header><h1>${escape(title)}</h1><div class="authors">${authors.map((a) => `<div class="author"><b>${a.name}</b><span>${a.department}</span><span>${a.institution}</span><span>${a.location}</span><span class="email">${a.email}</span></div>`).join("")}</div></header>${body}</body></html>`;
writeFileSync("paper/ieee_paper.html", html);
writeFileSync(
  "paper/document.json",
  json({
    title,
    authors,
    tokens: contentTokens,
    references,
    measurements: { tests: t, benchmark: b.date, network: n.date },
  }),
);
console.log(
  "Built cited one-column manuscript, HTML and editable document structure.",
);
