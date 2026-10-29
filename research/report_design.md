## 4. Synthesis and implications

P1 and P2 motivate guarded process execution; P3 and P4 motivate inspectable business-event histories. P2's reviewed model excludes parallel gateways, and P4's detailed methods remain inaccessible. Their results cannot validate the proposed parallel join. P5 informs delegated capabilities, while P6 and P8 distinguish evidence integrity from storage availability. P7 adds verified policy constraints and a separation-of-duties example. P9 gives hybrid architecture context. P10 adds agents, activities and entities as provenance categories and discusses graph and relational storage alternatives. See the DOI-linked matrix and analyses above.

P7 evaluates authorization in body-area networks, using timed colored Petri nets and off-chain policy evaluation with blockchain-anchored integrity. Our implementation evaluates a smaller procurement rule vocabulary on-chain; it does not reproduce the medical model or formal analysis. P10's provenance-generation method assumes sequential tools. Our parallel procurement dependencies and immutable decision corrections are specified and tested separately. An uncovered comparison cell is not proof of an unexplored scientific research gap.

The chosen adaptation joins these mechanisms in one bounded system: an immutable policy version selects the workflow branch; assigned or delegated identities make decisions; each decision commits to its context; a separate interpreter reconstructs historical authority and dependencies. Existing approaches support the ingredients, not a novelty claim for every combination.

## 5. Scope options and selected project

| Option | Capabilities | Assessment |
|---|---|---|
| Simple approval logger | One reviewer and a chronological list | Understandable baseline, insufficient conceptual depth for the requested scope. |
| Selected bounded interpreter | Sequential/conditional/parallel tasks; role and actor/principal conflicts; two-hop attenuation; versioned policy; typed provenance; replay | Substantial, coherent, testable academic implementation. |
| Full enterprise platform | Arbitrary BPMN, loops, policy scripting, integrations, contract upgrades | Excluded to keep semantics and evaluation defensible. |

### Workflow semantics

V1 requires manager review for every request. Requests above the illustrative ₹25,000 threshold additionally require both finance and technical approval, in either ledger order. The required extra-review mask is immutable per policy version. Later policy versions can alter threshold and review mask; they cannot rewrite earlier requests.

```mermaid
flowchart TD
 S[Submitted evidence version] --> M[Manager review]
 M -->|Reject| R[Rejected]
 M -->|Approve| B{High value?}
 B -->|No| A[Authorized]
 B -->|Yes| F[Finance review]
 B -->|Yes| T[Technical review]
 F --> J[ALL-required join]
 T --> J
 F -->|Reject| R
 T -->|Reject| R
 J --> A
 A --> O[Procurement issues order]
 O --> D[Supplier declares fulfillment]
 D --> C[Buyer accepts: completed]
 D --> X[Buyer disputes]
```

Rejected, completed and disputed are terminal. Ordering requires every selected review. Duplicate stage decisions cannot overwrite earlier decisions. A quotation change creates a linked new request version and starts fresh approvals. The previous history is retained. Fulfillment and acceptance are signed organizational claims, not proof of physical delivery. Dispute resolution is outside scope.

### Authorization and delegation

Each enrolled wallet has a unique person commitment, organization, role bitmask and epoch. Trusted administration must verify actual identity; one person must not be enrolled under multiple invented identities. Review assignments belong to the buyer organization; fulfillment belongs to the supplier organization. Current role eligibility is required when acting.

The requester cannot approve. Manager and finance approval cannot be satisfied by a conflicting actual actor or effective principal, including via delegation. Delegation is limited to review stages, one request, selected approve/reject actions, amount cap and expiry. A child cannot widen any parent limit. Maximum depth is two; cycles and requester grants are rejected. Every ancestor must remain active. Principal epoch changes prevent old grants from reviving after role removal and re-addition. Revocation blocks future use and leaves earlier valid decisions historically interpretable.

### Safety invariants

1. A task executes only when its selected predecessors are satisfied.
2. No single parallel approval satisfies an ALL-required join.
3. Terminal requests accept no further actions.
4. Actor and effective principal obey assignment, role, organization and conflict constraints.
5. Every exercised delegation remains within every ancestor's authority.
6. A request's policy and submitted evidence are immutable; revisions start fresh decisions.
7. Sequence/head and unique operation IDs make duplicates, omissions and stale writes detectable.
8. Replayed successful ledger history matches committed request state.

Tests exercise these properties; this is not a mathematical proof or a formal-verification result.

## 6. Honest blockchain justification and threat model

The motivating trust problem is shared accountability among buyer, supplier and auditor organizations without granting one application database operator sole control over history. A permissioned ledger distributes ordering and validation, while contracts enforce deterministic process and authority guards. Hashes make supplied byte changes detectable relative to a commitment; they do not establish truth, completeness or document availability.

A centralized database with signed append-only entries is a credible alternative. It is simpler to operate and can provide strong evidence when actors retain signatures and an independent checkpoint exists. Blockchain is justified only if organizations need jointly governed execution and accept validator governance costs. A local development node is an execution test; a four-process network on one host is a consensus demonstration, not independent organizational administration.

| Threat | Implemented response | Residual limit |
|---|---|---|
| Unauthorized action or bypassed interface | Contract checks assignment, roles, live grants and state | Trusted enrollment, key custody and administrator governance remain necessary. |
| Delegate exceeds authority | Scope, action, cap, expiry, ancestry and two-hop checks | Stolen valid keys can exercise their current authority. |
| Evidence changed or removed | Salted exact-byte SHA-256 commitment; mismatch/unavailable distinction | Retention and availability remain off-chain duties. |
| Projection omitted or modified | Replay expected contract/run events; sequence, head and state comparison | Independent ledger access or a separately trusted checkpoint is required. |
| Duplicate/stale transaction | Unique operation IDs and expected sequence | Users must refresh and explicitly sign again after a conflict. |
| Policy changed after approval | Immutable policy version plus historical role/grant events | Later eligibility changes still govern new actions. |
| Compromised central storage operator | No silent rewrite of committed history | An operator can deny access and may control a non-independent RPC endpoint. |
| Validator outage | Four-validator QBFT experiment | Outage tests do not prove arbitrary Byzantine resilience. |

Public ledger metadata, addresses and commitments are visible to network participants. Confidential text and files remain off-chain. SIWE authenticates key control, not organizational identity. There are no payments, tokens, public-chain fees, IPFS, AI, arbitrary workflow code or upgradeable contracts.

## 7. Architecture and tooling

```mermaid
flowchart TB
 U["1. User Portal<br/>React interface and wallet signatures"]
 subgraph OFF["Off-chain application services"]
  E["5. Evidence Management<br/>Authenticated API, private bytes and salts"]
  A["6. Provenance and Audit<br/>Historical replay, typed graph and verification"]
 end
 subgraph SC["Solidity contract: on-chain enforcement"]
  W["2. Workflow Management<br/>Conditional branches and parallel ALL join"]
  P["3. Policy and Delegation<br/>Roles, conflict checks and scoped two-hop grants"]
  P --- W
 end
 L["4. Shared Blockchain Ledger<br/>Four Besu QBFT validators; Hardhat for development"]
 U -->|Private files and signed login| E
 U -->|Actor-signed actions and commitments| SC
 U -->|Inspect and export| A
 SC -->|Atomic state changes and events| L
 L -->|Ordered ledger events| A
 E -.->|Authorized bytes and salts| A
 classDef portal fill:#f0f9f7,stroke:#166c69,color:#17324d
 classDef chain fill:#eaf1fb,stroke:#255ba1,color:#17324d
 classDef evidence fill:#fffbf2,stroke:#986016,color:#17324d
 classDef audit fill:#f8f4fd,stroke:#694a91,color:#17324d
 class U portal
 class W,P,L chain
 class E evidence
 class A audit
```

These are functional modules: workflow and policy enforcement are Solidity functions executed on the ledger. The API does not replace contract authorization. [Editable SVG](architecture.svg), [PNG](architecture.png), [print PDF](architecture.pdf), [module explanation](architecture.md).

| Module | Files / responsibilities |
|---|---|
| User portal | React browser UI; user-controlled signing, request creation, task actions, grants, timeline and integrity inspection. Public local demo signers are explicitly labeled. |
| Workflow management | Solidity finite stages; immutable policy-selected branch; parallel mask/join; terminal-state, duplicate and sequence guards. |
| Policy and delegation | Solidity membership/epochs, assignments, actor/principal conflicts, immutable policies, two-hop grant ancestry and revocation. |
| Blockchain ledger | Hardhat development chain or Besu QBFT; atomic state changes and ordered Action/registry events. |
| Evidence management | Express authenticated API; SQLite metadata/sessions; private files outside static root; 2 MiB upload bound and restricted content types. |
| Provenance and audit | Event interpreter, typed graph, commitment checks, request state/head comparison, standalone bundle verifier with separately configured RPC. |

### Data placement and commitments

On-chain: enrollment/role epochs, policy versions, immutable request amount and assignments, evidence commitments, grants/revocations, state, sequence/head and signed action context. Off-chain: exact document/reason bytes, random 32-byte salts, filenames, sessions and a replaceable SQLite projection. Back up both evidence files and metadata/salts together.

The evidence commitment is **SHA-256(salt || exact bytes)**. Text normalization is not performed. The action head is Ethereum **Keccak-256 of ABI-encoded** request ID, sequence, prior head, operation ID, task kind, actor, principal, grant ID, role epoch, timestamp and payload digest. SHA3-256 and Ethereum Keccak-256 are not interchangeable. The initial head is zero. The contract updates state and emits the corresponding event in the same successful transaction.

The audit graph contains agent nodes, action activities and entity nodes for requests, evidence, policies and grants. Typed edges identify actor, effective principal, evidence, recorded reason, policy, authority, revision, prior action and workflow dependency. This is PROV-inspired; full [PROV-O](https://www.w3.org/TR/prov-o/) conformance is not claimed. SQLite can hold a derived graph without a separate graph database.

### Runtime choices and verification sources

The installed dependency versions are pinned in package-lock.json. Solidity 0.8.30 is deliberately pinned; Berlin-targeted bytecode avoids newer opcodes when deployed on the configured private chain. This replaces the earlier uninstalled 0.8.37 proposal. Hardhat and Besu execute the same artifact. Node's SQLite avoids native driver compilation but is experimental in Node 24.11.1. JavaScript ESM is the delivered application language.

Official references: [Hardhat Node support](https://hardhat.org/docs/reference/nodejs-support), [Hardhat configuration](https://hardhat.org/docs/reference/configuration), [Vite guide](https://vite.dev/guide/), [Express 5](https://expressjs.com/en/5x/api.html), [Node SQLite](https://nodejs.org/docs/latest-v24.x/api/sqlite.html), [viem SIWE](https://viem.sh/docs/siwe/actions/verifySiweMessage), [EIP-4361](https://eips.ethereum.org/EIPS/eip-4361), [Besu QBFT tutorial](https://docs.besu-eth.org/private-networks/tutorials/qbft), [Besu local permissioning](https://docs.besu-eth.org/private-networks/how-to/use-local-permissioning), [Besu 26.10.1 release](https://github.com/besu-eth/besu/releases/tag/26.10.1).

The development setup binds services to loopback. Besu's Linux Docker containers run through Docker Desktop's Linux engine here. Demo genesis balances, validator keys and signers are public local fixtures. Production deployment requires independent operators, private keys, consistent allowlists, restricted RPC access, HTTPS and a reviewed governance process.
