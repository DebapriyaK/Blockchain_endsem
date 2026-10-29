# System architecture

Current scope: **Policy-Driven Enterprise Workflow Accountability and Decision Provenance on a Permissioned Blockchain**. Proposed architecture, not an implemented system.

[SVG for slides](architecture.svg) · [PNG](architecture.png) · [Editable Mermaid](architecture.mmd) · [Scope](scope_revision.md) · [Literature alignment](literature_alignment.md)

```mermaid
flowchart TB
    U["Requester · Manager · Finance · Technical reviewer<br/>Procurement · Supplier · Governance admin"]
    A["Auditor"]
    UI["React + Vite portal<br/>Tasks · Decisions · Policy versions · Provenance graph"]
    W["User wallet<br/>Login signatures and actor-signed transactions"]
    API["Express / TypeScript API<br/>Sessions · Uploads · Authorized reads · Audit exports"]
    DB[("SQLite<br/>Drafts · Payloads · Derived graph and query index")]
    FILES[("Private evidence storage<br/>Exact document/reason bytes · Salts · Backups")]
    RPC["Besu JSON-RPC<br/>Transaction submission · State · Receipts · Logs"]
    IX["Event indexer and graph projector<br/>Valid committed events only · Replay / rebuild"]
    VERIFY["Standalone audit verifier<br/>Historical policy replay · Authority and dependency checks<br/>Evidence hashes · Sequence / predecessor links"]

    subgraph NET["Permissioned Besu network — Solidity application replicated on validators"]
        direction TB
        subgraph CONTRACTS["Logical smart-contract modules"]
            direction LR
            ENGINE["Workflow engine<br/>Assignments · Branches · Parallel approval join"]
            POLICY["Policy and identity registry<br/>Immutable versions · Roles · Organizations · Epochs"]
            DELEG["Delegation manager<br/>Scope · Two-hop lineage · Expiry · Revocation"]
            PROV["Provenance commitments and events<br/>Actor · Policy · Grant · Evidence · Predecessor"]
        end
        V["QBFT consensus — four validators<br/>Buyer organization · Supplier organization · Auditor organization · Consortium operator"]
        ENGINE -->|"check policy and eligibility"| POLICY
        ENGINE -->|"check every authority ancestor"| DELEG
        ENGINE -->|"atomic state update and event"| PROV
        CONTRACTS -. "same application executed and validated" .-> V
    end

    U --> UI
    A --> UI
    UI <-->|"login / content / graph queries"| API
    UI -->|"request signature"| W
    W -->|"signed transaction"| RPC
    API <-->|"read state and verify receipts"| RPC
    API <--> DB
    API <--> FILES
    RPC --> ENGINE
    RPC -->|"confirmed events / receipts"| IX
    IX -->|"rebuildable projection"| DB
    A --> VERIFY
    API -->|"evidence and graph bundle: verify before trusting"| VERIFY
    RPC -->|"ledger data from trusted node / checkpoint"| VERIFY

    classDef chain fill:#eaf2ff,stroke:#3561a7,color:#142e56
    classDef app fill:#e8f5f1,stroke:#2b7b69,color:#173e35
    classDef storage fill:#fff6e5,stroke:#ad7d28,color:#594318
    classDef audit fill:#f0eafb,stroke:#7654a6,color:#3a2855
    class ENGINE,POLICY,DELEG,PROV,V,RPC chain
    class UI,W,API,IX app
    class DB,FILES storage
    class VERIFY audit

```

## Read the diagram

The web portal provides task queues, decision forms, governance controls and the provenance view. A user wallet signs login messages and the actual workflow transactions. The API stores content and provides authorized reads; it does not act as every user's shared signing identity.

The workflow engine is the final enforcement point for task dependencies and transitions. It consults immutable template/policy versions, current identity/role epochs, and the delegation lineage. Business approval checks and validator consensus are separate responsibilities.

The logical Solidity modules can be implemented as a small contract suite with a single controlled transition entry point; boxes do not require a microservice per module. The same application is replicated on the network validators. Hardhat is used for development/tests and is not an extra consensus participant in the deployed Besu network.

The indexer reads successful committed transactions/events and maintains the SQLite graph projection. An indexed transaction hash is not enough: verify expected contract/run, receipt success, actor and envelope fields before projecting. The derived graph uses node/edge tables or JSON; it does not require a graph database.

The standalone verifier reconstructs decisions, policy context, delegation authority and dependencies using trusted ledger data, and recomputes the supplied content commitments. It treats the API's graph/evidence bundle as input to verify, not as authority. Missing evidence remains unavailable; matching bytes do not prove a claim is truthful.

## Responsibilities and placement

| Component | Responsibility | Main data |
|---|---|---|
| Portal / wallet | Present tasks and sign user actions | Current account, requested action, content commitments |
| API | Login, validation, durable uploads, authorized reads, exports | Sessions, retained rationale/evidence references, pending operations |
| Policy/identity registry | Versioned rule vocabulary, role/org eligibility, role epochs | Immutable policy/template IDs and role change history |
| Workflow engine | Task assignment, conditions, stage decisions, joins and terminal outcomes | Workflow/task states, actors/principals, dependency results |
| Delegation manager | Attenuation and ancestor validity at action time | Request/stage scope, action mask, cap, expiry, parent, revocation |
| Provenance events | Bind context to a committed action | Sequence, predecessor, actor, policy/grant refs, evidence commitments |
| Besu / QBFT | Shared EVM execution and validator agreement | Blockchain, receipts and replicated state |
| SQLite / evidence storage | Retained private content and rebuildable application view | Exact bytes/salts, drafts, payloads, graph nodes/edges, indexes |
| Indexer / verifier | Projection and independent checks | Valid committed events, trusted checkpoint, evidence bundle |

## Example transaction path

1. Save exact decision payload/evidence bytes durably, with salts. The browser checks their commitments.
2. The actor signs a decision referencing the request/task, policy version, grant, expected sequence and commitments.
3. The engine checks dependencies, assignment, conflicts and every applicable delegation ancestor. Rejection leaves workflow state unchanged.
4. A valid call atomically updates task/request state and emits the provenance envelope. QBFT validators agree on the block containing it.
5. After a successful receipt, the indexer updates the derived graph. Interrupted indexing can be recovered by replaying the ledger.
6. The auditor checks the ledger context and retained bytes, and follows actor, authority, policy, evidence and predecessor relationships.

## Important architecture decisions

- Freeze workflow/template policy versions for a request; recheck live role/revocation eligibility for future actions. Preserve historical references for past decisions.
- Evaluate rules on-chain using deterministic inputs. An off-chain policy editor/preflight check is helpful, but cannot be the only enforcement point.
- Keep names, reason text, quotations and receipts off-chain. Hashes and public metadata remain visible to network members.
- Enroll organizational identities explicitly. Multiple wallets alone do not prove different employees or independent organizations.
- Apply current Besu node/account allowlists consistently on each node; contract authorization remains necessary.
- Compare four-validator normal operation, one-validator outage, two-validator outage and recovery. An outage experiment is not a full Byzantine-security proof.
- Treat graph and signed-log baseline measurements separately from consensus/network measurements.

Besu documents QBFT and a four-validator private-network tutorial; the PROV-inspired graph vocabulary follows W3C's entities, activities and agents. These support the selected platform/model, not claims of completed project results. [Besu QBFT](https://docs.besu-eth.org/private-networks/how-to/configure/consensus/qbft), [network tutorial](https://docs.besu-eth.org/private-networks/tutorials/qbft), [W3C PROV-O](https://www.w3.org/TR/prov-o/).
