### Latency across 5 independent run(s) (successful ops; failures: 0)

| Concurrency | Pooled n | p50 ms (mean ± SD across runs) | p95 ms (mean ± SD) | p99 ms (mean ± SD) | Throughput ops/s (mean ± 95% CI over batches) |
| --- | --- | --- | --- | --- | --- |
| 1 | 3150 | 9.17 ± 5.72 | 20.25 ± 9.12 | 26.60 ± 12.90 | 112.43 ± 24.16 |
| 5 | 3150 | 35.46 ± 28.45 | 49.84 ± 38.56 | 56.73 ± 43.59 | 172.71 ± 34.63 |
| 10 | 3150 | 54.68 ± 20.24 | 97.26 ± 64.14 | 122.22 ± 61.41 | 172.29 ± 25.84 |

Whole-benchmark throughput: 141.75 ± 48.75 ops/s (SD over 5 run(s)), 95% CI ± 60.52.

### Block-level (from receipts)
Blocks containing benchmark txs: 9450; benchmark txs per block mean 1.00 (max 1); block interval 1.00 s ± 0.24; gas utilisation 0.19%.
