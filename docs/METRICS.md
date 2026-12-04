# Extended metrics (added scripts)

Each command starts its own fresh isolated Hardhat chain, so it needs no running demo.

| Command | Produces | What it measures |
|---|---|---|
| `npm run metrics:gas` | `evaluation/metrics-gas.{json,md}` | Deployment gas, total gas and transactions per workflow for review masks 0–3 and the low-value branch, decision/grant/total gas at delegation depth 0/1/2, decision gas vs existing grant count, revocation gas |
| `npm run metrics:security` | `evaluation/metrics-security.{json,md}` | 24 on-chain misuse cases (observed vs expected `Rule` code); randomized tampering of an audit bundle (11 operations × `FUZZ_TRIALS`, default 200) with and without ledger access; false-positive rate |
| `npm run metrics:audit` | `evaluation/metrics-audit-scaling.{json,md}` | Full-ledger audit time vs history size (`AUDIT_SIZES`, default 10,50,100,250), linear fit and R², event-history JSON size, evidence verification time |
| `npm run metrics:bench-repeat` | `evaluation/hardhat-runK-*`, `metrics-stats.{json,md}` | Repeats the existing benchmark `BENCH_RUNS` times (default 5); p50/p95/p99 mean ± SD across runs, throughput ± 95% CI over batches, block-level stats |
| `npm run metrics:stats -- <prefix>... [--blocks]` | `evaluation/metrics-stats.*` | Same aggregation for any existing benchmark prefixes (use with `--blocks` against Besu) |
| `npm run metrics:network -- 5` | `evaluation/network-run-K.json`, `metrics-network-repeat.*` | Repeats the Besu outage experiment (needs Docker and the running validators) and reports mean ± SD per scenario |

## Besu throughput

Start the validators (`docker compose -f network/compose.yml up -d`), deploy once with the Besu `DEPLOYMENT_FILE`,
then point the benchmark at it and aggregate with block statistics:

```powershell
$env:RPC_URL='http://127.0.0.1:8546'; $env:CHAIN_ID='1337'
$env:DEPLOYMENT_FILE='.runtime/besu-deployment.json'
1..3 | ForEach-Object { $env:BENCH_PREFIX="besu-run$_"; node scripts/benchmark.mjs }
node scripts/metrics-stats.mjs besu-run1 besu-run2 besu-run3 --blocks
```

Report Besu numbers separately from Hardhat; Hardhat automines each transaction into its own block.

## Reporting notes

- Gas figures are deterministic; report them with the compiler settings already in RESULTS.md.
- Latency/throughput depend on the machine: run on the same Windows host as the earlier results and state the specs.
- The tamper fuzzing shows ledger-free replay cannot detect truncation or a substituted checkpoint on its own; that is why the audit compares against the ledger. Report both columns.
