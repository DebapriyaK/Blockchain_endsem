# Current project scope

Revised and implemented 27 October 2026. This document specifies the bounded design. See the root README for startup and evaluation/RESULTS.md for actual completion evidence. The main report now incorporates this scope.

## Recommended title and aim

**Policy-Driven Enterprise Workflow Accountability and Decision Provenance on a Permissioned Blockchain**

Build a bounded workflow framework that enforces approval dependencies and authority rules, preserves the policy and evidence context of each decision, and supports independently checkable reconstruction. Demonstrate it with enterprise procurement from request through approval, supplier fulfillment and buyer acceptance.

Technical depth comes from the formal process model, policy semantics, delegated authority, provenance relationships and verifiable audit procedure. A purchase request supplies an understandable case study for those mechanisms.

## Core conceptual modules

| Module | Proposed behavior | Conceptual substance |
|---|---|---|
| Workflow model and execution | Versioned templates define tasks, dependencies, conditional stages and an ALL-required approval join | Finite-state transitions, dependency graphs, safety invariants and process conformance |
| Policy and separation of duties | Decisions depend on role, assigned stage, request amount, organization and actor conflicts | Role-based plus attribute-based authorization; effective principal versus actual actor |
| Bounded delegation | Delegation identifies request, stage, actions, cap, expiry and parent authority; allow at most two delegation hops | Capability attenuation, authority lineage and revocation propagation |
| Historical policy management | Bind each request to an immutable template/policy version; record role epochs at actions | Temporal authorization and reproducible historical interpretation |
| Decision provenance and evidence | Represent decisions, people, evidence versions, policies and grants as linked records | Typed provenance graph, cryptographic commitments and causal/action relationships |
| Audit verifier | Reconstruct state and authority from valid committed events and verify supplied evidence against commitments | Event replay, integrity verification, conformance checking and explicit evidence limits |
| Permissioned network | Deploy the same Solidity contracts on a four-validator Besu QBFT network | Validator consensus, organizational governance and availability experiments |

This is a bounded template interpreter. Support sequential tasks, conditional branches and parallel approval tasks with an ALL-required join. Exclude arbitrary executable expressions, loops, a complete BPMN compiler, unrestricted workflow scripting and dynamic contract-code upgrades.

## Coherent demonstration

Use synthetic purchase requests and two immutable policy versions. Illustrative V1 rules: all requests require manager approval; requests above ₹25,000 additionally require finance and technical review. For the higher-value branch, finance and technical review can occur in either order, and both must succeed before an order is issued. These thresholds are demonstration parameters, not laws or industry standards.

```mermaid
flowchart TD
    S[Submitted request] --> M[Manager review]
    M -->|Rejected| R[Rejected]
    M -->|Approved| B{V1 amount above ₹25,000?}
    B -->|No| A[Authorized for procurement]
    B -->|Yes| F[Finance review]
    B -->|Yes| T[Technical review]
    F -->|Approved| J[Join: both approvals required]
    T -->|Approved| J
    F -->|Rejected| R
    T -->|Rejected| R
    J --> A
    A --> O[Procurement issues order]
    O --> V[Assigned supplier declares fulfillment with evidence]
    V --> C[Buyer accepts with evidence: completed]
    V --> D[Buyer disputes: disputed]
```

A supplier declaration and buyer acceptance are separate signed claims. The system records them; it cannot establish physical delivery. A dispute is an explicit terminal outcome in this implementation, with subsequent resolution outside scope.

For a ₹40,000 request, the manager grants a delegate authority over the manager-review stage. That decision links to the grant and quotation. Finance and technical review are then assigned separately. Procurement cannot issue the order until both approve. The supplier records fulfillment, and the buyer records acceptance or dispute.

## Rules that make the project substantive

- **Dependency safety:** a task can become actionable only after its required predecessor conditions are satisfied. Completing one branch never satisfies an ALL-required join. Rejected, disputed and completed workflows accept no further task decisions; a rejected parallel branch prevents the other branch from advancing the workflow.
- **Separation of duties:** the requester cannot approve; the same enrolled actor or effective principal cannot satisfy conflicting manager/finance approvals through different delegations. This relies on trusted enrollment linking accounts to organizational identities.
- **Authority attenuation:** a child grant cannot expand its parent’s request/stage scope, action set, amount cap or expiry. No cycles; maximum depth two. Check every ancestor when authority is exercised. Revoking a parent invalidates future use of descendants, without rewriting decisions already committed.
- **Historical correctness:** request policy/template versions are frozen at submission. A later V2 threshold applies to new requests. Current role eligibility and role epochs are rechecked for future actions; old decisions retain their original authority references. Removing/re-adding a role does not revive its old grants.
- **Version binding:** approvals attach to the exact submitted request and evidence versions. A changed quotation/request requires a linked new version or request with fresh required approvals; it cannot silently inherit approvals for different bytes.
- **Deterministic execution:** evaluate a fixed rule vocabulary on committed attributes. Do not make external document downloads or an external policy service part of consensus execution.
- **Transaction ordering:** parallel human reviews are still committed in ledger order. A shared request sequence/head may produce stale submissions; refresh/retry must preserve the signed decision context rather than silently modifying it.

Specify these as invariants and test them. Using a state machine and invariant tests does not by itself constitute a mathematical proof or a formal-verification tool result.

## Provenance model and audit questions

Use a graph with three familiar categories: **agents** (actors), **activities** (decisions/actions), and **entities** (request/evidence versions). W3C PROV provides a recognized vocabulary for those categories and their relationships. Policy and delegation records can be additional entities with clearly documented project-specific authorization links. This is a PROV-inspired model; full standards conformance is not claimed. [W3C PROV-O](https://www.w3.org/TR/prov-o/).

For each decision, retain actor, effective principal, stage, outcome, stated rationale, evidence commitments, request version, policy version, delegation lineage, role epoch, predecessors and transaction position. Use the previous design’s exact-byte commitments and per-request hash chain. Workflow dependency edges are acyclic; the complete typed graph need not be described as a DAG.

Implement queries such as: “Which evidence supported this decision?”, “Whose authority did this delegate use?”, “Which approvals allowed this order?”, “Which policy version applied?”, and “Which decisions refer to a superseded quotation?” These return recorded relationships and stated reasons; they do not infer hidden motives or evidence truth.

The verifier checks valid committed transactions against the designated deployment/run, replays the selected policy, checks authority and task dependencies, and recomputes content/link commitments. Missing content is unavailable, changed content is mismatched, and an omitted/reordered projection is inconsistent with the expected sequence/head. Check against an independently operated ledger reader or an explicitly trusted checkpoint. A bundle and checkpoint supplied solely by the same untrusted operator do not prove the ledger’s authenticity independently.

## Revised blockchain target and stack

**Recommended deployment target: Besu with QBFT; development/testing: Hardhat 3 and Solidity.** Retain TypeScript/Node, viem, Express, React/Vite and SQLite for the application and derived graph/index. The graph model does not require adding a graph database. Documents remain in access-controlled off-chain storage with retained salts and backups.

Besu currently supports QBFT private networks; its official tutorial provides a four-validator setup. Four validators permit a meaningful single-node outage experiment. Multiple processes on one laptop demonstrate protocol behavior, while independently governed machines are needed to demonstrate independent operational control. [QBFT configuration](https://docs.besu-eth.org/private-networks/how-to/configure/consensus/qbft), [four-validator tutorial](https://docs.besu-eth.org/private-networks/tutorials/qbft).

Possible validator operators are the buying organization, supplier organization, external auditor and a separate consortium operator. They are proposed governance roles, not claims of actual independent deployment. A validator vote is different from a business manager’s approval; network consensus does not replace application authorization.

Use consistent node/account allowlists on all nodes, plus contract-level enrollment/authorization. Besu’s local permissioning is per-node and must not be presented as an automatically global identity or confidentiality mechanism. Ledger participants can read public state. Keep confidential reasons and files off-chain; do not claim that a private network hides content from its validators. [Local permissioning](https://docs.besu-eth.org/private-networks/how-to/use-local-permissioning).

Besu adds a Java runtime or Docker image, persistent node directories, genesis/validator configuration and network monitoring. Verify actual release/JDK, compiler/EVM-fork compatibility and hardware in a setup experiment before pinning them. The prior single-node hardware estimate does not carry over: official private-network guidance notes environment-dependent requirements and a 4 GB JVM memory requirement. Do not promise that four validators and the app fit an unspecified laptop. [Installation](https://docs.besu-eth.org/private-networks/get-started/install), [requirements](https://docs.besu-eth.org/private-networks/get-started/system-requirements).

Fabric remains a justified alternative for certificate/MSP identity and private-data collections, but operating two blockchain platforms is not part of the core project. Besu retains the Solidity/EVM implementation while adding a permissioned consensus experiment.

## Evaluation and completion gates

1. **Specification:** two immutable template/policy versions, a finite rule vocabulary, actor/conflict matrix, delegation semantics, graph schema and invariants documented.
2. **Functional engine:** low- and high-value branches, parallel approval join, rejection, procurement, supplier declaration and buyer acceptance/dispute work with assigned identities.
3. **Authority tests:** valid two-hop delegation; widened child scope/cap/expiry rejected; parent revocation; requester/actor/principal conflicts; role removal/re-addition; wrong organization and expired grants.
4. **Historical tests:** V1 requests remain interpretable after V2 activation; replacement quotation cannot reuse old approval; past decisions remain historically attributable after permission changes.
5. **Audit tests:** graph queries return expected relationships; projection deletion/reordering/modification detected; changed and unavailable evidence distinguished; replay matches synthetic ground truth.
6. **Network tests:** normal operation, one validator offline, two validators offline and recovery, with committed throughput, latency and actual block production recorded. An outage test measures availability under that configuration; it does not prove resistance to arbitrary Byzantine attacks.
7. **Comparison:** implement a small centralized signed append-only workflow baseline with the same rules and workload, without a second frontend. Compare processing/audit cost and integrity behavior, describing the different trust assumptions explicitly. No performance or security result is asserted before testing.

The current contribution is a specified integration and experimental evaluation of established mechanisms: process enforcement, scoped authority, temporal policy interpretation, provenance and shared ledger execution. The ten selected papers still support that background; they do not establish that this integration is scientifically novel.

The previous effort estimate belongs to the simpler baseline. Schedule the revised scope by these completion gates against the actual academic deadline. The next two-day review can present this revised architecture, formal rules, illustrative graph and evaluation protocol without claiming a finished application.
