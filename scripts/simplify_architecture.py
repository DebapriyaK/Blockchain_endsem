from pathlib import Path
R=Path(__file__).resolve().parents[1]/'research'
p=R/'build_architecture.py'
s=p.read_text(encoding='utf-8')
prefix=s[:s.index('text(40, 49,')].replace('1700, 1280, 2','1700, 1080, 2')
body='''text(60, 65, "Tracework: System Architecture", 36, "#162b48", True)
text(60, 104, "Six functional modules · Policy-driven workflow accountability and decision provenance", 21, "#586b83")
box(60, 180, 480, 190, "1. User Portal", ["Create requests and review tasks", "Sign decisions and delegations", "Inspect history and audit results"], "app")
box(610, 180, 480, 190, "2. Workflow Management", ["Sequential and conditional stages", "Parallel approvals: both required", "Guarded transitions and outcomes"], "app")
box(1160, 180, 480, 190, "3. Policy and Delegation", ["Roles and separation of duties", "Versioned rules and scoped grants", "Two-hop limits, expiry and revocation"], "app")
box(60, 620, 480, 190, "5. Evidence Management", ["Private quotations, reasons and receipts", "Retained exact bytes and random salts", "Controlled access and content hashes"], "storage")
box(610, 620, 480, 190, "4. Blockchain Ledger", ["Signed actions and ordered history", "Shared state and hash commitments", "Hardhat / four-validator Besu QBFT"], "chain")
box(1160, 620, 480, 190, "6. Provenance and Audit", ["Actor, decision and evidence links", "Historical authority and policy replay", "Verified / mismatched / unavailable"], "audit")
path([(540,275),(610,275)])
path([(1160,275),(1090,275)])
path([(300,370),(300,620)])
path([(850,370),(850,620)])
path([(1090,715),(1160,715)])
path([(300,810),(300,925),(1400,925),(1400,810)])
text(318, 520, "Private documents", 18, "#70551b")
text(868, 520, "Enforced actions", 18, "#234d86")
text(850, 980, "Workflow and policy enforcement execute in Solidity on the blockchain.", 21, "#26364d", True, "middle")
text(850, 1015, "Arrows show functional information flow. Evidence bytes stay off-chain; their commitments enter signed actions.", 17, "#586b83", False, "middle")
svg.append('</svg>')
(ROOT/'architecture.svg').write_text('\\n'.join(svg),encoding='utf-8')
ET.parse(ROOT/'architecture.svg')
img.save(ROOT/'architecture.png')
mermaid="""flowchart LR
 U[1. User Portal] --> W[2. Workflow Management]
 P[3. Policy and Delegation] --> W
 W --> L[4. Blockchain Ledger]
 U --> E[5. Evidence Management]
 L --> A[6. Provenance and Audit]
 E --> A
"""
(ROOT/'architecture.mmd').write_text(mermaid,encoding='utf-8')
(ROOT/'architecture.md').write_text("""# Simplified system architecture

![Six functional system modules](architecture.png)

[Download SVG](architecture.svg) · [Download PNG](architecture.png) · [Mermaid source](architecture.mmd)

```mermaid
"""+mermaid+"""```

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
""",encoding='utf-8')
print('Built simplified six-module SVG, PNG, Mermaid and explanation.')
'''
p.write_text(prefix+body,encoding='utf-8')
