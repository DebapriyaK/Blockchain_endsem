# Tracework project evidence for final review — 4 December 2026

Reviewed retained source, scripts, CSV/JSON results, report and editable diagram context. This review did **not** start Docker, a blockchain, the website or a benchmark. It did not change the retained network, deployment, volumes, keys or private evidence. No new functional or performance experiment was run. The arithmetic below was recomputed offline from existing result files.

No applicable AGENTS.md was found in the workspace or its checked ancestors. Original source and report files were left unchanged. Do not include private bundle bytes, salts, sessions or validator keys in slides.

## 1. Facts to carry into the final deck

- **Implemented:** a bounded procurement workflow with contract-enforced task dependencies; amount-selected extra reviews; an ALL-required finance/technical join; frozen request policy versions; two-hop scoped delegation; private evidence commitments; historical replay; typed provenance; and an exported-bundle verifier.
- **Latest automated evidence:** **29/29 passed, zero failures**, fresh isolated chain, recorded **3 December 2026, 17:36:39 UTC**. The older 24-test figures in the report, RESULTS and VERIFICATION are historical. The additional five tests cover local demo opt-in behavior and preserved deployment-bytecode comparisons; the increase does not mean five new workflow features.
- **Latest Besu website evidence:** **3 December 2026, 17:40:07 UTC**, full high-value flow with **seven committed workflow events**, historical replay, seven verified evidence/reason commitments, export, four-reader agreement, no captured console errors and a 390-pixel horizontal-overflow check.
- **Standalone bundle checks:** the valid 3 December Besu bundle passed through validator 2; changed evidence, missing evidence, omitted event and changed checkpoint each produced the expected failure exit code. **Five expected outcomes out of five**. The case file has no embedded execution timestamp; its date attribution comes from its dated filename and the walkthrough documentation.
- **Performance:** original **29 October** Hardhat result is **1,890/1,890 successful operations in 39.51112 s = 47.8346 ops/s**. A separate **22 November** readiness repeat is **1,890/1,890 in 60.48994 s = 31.2449 ops/s**. Keep these as distinct runs. Neither is a Besu throughput result or a production capacity claim.
- **Availability:** the retained **27 October** Besu experiment progressed with four validators, progressed with one offline, stalled with two offline, and resumed after restoration. The separate **22 November** repeat shows the same qualitative pattern. These are process-outage observations on one host.
- **Contribution:** implementation and evaluation of established workflow, delegated-authority and provenance mechanisms in one bounded procurement system. No evidence establishes a new consensus protocol, general BPMN execution or scientific priority.

Primary local evidence: [latest test summary](<D:/College Stuff/Sem 7/Blockchain/Prj/evaluation/test-summary.json:2>), [latest test names](<D:/College Stuff/Sem 7/Blockchain/Prj/evaluation/tests.tap:49>), [Besu browser result](<D:/College Stuff/Sem 7/Blockchain/Prj/evaluation/besu-browser-2026-12-03.json:3>), [Besu audit cases](<D:/College Stuff/Sem 7/Blockchain/Prj/evaluation/besu-audit-2026-12-03.json:3>), [walkthrough record](<D:/College Stuff/Sem 7/Blockchain/Prj/docs/BESU_WEBSITE_VERIFICATION.md:15>).

## 2. Exact implemented behavior

### Workflow, policy and versions

The smart contract interprets a fixed task vocabulary. Every accepted request starts at Manager review. A policy contains a nonzero amount threshold and a two-bit extra-review mask: finance=1, technical=2. The condition is **amount strictly greater than threshold**, not greater-than-or-equal. The request freezes the current policy version, amount, initial quotation commitment, previous-version link and participant assignments when submitted.

The seeded policy V1 is INR 25,000 with mask 3. Thus an INR 40,000 demonstration request requires Manager plus both Finance and Technical before Procurement. An amount at or below INR 25,000 under V1 goes from approved Manager review directly to Authorized. The general mask can select neither, either or both extra review stages; the demonstration figure should be labeled V1 if it always shows both.

| State | Guarded next action | Next state |
|---|---|---|
| Manager review (1) | Assigned eligible manager or valid review delegate | Approved → Parallel reviews (2) if any extra reviews, otherwise Authorized (3); rejected → Rejected (7) |
| Parallel reviews (2) | Each selected Finance/Technical review exactly once | Approval sets its bit; Authorized only when approved mask equals required mask; any rejection → Rejected |
| Authorized (3) | Assigned Procurement records an affirmative order action | Ordered (4) |
| Ordered (4) | Assigned Supplier records an affirmative fulfillment claim | Fulfillment declared (5) |
| Fulfillment declared (5) | Assigned Buyer accepts or disputes | Completed (6) / Disputed (8) |
| Completed, Rejected, Disputed | No further workflow actions | Terminal |

Finance and Technical are **logically parallel prerequisites**: either may commit first. Committed transactions still have ledger order. Each action signs the expected current sequence; a stale second action fails and must be refreshed and signed again. The tests check both review orders and premature Procurement rejection. Do not depict two simultaneous same-request writes as automatically merging.

Policy publication creates a new immutable version and makes it active for later submissions. It does not reinterpret existing requests. A quotation revision is a **new request** by the same original requester with `previousVersion` pointing to the earlier request; approvals restart. The older request stays accessible and can remain actionable. There is no cancellation/supersession operation or in-place reviewer reassignment.

Sources: [policy publication](<D:/College Stuff/Sem 7/Blockchain/Prj/contracts/Workflow.sol:153>), [submission and frozen context](<D:/College Stuff/Sem 7/Blockchain/Prj/contracts/Workflow.sol:177>), [action guards and transitions](<D:/College Stuff/Sem 7/Blockchain/Prj/contracts/Workflow.sol:359>), [specification](<D:/College Stuff/Sem 7/Blockchain/Prj/docs/SPECIFICATION.md:3>), [version/reassignment limits](<D:/College Stuff/Sem 7/Blockchain/Prj/research/report.md:546>).

### Identity, conflict checks and delegation

The immutable deployer is administrator. Role bits represent Requester, Manager, Finance, Technical, Procurement, Supplier, Buyer and Auditor. Buyer-side organization is 1; supplier organization is 2. Enrollment requires a nonzero wallet, person commitment and organization. One person commitment maps to one wallet, and an enrolled wallet's person commitment cannot change. This prevents reuse of a declared commitment; it cannot prove that two invented commitments represent different real people. Trusted enrollment and key custody remain assumptions. Every membership update increments that wallet's epoch, including a same-role re-enrollment.

The precise conflict matrix is narrower than universal separation of all duties:

- Requester cannot be assigned Manager, Finance or Technical and cannot act as review actor/effective principal or receive review delegation.
- Manager and Finance assignments must differ.
- Finance approval rejects overlap between its actor/principal and the earlier Manager actor/principal.
- This version adds no corresponding Manager–Technical or Finance–Technical conflict check and no general uniqueness rule across every procurement role.

Only Manager, Finance and Technical stages support delegation. A grant binds request, stage, root principal, issuer, delegate, approve/reject action mask, amount cap, expiry, principal epoch and depth. The assigned principal issues hop 1. The parent delegate issues hop 2. The child must keep request, principal and stage, narrow or preserve the action set/cap/expiry, and still cover the request amount. A third hop, requester delegate, self/cyclic path or widening is rejected.

When used, the leaf caller must be the delegate; the root must retain its stage role; every grant in the path must be unrevoked, unexpired and bound to the principal's current epoch; and every issuer/delegate must have active membership in the principal's organization. Principal, issuer or administrator can revoke. Parent revocation disables future descendant use, while earlier valid decisions still verify historically. A principal epoch change permanently invalidates an old grant, even after re-enrollment. **Separate delegate epochs are not pinned**; delegate/issuer current activity and organization are checked instead.

Sources: [enrollment](<D:/College Stuff/Sem 7/Blockchain/Prj/contracts/Workflow.sol:131>), [live-grant ancestry](<D:/College Stuff/Sem 7/Blockchain/Prj/contracts/Workflow.sol:245>), [grant creation/attenuation](<D:/College Stuff/Sem 7/Blockchain/Prj/contracts/Workflow.sol:264>), [revocation](<D:/College Stuff/Sem 7/Blockchain/Prj/contracts/Workflow.sol:330>), [actor/principal conflicts](<D:/College Stuff/Sem 7/Blockchain/Prj/contracts/Workflow.sol:390>).

### Signed actions, evidence and audit

The React portal signs workflow transactions using a local public fixture account or browser extension. It simulates against RPC, signs/broadcasts, waits for a successful receipt and refreshes. The Express API does not sign user workflow decisions. The December correction preserves viem's local account object for signing; the earlier address override was masked by Hardhat's unlocked accounts and failed on Besu. The extension path remains in code but was not exercised by the December demo-selector walkthrough.

An Action event records request ID, sequence, previous/new head, globally unique operation ID, task, actual actor, effective principal, grant ID, principal epoch, timestamp and ABI payload. Head linkage uses Ethereum **Keccak-256** over this context and the payload hash. A successful guarded state update and its event commit atomically. An expected-sequence mismatch, duplicate operation or invalid transition reverts without a partial workflow update.

Private quotation/reason bytes use **SHA-256(random 32-byte salt || exact bytes)**. Bytes and salts stay off-chain in private local files/SQLite metadata; only commitments enter workflow actions. An action may reference the original quotation again, and each review/action supplies a reason. The seven verified commitments in the standard browser flow are the quotation plus six decision reasons; they are not seven approval stages or seven independently uploaded quotations.

The API uses an EIP-4361-shaped signed EOA login: server-stored exact message, expected domain/URI/chain, one-use random nonce and five-minute expiry. Sessions last eight hours, store only a hash of the token server-side, and use HttpOnly/SameSite=Strict cookies with Secure on HTTPS origins. Current on-chain active membership is checked for authenticated requests. Contract-wallet EIP-1271 authentication is outside scope.

Uploads accept text/JSON/PDF/PNG/JPEG, 1 byte to 2 MiB. Digest-derived filenames sit outside the static web root. Download authorization covers upload owner, assigned request participants, live applicable delegates and auditors. Auditor-only exports include the selected request's required private evidence and complete deployment event history needed to interpret authority. Revoking a delegate removes visibility/access obtained solely from that grant; upload ownership is a separate access basis, and the code does not claim to erase already downloaded copies.

SQLite holds sessions, challenges, evidence metadata, a **derived** request projection and checkpoint. On refresh, the implementation retrieves/replays the ledger and rewrites that projection. It is not an independent ledger or the source of business authority. There is no incremental production index, encrypted-at-rest evidence service, automated backup/restore or retention scheduler.

The JavaScript interpreter processes committed MemberChanged, PolicyPublished, GrantChanged and Action records in order, reconstructs the historical context before each action, checks action linkage, dependencies, actor/principal authority and transitions, and builds typed graph nodes/edges. It retrieves logs in bounded pages and recursively divides ranges on RPC range-limit error -32005. `ledgerAudit` checks configured genesis and run ID, replays from configured deployment start block, and compares **state, sequence and action head** with contract state at the checkpoint. Avoid saying it compares every storage field: the explicit final comparison is these three fields.

The replay trusts authentic contract logs from its configured reader. It is not a separate reimplementation of Ethereum signature/consensus verification, and it does not independently repeat every enrollment or grant-creation invariant. The API and CLI share `lib/audit.mjs`. The CLI independently fetches the configured ledger rather than trusting export history alone, checks deployment identity/checkpoint and exact exported event equality, and verifies all required supplied salts/bytes. Verification can distinguish **verified, mismatched and unavailable**. A malicious operator controlling the only reader can substitute an apparent complete history. A separately operated reader or independently trusted checkpoint is necessary for stronger assurance.

The graph is PROV-inspired: agents, action activities and request/evidence/policy/authority entities; typed links include actedBy, effectivePrincipal, actsOn, underPolicy, supportedBy, statedReason, authorizedBy, derivedFrom, revisionOf, previous and dependsOn. Do not call the entire typed graph a DAG or a fully conformant W3C PROV serialization. The UI shows counts, relationship rows and typed JSON; an interactive node-link graph is future work.

Sources: [portal signing](<D:/College Stuff/Sem 7/Blockchain/Prj/web/main.jsx:105>), [seeded submission assignments](<D:/College Stuff/Sem 7/Blockchain/Prj/web/main.jsx:216>), [action hash](<D:/College Stuff/Sem 7/Blockchain/Prj/contracts/Workflow.sol:437>), [salted content commitment](<D:/College Stuff/Sem 7/Blockchain/Prj/lib/audit.mjs:19>), [authentication](<D:/College Stuff/Sem 7/Blockchain/Prj/server/app.mjs:89>), [live-grant visibility](<D:/College Stuff/Sem 7/Blockchain/Prj/server/app.mjs:197>), [private evidence access](<D:/College Stuff/Sem 7/Blockchain/Prj/server/app.mjs:283>), [export](<D:/College Stuff/Sem 7/Blockchain/Prj/server/app.mjs:335>), [projection](<D:/College Stuff/Sem 7/Blockchain/Prj/server/store.mjs:47>), [historical interpreter](<D:/College Stuff/Sem 7/Blockchain/Prj/lib/audit.mjs:26>), [ledger comparison](<D:/College Stuff/Sem 7/Blockchain/Prj/lib/audit.mjs:409>), [standalone verifier](<D:/College Stuff/Sem 7/Blockchain/Prj/scripts/audit.mjs:23>).

## 3. Build and deployment facts

| Component | Verified pinned/resolved value | Evidence |
|---|---|---|
| Node during retained measurements | v24.11.1, Windows x64 | Both benchmark runtime records; current machine version was not re-measured |
| Solidity | 0.8.30+commit.73712a01.Emscripten.clang | Current artifact |
| Compiler settings | optimizer enabled, 200 runs, via IR, Berlin EVM | `scripts/compile.mjs` |
| Deployed contract size | 11,672 bytes | Current artifact; SHA-256 of current Solidity source matches artifact sourceHash |
| Hardhat | 3.21.1 | package-lock resolved version |
| viem | 2.57.12 | package-lock resolved version |
| Express | 5.3.0 | package-lock resolved version |
| React / React DOM | 19.3.1 / 19.3.1 | package-lock resolved version |
| Vite / React Vite plugin | 7.3.7 / 5.2.0 | package-lock resolved version |
| Playwright test package | 1.64.1 | package-lock resolved version |
| Besu image | hyperledger/besu:26.10.1 | Compose and retained network result |
| Development chain | chain 31337, Hardhat automining | Config + isolated measurement scripts |
| Permissioned chain | chain 1337, four QBFT validators | Network generator + retained observations |

Package.json has version ranges for most dependencies; quote resolved lockfile values when presenting exact versions. The Besu image is pinned by version tag, not by a retained immutable image digest. No current version claims about upstream software are needed.

The generated QBFT configuration uses a two-second block period, four-second initial request timeout, epoch length 30,000 and 30,000,000 block gas limit; Berlin is enabled from genesis. Each validator has a persistent data volume, static peers, and local node/account allowlists. RPC ports 8546–8549 bind to loopback. This is a local fixture with public development signer keys and one Windows host through Docker Desktop's Linux engine. Do not equate four processes with four independently governed organizations.

`npm run demo:besu` is a December-added launcher on port 3002. It starts existing validators without key/genesis regeneration or volume deletion, waits for progress and four-reader agreement, reuses the deployment descriptor, checks genesis/run/deployment receipt/address/block and executable creation code/constructor, builds and starts the website using a separate private store. Solidity's standard IPFS metadata digest alone is normalized in the code comparison; executable bytes, compiler tag, metadata structure and constructor stay protected. The launcher enables public fixture signing only for loopback HTTP origin/RPC and chain 1337. Stopping the website retains validator data.

Sources: [compiler](<D:/College Stuff/Sem 7/Blockchain/Prj/scripts/compile.mjs:10>), [artifact](<D:/College Stuff/Sem 7/Blockchain/Prj/artifacts/Workflow.json:925>), [lockfile Hardhat](<D:/College Stuff/Sem 7/Blockchain/Prj/package-lock.json:2388>), [lockfile viem](<D:/College Stuff/Sem 7/Blockchain/Prj/package-lock.json:3597>), [network generator](<D:/College Stuff/Sem 7/Blockchain/Prj/scripts/besu.mjs:20>), [compose](<D:/College Stuff/Sem 7/Blockchain/Prj/network/compose.yml:4>), [launcher](<D:/College Stuff/Sem 7/Blockchain/Prj/scripts/demo-besu.mjs:90>), [deployment comparison](<D:/College Stuff/Sem 7/Blockchain/Prj/lib/deployment.mjs:1>).

## 4. Dated evidence register and consistency corrections

| Record | Actual recorded date | Meaning / presentation treatment |
|---|---|---|
| `test-summary.json`, `tests.tap` | 3 Dec 2026, 17:36:39 UTC summary | Latest 29/29 isolated test evidence; TAP names and totals agree |
| `besu-browser-2026-12-03.json` | 3 Dec 2026, 17:40:07 UTC | Latest full website flow on chain 1337; four readers agree at checkpoint block 34,723, Completed, sequence 7, same head |
| `besu-audit-2026-12-03.json` | No timestamp inside array; dated filename/docs identify 3 Dec | Five expected CLI outcomes through separate validator-2 endpoint; valid evidence 7/7 |
| `browser-result.json` | 22 Nov 2026, 11:15:33 UTC | Earlier normal browser flow; do not date it 29 Oct just because RESULTS says so |
| `standalone-audit-tests.json` | No timestamp inside array | Earlier five-case Hardhat bundle result, linked by 22-Nov readiness record |
| `hardhat-benchmark.json`, matching two CSVs | 29 Oct 2026, 03:55:08 UTC | Original 47.83 ops/s workload; recomputed raw counts and percentile summaries agree |
| `graph-benchmark.json` | 29 Oct 2026, 03:55:17 UTC | Original pure replay/indexed lookup measurements |
| `network-results-first.json` | 27 Oct 2026, 04:07:46 UTC | Preserved unsuccessful 22-second recovery observation; later receipt still succeeded |
| `network-results.json` | 27 Oct 2026, 04:20:30 UTC | Completed original outage experiment; 78.63-second recovery observation |
| `readiness-2026-11-22-benchmark.json`, matching CSVs | 22 Nov 2026, 09:12:21 UTC | Separate 31.24 ops/s repeat; do not merge with original |
| `readiness-2026-11-22-graph-benchmark.json` | 22 Nov 2026, 09:12:35 UTC | Separate graph replay/index lookup repeat |
| `readiness-2026-11-22-network-results.json` | 22 Nov 2026, 11:11:54 UTC | Separate completed outage repeat, 83.07-second recovery observation |
| `network-final-check.json` | 22 Nov 2026, 11:12:02 UTC | Current file is a November common-checkpoint agreement/replay check, despite older prose describing October |
| `readiness-2026-11-22-browser-extended.json` | 22 Nov 2026, 11:14:48 UTC | Browser two-hop delegation, parent revocation, revision, policy V1/V2/V3 and rejection scenarios |
| `readiness-2026-11-22.json` | 22 Nov 2026, 11:16:44 UTC | Readiness synthesis with 24 tests and explicit gaps, not the December status |
| `final-validation.json` | 22 Nov 2026, 11:11:12 UTC | A consistency check of retained artifacts, explicitly not a rerun of all experiments |
| `RESULTS.md`, `docs/VERIFICATION.md` | Prose says 29 Oct 2026 | Retained historical summaries; latest referenced filenames have since changed. Do not use their 24-test headline as current |
| `research/report.md` | Explicitly uses 22-Nov numerical repeat | Report's 31.24 throughput, 83-second recovery and 24 tests are internally historical; deck may use October benchmark only with its date and clear run identity |

`readiness-2026-11-22.json` also preserves a failed/interrupted earlier network attempt whose recovery observation and receipt timed out. Its very large elapsed value reflects the interrupted session; do not treat it as a normal recovery sample or silently omit the existence of the failed attempt when discussing repeatability.

No claim that tests, build, formatting, network, browser, benchmark and paper validation were all freshly run together on 3 December is supported. The December walkthrough docs record build/format passing, but retained raw build/format logs are not part of the reviewed dated JSON pair. A fresh 29-test suite is supported directly by summary/TAP.

## 5. Performance measurement boundaries and offline arithmetic check

### Hardhat workload

The script offers concurrency 1, 5 and 10, with 30 independent high-value request IDs per repeat and three repeats. Every request executes submission, Manager, Finance, Technical, order, fulfillment and Buyer acceptance: **30 × 3 × 3 × 7 = 1,890 operations**, comprising 270 complete requests. Within each batch stages are phased. All requests at one phase use the same role signer, and explicit nonce gates order broadcasts; these are not 270 users, independently operated client machines or validator counts.

Operation timing starts **before contract simulation**, then includes argument preparation, local signing, any nonce-gate wait, RPC broadcast and receipt observation. It does not time human review, upload/download, UI rendering or physical procurement. Aggregate elapsed time starts before the concurrency/repeat loops and stops after all stages, including loop/phase preparation overhead; it excludes initial compile/chain startup/deployment, subsequent audit replay, central baseline and hashing. The supplied script computes rows/elapsed; all rows succeeded in both completed retained runs, so that equals successful committed operations/elapsed here.

| Run | Successful/total CSV rows | Distinct transaction hashes | Complete request IDs | Timed workload | Recomputed ops/s |
|---|---:|---:|---:|---:|---:|
| Original, 29 Oct | 1,890/1,890 | 1,890 | 270 | 39,511.12 ms | 47.8346349 |
| Readiness, 22 Nov | 1,890/1,890 | 1,890 | 270 | 60,489.9381 ms | 31.2448658 |

Both CSVs have 630 observations for each offered concurrency, 270 observations for each operation 0–6, and 1,890 central-baseline rows. Offline recomputation matched each JSON concurrency p50/p95 exactly.

| Offered concurrency | October p50 / p95 ms | November p50 / p95 ms |
|---:|---:|---:|
| 1 | 21.39 / 34.48 | 33.59 / 62.01 |
| 5 | 79.10 / 116.13 | 107.55 / 166.40 |
| 10 | 194.65 / 310.10 | 284.98 / 589.11 |

p50 is the sorted observation at zero-based `floor(n × 0.5)`; for even samples this is the upper middle observation rather than the average of two middle values. p95 is nearest rank, `ceil(n × 0.95) - 1`. These are empirical samples, without confidence intervals or a controlled causal comparison of October versus November host conditions. The three repeats are part of one serial aggregate workload per run, not three independent host replications. Rising latency at higher offered concurrency is observable; a measured maximum sustainable load or production scale-up curve is not established.

Sources: [clock and workload](<D:/College Stuff/Sem 7/Blockchain/Prj/scripts/benchmark.mjs:24>), [operation timer/sign/broadcast/receipt](<D:/College Stuff/Sem 7/Blockchain/Prj/scripts/benchmark.mjs:50>), [end of workload clock](<D:/College Stuff/Sem 7/Blockchain/Prj/scripts/benchmark.mjs:129>), [percentiles](<D:/College Stuff/Sem 7/Blockchain/Prj/scripts/benchmark.mjs:159>), [original summary](<D:/College Stuff/Sem 7/Blockchain/Prj/evaluation/hardhat-benchmark.json:12>), [November summary](<D:/College Stuff/Sem 7/Blockchain/Prj/evaluation/readiness-2026-11-22-benchmark.json:12>), [isolation before benchmark](<D:/College Stuff/Sem 7/Blockchain/Prj/scripts/isolated.mjs:62>).

### Central signed SQLite comparison

The same successful **direct-action events** are actor-signed and appended to an in-memory SQLite hash-linked log. Each append verifies the signature, global duplicate-operation constraint and the current independent request's replay under a fixed enrollment/policy registry. Revision links and delegated events are deliberately excluded by isolated-request baseline mode. Final log signature/head verification is separate and passed; its time is not added to per-event append timing.

| Run | Events | Central append p50 ms | p95 ms | Final signature/head check |
|---|---:|---:|---:|---|
| 29 Oct | 1,890 | 10.08 | 14.86 | Passed |
| 22 Nov | 1,890 | 11.82 | 42.06 | Passed |

This comparison includes local signing + verification + bounded replay + in-memory append. It has no external database service/RPC, durable database measurement, multi-operator ordering or independent consensus. It is not an optimized enterprise database benchmark. A preliminary full-history-per-append baseline was stopped because repeated complete replay scaled poorly; the completed comparison discloses bounded request replay. The evidence supports a conventional signed log as a credible simpler alternative under one trusted owner. A speed ratio must not be presented as the isolated overhead of consensus.

Sources: [baseline workload](<D:/College Stuff/Sem 7/Blockchain/Prj/scripts/benchmark.mjs:139>), [baseline rules](<D:/College Stuff/Sem 7/Blockchain/Prj/lib/baseline.mjs:8>), [baseline final verification](<D:/College Stuff/Sem 7/Blockchain/Prj/lib/baseline.mjs:53>), [original scope](<D:/College Stuff/Sem 7/Blockchain/Prj/evaluation/hardhat-benchmark.json:87>), [November scope](<D:/College Stuff/Sem 7/Blockchain/Prj/evaluation/readiness-2026-11-22-benchmark.json:87>), [preliminary comparison disclosure](<D:/College Stuff/Sem 7/Blockchain/Prj/evaluation/RESULTS.md:39>).

### Replay, provenance lookup and hashing

Full ledger retrieval + replay + per-request state/head/sequence comparisons took **2,765.52 ms** in October and **5,879.75 ms** in November, each one measured pass over **270 requests / 1,902 events**. The 12 additional events are registry/policy records; 1,902 must not be labeled workflow transactions.

Pure in-process replay uses three runs per selected prefix; graph query timing uses 1,000 indexed outgoing-adjacency lookups, filtering evidence, policy and effective-principal relationships. Index construction, network, SQL and UI work are excluded from query timing. Each size's query workload returned 3,000 relationships. This is a simple adjacency microbenchmark, not arbitrary graph analytics or end-to-end audit latency.

| Requests / events | Nodes / edges | October mean pure replay ms | November mean pure replay ms |
|---|---|---:|---:|
| 10 / 82 | 94 / 540 | 32.75 | 14.07 |
| 100 / 712 | 814 / 5,400 | 358.15 | 249.00 |
| 250 / 1,762 | 2,014 / 13,500 | 631.49 | 396.12 |

October lookup p50/p95 ms: 0.0009/0.0020, 0.0009/0.0014, 0.0022/0.0051. November: 0.0005/0.0013, 0.0009/0.0014, 0.0007/0.0015. Such very small local timings should be peripheral to the defense, with their exclusions printed visibly.

Hashing is 100 SHA-256(salt || bytes) samples per size, excluding upload, disk and authorization. October p50/p95 ms: 1 KiB 0.0151/0.0589; 64 KiB 0.0886/0.2187; 1 MiB 1.2153/1.5684; 2 MiB 2.3204/3.5334. November: 0.0084/0.0528; 0.0836/0.2184; 1.1543/1.4336; 2.1645/2.4263. Do not call these private-document retrieval or complete verification times.

Sources: [audit timing](<D:/College Stuff/Sem 7/Blockchain/Prj/evaluation/hardhat-benchmark.json:94>), [graph benchmark](<D:/College Stuff/Sem 7/Blockchain/Prj/scripts/graph-benchmark.mjs:16>), [query timing](<D:/College Stuff/Sem 7/Blockchain/Prj/scripts/graph-benchmark.mjs:40>), [original graph samples](<D:/College Stuff/Sem 7/Blockchain/Prj/evaluation/graph-benchmark.json:2>), [November graph samples](<D:/College Stuff/Sem 7/Blockchain/Prj/evaluation/readiness-2026-11-22-graph-benchmark.json:2>), [hashing timer](<D:/College Stuff/Sem 7/Blockchain/Prj/scripts/benchmark.mjs:167>).

## 6. Besu availability observations

### Original completed experiment — 27 October 2026

| Scenario | Start → end block | Blocks produced | Observation |
|---|---|---:|---:|
| Four online | 351 → 358 | 7 | 14.03 s |
| One offline, after settling | 368 → 373 | 5 | 14.02 s |
| Two offline, after settling | 374 → 374 | 0 | 14.02 s |
| Recovery observation | 374 → 376 | 2 | 78.63 s |

Successful submission receipt observations: four-online **6,135.92 ms**, block 360; one-offline **4,638.25 ms**, block 374; post-recovery **5,915.47 ms**, block 377. The network script also completed a real high-value workflow, including Technical before Finance, and replay matched ledger state. There was one sampled submission receipt per listed scenario; these are not latency distributions or steady-state throughput samples.

The preserved first run recorded **no recovery progress in 22.04 s**, then a subsequent submission receipt succeeded after another **56.16 s**. That run's `ok` is false. The successful repeat extended recovery polling to 120 seconds. Do not describe the short-window attempt as passing.

### Separate readiness repeat — 22 November 2026

| Scenario | Start → end block | Blocks produced | Observation |
|---|---|---:|---:|
| Four online | 32,523 → 32,530 | 7 | 14.04 s |
| One offline, after settling | 32,540 → 32,545 | 5 | 14.05 s |
| Two offline, after settling | 32,546 → 32,546 | 0 | 14.03 s |
| Recovery observation | 32,546 → 32,547 | 1 | 83.07 s |

Successful sampled receipt observations: **2,702.19 ms** with four online, **5,067.06 ms** with one offline and **1,922.16 ms** after recovery. A subsequent common-reader check at block 32,551 found all four reader heights equal and ledger replay passing.

**Precise timing correction:** `network-test.mjs` synchronously runs Docker start **before** calling `recover()`. That function first reads the current block and then starts its clock. Thus 78.63/83.07 seconds measure **from recovery polling start to first observed height advance**, using two-second polling. They exclude Docker start command duration, while potentially including remaining startup/reconnection/consensus timeout effects. The wording in RESULTS that timing begins “from the start command” is imprecise. Neither value is isolated QBFT consensus latency or a guaranteed recovery time.

The observation windows also have approximately six-second settling samples after stopping validators. The two-offline zero-block count is over its declared measured interval, not proof that every network partition or malicious validator behavior has been tested. No submission was attempted during the two-offline observation. Successful receipts were collected before outage, with one offline and after recovery. All four nodes were restored in the experiment's finally block. No outage was repeated during this review or the December website walkthrough.

Sources: [October completed result](<D:/College Stuff/Sem 7/Blockchain/Prj/evaluation/network-results.json:23>), [preserved short-window failure](<D:/College Stuff/Sem 7/Blockchain/Prj/evaluation/network-results-first.json:72>), [November completed repeat](<D:/College Stuff/Sem 7/Blockchain/Prj/evaluation/readiness-2026-11-22-network-results.json:23>), [November reader check](<D:/College Stuff/Sem 7/Blockchain/Prj/evaluation/network-final-check.json:3>), [recovery timer](<D:/College Stuff/Sem 7/Blockchain/Prj/scripts/network-test.mjs:62>), [Docker start precedes timer](<D:/College Stuff/Sem 7/Blockchain/Prj/scripts/network-test.mjs:137>), [receipt timer](<D:/College Stuff/Sem 7/Blockchain/Prj/scripts/network-test.mjs:81>).

## 7. December website verification and endpoint checks

The browser result is explicitly chain **1337**. The browser signed as Requester, Manager, Finance, Technical, Procurement, Supplier and Buyer, and then signed in as Auditor. Procurement was inspected after Finance and remained at Parallel reviews until Technical completed. Audit replay/evidence verification and export followed. At exported checkpoint **34,723**, all four RPC endpoints returned chain 1337, the same checkpoint hash, Completed state, sequence **7**, and the same action head. The script reads request state at that exact checkpoint, rather than comparing shifting latest heights.

The valid export checked through validator 2 had `ledgerVerified=true`, all seven evidence/reason commitments verified, and CLI exit 0. Expected mutation results:

| Bundle | Observed result | Expected exit | Actual exit |
|---|---|---:|---:|
| Valid | Replay and all supplied evidence verified | 0 | 0 |
| Changed evidence bytes | Ledger still verified; affected content mismatched | 2 | 2 |
| Missing evidence | Ledger still verified; affected content unavailable | 2 | 2 |
| Omitted event | Export history equality rejected | 2 | 2 |
| Changed checkpoint | Checkpoint mismatch rejected | 2 | 2 |

Validator 2 is a **separate node endpoint on the same host**, not an independently operated institution. Four-reader agreement demonstrates consistency for the selected checkpoint, not formal proof of arbitrary Byzantine resilience or document truth. The December test did not run the outage benchmark, throughput benchmark or extension-wallet path.

Sources: [browser state-at-checkpoint comparison](<D:/College Stuff/Sem 7/Blockchain/Prj/scripts/browser-test.mjs:107>), [390-pixel layout check](<D:/College Stuff/Sem 7/Blockchain/Prj/scripts/browser-test.mjs:153>), [dated result](<D:/College Stuff/Sem 7/Blockchain/Prj/evaluation/besu-browser-2026-12-03.json:15>), [five cases](<D:/College Stuff/Sem 7/Blockchain/Prj/evaluation/besu-audit-2026-12-03.json:3>), [endpoint and scope documentation](<D:/College Stuff/Sem 7/Blockchain/Prj/docs/BESU_WEBSITE_VERIFICATION.md:15>).

## 8. Primary methodology references, suitable use and limits

[Dinh et al., BLOCKBENCH: A Framework for Analyzing Private Blockchains (2017), §3.3](https://arxiv.org/html/1703.04057v1) defines throughput using successful transactions per second and latency as per-transaction response time. It treats scalability as behavior as node/concurrent workload counts change, and failure tolerance as performance behavior during failures. These categories justify reporting explicit success counts, elapsed-time boundaries, latency percentiles, concurrency and outage conditions. Tracework did **not** run BLOCKBENCH or reproduce its workloads; it uses project scripts. Offered concurrency on one Hardhat host alone is insufficient to claim multi-node scalability. Primary abstract/source: [arXiv record](https://arxiv.org/abs/1703.04057).

[Hyperledger Caliper official introduction, supported performance metrics](https://hyperledger-caliper.github.io/caliper/0.7.1/#supported-performance-metrics) lists transaction/read throughput, transaction/read latency including percentiles, and resource consumption. It supports the choice to distinguish throughput, latency and CPU/memory/network measurement. Tracework did **not** run Caliper and has no retained systematic CPU/memory/network-resource series. The currently linked Caliper documentation version is 0.7.1; no claim of a current Caliper Besu connector or Caliper-measured result is needed.

Both references were checked against primary sources on 4 December 2026. Their role is **metric-methodology context**, not evidence for Tracework's measured values. Avoid copying other-platform historical throughput numbers into a Tracework comparison chart.

## 9. Suggested slide framing and evidence placement

| Slide purpose | Safe concrete content / visual | Evidence anchor | Needed caveat |
|---|---|---|---|
| Problem and motivation | INR 40,000 request: “Which policy applied? Who acted for whom? Which quotation/reason? Which prerequisites?” | report §1.2; request/event schema | Conventional systems can also preserve these histories |
| Scope and architecture | Six logical modules; portal signs to RPC; API holds private bytes; one contract contains workflow + policy/delegation; ledger feeds replay | research/architecture.md:7–53; report-architecture editable diagram | Module count does not mean six services/contracts |
| Workflow logic | Initial V1 threshold → Manager → Finance AND Technical → Procurement → Supplier → Buyer | contract transitions; approval-flow diagram | Logical parallelism commits in sequence; strict > threshold; label V1 |
| Policy/evidence history | Old V1 request keeps V1; new V2 request takes V2; quotation revision links to original and restarts approvals | contract submission; extended November browser record | Old version stays actionable; no supersession |
| Delegation | Manager principal → Delegate → Subdelegate; leaf signs; cap/action/expiry attenuation; revoke parent blocks future use | grant code + 29-test TAP | Two hops, review stages only; historical decisions retained |
| Data and provenance | Actor / principal / policy / evidence / prior actions around one recorded decision; SHA-256 content versus Keccak action head | audit graph building; evidence commitment; action append | PROV-inspired; diagram is explanatory, UI currently rows/JSON |
| Audit assurance | Bundle + configured independent reader → checkpoint/history/replay + supplied byte check; three content statuses | audit CLI + December mutations | Separate endpoint currently shares host/operator |
| Functional results | 29/29 on 3 Dec; full Besu browser flow; 4 agreeing readers; 5/5 expected bundle outcomes | dated December files | Finite checks, not universal correctness proof |
| Performance results | Original October plot or table: 1,890 operations / 39.51 s = 47.83 ops/s; p50/p95 by offered concurrency | raw original CSV + JSON + benchmark script | Hardhat automining, local end-to-end script path; date printed; optionally show November as separately labeled repeat |
| Availability | Four/three/two/restored validator timeline with measured block counts and observation windows | October or November result, never blended | One host; process outages; recovery timer starts after Docker start returns |
| Suitability/limitations/future work | Shared operator governance benefit; signed central alternative; reassignment, supersession, incremental index, evidence backup/retention, independent operators | report conclusion + current code | Do not call proposed capabilities implemented |

Editable diagram context reviewed: `research/diagrams/report-diagrams.drawio` has **Report Architecture** and **Report Approval Flow** pages; matching SVG/PNG/PDF exports exist. `research/architecture.md` explains the six logical modules and audit trust boundary. Use the newer report/architecture diagrams as conceptual assets, and adjust any fixed two-review branch label to the demonstrated V1 policy. The report explicitly uses November numeric results, whereas RESULTS retains October values; this is a source-date difference, not a single contradictory measurement.

## 10. Unsupported claims to remove or qualify

- “Production-ready,” “enterprise-scale,” “fully secure,” “tamper-proof,” “zero-trust architecture,” or “mathematically verified.” Evidence is finite tests and local retained experiments.
- “Blockchain proves delivery/document authenticity.” It proves commitment consistency of supplied exact bytes and records signed claims under stated trust assumptions.
- “All duties are separated.” Only the stated requester/manager/finance conflict rules are implemented.
- “Arbitrary workflow engine/BPMN compiler,” “dynamic workflow editor,” “upgradeable contracts,” “automatic dispute resolution,” payments/tokens/AI/IPFS. None is implemented.
- “Revisions cancel old approvals/orders,” “revocation erases old actions,” “automatic reviewer replacement.” These do not describe current behavior.
- “47.83 TPS on Besu,” “31.24 TPS on four validators,” “concurrency 10 means ten validators/users,” or “gas is measured INR cost.” These mix workload/units or platforms.
- “Recovery takes 78.63 seconds” as a guarantee, or “time from Docker start command.” It was one completed observation with the precise timer boundary above; another repeat was 83.07 seconds and interrupted attempts exist.
- “Independent organizations verified the bundle.” The observed verifier used another validator endpoint on one host. Stronger operator independence is a deployment requirement.
- “Seven approvals/documents.” The standard complete flow is seven signed workflow events and seven unique quotation/reason commitments.
- “No missing evidence is possible,” “off-chain records are encrypted,” or “full automatic retention.” Commitment verification detects mismatch/unavailability; it does not ensure retention or encryption.
- “Interactive provenance graph delivered” or “full graph is a DAG.” Current UI presents counts/rows/JSON; graph links are typed and project-specific.
- “29 tests passed in October/November” or “the December demo reran the benchmark/outage experiment.” Latest functional counts and historical measurements must retain their dates.

This file is evidence guidance for the requested presentation. It is not a fresh certification, a network-health check, or a replacement for the raw retained records.
