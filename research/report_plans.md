## 8. Review preparation

The initial two-day preparation request is retained as a reusable preparation sequence, not an assertion that an October 17 meeting is still upcoming. Use the actual academic deadline.

| Window | Activity | Review artifact |
|---|---|---|
| First session | Read P9 for architecture, P1/P2 for process constraints, P3 for event history | Explain why a workflow engine is more than an approval log. |
| Second session | Study P5 delegation, P7 policy constraints and P10 provenance | Map each technique to an implemented module; disclose adjacent domains and access limits. |
| Third session | Inspect all ten reviews and the 41-column matrix | Consistent nine-research/one-review selection and DOI references. |
| Fourth session | Walk through a high-value request and two-hop delegation | Six-module diagram, workflow branch, authority lineage and join. |
| Fifth session | Run tests and inspect raw measured results | Honest distinction between source findings, design, and reproduced project results. |
| Final session | Rehearse the script, questions and live demo | Backup screenshots, startup instructions and known limitations. |

## 9. Implementation completion gates

No headcount or individual-hours assumption is imposed. Completion depends on reproducible evidence.

| Gate | Deliverable | Verification |
|---|---|---|
| Specification | Finite stages, policy masks, actor conflicts, two-hop authority and hash formats | Contract, architecture, design specification. |
| Engine | Conditional/parallel joins, rejection, order, fulfillment, acceptance/dispute | Meaningful direct-contract positive and negative tests. |
| Authority | Narrowed grants, ancestry revocation, epochs and immutable request versions | Delegation, conflict, role and version tests. |
| Application | Signed login and actions, document ACLs, UI, replay and graph | API tests and real-browser walkthrough. |
| Independent audit | Ledger/run validation, exported evidence checks and tamper detection | Standalone CLI with explicitly configured reader. |
| Evaluation | Raw transaction timings, baseline comparison and validator-outage observations | [Results](../evaluation/RESULTS.md), CSV/JSON artifacts and scripts. |
| Handoff | Startup, demo sequence, slides and limitations | Root README and documentation. |

## 10. Evaluation protocol

Correctness and integrity are primary outcomes. Pass counts and timing values belong to the measured results file, not to expected-outcome tables. Tests use synthetic identities, quotations and reasons; a document commitment does not validate the content's truth.

| Area | Required checks |
|---|---|
| Workflow | Low/high-value paths, both parallel orders, premature order rejection, duplicate stage, manager/parallel rejection, completed/disputed terminal states. |
| Identity/authority | Unassigned caller, requester conflict, wrong organization, unique enrollment, actor/principal conflicts through delegation. |
| Delegation | Two-hop success; scope/action/cap/expiry widening, third hop/cycle rejected; parent revocation; expiry; role-epoch invalidation. |
| History | V1 preserved after V2; replacement evidence starts fresh approvals; old decisions survive later authority revocation. |
| Integrity | Projection deletion/reordering/modification; exact-byte evidence change and unavailability; sequence/head/state matching; chain/run reset. |
| API | SIWE signature, nonce replay/expiry/origin checks; unauthorized document reads; revoked sessions; upload bounds; auditor export. |
| Browser | Real sign-in, create request, decisions across actors, parallel join, fulfillment, acceptance and audit inspection. |
| Performance | Local receipt latency, throughput and gas by operation/workload/concurrency; replay cost and evidence-size hashing. |
| Network | Four validators operating; one offline; two offline; recovery; actual block/receipt observations. |

The centralized baseline should match the finite workflow rules, signed actor decisions and hash-linked append-only history without a second UI. Report precisely which operation subset is timed; do not call a microbenchmark a full enterprise performance comparison. Use retained signatures and an external head/checkpoint when comparing tamper evidence. Describe governance differences separately from speed.

Report median and p95, sample count, concurrency, wall duration, success/failure count, compiler/runtime/network configuration and raw artifacts. Development automining and multiple validators on one host limit generalization. An outage experiment measures availability for this configuration, not proof of arbitrary Byzantine resilience. No estimated values may be presented as measured results.

## 11. Review-ready material

### One-page proposal

**Title:** Policy-Driven Enterprise Workflow Accountability and Decision Provenance on a Permissioned Blockchain.

**Problem:** An enterprise outcome is difficult to audit when approval state, authority changes, supporting documents and policy context are spread across mutable applications. A chronological log alone may omit the reasons and authority behind a decision.

**Aim:** Implement a bounded workflow interpreter that enforces task dependencies and scoped authority while preserving a verifiable explanation of each recorded decision.

**Objectives:** enforce sequential, conditional and parallel tasks; support attenuated two-hop delegation; prevent requester and actor/principal conflicts; freeze policy/evidence versions; construct typed provenance; verify historical execution and document commitments; evaluate correctness, integrity, overhead and validator availability.

**Method:** Solidity contracts execute deterministic rules on Hardhat or a Besu QBFT network. A browser wallet signs each action. An Express application stores private evidence and salts, with SQLite metadata and a rebuildable projection. A separate event interpreter reconstructs workflow and authority history. Procurement supplies the case study; no payment system is included.

**Literature basis:** ten verified journal records, nine original studies and one survey. P1/P2/P3 support workflow/log concepts, P5 delegated capability ideas, P6/P8 evidence integrity, P7 authorization constraints, P9 hybrid architecture, P10 typed provenance. P4 remains abstract-only. Adjacent-domain methods are adaptations, not direct procurement validation.

**Expected contribution:** a specified integration and experimental evaluation of established mechanisms. The project does not claim a new consensus protocol, complete BPMN execution or automatic proof that documents and deliveries are truthful.

**Deliverables:** working portal/contracts/API, six-module architecture, revised literature matrix/analyses/BibTeX, tests, standalone audit verifier, reproducible raw measurements, network configuration, report, demo and presentation materials.

### Ten-slide presentation outline

1. Problem: approval state alone cannot explain a decision.
2. Research findings: compare ten papers and disclose access limits.
3. Selected contribution: process constraints + authority + history + provenance.
4. Six-module system architecture.
5. Workflow: manager, conditional parallel join, procurement, supplier, buyer.
6. Delegation: actor versus principal, two-hop attenuation and revocation.
7. Data and provenance: private bytes, commitments, policy versions, typed links.
8. Demonstration: one successful high-value request and one rejected attempt.
9. Evaluation: actual test counts, raw timing results and validator observations.
10. Limits, centralized alternative, governance and future work.

Use [slides.html](../docs/slides.html) for a browser presentation and PDF export.

### Approximately three-minute explanation

Our project asks a stronger question than whether a purchase request was approved: who made each decision, whose authority they used, what evidence they considered, and which policy and earlier decisions allowed it.

We reviewed ten recent journal papers. Workflow studies show how contracts and event logs can represent business processes. Delegation research supplies scoped authority ideas. The revised policy paper adds authorization constraints and separation of duties; the provenance paper adds agents, activities and entities. We reuse these established concepts rather than claiming that blockchain creates accountability automatically.

The system has six modules: the portal, workflow management, policy and delegation, the blockchain ledger, evidence management, and provenance and audit. Workflow and policy enforcement execute in the contract. The portal signs actions and the API controls access to private documents.

In our example, a manager reviews every request. A higher-value request additionally needs both finance and technical approval. Those decisions may arrive in either order, but procurement cannot issue an order until both succeed. The supplier then declares fulfillment and the buyer accepts or disputes it.

A reviewer can delegate authority for one request and one stage, with a cap, expiry and action restrictions. A subdelegate can only narrow that authority. We check actor and principal conflicts, all delegation ancestors and current role epochs. A request retains its original policy and quotation version even after a new policy is published.

Every decision creates a linked ledger record. Private files and stated reasons remain off-chain, with salted byte commitments. The audit interpreter replays policy, authority and dependencies and builds a graph connecting actors, decisions and evidence. It distinguishes changed documents from unavailable documents. An independent reader is needed if we want to remove reliance on the application operator's RPC service.

Our evaluation focuses on failed actions as well as successful ones: premature ordering, conflicting reviewers, expired or revoked grants, stale transactions and tampered audit data. We report measured results separately from literature findings. Hashes cannot prove a document truthful or a delivery real, and a single-host network does not demonstrate independently governed organizations.

### Likely faculty questions

| Question | Defensible answer |
|---|---|
| Why blockchain? | Joint execution/history under multiple validator operators; a signed centralized log is preferable when one trusted owner suffices. |
| What makes this substantial? | Conditional/parallel semantics, scoped authority lineage, temporal policy context and independently checkable provenance. |
| What is new? | The specified integration and evaluation; no unverified scientific novelty claim. |
| Is the parallel join proved by P2? | No. P2 excludes parallel gateways; we specify and test our own ALL join. |
| Why replace two papers? | The expanded scope needs policy constraints and typed provenance more directly than specialized log indexes and a broad audit survey. |
| Does P7 run our policy engine? | No. Its medical authorization model and off-chain policy evaluation differ from our bounded on-chain rules. |
| Can a delegate become more powerful? | Contract attenuation rejects wider scope, actions, cap or expiry; ancestry is checked on use. |
| What happens after role removal? | New actions lose eligibility; epochs invalidate older principal grants; valid past decisions retain their historical context. |
| Can the evidence be deleted? | Yes. Verification reports unavailability; backups and retention are required. |
| Does a hash prove a delivery happened? | No. It verifies supplied bytes relative to a commitment; delivery remains a signed claim. |
| Can the API forge approvals? | It lacks users' production keys. Contracts check signed transaction senders; demo keys are explicitly public fixtures. |
| Can the whole log be rewritten? | An independent ledger reader/checkpoint is needed to detect a completely substituted operator-controlled history. |
| Why not a graph database? | The graph is a logical model; SQLite and event replay suffice for this bounded workload. |
| What does one-validator failure show? | Observed availability under the configured four-validator network, not a general Byzantine-security proof. |
| Is this production ready? | No. Key management, independent governance, hardening, retention, external review and broader testing remain deployment responsibilities. |

### Reading order

P9 architecture → P1/P2 workflow → P3 event extraction → P5 delegation → P7 authorization constraints → P10 provenance model → P6/P8 evidence → P4 abstract and access caveat. The matrix and source-specific reviews preserve what was actually verified.

## 12. Verified journal references
