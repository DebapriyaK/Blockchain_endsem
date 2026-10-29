# Simplified system architecture

![Six functional system modules](architecture.png)

[Download SVG](architecture.svg) · [Download PNG](architecture.png) · [Mermaid source](architecture.mmd)

```mermaid
flowchart LR
 U[1. User Portal] --> W[2. Workflow Management]
 P[3. Policy and Delegation] --> W
 W --> L[4. Blockchain Ledger]
 U --> E[5. Evidence Management]
 L --> A[6. Provenance and Audit]
 E --> A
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

The graph uses PROV-inspired agents, activities and entities with project-specific authority links. Document consistency does not establish truth or delivery. A standalone verifier requires independent ledger access or a separately trusted checkpoint. The prior detailed diagram is retained in archive/before_paper_revision/.
