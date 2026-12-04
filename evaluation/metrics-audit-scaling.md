### Full-ledger audit cost vs history size (3 repeats; includes RPC log retrieval, replay and per-request state check)

| Requests | Events | Audit time ms (mean ± SD) | ms / event | Event history JSON (KB) |
| --- | --- | --- | --- | --- |
| 10 | 82 | 43.0 ± 13.9 | 0.524 | 80.0 |
| 50 | 362 | 350.6 ± 39.4 | 0.968 | 385.4 |
| 100 | 712 | 604.7 ± 29.2 | 0.849 | 767.2 |
| 250 | 1762 | 407.9 ± 21.4 | 0.232 | 1913.3 |

Linear fit: audit_ms ≈ 237.3 + 0.1567 × events (R² = 0.2448).

### Evidence verification (SHA-256(salt‖bytes), 20 repeats)

| Documents | Size each (KB) | Verify ms (mean ± SD) |
| --- | --- | --- |
| 1 | 64 | 0.04 ± 0.01 |
| 1 | 1024 | 0.52 ± 0.05 |
| 7 | 64 | 0.29 ± 0.10 |
| 7 | 1024 | 3.58 ± 0.21 |
| 50 | 64 | 1.76 ± 0.43 |
| 50 | 1024 | 26.44 ± 1.33 |
