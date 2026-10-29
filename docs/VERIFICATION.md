# Final verification and corrections

Final verification: **29 October 2026**. The working academic prototype is covered by finite automated and browser checks. No claim of mathematical defect freedom or production certification is made.

| Finding | Type | Correction / verified outcome |
|---|---|---|
| Evidence INSERT had the wrong placeholder count | Implementation | Corrected SQL; authenticated upload/download, tampering and missing-file tests pass. |
| Revoked delegates retained private-document access | Implementation | Private reads now require a live applicable grant; a regression test verifies access before and denial after revocation. |
| Invalid authentication/upload field types could produce server errors | Implementation | Input-shape validation now returns client errors; malformed requests are tested. |
| Tests could address an older deployed contract | Test infrastructure | Every `npm test` compiles current source, starts a separate chain and deploys fresh fixtures. Startup checks source/runtime hashes. |
| Long-lived Besu chain exceeded an RPC log-range limit | Compatibility and implementation | Bounded/adaptive log pagination; two regression tests pass; the full retained Besu deployment replays successfully. |
| Child grant fixture widened its parent's expiry | Test fixture | Corrected the child expiry; the contract's attenuation rejection was the expected rule. |
| Initial 22-second recovery observation ended before progress resumed | Experiment design / operational finding | Preserved first run; extended observation and measured recovery at 78.63 s. |
| Two of four validators offline halted block production | Expected protocol behavior | Recorded as the intended quorum-availability boundary, followed by verified recovery. |
| Windows sandbox prevented subprocesses / Docker was stopped | Environment | Ran required tools with approved execution access and started the local Linux Docker engine. |

Final artifacts record:

- **24/24** isolated contract, API, baseline and audit-read tests passing (`evaluation/tests.tap`, `test-summary.json`).
- Successful real-browser request, parallel join, fulfillment, acceptance, provenance, evidence/export and mobile checks (`browser-result.json`).
- **5/5** standalone audit cases passing: valid, changed bytes, missing bytes, omitted event, forged checkpoint (`standalone-audit-tests.json`).
- **1,890/1,890** successful transactions in the final isolated local workload; raw samples and exact limits are retained.
- Successful four-validator workflow and one/two-validator outage/recovery observations, retained from 27 October (`network-results.json`).
- All four validator readers agree on a common checkpoint and historical replay passes on 29 October (`network-final-check.json`).
- Production frontend compilation, research-package consistency checks, one-column paper citation/content/layout checks and source-format checks accompany the handoff.

The concept's tested rules work within the bounded procurement model. The corrected defects were implementation or setup issues. The measurements also expose real limits: recovery can take tens of seconds, private evidence can be unavailable, and a single-host network does not establish independent organizational control. These limits are analyzed in the paper rather than removed from the results.
