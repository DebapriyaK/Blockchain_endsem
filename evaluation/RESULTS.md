# Measured evaluation results

Final functional, browser and local benchmark verification: 29 October 2026, Windows x64, Node 24.11.1. The retained Besu outage experiment was measured on 27 October; all four validator readers and historical replay were checked again on 29 October. These are project measurements, separate from paper findings. All data are synthetic. Raw CSV/JSON and scripts are included.

**Functional verification: 24/24 automated contract/API/baseline tests passed; the real-browser high-value workflow passed; 5/5 standalone audit cases passed.**

The contract suites cover low/high branches, both parallel orders, premature ordering, rejection/dispute/terminal guards, unauthorized callers, exact commitments, duplicate IDs/operations, bounded delegation, ancestor revocation, expiry, action/cap/expiry attenuation, actor/principal conflicts, principal epochs, policy/evidence versions, stale sequences, enrollment uniqueness and intermediate organization changes. API checks cover signed challenges, origin/nonce/expiry, private access, altered/missing documents, upload limits, auditor export and revoked sessions. The signed central baseline rejects invalid signatures, repeated workflow actions and altered log heads.

The browser completed request → manager → finance → technical → procurement → supplier → buyer, confirmed that the join waited for technical review, then verified the audit and all seven retained quotation/reason commitments. Demo signers run in the browser with explicitly public development keys. Screenshots are in screenshots/.

## Local development-chain workload

The measured run used 30 independent high-value requests × 3 repeats × three offered-concurrency settings × seven operations = **1,890 successful transactions**, with no failures. Total workload wall time was **39.51 seconds**, or **47.83 operations/second** over the complete run. Hardhat automined transactions. Timing starts before simulation and includes signing, RPC broadcast and receipt observation. Broadcasts from each stage actor are ordered by nonce; offered concurrency is not the number of independent validator machines.

| Offered concurrency | Samples | Empirical p50 (ms) | p95 (ms) |
|---|---|---|---|
| 1 | 630 | 21.39 | 34.48 |
| 5 | 630 | 79.10 | 116.13 |
| 10 | 630 | 194.65 | 310.10 |

p50 uses the sorted observation at floor(n × 0.5); p95 uses nearest rank. Increased concurrency raised per-operation latency in this single-node setup. These numbers do not predict production Besu throughput.

| Operation | Samples | p50 (ms) | p95 (ms) | Mean gas |
|---|---|---|---|---|
| Submit | 270 | 82.35 | 258.11 | 321143 |
| Manager | 270 | 72.51 | 248.84 | 118348 |
| Finance | 270 | 71.36 | 218.86 | 78637 |
| Technical | 270 | 70.57 | 251.73 | 74382 |
| Order | 270 | 75.38 | 284.09 | 71868 |
| Fulfillment | 270 | 88.18 | 265.35 | 71901 |
| Buyer acceptance | 270 | 82.03 | 308.98 | 71834 |

## Centralized signed append-only comparison

The same 1,890 successful direct-workflow events were signed, checked with the same rule interpreter, and appended to an in-memory SQLite hash-linked log. Per-request replay plus global duplicate-operation checks gave **p50 10.08 ms**, **p95 14.86 ms**. The final signature/head verification passed.

Same successful direct workflow events, fixed enrollment/policy snapshot, actor signatures and in-memory SQLite append log. Each independent request is replayed before append, with global duplicate-operation checks. No cross-request revisions/delegation workload, external network, database service or multi-operator consensus. This is a bounded comparison, not an optimized enterprise database.

This demonstrates that a signed central log is a viable, simpler alternative for a trusted owner. It is not an apples-to-apples network benchmark: Hardhat has RPC/receipt overhead, while the central path has no network or independent consensus. Neither measurement establishes production scalability. A preliminary full-history replay baseline was stopped because repeated whole-history validation scaled poorly; the completed measured comparison uses the declared independent-request workload and bounded request replay. Raw timing samples are in hardhat-baseline.csv.

## Permissioned-network experiment

Actual image: **hyperledger/besu:26.10.1**. Four validator containers ran on one physical host through Docker Desktop’s Linux engine, with static peers and consistent initial node/account allowlists. The same Solidity artifact executed the full high-value workflow on chain 1337, including technical-before-finance review. The independent interpreter matched final ledger state. Final experiment status: **PASS**.

| Scenario | Start block | End block | Blocks produced | Observation (s) |
|---|---|---|---|---|
| four-online | 351 | 358 | 7 | 14.03 |
| one-offline-settling | 367 | 368 | 1 | 6.02 |
| one-offline | 368 | 373 | 5 | 14.02 |
| two-offline-settling | 374 | 374 | 0 | 6.03 |
| two-offline | 374 | 374 | 0 | 14.02 |
| recovery | 374 | 376 | 2 | 78.63 |

| Committed submission | Receipt latency (ms) | Block |
|---|---|---|
| four-online-receipt | 6135.92 | 360 |
| one-offline-receipt | 4638.25 | 374 |
| recovery-receipt | 5915.47 | 377 |

With four online, the chain advanced. With one offline, it continued and accepted a transaction. With two offline, it produced no blocks during the declared observation. After restarting both, progress resumed. Recovery is measured from the start command to the first observed advancing height, including container startup, peer reconnection and QBFT timeout effects; it is not consensus-only latency.

The first experiment used a 22-second recovery window and observed no progress within it; a subsequent transaction nevertheless committed after a further approximately 56 seconds. That first observation is preserved in network-results-first.json. The final run waits up to 120 seconds and records actual recovery time. No result was silently replaced as though the first short window had passed. Outage observations do not prove arbitrary Byzantine resilience or independent organizational administration.

## Replay and provenance queries

The final isolated benchmark deployment contained 270 requests and 1902 events from the declared completed workload. Ledger retrieval, replay and per-request state comparisons took 2765.52 ms in one measured pass.

| Requests | Events | Mean pure replay (ms), 3 runs | Nodes | Edges | Indexed query p50 / p95 (ms) |
|---|---|---|---|---|---|
| 10 | 82 | 32.75 | 94 | 540 | 0.000900 / 0.002000 |
| 100 | 712 | 358.15 | 814 | 5400 | 0.000900 / 0.001400 |
| 250 | 1762 | 631.49 | 2014 | 13500 | 0.002200 / 0.005100 |

Pure in-process replay (3 repeats) and indexed adjacency lookups (1000 samples). Excludes network, SQL, UI and index construction from query timing.
 Query workloads retrieve evidence, policy and effective-principal adjacency for actual activities. They are simple lookups, not arbitrary graph analytics.

## Exact-byte evidence hashing

100 SHA-256(salt || bytes) samples per size; hashing only, excluding upload, disk and authorization.

| Bytes | p50 (ms) | p95 (ms) |
|---|---|---|
| 1024 | 0.0151 | 0.0589 |
| 65536 | 0.0886 | 0.2187 |
| 1048576 | 1.2153 | 1.5684 |
| 2097152 | 2.3204 | 3.5334 |

## Reproduction and limits

Raw evidence: tests.tap; browser-result.json; standalone-audit-tests.json; hardhat-transactions.csv; hardhat-baseline.csv; hardhat-benchmark.json; graph-benchmark.json; network-results.json and network-results-first.json. The deployment descriptors and transaction hashes identify the measured chains/runs. The sample audit bundle contains only synthetic private content; rechecking it requires the matching live chain or an independently preserved ledger.

Compiler: Solidity 0.8.30, optimizer 200 runs, via IR, Berlin target, deployed contract 11,672 bytes. Installed packages are pinned in package-lock.json: Hardhat 3.21.1, viem 2.57.12, Express 5.3.0, React 19.3.1, Vite 7.3.7. The installed Node SQLite API is experimental. Small-fixture JVM settings are not a production sizing recommendation.

The system verifies recorded authority, ordering, policy/dependency conformance and supplied byte consistency. It does not prove truthful evidence, physical delivery, honest enrollment, availability of off-chain files, universal attack resistance or scientific novelty. No independent organizational deployment or production security audit is claimed.
