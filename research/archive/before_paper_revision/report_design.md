## 4. Synthesis and implications

### What is established

Workflow-linked contract execution, model-based checks, business-event extraction, bounded delegated access, off-ledger evidence handling, and integrity verification all have established research precedents. This project should adapt those ideas, not assert that putting approvals on a blockchain is new. P1–P2 concern workflow execution/specification, P3–P4 concern process traces, P5 concerns delegated authority, and P6–P8 concern evidence/log management. [P1](https://doi.org/10.1016/j.autcon.2025.106695), [P2](https://doi.org/10.3390/math12142158), [P3](https://doi.org/10.1016/j.jksuci.2024.101956), [P4](https://doi.org/10.1108/BPMJ-11-2022-0558), [P5](https://doi.org/10.1016/j.bcra.2025.100319), [P6](https://doi.org/10.1016/j.sysarc.2024.103133), [P8](https://doi.org/10.1109/ACCESS.2025.3582722).

Recurring patterns are explicit contract state, participant authorization, ledger events interpreted by an off-chain application, and external storage for content. Search and verification require their own designs: a useful history cannot be reconstructed from transaction identifiers alone. Hybrid designs recur because replicating all content makes confidentiality, storage, and query costs harder to manage. [P3](https://doi.org/10.1016/j.jksuci.2024.101956), [P7](https://doi.org/10.1016/j.comnet.2024.110683), [P9](https://doi.org/10.1145/3718082).

### Coverage is broader than approval outcomes

| Capability | Evidence in this selection | Consequence for this project |
|---|---|---|
| Task dependencies and valid execution | P1–P2 | Encode the small state machine explicitly. |
| Business-event histories | P3–P4 | Emit stable case IDs and business actions. |
| Scoped authority transfer | P5 | Record a delegation grant and check it at use. |
| File custody and integrity | P6, P8 | Link commitments to decisions and preserve bytes. |
| Log lookup and access | P7 | Use a local query index, then verify against the ledger. |
| Architecture and governance tradeoffs | P9–P10 | Explain identity, storage and trust assumptions separately. |

These are thematic mappings, not claims that each paper implements every listed prototype feature. Cascaded contract calls in P1 are not the same as a manager delegating authority. Mining events in P3–P4 is not itself workflow enforcement. Membership checking in P8 is not evidence retrieval.

### Does the literature record full decision provenance?

The verified material supports several pieces: execution order/state in P1–P3, authority/capability policies in P5, and document/custody commitments in P6–P8. It does **not** establish that every selected system records a human-readable reason, all supporting evidence, the actor’s organizational identity, authority as it existed at the time, and the immediately preceding decision as one complete record. For abstract-only papers especially, absence cannot be concluded. This observation defines a useful implementation checklist, not a demonstrated scientific gap.

Our design will explicitly capture those fields. It can demonstrate reconstructability of synthetic decisions, unauthorized-action rejection, scope/expiry/revocation checks, and post-commit evidence mismatch detection. It cannot demonstrate better enterprise governance, legal non-repudiation, real-world evidence truth, or distributed resilience on one laptop.

### Tradeoffs to explain

Privacy requires limiting what is replicated and acknowledging that addresses, timing, relationships, and small numeric values still reveal information. Keeping content off-chain reduces replication but creates retention and access-control duties. Contract enforcement adds transaction and wallet friction; an audit-only anchor is easier to integrate but cannot reject an invalid approval before it enters an ordinary workflow. Governance must assign enrollment, role changes, policy changes, and incident response to real owners. These are design implications consistent with the broader challenges reviewed in [P9](https://doi.org/10.1145/3718082) and [P10](https://doi.org/10.3389/fbloc.2026.1821246), not measured outcomes of this prototype.

## 5. Scope options and selected project

| Option | Concrete deliverable | Estimated effort after review | Suitability |
|---|---|---|---|
| A. Anchored approval audit log | Conventional purchase workflow; signed/hashed events committed to a local ledger | 5–6 weeks at 12 h/week | Simplest, but authorization enforcement mainly remains in the backend. |
| **B. Contract-enforced purchase workflow with evidence commitments** | Small state machine, scoped delegation, completion task, verified timeline | **8 weeks at 12 h/week** | **Recommended: clear contract behavior and manageable demonstration.** |
| C. Fabric consortium version | Similar workflow using organizational identities, peers and endorsement policies | 10–12 weeks at 12 h/week | Better enterprise identity fit; materially greater setup and operational burden. |

These are planning estimates for a beginner, not performance or delivery guarantees. B is selected for relevance, zero public-chain fees, a small demonstrable rule set, and easier local debugging. Choose a **purchase request** rather than a generic enterprise engine: a synthetic quotation supports submission, a manager’s reason supports a decision, and a receipt supports completion. No money moves through the contract.

### Refined title, problem and aim

**Title:** *A Blockchain-Based Purchase Approval Prototype with Scoped Delegation and Verifiable Decision Provenance*.

**Problem:** A purchase record may show a final status while the history of who approved it, under which authority, with which stated reason and evidence, is difficult to reconstruct or verify. The prototype will make those relationships explicit and testable using synthetic requests.

**Aim:** Implement and evaluate a bounded purchase workflow that enforces authorized transitions and links each committed action to its decision context and evidence.

Measurable objectives:

1. Implement all specified states/transitions and demonstrate both approval and rejection paths.
2. Reject the defined unauthorized, self-approval, invalid-state, and duplicate-action cases with unchanged workflow state.
3. Demonstrate one-level delegation for one request, including action restriction, amount cap, expiry, revocation, and loss of the principal’s role.
4. Reconstruct every committed action in the test corpus with actor, authority reference, predecessor and outcome; detect missing/reordered local projection entries.
5. Verify every retained original test evidence file and detect each deliberately modified version; distinguish unavailable content from mismatch.
6. Report measured transaction, query and evidence-verification latency and observed throughput under a declared synthetic workload, without claiming production scalability.

### Actors and permissions

| Actor | Allowed behavior | Boundaries |
|---|---|---|
| Requester | Create/edit a private draft; submit with an eligible assigned reviewer; read own request and evidence | Cannot approve own request, including through delegation. Submitted content is immutable in this MVP. |
| Assigned manager/reviewer | Approve/reject the assigned request; create/revoke its delegation; select procurement assignee on approval | Requires active reviewer role, submitted state and amount within fixed policy. |
| Delegated reviewer | Perform only the granted decision on the specified request before expiry | Must remain active/eligible; cannot re-delegate, change roles, or approve a different request. |
| Procurement assignee | Record completion and supporting evidence after approval | Must be the assigned active procurement account. No decision authority follows from this role. |
| Auditor | Inspect all synthetic workflow histories; retrieve authorized supporting evidence; export verification results | Read-only in the application. Ledger read access is not limited by a Solidity role. |
| Enrollment administrator | Register/deactivate accounts and assign roles; publish changes as chain events | Cannot silently rewrite history. The power to grant future authority remains a trusted governance function. |

Use six separate synthetic accounts for the walkthrough. Roles can overlap in a real organization, but the contract explicitly prohibits the requester from approving their own request. The administrator’s application role does not imply immunity to the laptop operator, who controls the entire demo network.

### Workflow states and valid transitions

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Submitted: requester submits immutable version
    Submitted --> Approved: assigned reviewer or valid delegate
    Submitted --> Rejected: assigned reviewer or valid delegate
    Approved --> Completed: assigned procurement account supplies evidence
    Rejected --> [*]
    Completed --> [*]
    Submitted --> Submitted: create or revoke scoped delegation
```

Draft is off-chain. Submission creates the on-chain request. Approval assigns one procurement completion task atomically, avoiding an unassigned approved request. Delegation events change authority, not business status; they still increment the request’s event sequence. There are no transitions out of Rejected or Completed. Corrections require a new request with an explicit `supersedesRequestId`; they never overwrite the old one.

Fixed demonstration policy: currency INR, amount in integer paise, **0 < amount ≤ 5,000,000 paise (₹50,000)**, one assigned reviewer, one completion assignee, no payment. This is a synthetic policy chosen for demonstration, not a regulatory threshold. Delegation lasts at most seven days and cannot grant an amount cap above the principal’s fixed limit. The principal retains the ability to decide; ledger order resolves competing submissions.

### Requirements, MVP and exclusions

Functional requirements: wallet-based sign-in and enrollment; private drafts; immutable submission; reason-required approve/reject actions; scoped grant/revoke delegation; assigned completion with evidence; event timeline; hash verification and export; role administration with audit events; clear pending/confirmed/reverted/unavailable states; rejection of invalid operations at the contract boundary. The API validates file size/type and recorded-reason presence; the contract can require a nonzero commitment but cannot read or judge the off-chain reason.

Nonfunctional requirements: reproduce a fresh synthetic demo from documented commands; use no paid infrastructure; keep private content out of chain calldata/events; expose local services only on loopback; preserve exact evidence bytes and backups; use prepared SQL statements; avoid private keys in application storage; remain understandable with a small number of screens. Set a **provisional usability target** of a p95 submission-to-receipt delay below five seconds at one automated client on the local node, excluding human wallet confirmation. Measure it and revise the target transparently if needed; correctness is mandatory, this timing is not promised.

The **MVP includes every core capability above**, with one-level delegation, one document per action, a single fixed policy, and a chronological list rather than a graph. A staged development milestone may omit delegation temporarily, but that milestone is not the completed proposed project.

Optional extensions after the MVP: multiple evidence files with a manifest commitment, a richer provenance graph, CSV process-log export compatible with mining tools, a second approval threshold, or a small independent-node enterprise deployment. Each extension needs a new testable requirement.

Explicit exclusions: generic BPMN execution/code generation; dynamic contract upgrades; payment/escrow/tokens; real procurement integration; AI scoring; SSI/VC infrastructure; recursive delegation; public-chain deployment; IPFS; Kubernetes; cloud hosting; real personal or commercial data; claims of legal compliance or production security.

## 6. Honest blockchain justification and threat model

### Parties and trust

An enterprise deployment would involve requesters and approvers within a buying organization, an independently operated auditor, and potentially a supplier organization. Multiple independently controlled participants matter when they need a shared execution history and do not want one organization to be the sole authority over that history. The proposed demo does not enroll a real supplier or distribute control; it illustrates application behavior for that possible setting.

Compared with an ordinary centralized database, an independently governed blockchain can provide shared ordering, replicated history, and agreed execution rules whose changes require the network’s governance. A signed append-only log with independent witnesses/checkpoints can offer substantial tamper evidence more simply. If one organization controls all users and infrastructure and everyone accepts its administrators, a conventional database with signatures, access control, backups and append-only auditing may be sufficient and preferable. Blockchain necessity is conditional, not assumed from the project title.

**Tamper evidence** means later alteration conflicts with an independently retained commitment or history. **Tamper prevention** means a particular unauthorized state change is rejected by the running rules. The prototype can reject invalid contract calls and detect changed files relative to its retained chain, but a laptop administrator can reset or replace the whole development chain. Exported receipts help explain the comparison; exports held by the same operator are not independent witnesses.

### Bounded threat model

| Threat | Intended prototype response | Remaining assumption/limit |
|---|---|---|
| Ordinary participant calls a forbidden function, bypassing UI/API | Contract checks role, assignment, state, scope and sequence | Correct contract implementation; test coverage is not a security audit. |
| Delegate acts outside grant, after expiry or revocation | Recheck grant and principal eligibility at inclusion time | Keys and network operator are trusted in the demo. |
| Database row, reason bytes or evidence file changed after commitment | Recompute commitments; compare sequence/head against chain | Authoritative chain and original verifier logic must remain trustworthy. |
| Local projection drops/reorders a committed event | Rebuild from receipts/logs; compare terminal sequence/head | Events never submitted to the chain cannot be recovered. |
| Repeated action or racing approvals | Idempotency key plus expected sequence; only one valid decision commits | UI must refresh after a stale-state rejection. |
| False quotation, dishonest reason, colluding approver | Record the actor’s claim and evidence commitment | Truth, collusion and physical delivery are outside the technical guarantee. |
| Stolen key, malicious administrator, laptop compromise, chain replacement | Document limitations; role deactivation affects future use | No credential-compromise prevention, independent consensus or host security guarantee. |
| Deleted evidence or service outage | Show unavailable; restore retained backups when possible | Hashes do not restore content or guarantee availability. |

Failed contract calls produce no successful workflow event because their state/log effects revert. Test receipts and backend rejection logs can record failed attempts, but those backend logs are not given the same ledger guarantee. The provenance view covers committed actions; it does not claim complete capture of every human or network activity.

## 7. Architecture and verified tooling recommendation

### Compare realistic approaches

| Approach | What it provides | Burden and limit | Decision |
|---|---|---|---|
| Hyperledger Fabric enterprise network | MSP/certificate identities, chaincode, organizational endorsement and private-data collections | Docker, WSL2/bash on Windows, organizations/CA/peers/orderer, chaincode deployment and certificate lifecycle | Defensible later enterprise option. The sample’s single Raft orderer remains a development simplification. |
| Local EVM through Hardhat 3 | Solidity execution, roles/state guards, receipts/events, local test accounts | Contract learning and wallet integration; one simulated node has no distributed trust | **Selected for the student MVP.** Application authorization is permissioned; the simulated ledger is not an enterprise permissioned network. |
| Conventional DB plus signed/append-only audit log | Simple workflow, mature access/query operations, integrity checkpoints | A central operator or independent witnesses must be trusted | Useful comparison and sufficient for some real single-owner deployments. |

Fabric’s official prerequisites recommend WSL2 and Docker Desktop on Windows. Its test network has two peer organizations and one ordering organization, with a single-node Raft service; the documentation warns against treating it as a production blueprint. Current documentation describes Fabric 3.x features, while 2.5 documentation labels that line LTS. Choose a matched release/samples set if the alternative is later selected; do not mix versions from different paper experiments. [Fabric prerequisites](https://hyperledger-fabric.readthedocs.io/en/latest/prereqs.html), [test network](https://hyperledger-fabric.readthedocs.io/en/latest/test_network.html), [current features](https://hyperledger-fabric.readthedocs.io/en/latest/whatsnew.html), [2.5 LTS documentation](https://hyperledger-fabric.readthedocs.io/en/release-2.5/upgrade_to_newest_version.html), [private data](https://hyperledger-fabric.readthedocs.io/en/latest/private-data/private-data.html).

### Selected tools, support and setup burden

| Tool | Role and reason | Setup/compatibility evidence and burden |
|---|---|---|
| Node.js **24 LTS**, npm, TypeScript | Shared runtime/language for backend, client and contract tests | Node’s release table identifies 24 as LTS. Install one current 24.x patch and record it. TypeScript adds type checking/configuration; lock package versions. [Node releases](https://nodejs.org/en/about/previous-releases), [TypeScript handbook](https://www.typescriptlang.org/docs/handbook/intro.html). |
| **Hardhat 3**, Node test runner + viem template | Local node, compilation, deployment, contract tests | Official docs call 3 stable and support maintained even Node versions from 22.13.0. Use the current 3.x template, not Hardhat 2 tutorials/plugins. ESM configuration and initial compiler download are required. [Status](https://hardhat.org/docs/reference/hardhat-2-end-of-life), [Node support](https://hardhat.org/docs/reference/nodejs-support), [starter template](https://hardhat.org/docs/getting-started). |
| **Solidity 0.8.37** | Fixed workflow contract | Official stable release verified. Pin this exact compiler; use explicit `evmVersion: "cancun"` for a conservative target on the local EVM. Run a compile/deploy smoke test before assuming the assembled stack works. [Release](https://github.com/argotorg/solidity/releases/tag/v0.8.37), [compiler installation](https://docs.soliditylang.org/en/latest/installing-solidity.html), [Hardhat configuration](https://hardhat.org/docs/reference/configuration). |
| **viem** | Browser/API RPC, ABI encoding, receipts, SIWE verification | Use the version selected by the Hardhat 3 template and align frontend/backend versions. Avoid adding another EVM client library. [Contract writes](https://viem.sh/docs/contract/writeContract), [SIWE verification](https://viem.sh/docs/siwe/actions/verifySiweMessage). |
| **Express 5** | Authentication/session endpoints, uploads, evidence reads and timeline API | Official installation requires Node ≥18; selected Node 24 meets it. Small route set, validation and session handling still need implementation. [Express installation](https://expressjs.com/en/starter/installing/). |
| **SQLite + better-sqlite3** | Drafts, immutable payload bytes, upload references, sessions, indexed chain projection | Maintainer requires a supported Node version and offers major-platform prebuilt binaries; active releases verified. Native binary availability must be checked on this Windows machine. No separate database server. [Maintainer documentation](https://github.com/WiseLibs/better-sqlite3), [releases](https://github.com/WiseLibs/better-sqlite3/releases). |
| **React + Vite**, TypeScript | Small forms, pending/confirmed states, timeline and verification screen | React documents Vite-based setup. Vite requires Node 20.19+ or 22.12+; Node 24 meets the documented floor. Introduces a build/dev server but no SSR framework. [React setup](https://react.dev/learn/build-a-react-app-from-scratch), [Vite requirements](https://vite.dev/guide/). |
| **MetaMask browser wallet + ERC-4361 SIWE** | User-held signing and backend session authentication | Use an injected EVM provider, without adding a wallet SDK for this prototype. Separate wallet transaction signing from login. Enrollment maps addresses to synthetic people/roles. [Provider API](https://docs.metamask.io/metamask-connect/evm/reference/provider-api/), [SIWE specification](https://eips.ethereum.org/EIPS/eip-4361). |
| **Local filesystem, SHA-256, backups** | Evidence bytes and exact-byte commitments | Use browser Web Crypto/Node crypto for SHA-256; never substitute SHA3-256 for Ethereum’s Keccak when computing contract hashes. Files are outside the web root; download only through authorized routes. No external storage service. [Node crypto](https://nodejs.org/docs/latest-v24.x/api/crypto.html), [Web Cryptography specification](https://www.w3.org/TR/webcrypto/). |
| **Node tests, Hardhat receipts/gas statistics, monotonic timers** | Assertions and measurements | Reuse the selected template’s test runner; use `performance.now()`/`node:perf_hooks` for durations. No large monitoring stack. [Hardhat testing entry points](https://hardhat.org/docs/getting-started), [Node performance APIs](https://nodejs.org/api/perf_hooks.html). |

Support/maintenance was verified from official documentation and release records on the search date. This is **documented compatibility**, not a completed laptop installation test. Exact npm patch versions will be pinned in a lockfile after the smoke test; no dependencies were installed for this research task. Avoid copying the historical Geth, Goerli, Fabric or other versions from papers into the new project.

Planning hardware assumption, not a vendor minimum: 64-bit Windows laptop, four CPU cores, 8 GB RAM and roughly 5–10 GB free disk; 16 GB RAM gives more browser/development headroom. Start natively with Node and loopback services. Use WSL2 only if a reproducible Windows toolchain issue requires it. Fabric would add Docker/WSL resource demands and is less comfortable at the lower end of this estimate. No GPU is needed.

Proposed local setup after the review: initialize the official Hardhat 3 Node-test-runner/viem template; compile a sample; start `npx hardhat node`; deploy locally; submit/read one event; then add the application modules. Configure RPC `127.0.0.1:8545`, chain ID `31337`, no public-network fork, and local application ports. The official node/deploy workflow is documented in [Hardhat Ignition’s local example](https://hardhat.org/ignition/docs/getting-started). First-run package/compiler downloads need internet; preinstalled dependencies permit the synthetic demo offline.

### Compact architecture

```mermaid
flowchart LR
    U[Requester / reviewer / delegate / procurement / auditor] --> UI[React + Vite]
    UI <--> W[Browser wallet]
    W -->|Actor-signed transaction| CH[Local Hardhat EVM\nWorkflow contract]
    UI <-->|SIWE session, payloads, evidence| API[Express API + event indexer]
    API <-->|Read receipts, state and logs| CH
    API <--> DB[(SQLite\nDrafts, sessions, payloads, projection)]
    API <--> FS[(Private local evidence files\nExact bytes + salts + backups)]
    CH -->|Ordered committed events| API
```

The backend does not submit every user’s action using one shared signing key. The wallet signs the transition; the backend stores content and reads the resulting receipt. Browser/backend role checks improve usability, while the contract remains the authorization boundary for committed transitions.

| Component | Responsibility | Authority/limit |
|---|---|---|
| Contract | State, actor eligibility, assignments, delegation, operation IDs, per-request sequence/head, events | Cannot inspect document truth or decide whether a prose reason is adequate. |
| Wallet | Sign login message and transaction, display account/network | Demonstrates control of a test key, not verified employment. |
| API | Validate input, preserve payload bytes, enforce content reads, issue sessions, verify receipts | Trusted for availability/confidentiality of off-chain content. |
| Indexer | Decode and project committed events; detect gaps; rebuild projection | Projection is derived, not authoritative. |
| SQLite/files | Drafts, sessions, descriptive metadata, evidence and salts | Backups needed; changes must be checked against commitments. |
| Frontend/verifier | Show request history, authority path and proof status; recompute hashes | Must distinguish pending, unavailable and mismatched evidence. |

### On-chain versus off-chain data

| Data | Placement | Reason/limitation |
|---|---|---|
| Random request ID, status, requester/reviewer/procurement addresses, integer amount, policy ID/version | On-chain state/events | Used in rules and ordering. Amount/address relationships leak metadata; synthetic data only. |
| Role activation/deactivation and authority events | On-chain | Historical role assignments can be reconstructed; real identity proof stays an enrollment responsibility. |
| Delegation ID, principal, delegate, request scope, decision mask, cap, expiry, revoked flag | On-chain | Must be checked at action inclusion, not trusted from a UI flag. |
| Action type, actor/principal, sequence, previous hash, payload/evidence commitments, resulting state | On-chain events; current head/sequence in state | Provides the reproducible accountability spine. |
| Names, departments, title, prose reason, quotation, receipt, document name/path, salts | Off-chain, restricted API/files | Avoid permanent content replication; retain bytes and access policy. |
| Draft edits, login challenge/session, pending operation journal, searchable projection | Off-chain SQLite | Operational convenience; projection requires verification. |
| Private keys | Wallet/test harness only | Never store in database, CSV, application repository or evidence exports. |

Keeping bytes off-chain is not full privacy: chain readers see actions, addresses, amounts and relationships, regardless of API permissions. Random salts reduce guessing of committed prose, but do not erase metadata leakage. Do not claim anonymity or regulatory compliance.

### Proposed entities and event fields

| Entity | Minimum fields |
|---|---|
| User / RoleChange | address, synthetic display name off-chain, active flag, role, authorityEpoch; grant/revoke actor and chain position |
| PurchaseRequest | requestId, requester, assignedReviewer, amountPaise, currencyCode, status, procurementAssignee, policyVersion, lastSequence, lastEventHash, immutable submittedPayloadHash, supersedesRequestId |
| Delegation | delegationId, requestId, principal, delegate, actionMask (APPROVE and/or REJECT), amountCapPaise, expiresAt, revoked, principalEpochAtGrant, grantEventHash |
| Evidence | evidenceId, requestId, actionId, uploader, mediaType, byteLength, exact-byte SHA-256 commitment, salt, private storage reference, retained/unavailable status |
| DecisionPayload | schemaVersion, requestId, operationId, action, outcome, exact reason text, evidence commitment/reference, request-version commitment, precedingEventHash, policy reference, recordedAtClient, optional superseded record reference |
| ActionEnvelope event | runId, requestId, sequence, operationId, action, actor=`msg.sender`, effectivePrincipal, delegationId or zero, current role/authority epoch, policyVersion, oldState, newState, assignee if relevant, payloadHash, evidenceHash, previousEventHash, eventHash |
| IndexedReceipt | chainId, contract address, block number/hash, transaction hash/index, log index, block timestamp, receipt status |

The contract computes the actor and effective authority; it does not trust an actor field supplied in a JSON payload. A delegated decision cites its grant; the grant cites its principal and current authority epoch. A direct decision records the reviewer and role epoch. Replaying role/delegation events gives authority **at the action’s ledger position**, rather than confusing current permissions with past permissions. Removing a principal’s reviewer role increments its epoch; re-adding the role does not silently revive old grants.

For each file or payload, commit `SHA256(random 32-byte salt || exact stored bytes)`. Keep the salt with the restricted record and give it to authorized verifiers. Preserve the exact UTF-8 JSON bytes rather than reserializing them later. For the contract action chain, compute `Keccak256(abi.encode(domain, runId, chainId, contractAddress, requestId, sequence, previousEventHash, action, actor, effectivePrincipal, authorityReference, policyVersion, oldState, newState, assignee, payloadHash, evidenceHash, operationId))`. Use unambiguous ABI encoding, not concatenated strings. The contract updates the head and emits this envelope atomically. This avoids circular hashing and binds the evidence/context commitments to a specific action.

For the MVP, allow one evidence file per submitted/decision/completion action. Requiring a quote at submission and a receipt at completion keeps the demonstration concrete; a decision may reference the already committed quotation or a new file. Multiple-file manifests are optional. An off-chain payload can be withheld or dishonest; a successful commitment does not certify its semantic adequacy.

### Core contract operations and rules

All mutating request operations use an `operationId`; actions on an existing request also use `expectedSequence`. Successful calls consume `(actor, operationId)` once. The contract computes predecessor/hash fields; callers cannot choose history order. Derive a new request ID unambiguously from the deployment run ID, contract address, requester and client request ID. Direct RPC calls must face the same guards as the UI. An eligible reviewer/delegate means an active address with the REVIEWER role, although only the assigned reviewer or scoped delegate can decide a particular request.

| Function, conceptual signature | Authorization and checks |
|---|---|
| `setRole(address, role, active)` | Enrollment admin only; emit RoleChanged, update authorityEpoch, no rewriting past grants. Bootstrap admin/roles are also recorded. |
| `submitRequest(clientRequestId, reviewer, amount, payloadHash, evidenceHash, opId)` | Active requester; eligible reviewer differs from requester; amount within fixed policy; nonzero commitments; unique derived request ID and opId. Starts sequence 1. |
| `delegateDecision(requestId, delegate, actionMask, cap, expiresAt, contextHash, expectedSequence, opId)` | Assigned active reviewer in Submitted state; active eligible recipient differs from requester and principal; nonempty decision-only mask; cap covers this amount but never exceeds principal limit; expiry in future and ≤7 days; only one live grant, no re-delegation. |
| `revokeDelegation(requestId, delegationId, reasonHash, expectedSequence, opId)` | Granting principal or enrollment admin; matching request; Submitted state; emit revocation; grant never deleted. |
| `decide(requestId, approve, procurementAssignee, payloadHash, evidenceHash, delegationId, expectedSequence, opId)` | Submitted state; direct assigned active reviewer OR matching active/unexpired/unrevoked grant with valid principal epoch, active delegate, action mask and amount cap; actor cannot equal requester. Approval assigns an eligible procurement actor atomically; rejection requires no assignee. |
| `completeRequest(requestId, payloadHash, evidenceHash, expectedSequence, opId)` | Approved state; active assigned procurement actor; nonzero completion/evidence commitments. Changes to Completed. |
| `getRequest`, `getDelegation`, event reads | Read-only; contract events/state are visible to local RPC readers. API controls document reads separately. |

The chain fixes the submitted amount/content commitment. A delegate cannot raise the amount, appoint another reviewer, grant authority, or complete procurement. Grants become unusable after a decision, even if their stored expiry is later. Revocation applies according to committed order: a decision already committed before revocation is not retroactively undone. At exactly `block.timestamp == expiresAt`, the grant is expired (`timestamp < expiresAt` required).

### One end-to-end example

1. An enrolled requester prepares **PR-001**, a synthetic ₹12,000 laptop-accessory request, and uploads a quotation. The API preserves the draft/bytes. The browser recomputes commitments and signs submission assigning Manager A. Receipt confirms sequence 1, Submitted.
2. Manager A grants Reviewer B authority to **approve only PR-001**, up to ₹15,000, for 24 hours. Sequence 2 records principal, scope, expiry and grant ID. This does not create a global approval right.
3. B signs approval with the stated reason “Within department budget; quotation checked,” referencing the quotation and grant. The contract checks the current grant/principal epoch and assigns Procurement C. Sequence 3 records Approved and the assignee.
4. C uploads a synthetic receipt and signs completion. Sequence 4 records Completed and the receipt commitment.
5. The auditor reconstructs 1→2→3→4, expands B’s authority back to A’s grant and role history, and verifies retained quotation/reason/receipt bytes. Changing the receipt yields mismatch; removing it yields unavailable. A second request shows a rejection reason. Separate tests cover expiry, revocation and attempted authority overreach.

### Prototype handling of practical issues

**Authentication and keys:** SIWE challenge must bind domain, URI, expected chain ID, account, random nonce, issued-at and short expiration. Validate signature and expected fields, consume the server-issued nonce once, then issue an opaque expiring session in an HttpOnly/SameSite cookie. Use Secure cookies under HTTPS; loopback HTTP during development has a documented local-only exception. Wallet possession does not enroll an employee: the admin’s address-to-role mapping is separate. Reject wrong-network actions. Development keys are public/disposable test credentials, never real credentials or funded accounts. [SIWE](https://eips.ethereum.org/EIPS/eip-4361), [viem validation](https://viem.sh/docs/siwe/utilities/validateSiweMessage), [signature verification](https://viem.sh/docs/siwe/actions/verifySiweMessage).

**Content and availability:** restrict uploads to small synthetic PDF/text files (suggested 5 MB limit); use server-generated storage names, byte-count and type validation, no executable serving, and authorized download routes outside the static web root. Document reads require an active account and either the requester relationship, assigned reviewer/procurement relationship, a currently valid scoped delegation, or the auditor role. Enrollment administration alone does not grant document-read access. Recheck this policy on each read; historical authority remains visible in audit records after a grant expires. Preserve payload/evidence bytes plus salts in backups. Verify both bytes and the action link. Distinguish “hash matches,” “hash mismatch,” and “content unavailable”; none is a truth judgment.

**Database/chain consistency:** stage content durably before signing, record pending operation ID and commitments, wait for receipt, verify its address/event/fields, then index confirmation. A crash after commit is repaired by replaying logs; an abandoned upload remains pending/unreferenced rather than being called an approval. Re-scan ranges on startup and compare local terminal sequence/head with contract state. Rebuild the projection, not the original reason bytes, from chain data.

**Duplicate/racing actions:** reject reused client request IDs, used operation IDs and stale expected sequences. Retrying an API upload returns the same staged record rather than creating multiple chain actions. Serialize transaction nonces per automated test account. For competing approve/reject calls, the first valid committed decision wins and the second fails state/sequence checks.

**Time assumptions:** use ledger ordering `(blockNumber, transactionIndex, logIndex)` plus per-request sequence as the primary order. Block timestamp is approximate chain time, used for coarse expiry; client time is display metadata only. Local-node time controls make deterministic expiry tests possible but do not demonstrate trustworthy real-world time. Concurrent revocation/decision is resolved by inclusion order.

**Reset and governance:** a local node can be restarted/reset; plan deterministic reseeding rather than assuming persistent consensus storage. Every deployment has a random `runId`, recorded with chain ID, contract address and bytecode hash. A changed run or missing deployment must be shown as a different demo history, never silently merged with the old SQLite projection. Retain exported receipts/backups per run. The prototype uses a fixed policy/contract; policy changes mean a new deployment/version, not an admin bypass of existing transitions.
