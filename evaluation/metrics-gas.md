### Deployment
Deployment gas: 25,76,044; runtime bytecode 11672 bytes.

### Gas and latency per complete workflow (n = 20 each)
| Required reviews | Txs | Total gas (mean ± SD) | Wall time ms (mean) |
| --- | --- | --- | --- |
| none (extraReviews = 0) | 5 | 655084 ± 15 | 110.2 |
| finance only | 6 | 733957 ± 39 | 107.0 |
| technical only | 6 | 729481 ± 20 | 80.4 |
| finance + technical (parallel join) | 7 | 808121 ± 20 | 68.6 |
| amount <= threshold | 5 | 654930 ± 9 | 40.4 |

### Gas vs delegation depth (manager stage)
| Depth | Decision gas | Grant issue gas (per grant) | Total gas to decide |
| --- | --- | --- | --- |
| 0 (direct) | 118348 | - | 118348 |
| 1 | 142212 | 182757 | 324969 |
| 2 | 163942 | 204594 | 573130 |

### Decision gas vs number of existing grants
| Existing grants | Decision gas (mean) |
| --- | --- |
| 0 | 142212 |
| 25 | 142217 |
| 100 | 142214 |

Grant revocation gas: 45152 ± 4.
