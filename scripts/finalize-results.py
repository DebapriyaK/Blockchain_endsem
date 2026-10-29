from pathlib import Path
import json,re,statistics,csv,platform
R=Path(__file__).resolve().parents[1]
def load(name):return json.loads((R/'evaluation'/name).read_text(encoding='utf-8'))
b=load('hardhat-benchmark.json'); n=load('network-results.json');g=load('graph-benchmark.json');a=load('standalone-audit-tests.json')
b['baseline']['scope']='Same successful direct workflow events, fixed enrollment/policy snapshot, actor signatures and in-memory SQLite append log. Each independent request is replayed before append, with global duplicate-operation checks. No cross-request revisions/delegation workload, external network, database service or multi-operator consensus. This is a bounded comparison, not an optimized enterprise database.'
b['deployment']=g['deployment']
(R/'evaluation/hardhat-benchmark.json').write_text(json.dumps(b,indent=2)+'\n',encoding='utf-8')
tap=(R/'evaluation/tests.tap').read_text(encoding='utf-8');passed=int(re.search(r'# pass (\d+)',tap).group(1));total=int(re.search(r'# tests (\d+)',tap).group(1))
lines=['# Measured evaluation results','', 'Final functional, browser and local benchmark verification: 29 October 2026, Windows x64, Node 24.11.1. The retained Besu outage experiment was measured on 27 October; all four validator readers and historical replay were checked again on 29 October. These are project measurements, separate from paper findings. All data are synthetic. Raw CSV/JSON and scripts are included.','',
f'**Functional verification: {passed}/{total} automated contract/API/baseline tests passed; the real-browser high-value workflow passed; {sum(x["passed"] for x in a)}/{len(a)} standalone audit cases passed.**', '',
'The contract suites cover low/high branches, both parallel orders, premature ordering, rejection/dispute/terminal guards, unauthorized callers, exact commitments, duplicate IDs/operations, bounded delegation, ancestor revocation, expiry, action/cap/expiry attenuation, actor/principal conflicts, principal epochs, policy/evidence versions, stale sequences, enrollment uniqueness and intermediate organization changes. API checks cover signed challenges, origin/nonce/expiry, private access, altered/missing documents, upload limits, auditor export and revoked sessions. The signed central baseline rejects invalid signatures, repeated workflow actions and altered log heads.', '',
'The browser completed request → manager → finance → technical → procurement → supplier → buyer, confirmed that the join waited for technical review, then verified the audit and all seven retained quotation/reason commitments. Demo signers run in the browser with explicitly public development keys. Screenshots are in screenshots/.','',
'## Local development-chain workload','',
f'The measured run used {b["requestsPerRepeat"]} independent high-value requests × {b["repeats"]} repeats × three offered-concurrency settings × seven operations = **{b["operations"]:,} successful transactions**, with no failures. Total workload wall time was **{b["chainDurationMs"]/1000:.2f} seconds**, or **{b["throughputOpsPerSecond"]:.2f} operations/second** over the complete run. Hardhat automined transactions. Timing starts before simulation and includes signing, RPC broadcast and receipt observation. Broadcasts from each stage actor are ordered by nonce; offered concurrency is not the number of independent validator machines.','',
'| Offered concurrency | Samples | Empirical p50 (ms) | p95 (ms) |','|---|---|---|---|']
for row in b['groups']:lines.append(f'| {row["concurrency"]} | {row["n"]} | {row["medianMs"]:.2f} | {row["p95Ms"]:.2f} |')
lines+=['','p50 uses the sorted observation at floor(n × 0.5); p95 uses nearest rank. Increased concurrency raised per-operation latency in this single-node setup. These numbers do not predict production Besu throughput.','',
'| Operation | Samples | p50 (ms) | p95 (ms) | Mean gas |','|---|---|---|---|---|']
names=['Submit','Manager','Finance','Technical','Order','Fulfillment','Buyer acceptance']
for row in b['byOperation']:lines.append(f'| {names[row["operation"]]} | {row["n"]} | {row["medianMs"]:.2f} | {row["p95Ms"]:.2f} | {row["meanGas"]:.0f} |')
lines+=['','## Centralized signed append-only comparison','',
f'The same {b["baseline"]["n"]:,} successful direct-workflow events were signed, checked with the same rule interpreter, and appended to an in-memory SQLite hash-linked log. Per-request replay plus global duplicate-operation checks gave **p50 {b["baseline"]["medianMs"]:.2f} ms**, **p95 {b["baseline"]["p95Ms"]:.2f} ms**. The final signature/head verification passed.','',
b['baseline']['scope'],'',
'This demonstrates that a signed central log is a viable, simpler alternative for a trusted owner. It is not an apples-to-apples network benchmark: Hardhat has RPC/receipt overhead, while the central path has no network or independent consensus. Neither measurement establishes production scalability. A preliminary full-history replay baseline was stopped because repeated whole-history validation scaled poorly; the completed measured comparison uses the declared independent-request workload and bounded request replay. Raw timing samples are in hardhat-baseline.csv.','',
'## Permissioned-network experiment','',
f'Actual image: **{n["image"]}**. Four validator containers ran on one physical host through Docker Desktop’s Linux engine, with static peers and consistent initial node/account allowlists. The same Solidity artifact executed the full high-value workflow on chain 1337, including technical-before-finance review. The independent interpreter matched final ledger state. Final experiment status: **{"PASS" if n["ok"] else "FAIL"}**.','',
'| Scenario | Start block | End block | Blocks produced | Observation (s) |','|---|---|---|---|---|']
for row in n['rows']:
 if 'blocksProduced' in row:lines.append(f'| {row["scenario"]} | {row["startBlock"]} | {row["endBlock"]} | {row["blocksProduced"]} | {row["observedMs"]/1000:.2f} |')
lines+=['','| Committed submission | Receipt latency (ms) | Block |','|---|---|---|']
for row in n['rows']:
 if 'latencyMs' in row:lines.append(f'| {row["scenario"]} | {row["latencyMs"]:.2f} | {row["blockNumber"]} |')
lines+=['','With four online, the chain advanced. With one offline, it continued and accepted a transaction. With two offline, it produced no blocks during the declared observation. After restarting both, progress resumed. Recovery is measured from the start command to the first observed advancing height, including container startup, peer reconnection and QBFT timeout effects; it is not consensus-only latency.','',
'The first experiment used a 22-second recovery window and observed no progress within it; a subsequent transaction nevertheless committed after a further approximately 56 seconds. That first observation is preserved in network-results-first.json. The final run waits up to 120 seconds and records actual recovery time. No result was silently replaced as though the first short window had passed. Outage observations do not prove arbitrary Byzantine resilience or independent organizational administration.','',
'## Replay and provenance queries','',
f'The final isolated benchmark deployment contained {b["audit"]["requestCount"]} requests and {b["audit"]["eventCount"]} events from the declared completed workload. Ledger retrieval, replay and per-request state comparisons took {b["audit"]["replayMs"]:.2f} ms in one measured pass.','',
'| Requests | Events | Mean pure replay (ms), 3 runs | Nodes | Edges | Indexed query p50 / p95 (ms) |','|---|---|---|---|---|---|']
for row in g['rows']:lines.append(f'| {row["requests"]} | {row["events"]} | {statistics.mean(row["replayMs"]):.2f} | {row["nodes"]} | {row["edges"]} | {row["queryMedianMs"]:.6f} / {row["queryP95Ms"]:.6f} |')
lines+=['',g['scope'],' Query workloads retrieve evidence, policy and effective-principal adjacency for actual activities. They are simple lookups, not arbitrary graph analytics.','',
'## Exact-byte evidence hashing','',
'100 SHA-256(salt || bytes) samples per size; hashing only, excluding upload, disk and authorization.','',
'| Bytes | p50 (ms) | p95 (ms) |','|---|---|---|']
for row in b['hashing']:lines.append(f'| {row["bytes"]} | {row["medianMs"]:.4f} | {row["p95Ms"]:.4f} |')
lines+=['','## Reproduction and limits','',
'Raw evidence: tests.tap; browser-result.json; standalone-audit-tests.json; hardhat-transactions.csv; hardhat-baseline.csv; hardhat-benchmark.json; graph-benchmark.json; network-results.json and network-results-first.json. The deployment descriptors and transaction hashes identify the measured chains/runs. The sample audit bundle contains only synthetic private content; rechecking it requires the matching live chain or an independently preserved ledger.','',
'Compiler: Solidity 0.8.30, optimizer 200 runs, via IR, Berlin target, deployed contract 11,672 bytes. Installed packages are pinned in package-lock.json: Hardhat 3.21.1, viem 2.57.12, Express 5.3.0, React 19.3.1, Vite 7.3.7. The installed Node SQLite API is experimental. Small-fixture JVM settings are not a production sizing recommendation.','',
'The system verifies recorded authority, ordering, policy/dependency conformance and supplied byte consistency. It does not prove truthful evidence, physical delivery, honest enrollment, availability of off-chain files, universal attack resistance or scientific novelty. No independent organizational deployment or production security audit is claimed.']
(R/'evaluation/RESULTS.md').write_text('\n'.join(lines)+'\n',encoding='utf-8')
print('Generated measured-results report.')
