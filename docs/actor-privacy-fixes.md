# Actor privacy and decision-form fixes

Approved scope: private decision notes are accessible only to their owner and Auditor; actor changes clear form drafts/files; decision forms show only currently authorized actions; detailed provenance is Auditor-only. Quotation/supporting-document access and basic workflow status/history remain available to authorized request participants.

Implementation: enforce note access and provenance filtering in the Express API, including direct downloads and old retained notes. Add a backward-compatible evidence-purpose column in SQLite and identify committed reasons from ledger history. Derive allowed decisions through contract simulation for direct and delegated authority. Reset form instances on identity/request/sequence changes and clear sensitive view state at sign-in. Keep the contract, existing Besu deployment, ledger and retained files intact.

Validation: reproduce API failures with regression tests before implementation; check author/Auditor access, cross-actor denial, filename and cross-request bypass attempts, allowed quotation reads, live/revoked/expired delegation, role changes, and contract-forbidden conflicts. Run the isolated suite, build/format checks, then an actual browser walkthrough on Besu covering privacy, actor switching, cleared text/files, post-decision form removal and Auditor-only provenance. Save synthetic browser artifacts under ignored .runtime paths.

Boundary: this restricts private file contents and application-provided provenance. Wallets, decisions and commitments already on the permissioned ledger remain readable by network operators. Public fixture demo wallets are educational identities, not production identity isolation.

## Verification — 4 December 2026

- 33/33 isolated contract/API/storage tests passed, including existing-schema migration, legacy-note access, author/Auditor access, private URL denial, note-digest reuse on another request, direct/delegated options, expiry/revocation, membership changes and conflicting authority.
- Website build and project formatting checks passed.
- The actual Chrome workflow on chain 1337 passed all seven stages. A second synthetic request exercised request switching and was rejected after the draft-isolation check. Reason text and selected attachments cleared between requests and between Finance/Technical identities while both had pending review stages. Decision forms disappeared after signing. Procurement had no form before Technical completed.
- The Requester could download the quotation but could not list/download the Manager's note or receive detailed graph/raw audit-request data. The Manager retained access to its own note. The Administrator could not use Auditor APIs. The Auditor received all seven retained documents, the graph and the private export. No browser console errors were recorded; the 390-pixel viewport did not overflow.
- All four Besu readers agreed on the completed request `0xf01a594356da40efb897f4b7926ff414b13f6b2da30dcacd81071bfee696f3d5` at checkpoint block 39752. Existing deployment/run and validator volumes were retained. The website was restarted after retaining a private SQLite/WAL backup under `.runtime/`.

Result summary: [browser evidence](../evaluation/actor-privacy-browser-2026-12-04.json), [isolated test summary](../evaluation/test-summary.json). Private bundle and screenshots remain in `.runtime/actor-privacy-2026-12-04/` and are excluded from Git.

## Local demo transaction explanation log

At the user's subsequent request, a collapsible Demo transaction log exposes only the signed-in account's own ledger action metadata for presentation explanations. It uses the existing local-demo guard and is omitted by the API outside that mode. The whitelist includes stage/outcome, policy, signer/effective principal, authority epoch, own permitted evidence/reason commitments, transaction/block references and action-chain hashes. It exposes no document contents or salts and does not restore other actors' private notes or the Auditor-only graph.

Verification: 34/34 isolated tests passed, including demo-off and own-account filtering checks. A focused Chrome check used existing request D2185FC8 without creating workflow transactions: the Manager log matched both known fingerprints and transaction block 37212; the Requester could not see the Manager's reason reference or download its note; the Auditor retained the full graph and seven documents. Desktop/mobile renders were inspected and no horizontal overflow or console errors were found. See [demo-log browser result](../evaluation/demo-transaction-log-2026-12-04.json). Local screenshots remain in `.runtime/demo-log-2026-12-04/`.
