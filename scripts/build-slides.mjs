import { readFileSync, writeFileSync } from "node:fs";
const bench = JSON.parse(
  readFileSync("evaluation/hardhat-benchmark.json", "utf8"),
);
const network = JSON.parse(
  readFileSync("evaluation/network-results.json", "utf8"),
);
const escape = (x) =>
  String(x)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
const slides = [
  [
    "TRACEWORK / ACADEMIC PROJECT",
    "Every decision has a history.",
    `<p class="lead">Policy-Driven Enterprise Workflow Accountability and Decision Provenance on a Permissioned Blockchain</p><div class="tags"><span>Workflow semantics</span><span>Scoped authority</span><span>Verifiable provenance</span></div>`,
  ],
  [
    "01 / THE PROBLEM",
    "An approval status is an incomplete explanation.",
    `<div class="grid"><article><h3>Who acted?</h3><p>Distinguish the signer from the person whose authority they exercised.</p></article><article><h3>What justified it?</h3><p>Retain the recorded reason, exact evidence version and applicable policy.</p></article><article><h3>What allowed it?</h3><p>Trace the earlier decisions and constraints that permitted the transition.</p></article></div><p class="note">The motivating setting is accountability shared among buyer, supplier and auditor organizations.</p>`,
  ],
  [
    "02 / RESEARCH FINDINGS",
    "Ten journal papers. A focused integration.",
    `<div class="numbers"><b>9<small>original studies</small></b><b>1<small>survey</small></b><b>2024–26<small>publication years</small></b></div><p>P1–P4: workflow and event history · P5: delegated capabilities · P6/P8: evidence integrity · P7: policy constraints · P9: hybrid architecture · P10: typed provenance.</p><p class="note">Revised P7/P10 strengthen policy and provenance coverage. P4 remains abstract-only. Adjacent-domain findings do not prove our exact workflow, join or replay implementation.</p>`,
  ],
  [
    "03 / SYSTEM ARCHITECTURE",
    "Six modules, with clear responsibilities.",
    `<img class="architecture" src="../research/architecture.svg" alt="Six-module system architecture"/>`,
  ],
  [
    "04 / WORKFLOW SEMANTICS",
    "Both reviews must succeed.",
    `<div class="flow"><span>Request</span><i>→</i><span>Manager</span><i>→</i><span>Finance<br/>AND Technical</span><i>→</i><span>Order</span><i>→</i><span>Supplier</span><i>→</i><span>Buyer</span></div><div class="grid"><article><h3>Conditional branch</h3><p>V1 requests above ₹25,000 require finance and technical review.</p></article><article><h3>ALL-required join</h3><p>Either review order is valid; one approval cannot authorize procurement.</p></article><article><h3>Terminal outcomes</h3><p>Rejected, completed and disputed requests accept no further actions.</p></article></div>`,
  ],
  [
    "05 / AUTHORITY & HISTORY",
    "Delegation can only narrow authority.",
    `<div class="flow"><span>Assigned principal</span><i>→</i><span>Delegate / hop 1</span><i>→</i><span>Subdelegate / hop 2</span></div><p>Same request and stage · subset of actions · no higher amount cap · no later expiry · no cycles.</p><div class="grid"><article><h3>Actor ≠ principal</h3><p>Both identities are retained and checked for manager/finance conflicts.</p></article><article><h3>Live eligibility</h3><p>Every ancestor is checked. Principal epochs prevent old grants reviving after role changes.</p></article><article><h3>Frozen context</h3><p>Requests retain policy/evidence versions; revisions require fresh approvals.</p></article></div>`,
  ],
  [
    "06 / PROVENANCE & EVIDENCE",
    "Reconstruct the decision, then check the bytes.",
    `<div class="grid"><article><h3>Agents</h3><p>Actual signer and effective principal.</p></article><article><h3>Activities</h3><p>Decisions and task transitions in ledger order.</p></article><article><h3>Entities</h3><p>Request/evidence versions, policy and authority grants.</p></article></div><p>Private bytes + random salt → SHA-256 commitment.<br/>ABI-encoded action context + prior head → Keccak action chain.</p><p class="note">Verifier checks historical authority, dependencies, state and links. Content is verified, mismatched or unavailable. Independent ledger access remains a trust requirement.</p>`,
  ],
  [
    "07 / WORKING DEMONSTRATION",
    "A signed request through buyer acceptance.",
    `<img class="screenshot" src="../evaluation/screenshots/workspace.png" alt="Working application and verified audit"/><div class="side"><p>1. Create quotation</p><p>2. Manager review</p><p>3. Finance + technical join</p><p>4. Order and fulfillment</p><p>5. Buyer acceptance</p><p>6. Auditor replay and export</p><small>Public local demo keys; synthetic data only.</small></div>`,
  ],
  [
    "08 / MEASURED EVALUATION",
    "Test failures as carefully as successes.",
    `<div class="numbers"><b>${bench.successful.toLocaleString()}<small>successful benchmark transactions</small></b><b>${bench.throughputOpsPerSecond.toFixed(1)}<small>local Hardhat operations/second</small></b><b>${network.validators.length}<small>actual QBFT validators</small></b></div><p>Browser: seven workflow events and all evidence/reason commitments verified. Contract/API tests cover authority, joins, revocation, versions, stale writes, login replay and evidence tampering.</p><p>Network: four online progresses → one offline progresses → two offline stalls → restart recovers.</p><p class="note">Local receipt timing includes simulation/signing/RPC. Signed SQLite baseline uses a different trust and deployment model. Raw CSV/JSON and exact test totals: evaluation/RESULTS.md.</p>`,
  ],
  [
    "09 / CONTRIBUTION & LIMITS",
    "Accountability requires context and governance.",
    `<div class="grid"><article><h3>Contribution</h3><p>A specified integration of bounded process execution, scoped authority, temporal context and provenance, with reproducible evaluation.</p></article><article><h3>Honest limits</h3><p>Hashes do not prove truth or delivery. Files can become unavailable. A single host does not provide independent organizational control.</p></article><article><h3>When to use it</h3><p>Shared execution is useful when organizations need joint governance. A signed central log is simpler when one trusted owner suffices.</p></article></div><p class="closing">Explain who acted, under whose authority, using which evidence and policy.</p>`,
  ],
];
const html = `<!doctype html><html><head><meta charset="utf-8"><title>Tracework · Project presentation</title><style>*{box-sizing:border-box}body{margin:0;background:#e6eeeb;color:#173d39;font:22px 'Segoe UI',Arial,sans-serif}section{width:1280px;height:720px;padding:65px 75px;margin:24px auto;background:#f8faf5;position:relative;overflow:hidden;break-after:page}.eyebrow{font-size:13px;letter-spacing:3px;color:#7a9486;font-weight:600}h1{font-size:49px;line-height:1.16;letter-spacing:-1.7px;max-width:1000px;margin:27px 0 33px}p{line-height:1.65;color:#617b6b}.lead{font-size:29px;max-width:920px;line-height:1.6}.tags{display:flex;gap:16px;margin-top:55px}.tags span,.flow span{background:#e4eee2;border:1px solid #ccdaca;border-radius:7px;padding:17px 20px;color:#45694b}.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:24px;margin-top:45px}.grid article{padding:25px;background:white;border:1px solid #dce7d8;border-radius:8px}.grid h3{font-size:22px;margin:0 0 14px}.grid p{font-size:19px;margin:0}.note{font-size:17px;color:#8a9b86;margin-top:35px;max-width:1100px}.numbers{display:flex;justify-content:space-between;margin:30px 0 42px}.numbers b{font-size:61px;font-weight:600}.numbers small{display:block;font-size:16px;color:#81977c;font-weight:400;letter-spacing:0;margin-top:10px}.flow{display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:18px;margin:35px 0}.flow i{font-style:normal;color:#8aa17f}.architecture{display:block;width:1090px;height:480px;object-fit:contain;margin:-25px auto 0}.screenshot{height:460px;width:730px;object-fit:cover;object-position:top;border:1px solid #d1ded0;float:left;margin-right:35px}.side{font-size:18px}.side p{margin:0 0 18px}.side small{font-size:13px;color:#94a18c}.closing{font-size:26px;font-weight:600;color:#4a7150;margin-top:40px}footer{position:absolute;bottom:27px;left:75px;right:75px;display:flex;justify-content:space-between;font-size:11px;letter-spacing:2px;color:#a1b09a;border-top:1px solid #dce5d8;padding-top:18px}@page{size:1280px 720px;margin:0}@media print{body{background:white}section{margin:0}section:last-child{break-after:auto}}@media screen and (max-width:1300px){section{margin:20px 0;transform-origin:top left}} </style></head><body>${slides.map(([label, title, body], i) => `<section><div class="eyebrow">${escape(label)}</div><h1>${escape(title)}</h1>${body}<footer><span>TRACEWORK / WORKFLOW PROVENANCE LAB</span><span>${String(i + 1).padStart(2, "0")} / 10</span></footer></section>`).join("")}<script>let index=0;addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='PageDown')index=Math.min(9,index+1);if(e.key==='ArrowLeft'||e.key==='PageUp')index=Math.max(0,index-1);document.querySelectorAll('section')[index].scrollIntoView({behavior:'smooth'});});</script></body></html>`;
writeFileSync("docs/slides.html", html);
console.log("Built ten-slide presentation.");
