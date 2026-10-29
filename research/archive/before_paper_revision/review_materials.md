# Review materials

Prepared 15 October 2026. Extracted from the original baseline in [report.md](report.md); application implementation has not started.

> **Current scope:** [scope_revision.md](scope_revision.md) supersedes the simpler proposal and effort estimate below. The reading notes, references and general audit limitations remain useful; update presentation scope/architecture slides to the revised direction.

## 11. Review-ready material

### 11.1 One-page proposal

**Title:** A Blockchain-Based Purchase Approval Prototype with Scoped Delegation and Verifiable Decision Provenance.

**Context and problem:** Enterprise purchase records can retain an outcome while making the decision path hard to inspect: the actor, authority, stated reason, supporting evidence, and preceding action may be fragmented or editable. Recent journal work already provides workflow contracts, process-event extraction, delegated authorization, and hybrid evidence-storage patterns. This project is an implementation and evaluation of selected patterns, not a novel blockchain algorithm.

**Aim:** Build a small auditable purchase-request prototype and evaluate whether it enforces the specified permissions/transitions and reconstructs committed decisions with verifiable supporting commitments.

**Objectives:** (1) implement submission, approval/rejection and completion; (2) reject unauthorized/self-approval and invalid transitions; (3) enforce one-request, one-level delegation with expiry/revocation; (4) link actor, authority, reason/evidence and predecessor for each action; (5) detect changed evidence and identify missing evidence; (6) measure local latency/throughput under a declared workload.

**Scope and actors:** Synthetic INR requests up to ₹50,000; requester, assigned manager, eligible delegate, procurement assignee, auditor, and enrollment administrator. Off-chain Draft → on-chain Submitted → Approved → Completed, or Submitted → Rejected. Approval atomically assigns the completion task. Submitted records are immutable; corrections create linked new requests.

**Design and tools:** One Solidity contract on a local Hardhat 3 EVM. Node 24/TypeScript, viem, Express 5, React/Vite, SQLite and private local files. Wallet signatures identify accounts; an administrator enrolls roles. Contracts enforce rules and commit action/evidence hashes; sensitive descriptions, reason text and documents remain off-chain. An event-derived timeline verifies retained bytes and historical authority references.

**Evaluation and deliverables:** A reproducible six-account demonstration; positive/negative contract and integration tests; tampered/missing-evidence cases; authority/order reconstruction; raw and summarized timing/throughput data. Deliver source/configuration, seed data, diagrams, setup guide, test evidence, final report and demo recording.

**Schedule and feasibility:** Eight weeks at 12 hours/week after the review, assuming an individual beginner and a normal laptop. No public-chain fees or paid infrastructure. The two-day review presents verified literature, finalized scope, architecture and evaluation plan, not completed software.

**Contribution and limits:** A documented, reproducible adaptation of established techniques with explicit authority/evidence links and adversarial test scenarios. The single-node demo does not establish independent consensus, evidence truth, real credential security, legal compliance or enterprise performance. A conventional signed/append-only database may be sufficient when one operator is accepted by all parties.

### 11.2 Suggested ten-slide outline

| Slide | Message | What to show / references |
|---|---|---|
| 1 | Problem and bounded aim | Purchase record versus reconstructable decision path; refined title. |
| 2 | Search and evidence quality | Date/window, eight research + two reviews, direct versus transferable work, access caveats. |
| 3 | What prior research already does | P1–P4: workflow dependencies, model checks, event reconstruction. |
| 4 | Techniques reused | P5 delegation; P6–P8 evidence/log verification; P9–P10 context. Compact matrix with citations. |
| 5 | Selected scope and contribution | Option B, one scenario, measurable objectives, explicit exclusions; no novelty claim. |
| 6 | Workflow and authority | State diagram; direct versus delegated approval; expiry/revocation. |
| 7 | Architecture and data | Component diagram; on-chain commitments versus private retained content; selected stack. |
| 8 | Illustrative provenance walkthrough | PR-001 submit → grant → approve → complete; reason, evidence and authority links. Label “proposed behavior.” |
| 9 | Evaluation and limitations | Negative tests, changed/missing evidence, reconstruction and stated timing workload; single-node trust limitation. |
| 10 | Progress and completion plan | Research/design complete, application not started; eight-week gates, risks and next step. |

Use brief author-year citations on each relevant slide and place the complete ten references in presentation notes or an appendix. Avoid a crowded slide containing the entire CSV.

### 11.3 Two-minute practice explanation

Approximately 240 words; practice at about 120 words per minute.

> My project is a purchase approval prototype that records who acted, under what authority, with what stated reason and evidence, and in what order.
>
> I reviewed ten recent journal papers covering blockchain workflows, process logs, delegated access, and audit evidence. Eight are original research and two are reviews. These techniques already exist, so I am not claiming a new blockchain algorithm. My contribution is a focused, reproducible implementation and evaluation.
>
> A requester submits a synthetic purchase request. The assigned manager approves or rejects it with a reason. The manager can delegate a specific decision on that request to another eligible person, with an expiry and an amount cap. Approval assigns a procurement task, and completion requires supporting evidence.
>
> A Solidity contract checks permissions, delegation, and valid state changes. It records action metadata and commitments. Reasons and documents remain in local storage. An auditor sees the ordered history, follows delegated authority back to its grant, and checks whether retained evidence matches the committed bytes.
>
> I recommend a local Hardhat network with a small Node, React, and SQLite application. I will test valid paths, unauthorized actions, expired or revoked delegation, invalid transitions, changed evidence, and history reconstruction. I will also measure local performance without presenting it as enterprise capacity.
>
> The limitations are clear. Hashes do not prove evidence is truthful, and one laptop does not demonstrate independent consensus. For a trusted single organization, a signed database log may be enough. The current review presents verified literature and a finalized design; implementation is planned over eight weeks.

### 11.4 Ten likely faculty questions

1. **What is your contribution if novelty is not the goal?** A reproducible adaptation of established workflow, delegation and evidence-commitment patterns, with explicit provenance fields, meaningful negative tests and documented tradeoffs. I claim engineering implementation/evaluation, not an original scientific algorithm.
2. **Why use blockchain rather than a database?** Shared rules and history can matter when independently controlled parties do not accept one administrator. A signed append-only database is often sufficient within one trusted operator; the project will explain this boundary.
3. **Who runs the blockchain?** In the prototype, I run one local development node. An enterprise version would need independently controlled organizations and agreed governance; I do not claim that deployment has been demonstrated.
4. **What exactly is decision provenance?** Outcome, stated reason, evidence commitments, actor, applicable role/delegation and policy version, linked to preceding actions. It records the decision’s documented context, not the actor’s true motives.
5. **Can an employee approve their own request?** The contract checks actor versus requester, including delegated decisions. UI restrictions alone are insufficient; the negative test calls the contract directly.
6. **How is delegation controlled?** One request, decision-only action mask, bounded amount, expiry, revocation, active delegate and valid principal role epoch. No onward delegation. Every delegated decision cites its grant.
7. **What if a document is changed, deleted or false?** A changed retained file fails the commitment check. A deleted file is unavailable. A false original file can still match its commitment; truth and retention need separate controls.
8. **How is confidentiality protected?** Private prose/files stay off-chain behind authenticated routes. Ledger metadata remains visible to chain readers. This prototype uses synthetic data and makes no claim of complete confidentiality or compliance.
9. **How will you demonstrate success?** Reproducible valid and invalid scenarios, complete authority/order reconstruction for a declared corpus, correct mismatch/unavailable results, and raw latency/throughput measurements under stated settings. No benchmark numbers are claimed before testing.
10. **Can this be completed individually, and what is already done?** Research, selection, scope, architecture and evaluation planning are prepared. Application implementation has not started. One fixed workflow, contract and local stack are planned for eight weeks at 12 hours/week, with explicit completion gates and fallback scope if needed.

### 11.5 Prioritized reading order

The reviews in this package are prepared research notes. They do not mean the student has already read all ten papers personally.

1. **P9:** orientation—reference architecture and privacy/storage tradeoffs; focus Sections 4 and 6.
2. **P3:** event semantics—why a transaction list is not a useful process history; focus Sections 3–5.
3. **P1:** workflow dependencies and validation boundaries; focus architecture, scenarios and limitations in the author manuscript.
4. **P2:** requirement/model-to-rule discipline; focus the supported BPMN subset and case/evaluation.
5. **P5:** delegation scope and verification; focus Sections 4–5, not all cryptographic derivations initially.
6. **P6:** evidence custody and off-ledger content; focus protocol/storage and evaluation design.
7. **P8:** membership checking versus document retrieval; focus architecture and limitations.
8. **P7:** read abstract/preview now; obtain institutional full text before deeper methodological claims.
9. **P4:** read structured abstract now; seek full text for privacy and implementation specifics.
10. **P10:** audit context and adoption limitations; treat secondary organizational performance claims cautiously.

### 11.6 Decisions finalized and issues still open

**Finalized recommendations**

- [x] Scenario: synthetic purchase request; INR up to ₹50,000; no payment.
- [x] Scope B: contract enforcement plus off-chain evidence/context commitments.
- [x] States: Submitted, Approved, Rejected, Completed; Draft off-chain.
- [x] Assigned reviewer, no self-approval, approval assigns completion task.
- [x] One-level request-specific delegation with action/cap/expiry/revocation/role-epoch checks.
- [x] Historical provenance schema, per-request sequence/head and receipt-linked events.
- [x] Local EVM stack, SQLite/private files, wallet-based sign-in and separate enrollment.
- [x] Evidence truth/availability and single-laptop trust limits stated explicitly.
- [x] Eight original journal articles + two reviews; access labels and consistent references.
- [x] 48-hour preparation plan, 96-hour implementation estimate and evaluation protocol.

**Open implementation/review issues**

- [ ] Confirm faculty acceptance of the scoped implementation contribution and exact submission dates.
- [ ] Complete Node/Hardhat/compiler/wallet/SQLite smoke test; pin actual npm patch versions.
- [ ] Confirm actual laptop resources and familiarity with TypeScript/React; revise effort estimate if needed.
- [ ] Obtain lawful full text of P4/P7 if institutional access is available; compare P1 manuscript with the final version if accessible.
- [ ] Finalize upload media types, local retention/backup location and exact session timeout.
- [ ] Finalize browser/account walkthrough ergonomics and raw result CSV schema.
- [ ] Measure all performance outcomes; no throughput or latency result exists yet.
- [ ] If independent trust is later required, define organizations, identity administration, endorsement/validator governance and deployment separately.

### 11.7 Complete journal references

The following ten entries are the selected journal papers. DOI links identify the articles, not a separate preprint. Accessed/verified 15 October 2026. The corresponding [references.bib](references.bib) uses the same authors, titles, years and identifiers.


**[P1]** Xuling Ye; Xingyu Tao; Jack C. P. Cheng; Markus König (2026). Cascaded and upgradable smart contracts for blockchain-aided construction business process management. *Automation in Construction 182, 106695*. [DOI: 10.1016/j.autcon.2025.106695](https://doi.org/10.1016/j.autcon.2025.106695); [publisher](https://www.sciencedirect.com/science/article/pii/S0926580525007356). [Reviewed full text/manuscript](https://www.researchgate.net/publication/398373948_Cascaded_and_upgradable_smart_contracts_for_blockchain-aided_construction_business_process_management).

**[P2]** Jun Jin; Le Yan; Yidan Zou; Jie Li; Zhen Yu (2024). Research on Smart Contract Verification and Generation Method Based on BPMN. *Mathematics 12(14), 2158*. [DOI: 10.3390/math12142158](https://doi.org/10.3390/math12142158); [publisher](https://www.mdpi.com/2227-7390/12/14/2158). [Reviewed full text/manuscript](https://mdpi-res.com/d_attachment/mathematics/mathematics-12-02158/article_deploy/mathematics-12-02158.pdf).

**[P3]** Fouzia Alzhrani; Kawther Saeedi; Liping Zhao (2024). A process-aware framework to support Process Mining from blockchain applications. *Journal of King Saud University - Computer and Information Sciences 36(2), 101956*. [DOI: 10.1016/j.jksuci.2024.101956](https://doi.org/10.1016/j.jksuci.2024.101956); [publisher](https://www.sciencedirect.com/science/article/pii/S1319157824000454). [Reviewed full text/manuscript](https://link.springer.com/article/10.1016/j.jksuci.2024.101956).

**[P4]** Sandeep Kumar Singh; Mamata Jenamani (2024). ProcessChain: a blockchain-based framework for privacy preserving cross-organizational business process mining from distributed event logs. *Business Process Management Journal 30(1), 239–269*. [DOI: 10.1108/BPMJ-11-2022-0558](https://doi.org/10.1108/BPMJ-11-2022-0558); [publisher](https://doi.org/10.1108/BPMJ-11-2022-0558). Abstract/preview reviewed only.

**[P5]** Rahma Mukta; Shantanu Pal; Kowshik Chowdhury; Michael Hitchens; Hye-young Paik; Salil S. Kanhere (2026). Zero trust-driven access control delegation using blockchain. *Blockchain: Research and Applications 7(1), 100319*. [DOI: 10.1016/j.bcra.2025.100319](https://doi.org/10.1016/j.bcra.2025.100319); [publisher](https://www.sciencedirect.com/science/article/pii/S2096720925000466). [Reviewed full text/manuscript](https://doi.org/10.1016/j.bcra.2025.100319).

**[P6]** Shan Wang; Ming Yang; Shan Jiang; Fei Chen; Yue Zhang; Xinwen Fu (2024). BBS: A secure and autonomous blockchain-based big-data sharing system. *Journal of Systems Architecture 150, 103133*. [DOI: 10.1016/j.sysarc.2024.103133](https://doi.org/10.1016/j.sysarc.2024.103133); [publisher](https://www.sciencedirect.com/science/article/pii/S1383762124000705). [Reviewed full text/manuscript](https://ws1994.github.io/shanwang.github.io/files/J2_JSA2024_BBS.pdf).

**[P7]** Wenxian Li; Yong Feng; Nianbo Liu; Yingna Li; Xiaodong Fu; YongTao Yu (2024). A secure and efficient log storage and query framework based on blockchain. *Computer Networks 252, 110683*. [DOI: 10.1016/j.comnet.2024.110683](https://doi.org/10.1016/j.comnet.2024.110683); [publisher](https://www.sciencedirect.com/science/article/pii/S1389128624005152). Abstract/preview reviewed only.

**[P8]** Bilal Alagha; Ilker Ozcelik (2025). BEATS: Practical Audit Trail in Blockchain Systems. *IEEE Access 13, 109657–109669*. [DOI: 10.1109/ACCESS.2025.3582722](https://doi.org/10.1109/ACCESS.2025.3582722); [publisher](https://ieeexplore.ieee.org/document/11048856/). [Reviewed full text/manuscript](https://www.researchgate.net/publication/392995972_BEATS_Practical_Audit_Trail_in_Blockchain_Systems).

**[P9]** Thanh Linh Nguyen; Lam Nguyen; Thong Hoang; Dilum Bandara; Qin Wang; Qinghua Lu; Xiwei Xu; Liming Zhu; Shiping Chen (2025). Blockchain-Empowered Trustworthy Data Sharing: Fundamentals, Applications, and Challenges. *ACM Computing Surveys 57(8), article 195, 1–36*. [DOI: 10.1145/3718082](https://doi.org/10.1145/3718082); [publisher](https://dl.acm.org/doi/10.1145/3718082). [Reviewed full text/manuscript](https://doi.org/10.1145%2F3718082).

**[P10]** Jianfeng Wu; Haining Wang; Xinze Xu (2026). The application of blockchain technology in the audit system. *Frontiers in Blockchain 9, 1821246*. [DOI: 10.3389/fbloc.2026.1821246](https://doi.org/10.3389/fbloc.2026.1821246); [publisher](https://www.frontiersin.org/journals/blockchain/articles/10.3389/fbloc.2026.1821246/full). [Reviewed full text/manuscript](https://www.frontiersin.org/journals/blockchain/articles/10.3389/fbloc.2026.1821246/pdf).
