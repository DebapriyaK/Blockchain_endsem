"""Synchronize the selected papers and current implemented design; retain original archives."""
from pathlib import Path
R=Path(__file__).resolve().parents[1]/'research'
p=R/'build_package.py'
s=p.read_text(encoding='utf-8')
s=s.replace('"P7": "Abstract/preview only; paywalled"','"P7": "Full text: publisher PDF"')
s=s.replace("return f\"{p['journal']} {p['volume']}{number}{article}, {p['pages'].replace('--', '–')} ({p['year']})\"", "pages = f\", {p['pages'].replace('--', '–')}\" if p['pages'] else ''\n    return f\"{p['journal']} {p['volume']}{number}{article}{pages} ({p['year']})\"")
s=s.replace('    "verification_note", "verified_date",','    "verification_note", "verified_date",\n    "parallel_join_semantics", "separation_of_duties", "delegation_depth_revocation",\n    "policy_versioning", "provenance_graph_model", "historical_authority_replay",')
s=s.replace('        row["verified_date"] = "2026-10-15"','        row["pages_or_article"] = p["pages"] or p.get("article_number", "")\n        row["verified_date"] = "2026-10-15"')
s=s.replace('    entry.append(f"  pages = {{{p[\'pages\']}}},")','    if p["pages"]:\n        entry.append(f"  pages = {{{p[\'pages\']}}},")')
s=s.replace('== 8\nassert sum(p["type"] == "Survey/review" for p in papers) == 2','== 9\nassert sum(p["type"] == "Survey/review" for p in papers) == 1')
s=s.replace('35-column CSV','41-column CSV').replace('8 research + 2 reviews','9 research + 1 review')
a=s.index('review_materials = "# Review materials')
b=s.index('\nreview_materials +=',a)
s=s[:a]+'review_materials = "# Review materials\\n\\nRevised 27 October 2026. Current scope and selected papers; measured implementation results are in [../evaluation/RESULTS.md](../evaluation/RESULTS.md).\\n\\n"'+s[b:]
needle='reviews = "## 3. Individual paper analyses\\n\\n"'
extra='''matrix += "### 2.7 Coverage of the expanded project mechanisms\\n\\n"
matrix += table(["Ref", "Parallel join", "Separation of duties", "Delegation/revocation", "Policy versions", "Provenance model", "Historical authority replay"], [[ref(p), *[p[k] for k in ["parallel_join_semantics", "separation_of_duties", "delegation_depth_revocation", "policy_versioning", "provenance_graph_model", "historical_authority_replay"]]] for p in papers])

'''
if '### 2.7 Coverage' not in s:s=s.replace(needle,extra+needle)
p.write_text(s,encoding='utf-8')

p=R/'report_opening.md';s=p.read_text(encoding='utf-8');tail=s[s.index('## 1. Field orientation'):]
tail=tail.replace('eight original research articles and two surveys/reviews','nine original research articles and one survey/review')
tail=tail.replace('delegation, evidence-custody, log-search, and integrity-verification techniques; P9–P10 provide architecture/audit context','delegation, evidence-custody, authorization-policy, and integrity-verification techniques; P9 provides architecture context and P10 provides provenance modeling')
tail=tail.replace('P4 is abstract-only; P7 adds limited preview excerpts but remains in the abstract-only category.','P4 is abstract-only. Replacement P7 and P10 were reviewed in publisher full text, including relevant methods and limitations.')
p.write_text('''# Policy-Driven Enterprise Workflow Accountability and Decision Provenance on a Permissioned Blockchain

Initial source search: **15 October 2026**. Design and implementation revision: **27 October 2026**. This is a structured survey and practical academic project report. Measured results and exact runtime versions are maintained in [evaluation results](../evaluation/RESULTS.md).

## Executive recommendation

The selected project is a bounded workflow engine demonstrated through enterprise procurement. It enforces sequential dependencies, amount-based conditional branches and a finance-and-technical ALL-required join. It records who acted, whose authority they used, which immutable policy and evidence versions applied, and which preceding decisions permitted the action.

The six presentation modules are **User Portal, Workflow Management, Policy and Delegation, Blockchain Ledger, Evidence Management, and Provenance and Audit**. Workflow and policy guards execute in Solidity; the portal and API coordinate signed actions and private document access. [Simplified diagram](architecture.md).

The implemented stack is Node 24, JavaScript ESM, Solidity 0.8.30 compiled for the Berlin EVM, Hardhat 3, viem, Express 5, React/Vite and Node's built-in SQLite. JavaScript ESM replaces the initially proposed TypeScript stack; runtime validation and contract/API/browser tests cover the implemented interfaces. SQLite is experimental in the installed Node 24.11.1 release. A four-validator Besu QBFT configuration supplies the permissioned-network target; measured network status belongs in the results, not in literature findings.

The final selected literature contains **nine original journal research papers and one survey**. P7 now covers authorization constraints, separation of duties and policy integrity; P10 now covers PROV-inspired workflow provenance. The original specialized log-index paper and broad audit survey are retained as supplementary records, with the earlier package archived. P4 remains abstract-only. No paper is described as proving our exact implementation, parallel join or historical authority replay.

The contribution is an integration and evaluation of established methods: process constraints, attenuated delegated authority, temporal authorization, provenance relationships and shared ledger execution. It is conceptually substantial without claiming a novel consensus protocol or full BPMN compiler. Schedule and staffing are not assumed.

Key limits: enrollment binds people to keys; ledger consensus does not prove documents truthful or goods delivered; private files require retention and backups; validators can read public metadata. A centralized signed log remains a credible alternative when one administrator is trusted. Independently controlled validator operators are required for organizational decentralization; processes on one host do not establish that trust separation.

'''+tail,encoding='utf-8')

(R/'report_design.md').write_text('''## 4. Synthesis and implications

P1 and P2 motivate guarded process execution; P3 and P4 motivate inspectable business-event histories. P2's reviewed model excludes parallel gateways, and P4's detailed methods remain inaccessible. Their results cannot validate the proposed parallel join. P5 informs delegated capabilities, while P6 and P8 distinguish evidence integrity from storage availability. P7 adds verified policy constraints and a separation-of-duties example. P9 gives hybrid architecture context. P10 adds agents, activities and entities as provenance categories and discusses graph and relational storage alternatives. See the DOI-linked matrix and analyses above.

P7 evaluates authorization in body-area networks, using timed colored Petri nets and off-chain policy evaluation with blockchain-anchored integrity. Our implementation evaluates a smaller procurement rule vocabulary on-chain; it does not reproduce the medical model or formal analysis. P10's provenance-generation method assumes sequential tools. Our parallel procurement dependencies and immutable decision corrections are specified and tested separately. An uncovered comparison cell is not proof of an unexplored scientific research gap.

The chosen adaptation joins these mechanisms in one bounded system: an immutable policy version selects the workflow branch; assigned or delegated identities make decisions; each decision commits to its context; a separate interpreter reconstructs historical authority and dependencies. Existing approaches support the ingredients, not a novelty claim for every combination.

## 5. Scope options and selected project

| Option | Capabilities | Assessment |
|---|---|---|
| Simple approval logger | One reviewer and a chronological list | Understandable baseline, insufficient conceptual depth for the requested scope. |
| Selected bounded interpreter | Sequential/conditional/parallel tasks; role and actor/principal conflicts; two-hop attenuation; versioned policy; typed provenance; replay | Substantial, coherent, testable academic implementation. |
| Full enterprise platform | Arbitrary BPMN, loops, policy scripting, integrations, contract upgrades | Excluded to keep semantics and evaluation defensible. |

### Workflow semantics

V1 requires manager review for every request. Requests above the illustrative ₹25,000 threshold additionally require both finance and technical approval, in either ledger order. The required extra-review mask is immutable per policy version. Later policy versions can alter threshold and review mask; they cannot rewrite earlier requests.

```mermaid
flowchart TD
 S[Submitted evidence version] --> M[Manager review]
 M -->|Reject| R[Rejected]
 M -->|Approve| B{High value?}
 B -->|No| A[Authorized]
 B -->|Yes| F[Finance review]
 B -->|Yes| T[Technical review]
 F --> J[ALL-required join]
 T --> J
 F -->|Reject| R
 T -->|Reject| R
 J --> A
 A --> O[Procurement issues order]
 O --> D[Supplier declares fulfillment]
 D --> C[Buyer accepts: completed]
 D --> X[Buyer disputes]
```

Rejected, completed and disputed are terminal. Ordering requires every selected review. Duplicate stage decisions cannot overwrite earlier decisions. A quotation change creates a linked new request version and starts fresh approvals. The previous history is retained. Fulfillment and acceptance are signed organizational claims, not proof of physical delivery. Dispute resolution is outside scope.

### Authorization and delegation

Each enrolled wallet has a unique person commitment, organization, role bitmask and epoch. Trusted administration must verify actual identity; one person must not be enrolled under multiple invented identities. Review assignments belong to the buyer organization; fulfillment belongs to the supplier organization. Current role eligibility is required when acting.

The requester cannot approve. Manager and finance approval cannot be satisfied by a conflicting actual actor or effective principal, including via delegation. Delegation is limited to review stages, one request, selected approve/reject actions, amount cap and expiry. A child cannot widen any parent limit. Maximum depth is two; cycles and requester grants are rejected. Every ancestor must remain active. Principal epoch changes prevent old grants from reviving after role removal and re-addition. Revocation blocks future use and leaves earlier valid decisions historically interpretable.

### Safety invariants

1. A task executes only when its selected predecessors are satisfied.
2. No single parallel approval satisfies an ALL-required join.
3. Terminal requests accept no further actions.
4. Actor and effective principal obey assignment, role, organization and conflict constraints.
5. Every exercised delegation remains within every ancestor's authority.
6. A request's policy and submitted evidence are immutable; revisions start fresh decisions.
7. Sequence/head and unique operation IDs make duplicates, omissions and stale writes detectable.
8. Replayed successful ledger history matches committed request state.

Tests exercise these properties; this is not a mathematical proof or a formal-verification result.

## 6. Honest blockchain justification and threat model

The motivating trust problem is shared accountability among buyer, supplier and auditor organizations without granting one application database operator sole control over history. A permissioned ledger distributes ordering and validation, while contracts enforce deterministic process and authority guards. Hashes make supplied byte changes detectable relative to a commitment; they do not establish truth, completeness or document availability.

A centralized database with signed append-only entries is a credible alternative. It is simpler to operate and can provide strong evidence when actors retain signatures and an independent checkpoint exists. Blockchain is justified only if organizations need jointly governed execution and accept validator governance costs. A local development node is an execution test; a four-process network on one host is a consensus demonstration, not independent organizational administration.

| Threat | Implemented response | Residual limit |
|---|---|---|
| Unauthorized action or bypassed interface | Contract checks assignment, roles, live grants and state | Trusted enrollment, key custody and administrator governance remain necessary. |
| Delegate exceeds authority | Scope, action, cap, expiry, ancestry and two-hop checks | Stolen valid keys can exercise their current authority. |
| Evidence changed or removed | Salted exact-byte SHA-256 commitment; mismatch/unavailable distinction | Retention and availability remain off-chain duties. |
| Projection omitted or modified | Replay expected contract/run events; sequence, head and state comparison | Independent ledger access or a separately trusted checkpoint is required. |
| Duplicate/stale transaction | Unique operation IDs and expected sequence | Users must refresh and explicitly sign again after a conflict. |
| Policy changed after approval | Immutable policy version plus historical role/grant events | Later eligibility changes still govern new actions. |
| Compromised central storage operator | No silent rewrite of committed history | An operator can deny access and may control a non-independent RPC endpoint. |
| Validator outage | Four-validator QBFT experiment | Outage tests do not prove arbitrary Byzantine resilience. |

Public ledger metadata, addresses and commitments are visible to network participants. Confidential text and files remain off-chain. SIWE authenticates key control, not organizational identity. There are no payments, tokens, public-chain fees, IPFS, AI, arbitrary workflow code or upgradeable contracts.

## 7. Architecture and tooling

```mermaid
flowchart LR
 U[1. User Portal] --> W[2. Workflow Management]
 P[3. Policy and Delegation] --> W
 W --> L[4. Blockchain Ledger]
 U --> E[5. Evidence Management]
 L --> A[6. Provenance and Audit]
 E --> A
```

These are functional modules: workflow and policy enforcement are Solidity functions executed on the ledger. The API does not replace contract authorization. [SVG](architecture.svg), [PNG](architecture.png), [module explanation](architecture.md).

| Module | Files / responsibilities |
|---|---|
| User portal | React browser UI; user-controlled signing, request creation, task actions, grants, timeline and integrity inspection. Public local demo signers are explicitly labeled. |
| Workflow management | Solidity finite stages; immutable policy-selected branch; parallel mask/join; terminal-state, duplicate and sequence guards. |
| Policy and delegation | Solidity membership/epochs, assignments, actor/principal conflicts, immutable policies, two-hop grant ancestry and revocation. |
| Blockchain ledger | Hardhat development chain or Besu QBFT; atomic state changes and ordered Action/registry events. |
| Evidence management | Express authenticated API; SQLite metadata/sessions; private files outside static root; 2 MiB upload bound and restricted content types. |
| Provenance and audit | Event interpreter, typed graph, commitment checks, request state/head comparison, standalone bundle verifier with separately configured RPC. |

### Data placement and commitments

On-chain: enrollment/role epochs, policy versions, immutable request amount and assignments, evidence commitments, grants/revocations, state, sequence/head and signed action context. Off-chain: exact document/reason bytes, random 32-byte salts, filenames, sessions and a replaceable SQLite projection. Back up both evidence files and metadata/salts together.

The evidence commitment is **SHA-256(salt || exact bytes)**. Text normalization is not performed. The action head is Ethereum **Keccak-256 of ABI-encoded** request ID, sequence, prior head, operation ID, task kind, actor, principal, grant ID, role epoch, timestamp and payload digest. SHA3-256 and Ethereum Keccak-256 are not interchangeable. The initial head is zero. The contract updates state and emits the corresponding event in the same successful transaction.

The audit graph contains agent nodes, action activities and entity nodes for requests, evidence, policies and grants. Typed edges identify actor, effective principal, evidence, recorded reason, policy, authority, revision, prior action and workflow dependency. This is PROV-inspired; full [PROV-O](https://www.w3.org/TR/prov-o/) conformance is not claimed. SQLite can hold a derived graph without a separate graph database.

### Runtime choices and verification sources

The installed dependency versions are pinned in package-lock.json. Solidity 0.8.30 is deliberately pinned; Berlin-targeted bytecode avoids newer opcodes when deployed on the configured private chain. This replaces the earlier uninstalled 0.8.37 proposal. Hardhat and Besu execute the same artifact. Node's SQLite avoids native driver compilation but is experimental in Node 24.11.1. JavaScript ESM is the delivered application language.

Official references: [Hardhat Node support](https://hardhat.org/docs/reference/nodejs-support), [Hardhat configuration](https://hardhat.org/docs/reference/configuration), [Vite guide](https://vite.dev/guide/), [Express 5](https://expressjs.com/en/5x/api.html), [Node SQLite](https://nodejs.org/docs/latest-v24.x/api/sqlite.html), [viem SIWE](https://viem.sh/docs/siwe/actions/verifySiweMessage), [EIP-4361](https://eips.ethereum.org/EIPS/eip-4361), [Besu QBFT tutorial](https://docs.besu-eth.org/private-networks/tutorials/qbft), [Besu local permissioning](https://docs.besu-eth.org/private-networks/how-to/use-local-permissioning), [Besu 26.10.1 release](https://github.com/besu-eth/besu/releases/tag/26.10.1).

The development setup binds services to loopback. Besu's Linux Docker containers run through Docker Desktop's Linux engine here. Demo genesis balances, validator keys and signers are public local fixtures. Production deployment requires independent operators, private keys, consistent allowlists, restricted RPC access, HTTPS and a reviewed governance process.
''',encoding='utf-8')

(R/'report_plans.md').write_text('''## 8. Review preparation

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
''',encoding='utf-8')

p=R/'scope_revision.md';s=p.read_text(encoding='utf-8');first=s.index('## Recommended title');s='# Current project scope\n\nRevised and implemented 27 October 2026. This document specifies the bounded design. See the root README for startup and evaluation/RESULTS.md for actual completion evidence. The main report now incorporates this scope.\n\n'+s[first:];s=s.replace('**current scope recommendation**','**current scope**').replace('The original report remains the literature review and simpler baseline design; its one-reviewer scope, local-node-only target and effort estimate are superseded here. No application implementation has started.','The report and implementation use this scope.');p.write_text(s,encoding='utf-8')

(R/'literature_alignment.md').write_text('''# Literature aligned with the implemented workflow

Revision completed 27 October 2026; source verification notes retained from 15 October. The main JSON, report, CSV and BibTeX use the new ten-paper selection: **nine original research articles and one review**. Original records and outputs are retained in archive/before_paper_revision/ and supplementary_papers.json.

| Module / mechanism | Selected evidence | Adaptation / limit |
|---|---|---|
| Workflow dependencies | P1, P2 | P2 excludes parallel gateways; our ALL join is independently specified/tested. |
| Event history | P3, P4 | P4 remains abstract-only. |
| Delegated authority | P5 | Two-hop scope attenuation, ancestry revocation and actor/principal conflicts are our bounded adaptation. |
| Policy and separation of duties | New P7: Abdunabi, Amin and Basnet (2026), DOI [10.1007/s10207-026-01300-7](https://doi.org/10.1007/s10207-026-01300-7) | Full publisher PDF reviewed. Healthcare STABAC/TCPN constraints and anchored policy integrity; its authorization is evaluated off-chain. It does not prove our immutable per-request replay. Large-scale cost estimates are extrapolated, not full deployments. |
| Evidence integrity | P6, P8 | Commitment/membership does not establish availability or content truth. |
| Hybrid architecture | P9 | One retained survey; private networks still expose public metadata to members. |
| Typed provenance | New P10: Kleinsteuber et al. (2024), DOI [10.1007/s13222-023-00463-0](https://doi.org/10.1007/s13222-023-00463-0) | Full publisher text reviewed. PROV-based workflow representation and relational/graph alternatives; generation assumes sequential tools. No automatic validation of our parallel approvals or enterprise authority. |
| Historical policy/authority replay | Specified implementation mechanism | The sources support ingredients; no claim they prove this exact system. |

Original P7 (Li et al., Computer Networks, DOI 10.1016/j.comnet.2024.110683) is supplementary S1. Original P10 (Wu, Wang and Xu, Frontiers in Blockchain, DOI 10.3389/fbloc.2026.1821246) is supplementary S2. Their findings have not been rewritten to resemble the replacement papers.

The expanded matrix adds six explicit fields: parallel joins, separation of duties, delegation depth/revocation, policy versions, provenance graph model and historical authority replay. Unverified cells remain labeled. W3C PROV-O and current Besu documentation are supplementary standards/platform sources, not journal papers counted toward the ten.
''',encoding='utf-8')

p=R/'search_log.md';s=p.read_text(encoding='utf-8');p.write_text('''> **Completed revision, 27 October 2026:** The historical log below records the initial selection. The current set replaces original P7/P10 with the policy/provenance journal articles in literature_alignment.md. Both replacement full texts were inspected on 15 October. Current artifacts contain nine original studies and one review; only P4 remains abstract-only. Prior outputs are archived. No new database-wide search on 27 October is claimed.

'''+s if not s.startswith('> **Completed revision') else s,encoding='utf-8')
print('Research sources synchronized; run build_package.py to regenerate outputs.')
