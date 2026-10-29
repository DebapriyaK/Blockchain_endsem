# Review materials

Revised 27 October 2026. Current scope and selected papers; measured implementation results are in [../evaluation/RESULTS.md](../evaluation/RESULTS.md).

## 11. Review-ready material

### One-page proposal

**Title:** Policy-Driven Enterprise Workflow Accountability and Decision Provenance on a Permissioned Blockchain.

**Problem:** An enterprise outcome is difficult to audit when approval state, authority changes, supporting documents and policy context are spread across mutable applications. A chronological log alone may omit the reasons and authority behind a decision.

**Aim:** Implement a bounded workflow interpreter that enforces task dependencies and scoped authority while preserving a verifiable explanation of each recorded decision.

**Objectives:** enforce sequential, conditional and parallel tasks; support attenuated two-hop delegation; prevent requester and actor/principal conflicts; freeze policy/evidence versions; construct typed provenance; verify historical execution and document commitments; evaluate correctness, integrity, overhead and validator availability.

**Method:** Solidity contracts execute deterministic rules on Hardhat or a Besu QBFT network. A browser wallet signs each action. An Express application stores private evidence and salts, with SQLite metadata and a rebuildable projection. A separate event interpreter reconstructs workflow and authority history. Procurement supplies the case study; no payment system is included.

**Literature basis:** ten verified journal records, nine original studies and one survey. P1/P2/P3 support workflow/log concepts, P5 delegated capability ideas, P6/P8 evidence integrity, P7 authorization constraints, P9 hybrid architecture, P10 typed provenance. P4 remains abstract-only. Adjacent-domain methods are adaptations, not direct procurement validation.

**Expected contribution:** a specified integration and experimental evaluation of established mechanisms. The project does not claim a new consensus protocol, complete BPMN execution or automatic proof that documents and deliveries are truthful.

**Deliverables:** working portal/contracts/API, six-module architecture, revised literature matrix/analyses/BibTeX, tests, standalone audit verifier, reproducible raw measurements, network configuration, report, demo and presentation materials.

### Ten-slide presentation outline

1. Problem: approval state alone cannot explain a decision.
2. Research findings: compare ten papers and disclose access limits.
3. Selected contribution: process constraints + authority + history + provenance.
4. Six-module system architecture.
5. Workflow: manager, conditional parallel join, procurement, supplier, buyer.
6. Delegation: actor versus principal, two-hop attenuation and revocation.
7. Data and provenance: private bytes, commitments, policy versions, typed links.
8. Demonstration: one successful high-value request and one rejected attempt.
9. Evaluation: actual test counts, raw timing results and validator observations.
10. Limits, centralized alternative, governance and future work.

Use [slides.html](../docs/slides.html) for a browser presentation and PDF export.

### Approximately three-minute explanation

Our project asks a stronger question than whether a purchase request was approved: who made each decision, whose authority they used, what evidence they considered, and which policy and earlier decisions allowed it.

We reviewed ten recent journal papers. Workflow studies show how contracts and event logs can represent business processes. Delegation research supplies scoped authority ideas. The revised policy paper adds authorization constraints and separation of duties; the provenance paper adds agents, activities and entities. We reuse these established concepts rather than claiming that blockchain creates accountability automatically.

The system has six modules: the portal, workflow management, policy and delegation, the blockchain ledger, evidence management, and provenance and audit. Workflow and policy enforcement execute in the contract. The portal signs actions and the API controls access to private documents.

In our example, a manager reviews every request. A higher-value request additionally needs both finance and technical approval. Those decisions may arrive in either order, but procurement cannot issue an order until both succeed. The supplier then declares fulfillment and the buyer accepts or disputes it.

A reviewer can delegate authority for one request and one stage, with a cap, expiry and action restrictions. A subdelegate can only narrow that authority. We check actor and principal conflicts, all delegation ancestors and current role epochs. A request retains its original policy and quotation version even after a new policy is published.

Every decision creates a linked ledger record. Private files and stated reasons remain off-chain, with salted byte commitments. The audit interpreter replays policy, authority and dependencies and builds a graph connecting actors, decisions and evidence. It distinguishes changed documents from unavailable documents. An independent reader is needed if we want to remove reliance on the application operator's RPC service.

Our evaluation focuses on failed actions as well as successful ones: premature ordering, conflicting reviewers, expired or revoked grants, stale transactions and tampered audit data. We report measured results separately from literature findings. Hashes cannot prove a document truthful or a delivery real, and a single-host network does not demonstrate independently governed organizations.

### Likely faculty questions

| Question | Defensible answer |
|---|---|
| Why blockchain? | Joint execution/history under multiple validator operators; a signed centralized log is preferable when one trusted owner suffices. |
| What makes this substantial? | Conditional/parallel semantics, scoped authority lineage, temporal policy context and independently checkable provenance. |
| What is new? | The specified integration and evaluation; no unverified scientific novelty claim. |
| Is the parallel join proved by P2? | No. P2 excludes parallel gateways; we specify and test our own ALL join. |
| Why replace two papers? | The expanded scope needs policy constraints and typed provenance more directly than specialized log indexes and a broad audit survey. |
| Does P7 run our policy engine? | No. Its medical authorization model and off-chain policy evaluation differ from our bounded on-chain rules. |
| Can a delegate become more powerful? | Contract attenuation rejects wider scope, actions, cap or expiry; ancestry is checked on use. |
| What happens after role removal? | New actions lose eligibility; epochs invalidate older principal grants; valid past decisions retain their historical context. |
| Can the evidence be deleted? | Yes. Verification reports unavailability; backups and retention are required. |
| Does a hash prove a delivery happened? | No. It verifies supplied bytes relative to a commitment; delivery remains a signed claim. |
| Can the API forge approvals? | It lacks users' production keys. Contracts check signed transaction senders; demo keys are explicitly public fixtures. |
| Can the whole log be rewritten? | An independent ledger reader/checkpoint is needed to detect a completely substituted operator-controlled history. |
| Why not a graph database? | The graph is a logical model; SQLite and event replay suffice for this bounded workload. |
| What does one-validator failure show? | Observed availability under the configured four-validator network, not a general Byzantine-security proof. |
| Is this production ready? | No. Key management, independent governance, hardening, retention, external review and broader testing remain deployment responsibilities. |

### Reading order

P9 architecture → P1/P2 workflow → P3 event extraction → P5 delegation → P7 authorization constraints → P10 provenance model → P6/P8 evidence → P4 abstract and access caveat. The matrix and source-specific reviews preserve what was actually verified.

## 12. Verified journal references


**[P1]** Xuling Ye; Xingyu Tao; Jack C. P. Cheng; Markus König (2026). Cascaded and upgradable smart contracts for blockchain-aided construction business process management. *Automation in Construction 182, 106695*. [DOI: 10.1016/j.autcon.2025.106695](https://doi.org/10.1016/j.autcon.2025.106695); [publisher](https://www.sciencedirect.com/science/article/pii/S0926580525007356). [Reviewed full text/manuscript](https://www.researchgate.net/publication/398373948_Cascaded_and_upgradable_smart_contracts_for_blockchain-aided_construction_business_process_management).

**[P2]** Jun Jin; Le Yan; Yidan Zou; Jie Li; Zhen Yu (2024). Research on Smart Contract Verification and Generation Method Based on BPMN. *Mathematics 12(14), 2158*. [DOI: 10.3390/math12142158](https://doi.org/10.3390/math12142158); [publisher](https://www.mdpi.com/2227-7390/12/14/2158). [Reviewed full text/manuscript](https://mdpi-res.com/d_attachment/mathematics/mathematics-12-02158/article_deploy/mathematics-12-02158.pdf).

**[P3]** Fouzia Alzhrani; Kawther Saeedi; Liping Zhao (2024). A process-aware framework to support Process Mining from blockchain applications. *Journal of King Saud University - Computer and Information Sciences 36(2), 101956*. [DOI: 10.1016/j.jksuci.2024.101956](https://doi.org/10.1016/j.jksuci.2024.101956); [publisher](https://www.sciencedirect.com/science/article/pii/S1319157824000454). [Reviewed full text/manuscript](https://link.springer.com/article/10.1016/j.jksuci.2024.101956).

**[P4]** Sandeep Kumar Singh; Mamata Jenamani (2024). ProcessChain: a blockchain-based framework for privacy preserving cross-organizational business process mining from distributed event logs. *Business Process Management Journal 30(1), 239–269*. [DOI: 10.1108/BPMJ-11-2022-0558](https://doi.org/10.1108/BPMJ-11-2022-0558); [publisher](https://doi.org/10.1108/BPMJ-11-2022-0558). Abstract/preview reviewed only.

**[P5]** Rahma Mukta; Shantanu Pal; Kowshik Chowdhury; Michael Hitchens; Hye-young Paik; Salil S. Kanhere (2026). Zero trust-driven access control delegation using blockchain. *Blockchain: Research and Applications 7(1), 100319*. [DOI: 10.1016/j.bcra.2025.100319](https://doi.org/10.1016/j.bcra.2025.100319); [publisher](https://www.sciencedirect.com/science/article/pii/S2096720925000466). [Reviewed full text/manuscript](https://doi.org/10.1016/j.bcra.2025.100319).

**[P6]** Shan Wang; Ming Yang; Shan Jiang; Fei Chen; Yue Zhang; Xinwen Fu (2024). BBS: A secure and autonomous blockchain-based big-data sharing system. *Journal of Systems Architecture 150, 103133*. [DOI: 10.1016/j.sysarc.2024.103133](https://doi.org/10.1016/j.sysarc.2024.103133); [publisher](https://www.sciencedirect.com/science/article/pii/S1383762124000705). [Reviewed full text/manuscript](https://ws1994.github.io/shanwang.github.io/files/J2_JSA2024_BBS.pdf).

**[P7]** Ramadan Abdunabi; Md Al Amin; Rejina Basnet (2026). Enforcing authorization policy in body area networks: a blockchain and smart contract-based approach for integrity assurance. *International Journal of Information Security 25, article 132*. [DOI: 10.1007/s10207-026-01300-7](https://doi.org/10.1007/s10207-026-01300-7); [publisher](https://link.springer.com/article/10.1007/s10207-026-01300-7). [Reviewed full text/manuscript](https://link.springer.com/content/pdf/10.1007/s10207-026-01300-7.pdf).

**[P8]** Bilal Alagha; Ilker Ozcelik (2025). BEATS: Practical Audit Trail in Blockchain Systems. *IEEE Access 13, 109657–109669*. [DOI: 10.1109/ACCESS.2025.3582722](https://doi.org/10.1109/ACCESS.2025.3582722); [publisher](https://ieeexplore.ieee.org/document/11048856/). [Reviewed full text/manuscript](https://www.researchgate.net/publication/392995972_BEATS_Practical_Audit_Trail_in_Blockchain_Systems).

**[P9]** Thanh Linh Nguyen; Lam Nguyen; Thong Hoang; Dilum Bandara; Qin Wang; Qinghua Lu; Xiwei Xu; Liming Zhu; Shiping Chen (2025). Blockchain-Empowered Trustworthy Data Sharing: Fundamentals, Applications, and Challenges. *ACM Computing Surveys 57(8), article 195, 1–36*. [DOI: 10.1145/3718082](https://doi.org/10.1145/3718082); [publisher](https://dl.acm.org/doi/10.1145/3718082). [Reviewed full text/manuscript](https://doi.org/10.1145%2F3718082).

**[P10]** Erik Kleinsteuber; Tarek Al Mustafa; Franziska Zander; Birgitta König-Ries; Samira Babalou (2024). Managing Provenance Data in Knowledge Graph Management Platforms. *Datenbank-Spektrum 24, 43–52*. [DOI: 10.1007/s13222-023-00463-0](https://doi.org/10.1007/s13222-023-00463-0); [publisher](https://link.springer.com/article/10.1007/s13222-023-00463-0). [Reviewed full text/manuscript](https://link.springer.com/content/pdf/10.1007/s13222-023-00463-0.pdf).
