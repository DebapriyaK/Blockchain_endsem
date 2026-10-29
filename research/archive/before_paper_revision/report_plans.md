## 8. Preparation during the next 48 hours

Assume the meeting is around **17 October 2026**; confirm the actual slot separately. Allocate approximately **12–15 focused hours**, with breaks and normal sleep. This preparation plan is separate from the 96-hour implementation estimate.

| Elapsed window | Focused effort | Action | Material to show |
|---|---|---|---|
| Hours 0–6 | 2 h | Read this recommendation, P9’s architecture, and P3’s event-log design; understand the access labels | Explain workflow state, commitment, and provenance in plain language. |
| Hours 6–14 | 3 h | Read P1’s model/cases, P2’s specification checks, P5’s delegation design; skim P6/P8 evidence concepts | Annotated notes connecting each selected design to a paper. |
| Hours 14–24 | 2 h | Review all ten entries, particularly P4/P7’s evidence limits and P10’s cautious audit context | Comparison CSV and consistent references; no claim of having personally read inaccessible full texts. |
| Hours 24–34 | 2 h | Turn the proposal and architecture into the ten-slide outline; draw one request/authority timeline | Proposal, workflow diagram, data table, architecture. |
| Hours 34–42 | 2 h | Walk through approval/delegation, rejection, expired grant, and changed evidence on paper | Labeled illustrative timeline and expected test outcomes, explicitly not implementation results. |
| Hours 42–48 | 1–3 h | Practice the script and faculty questions; check citations and export slides/PDF | Final presentation and reading notes. Optional environment version check only if time remains. |

Do not rush into installing every platform, building the whole application, or fabricating a performance table. At the meeting, state current progress accurately: **literature surveyed and scope/design/evaluation finalized; implementation has not started**. If institutional access is available, obtain P4/P7 afterward to strengthen their reviews; the present package already discloses the limitation.

## 9. Implementation after the review

**Assumption:** one beginner working 12 hours/week for eight weeks, about **96 hours** total. Weeks 1–6 establish the MVP, week 7 evaluates it, and week 8 provides documentation and recovery margin. Preserve the sequence of dependencies rather than treating all parts as parallel tasks.

| Phase | Time | Depends on | Concrete completion gate |
|---|---|---|---|
| 1. Learn and verify setup | Week 1, 12 h | Approved bounded scope | Record versions; sample contract compiles/deploys; one signed action/event can be read; SQLite driver opens a database. No application claim until this works. |
| 2. Core workflow contract | Week 2, 12 h | Phase 1 | Enrollment, immutable submission, approval/rejection, completion assignment and completion; guards and meaningful negative tests pass. |
| 3. Delegation and provenance contract | Week 3, 12 h | Phase 2 | Scope/action/cap/expiry/revocation/principal-epoch checks; operation IDs, sequences, commitment links and authority events pass tests. |
| 4. API, storage and replay | Week 4, 12 h | Stable contract ABI | SIWE sessions, staged uploads, retained byte commitments, authorized content reads and receipt-based projection; crash-after-commit replay works. |
| 5. Interface | Week 5, 12 h | Contract and API behavior | Request form, reviewer queue, delegation controls, assigned completion, auditor timeline; pending/reverted/verified/unavailable states visible. |
| 6. Integration and usable MVP | Week 6, 12 h | Phases 3–5 | Complete six-account walkthrough; rejection branch; role removal; tampered/missing evidence; fresh-run seed and chain-reset detection. |
| 7. Evaluation | Week 7, 12 h | Repeatable MVP | Execute declared scenarios, save raw receipts/timing CSV, summarize medians/p95/throughput and failure counts; document failures, not just successes. |
| 8. Documentation and margin | Week 8, 12 h | Evaluation records | Fresh start from README, final report/demo recording, data/keys hygiene, known limitations, reproducible archived artifacts. |

Definition of completion: another reviewer can start the documented local setup, load synthetic accounts/data, execute the approved/delegated/completed and rejected paths, reproduce every required negative scenario, verify evidence and event links, rebuild the projection, and inspect raw measured results. Completion does not require public hosting, distributed deployment, novel algorithms or a production security audit.

## 10. Evaluation protocol

Correctness and integrity are the primary outcomes. Performance measurements characterize this particular local implementation; they are not proof of enterprise scalability or independent-validator behavior. All expected results below are **test criteria**, not results already obtained.

| Scenario | Procedure | Measurement / pass criterion | What it establishes |
|---|---|---|---|
| Valid direct workflow | Submit → assigned manager approves and assigns → procurement completes | Three successful transitions, correct states/actors, linked commitments | End-to-end implementation works for the defined happy path. |
| Rejection | Submit → assigned manager rejects with recorded reason | Rejected terminal state; retained reason commitment verifies; completion then fails | Rejection is an auditable decision, not merely a UI status. |
| Unauthorized approval | Unassigned account calls contract directly, bypassing API/UI | Revert or rejected simulation, asserted error; state/sequence/head unchanged | Guards exist at the contract boundary. Also include a mined reverted call in automated tests. |
| Valid delegation | Assigned reviewer grants request-specific APPROVE authority; delegate approves | Grant and decision link; correct effective principal/epoch | Authority can be traced and used within scope. |
| Invalid delegation/use | Wrong request, REJECT under APPROVE-only mask, cap too low, requester as delegate, re-delegation | Each asserted failure leaves state/head unchanged | Scope/action/cap/separation rules are enforced. |
| Expiry and revocation | Advance test chain to expiry; revoke a live grant; remove/re-add principal role | Usage fails in each case; old role epoch never revives grant; boundary second tested | Time/revocation/role-lifecycle semantics match specification. |
| Invalid transition | Complete Submitted; decide Rejected; decide Completed | Reverts, no successful ActionEnvelope, no state change | The defined state machine is enforced. |
| Duplicate and race | Repeat request/op ID; submit competing decisions against same sequence | Exactly one decision commits; duplicates/stale calls fail without second event | Retry/race handling preserves one authoritative transition. |
| Modified evidence / reason | Flip one byte after commit; recompute with retained salt | Original matches, mutation mismatches | Detects post-commit byte changes relative to retained chain commitments. |
| Missing evidence | Remove a test copy from the application’s available storage | Unavailable status, never “verified” | Availability is distinct from integrity. |
| Provenance reconstruction | Rebuild timeline from chain and join retained content; compare with synthetic ground truth | 100% required fields/links on committed test actions; order and authority correct | The implemented schema supports the promised questions. |
| Projection tampering/recovery | Alter/drop/reorder a cached event; restart indexer after a committed transaction missed by API | Sequence/head discrepancy detected; replay restores projection; absent payload remains unavailable | Database convenience does not become unverified authority. |
| Authentication replay / wrong identity | Replay consumed SIWE nonce; wrong domain/chain; expired challenge; deactivated account reads | Session rejected or access denied with explicit reason | Login and off-chain read controls follow the stated prototype policy. |
| Chain reset | Start a separately identified deployment/run | Run mismatch detected; histories not silently merged | The local demonstration acknowledges resettable infrastructure. |

Build a small **synthetic ground-truth corpus of 20 requests**, including 10 direct approvals/completions, five delegated approvals/completions, and five rejections, with known actors, reasons and documents. Keep negative scenarios in independent fixtures so failed attempts do not distort the expected successful histories. The target of 100% reconstruction applies to the declared test corpus, not arbitrary production data or omitted human actions.

### Basic performance experiment

Use automated viem clients so human wallet confirmation time does not contaminate transaction-processing measurements. Also separately report one manual end-to-end interaction including the wallet, clearly labeled as a usability observation rather than a comparable benchmark.

1. Record CPU/RAM, OS, Node/npm, every package/compiler version, contract bytecode/source commit, optimizer/EVM settings, run ID, block gas limit and mining mode. Use the same laptop and a single stable setup throughout.
2. For standalone write tests, use ready **independent request instances**. Test submission, delegation, decision and completion separately, rather than issuing state-dependent operations concurrently on one request. Seed prerequisites before each timed run.
3. Warm up with 20 calls. For each operation at concurrency **1, 5 and 10**, measure **200 attempted calls**, repeated **three times**. Use a pool of test accounts and serialize nonces per account. Concurrency ten is a load condition, not ten organizations or validators.
4. Record monotonic `t_send` immediately before broadcast and `t_receipt` after a successful/reverted receipt. Report median, p95, minimum/maximum, successful count, reverted count, errors/timeouts, and gas used. Do not count RPC reads or simulations as committed transactions.
5. Define observed committed throughput as `successful receipts / (last measured receipt time − first measured broadcast time)`. Record offered concurrency and queueing; do not call the highest observed value maximum chain capacity. Use a declared timeout (for example 30 seconds) and disclose censored/failed samples.
6. Use default automining for the main result and label it prominently. If time permits, repeat a smaller run with a fixed one-second mining interval to show sensitivity; report it as a separate configuration. A single development node has neither network propagation among independent operators nor real distributed finality.
7. For timeline reads, generate **100, 1,000 and 5,000 synthetic events**, run 100 queries per size, and compare cached SQLite query latency with direct log reconstruction after a documented cache condition. These are implementation alternatives with different work, not evidence of stronger security or blockchain superiority.
8. For file verification, use **10 KB, 100 KB and 1 MB** synthetic files, 30 runs each. Measure content fetch and hash computation separately, noting cache state. Report failure/missing-content behavior as well as timing.

An optional conventional-database workflow baseline is valuable only if time remains and the same authorization/state rules and workload are implemented. Compare latency/cost and trust assumptions separately. A faster/slower localhost result cannot settle whether independent shared governance is desirable. No paper’s performance numbers are predictions for this implementation.

### Risks and simpler fallbacks

| Risk | Fallback | Scope consequence |
|---|---|---|
| Hardhat/Node/plugin mismatch | Use the official Hardhat 3 starter, supported Node 24, matching package versions and ESM; avoid mixed old tutorials | No new platform or public chain needed. |
| Native SQLite driver installation fails | Use Node 24’s built-in `node:sqlite` behind a tiny repository interface, pinning a patch that includes it | Official docs label the API release-candidate; disclose that stability limit. [Node 24 SQLite](https://nodejs.org/docs/latest-v24.x/api/sqlite.html). |
| Wallet/UI integration consumes too long | Keep contract tests and add a minimal browser form; demonstrate test-account signatures through a clearly labeled harness first | An intermediate milestone, not a claim of finished end-user authentication. |
| Delegation becomes too complex | Keep exactly one live grant per request, no onward delegation, fixed cap and maximum seven-day lifetime | This is already the chosen MVP simplification; do not drop delegation silently. |
| Event indexer misses confirmations | Poll/replay from last verified block on startup and before audit export | Less responsive UI, simpler correctness model. |
| Content lost or mismatched after restart | Back up exact bytes/salts and use run-specific manifests; show unavailable rather than reconstructing evidence from hashes | Integrity demonstration remains honest; retention limitation stays explicit. |
| Laptop resource pressure | One EVM node, small files, fewer browser tabs, shorter timed batches with disclosed workload changes | Do not substitute the Fabric network merely to solve load. |
| Deadline/learning overrun | Complete Option A as a separately documented reduced-scope fallback if the academic supervisor accepts the change | The original contract-enforced/delegation scope remains unfinished until requirements are revised explicitly. |
| Need stronger real enterprise trust/privacy | Treat independent nodes, CA/governance and private-data design as a subsequent project | A local role-restricted EVM app must not be relabeled a production consortium. |

## 11. Review-ready material

### 11.1 One-page proposal

**Title:** A Blockchain-Based Purchase Approval Prototype with Scoped Delegation and Verifiable Decision Provenance.

**Context and problem:** Enterprise purchase records can retain an outcome while making the decision path hard to inspect: the actor, authority, stated reason, supporting evidence, and preceding action may be fragmented or editable. Recent journal work already provides workflow contracts, process-event extraction, delegated authorization, and hybrid evidence-storage patterns. This project is an implementation and evaluation of selected patterns, not a novel blockchain algorithm.

**Aim:** Build a small auditable purchase-request prototype and evaluate whether it enforces the specified permissions/transitions and reconstructs committed decisions with verifiable supporting commitments.

**Objectives:** (1) implement submission, approval/rejection and completion; (2) reject unauthorized/self-approval and invalid transitions; (3) enforce one-request, one-level delegation with expiry/revocation; (4) link actor, authority, reason/evidence and predecessor for each action; (5) detect changed evidence and identify missing evidence; (6) measure local latency/throughput under a declared workload.

**Scope and actors:** Synthetic INR requests up to ₹50,000; requester, assigned manager, eligible delegate, procurement assignee, auditor, and enrollment administrator. Off-chain Draft → on-chain Submitted → Approved → Completed, or Submitted → Rejected. Approval atomically assigns the completion task. Submitted records are immutable; corrections create linked new requests.

**Design and tools:** One Solidity contract on a local Hardhat 3 EVM. Node 24/TypeScript, viem, Express 5, React/Vite, SQLite and private local files. Wallet signatures identify accounts; an administrator enrolls roles. Contracts enforce rules and commit action/evidence hashes; sensitive descriptions, reason text and documents remain off-chain. An event-derived timeline verifies retained bytes and historical authority references.

**Evaluation and deliverables:** A reproducible six-account demonstration; positive/negative contract and integration tests; tampered/missing-evidence cases; authority/order reconstruction; raw and summarized timing/throughput data. Deliver source/configuration, seed data, diagrams, setup guide, test evidence, final report and demo recording.

**Schedule and feasibility:** Eight weeks at 12 hours/week after the review, assuming an individual beginner and a normal laptop. No public-chain fees or paid infrastructure. The two-day review presents verified literature, finalized scope, architecture and evaluation plan, not completed software.

**Contribution and limits:** A documented, reproducible adaptation of established techniques with explicit authority/evidence links and adversarial test scenarios. The single-node demo does not establish independent consensus, evidence truth, real credential security, legal compliance or enterprise performance. A conventional signed/append-only database may be sufficient when one operator is accepted by all parties.

### 11.2 Suggested ten-slide outline

| Slide | Message | What to show / references |
|---|---|---|
| 1 | Problem and bounded aim | Purchase record versus reconstructable decision path; refined title. |
| 2 | Search and evidence quality | Date/window, eight research + two reviews, direct versus transferable work, access caveats. |
| 3 | What prior research already does | P1–P4: workflow dependencies, model checks, event reconstruction. |
| 4 | Techniques reused | P5 delegation; P6–P8 evidence/log verification; P9–P10 context. Compact matrix with citations. |
| 5 | Selected scope and contribution | Option B, one scenario, measurable objectives, explicit exclusions; no novelty claim. |
| 6 | Workflow and authority | State diagram; direct versus delegated approval; expiry/revocation. |
| 7 | Architecture and data | Component diagram; on-chain commitments versus private retained content; selected stack. |
| 8 | Illustrative provenance walkthrough | PR-001 submit → grant → approve → complete; reason, evidence and authority links. Label “proposed behavior.” |
| 9 | Evaluation and limitations | Negative tests, changed/missing evidence, reconstruction and stated timing workload; single-node trust limitation. |
| 10 | Progress and completion plan | Research/design complete, application not started; eight-week gates, risks and next step. |

Use brief author-year citations on each relevant slide and place the complete ten references in presentation notes or an appendix. Avoid a crowded slide containing the entire CSV.

### 11.3 Two-minute practice explanation

Approximately 240 words; practice at about 120 words per minute.

> My project is a purchase approval prototype that records who acted, under what authority, with what stated reason and evidence, and in what order.
>
> I reviewed ten recent journal papers covering blockchain workflows, process logs, delegated access, and audit evidence. Eight are original research and two are reviews. These techniques already exist, so I am not claiming a new blockchain algorithm. My contribution is a focused, reproducible implementation and evaluation.
>
> A requester submits a synthetic purchase request. The assigned manager approves or rejects it with a reason. The manager can delegate a specific decision on that request to another eligible person, with an expiry and an amount cap. Approval assigns a procurement task, and completion requires supporting evidence.
>
> A Solidity contract checks permissions, delegation, and valid state changes. It records action metadata and commitments. Reasons and documents remain in local storage. An auditor sees the ordered history, follows delegated authority back to its grant, and checks whether retained evidence matches the committed bytes.
>
> I recommend a local Hardhat network with a small Node, React, and SQLite application. I will test valid paths, unauthorized actions, expired or revoked delegation, invalid transitions, changed evidence, and history reconstruction. I will also measure local performance without presenting it as enterprise capacity.
>
> The limitations are clear. Hashes do not prove evidence is truthful, and one laptop does not demonstrate independent consensus. For a trusted single organization, a signed database log may be enough. The current review presents verified literature and a finalized design; implementation is planned over eight weeks.

### 11.4 Ten likely faculty questions

1. **What is your contribution if novelty is not the goal?** A reproducible adaptation of established workflow, delegation and evidence-commitment patterns, with explicit provenance fields, meaningful negative tests and documented tradeoffs. I claim engineering implementation/evaluation, not an original scientific algorithm.
2. **Why use blockchain rather than a database?** Shared rules and history can matter when independently controlled parties do not accept one administrator. A signed append-only database is often sufficient within one trusted operator; the project will explain this boundary.
3. **Who runs the blockchain?** In the prototype, I run one local development node. An enterprise version would need independently controlled organizations and agreed governance; I do not claim that deployment has been demonstrated.
4. **What exactly is decision provenance?** Outcome, stated reason, evidence commitments, actor, applicable role/delegation and policy version, linked to preceding actions. It records the decision’s documented context, not the actor’s true motives.
5. **Can an employee approve their own request?** The contract checks actor versus requester, including delegated decisions. UI restrictions alone are insufficient; the negative test calls the contract directly.
6. **How is delegation controlled?** One request, decision-only action mask, bounded amount, expiry, revocation, active delegate and valid principal role epoch. No onward delegation. Every delegated decision cites its grant.
7. **What if a document is changed, deleted or false?** A changed retained file fails the commitment check. A deleted file is unavailable. A false original file can still match its commitment; truth and retention need separate controls.
8. **How is confidentiality protected?** Private prose/files stay off-chain behind authenticated routes. Ledger metadata remains visible to chain readers. This prototype uses synthetic data and makes no claim of complete confidentiality or compliance.
9. **How will you demonstrate success?** Reproducible valid and invalid scenarios, complete authority/order reconstruction for a declared corpus, correct mismatch/unavailable results, and raw latency/throughput measurements under stated settings. No benchmark numbers are claimed before testing.
10. **Can this be completed individually, and what is already done?** Research, selection, scope, architecture and evaluation planning are prepared. Application implementation has not started. One fixed workflow, contract and local stack are planned for eight weeks at 12 hours/week, with explicit completion gates and fallback scope if needed.

### 11.5 Prioritized reading order

The reviews in this package are prepared research notes. They do not mean the student has already read all ten papers personally.

1. **P9:** orientation—reference architecture and privacy/storage tradeoffs; focus Sections 4 and 6.
2. **P3:** event semantics—why a transaction list is not a useful process history; focus Sections 3–5.
3. **P1:** workflow dependencies and validation boundaries; focus architecture, scenarios and limitations in the author manuscript.
4. **P2:** requirement/model-to-rule discipline; focus the supported BPMN subset and case/evaluation.
5. **P5:** delegation scope and verification; focus Sections 4–5, not all cryptographic derivations initially.
6. **P6:** evidence custody and off-ledger content; focus protocol/storage and evaluation design.
7. **P8:** membership checking versus document retrieval; focus architecture and limitations.
8. **P7:** read abstract/preview now; obtain institutional full text before deeper methodological claims.
9. **P4:** read structured abstract now; seek full text for privacy and implementation specifics.
10. **P10:** audit context and adoption limitations; treat secondary organizational performance claims cautiously.

### 11.6 Decisions finalized and issues still open

**Finalized recommendations**

- [x] Scenario: synthetic purchase request; INR up to ₹50,000; no payment.
- [x] Scope B: contract enforcement plus off-chain evidence/context commitments.
- [x] States: Submitted, Approved, Rejected, Completed; Draft off-chain.
- [x] Assigned reviewer, no self-approval, approval assigns completion task.
- [x] One-level request-specific delegation with action/cap/expiry/revocation/role-epoch checks.
- [x] Historical provenance schema, per-request sequence/head and receipt-linked events.
- [x] Local EVM stack, SQLite/private files, wallet-based sign-in and separate enrollment.
- [x] Evidence truth/availability and single-laptop trust limits stated explicitly.
- [x] Eight original journal articles + two reviews; access labels and consistent references.
- [x] 48-hour preparation plan, 96-hour implementation estimate and evaluation protocol.

**Open implementation/review issues**

- [ ] Confirm faculty acceptance of the scoped implementation contribution and exact submission dates.
- [ ] Complete Node/Hardhat/compiler/wallet/SQLite smoke test; pin actual npm patch versions.
- [ ] Confirm actual laptop resources and familiarity with TypeScript/React; revise effort estimate if needed.
- [ ] Obtain lawful full text of P4/P7 if institutional access is available; compare P1 manuscript with the final version if accessible.
- [ ] Finalize upload media types, local retention/backup location and exact session timeout.
- [ ] Finalize browser/account walkthrough ergonomics and raw result CSV schema.
- [ ] Measure all performance outcomes; no throughput or latency result exists yet.
- [ ] If independent trust is later required, define organizations, identity administration, endorsement/validator governance and deployment separately.

### 11.7 Complete journal references

The following ten entries are the selected journal papers. DOI links identify the articles, not a separate preprint. Accessed/verified 15 October 2026. The corresponding [references.bib](references.bib) uses the same authors, titles, years and identifiers.
