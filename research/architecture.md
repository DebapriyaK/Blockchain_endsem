# System architecture

![Layered six-module architecture](architecture.png)

[Editable SVG](architecture.svg) · [High-resolution PNG](architecture.png) · [Print PDF](architecture.pdf) · [Mermaid source](architecture.mmd)

The diagram groups the six modules by where they execute. The portal sends wallet-signed actions directly to the blockchain RPC; private-file and audit requests use the authenticated API. Workflow and policy functions sit inside the same Solidity contract boundary.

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

| Module | Functionalities |
|---|---|
| 1. User Portal | Request creation, task queue, user signatures, decision history and audit inspection. |
| 2. Workflow Management | Sequential tasks, conditional branches, parallel ALL-required join and terminal outcomes. |
| 3. Policy and Delegation | Membership, roles, actor/principal conflicts, immutable policy versions, scoped two-hop grants, expiry and revocation. |
| 4. Blockchain Ledger | Atomic guarded state changes, ordered signed actions, commitments, sequence and action-hash chain. |
| 5. Evidence Management | Private document/reason bytes and salts, controlled upload/download, version binding and integrity checks. |
| 6. Provenance and Audit | Typed actor/action/evidence graph, historical authority/policy replay, dependency queries, exports and standalone verification. |

Workflow and policy enforcement are Solidity functions executed on the ledger; the diagram separates their logical responsibilities. The graph is a rebuildable projection. The API cannot authorize actions in place of the contract. Hardhat is the development chain; Besu QBFT is the permissioned-network target.

In the demonstration, manager approval activates the amount-dependent branch. High-value requests require both finance and technical approval. Procurement then issues an order, the supplier declares fulfillment, and the buyer accepts or disputes. Each decision records actor, principal, evidence, policy and authority context.

The blue path commits signed decisions. The purple path reconstructs ledger history. The dashed gold path supplies authorized evidence bytes and salts for content verification. Upload responses return commitments to the portal, which includes them in signed actions; file bytes do not enter the ledger. Ordinary responses and read calls are omitted for legibility. Module 6 includes both the server's audit view and the separately runnable verifier; an API audit alone is not independent verification.

The graph uses PROV-inspired agents, activities and entities with project-specific authority links. Document consistency does not establish truth or delivery. A standalone verifier requires independent ledger access or a separately trusted checkpoint. Four validator processes on one host demonstrate configured consensus behavior, not four independently governed organizations.
