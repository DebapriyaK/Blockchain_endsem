### On-chain rule enforcement
| Attack / misuse | Expected rule | Observed | Blocked |
| --- | --- | --- | --- |
| Unenrolled account acts as manager | ACTOR | ACTOR | yes |
| Wrong-role member acts as manager | ACTOR | ACTOR | yes |
| Premature order before approvals | DEPENDENCY | DEPENDENCY | yes |
| Stale expected sequence | STATE_OR_SEQUENCE | STATE_OR_SEQUENCE | yes |
| Missing evidence commitment | COMMITMENTS | COMMITMENTS | yes |
| Missing reason commitment | COMMITMENTS | COMMITMENTS | yes |
| Order before parallel join completes (finance+technical missing) | DEPENDENCY | DEPENDENCY | yes |
| Manager decision repeated (stage already completed) | DEPENDENCY | DEPENDENCY | yes |
| Replay of an already-used operation ID | OPERATION | OPERATION | yes |
| Action on a completed (terminal) request | STATE_OR_SEQUENCE | STATE_OR_SEQUENCE | yes |
| Unenrolled account submits a request | REQUESTER | REQUESTER | yes |
| Duplicate request ID | SUBMISSION | SUBMISSION | yes |
| Delegate acts without any grant | ACTOR | ACTOR | yes |
| Non-principal issues a grant | GRANT_ISSUER | GRANT_ISSUER | yes |
| Grant cap below request amount | GRANT | GRANT | yes |
| Grant to the requester (conflict) | GRANT_CONFLICT | GRANT_CONFLICT | yes |
| Sub-grant widens permitted actions | ATTENUATION | ATTENUATION | yes |
| Sub-grant raises monetary cap | ATTENUATION | ATTENUATION | yes |
| Sub-grant outlives parent | ATTENUATION | ATTENUATION | yes |
| Third delegation hop (depth limit 2) | ATTENUATION | ATTENUATION | yes |
| Reject-action with approve-only grant | AUTHORITY | AUTHORITY | yes |
| Sub-delegate acts after ancestor grant revoked | AUTHORITY | AUTHORITY | yes |
| Delegate acts with expired grant | AUTHORITY | AUTHORITY | yes |
| Grant reused on a different request | AUTHORITY | AUTHORITY | yes |

24/24 cases rejected with the expected rule code.

### Audit-bundle tamper detection (200 randomized trials per operation)
| Tamper operation | Trials | Detected with ledger check | Detected by ledger-free replay |
| --- | --- | --- | --- |
| Flip one byte of a document | 200 | 200/200 | 200/200 |
| Swap a document's salt | 200 | 200/200 | 200/200 |
| Withhold a document | 200 | 200/200 | 200/200 |
| Delete one workflow event | 200 | 200/200 | 173/200 |
| Truncate history (drop last event) | 200 | 200/200 | 0/200 |
| Reorder two adjacent events | 200 | 200/200 | 200/200 |
| Change an event's actor address | 200 | 200/200 | 200/200 |
| Flip one byte of an event payload | 200 | 200/200 | 200/200 |
| Forge a new approval event (copy + new operation) | 200 | 200/200 | 200/200 |
| Alter event timestamp | 200 | 200/200 | 200/200 |
| Substitute checkpoint block hash | 200 | 200/200 | 0/200 |

False positives on 200 unmodified bundles: 0.

Ledger-free replay cannot detect changes that keep the history internally consistent (for example a wholesale self-consistent rewrite); the ledger comparison closes that gap.
