# P1–P5: primary-source verification and deck copy

Checked 4 December 2026. Read `research/papers.json`, `research/references.bib`, and `research/literature_alignment.md`; searched workspace PDFs. The PDFs found are project reports, specifications, results, diagrams and slides, rather than original copies of these five papers. Final journal years in the existing bibliography are correct: **2026, 2024, 2024, 2024, 2026**. The DOI suffix is not a publication year.

Use the five-line blocks as slide copy and the evidence tables plus speaking notes as speaker notes. “Not reported” means the reviewed source does not establish the detail; “not verified” means access/extraction did not permit verification. Neither means that a feature is absent. Tracework is an implemented procurement workflow prototype; do not call it a case study.

## P1 — Cascaded and upgradable construction workflows

**Bibliography.** Xuling Ye, Xingyu Tao, Jack C. P. Cheng, and Markus König. “Cascaded and upgradable smart contracts for blockchain-aided construction business process management.” *Automation in Construction* **182** (February **2026**), article **106695**. DOI: [10.1016/j.autcon.2025.106695](https://doi.org/10.1016/j.autcon.2025.106695). [Publisher record](https://www.sciencedirect.com/science/article/abs/pii/S0926580525007356); [authors’ university record](https://research.polyu.edu.hk/en/publications/cascaded-and-upgradable-smart-contracts-for-blockchain-aided-cons/).

**Access.** Full author-posted manuscript read on [ResearchGate](https://www.researchgate.net/publication/398373948_Cascaded_and_upgradable_smart_contracts_for_blockchain-aided_construction_business_process_management). Technical details below refer to that manuscript; a page-by-page comparison with the version of record was not possible.

**Suggested slide: “P1 | Link tasks, preserve workflow continuity”**

- Problem: isolated contracts cannot coordinate changing construction processes.
- Method: cascaded task contracts plus an upgradable coordinator.
- Platform: Ethereum Goerli/Sepolia; Solidity; linked BIM/BPMN interface.
- Evidence: two prototype scenarios; function costs and transaction latency.
- Tracework: reuse explicit dependencies; test authority and history separately.

| Evidence field | Verified description and locator |
|---|---|
| Problem and method | SC-CBPM combines cascaded smart contracts (CSCs), an upgradable smart contract (USC), and a process-embedded contract list. USC can dispatch CSC calls through `delegatecall`. Manuscript §§3.1–3.3, pp. 10–16. |
| Actual platform, language, consensus | Goerli/Sepolia Ethereum testnets. Table 1 reports Solidity/compiler 0.8.17/0.8.17 then 0.8.19/0.8.30. A particular consensus configuration is not reported; do not infer it. §4.4, pp. 26–27. |
| Tools and storage | React prototype with xBIM, React Bootstrap Tables, bpmn.js, ethers.js and MetaMask. Appendix A.4 names Remix/Hardhat and Hardhat/Truffle as alternative development/deployment tools, rather than establishing that every alternative was used. External document storage is described; its actual database product is not established. Appendix A.4, pp. 43–44. |
| Contract responsibilities; partition | On-chain execution/state and metadata/hash records; off-chain BIM/design documents. The manuscript contains differing descriptions of whether sensitive information is stored directly on-chain, then clarifies that essential metadata/hashes can be retained while details remain protected off-chain. Do not turn this into a uniformly specified encryption architecture. §§3.1–3.2.2. |
| Identity, authorization, privacy, delegation | User/account permission levels and Solidity modifiers restrict functions; off-chain access also checks permissions. Human authority delegation is not established: `delegatecall` is code dispatch. Function restrictions do not independently establish confidentiality of public-chain storage. §3.2.2. |
| Workload and evaluation | BIM design collaboration and payment automation; two rounds on named testnets. §4.4/Table 1 reports approximately 15–30 s on Goerli and 12 s on Sepolia; these are setup-specific observations, not measured enterprise throughput. No controlled organizational effectiveness baseline is verified. |
| Authors’ limitations | Narrow prototype validation, no live deployment/user feedback; scaling and alternatives such as Layer 2 unbenchmarked; formal security assessment and end-to-end off-chain integrity validation remain outstanding. §5.4, pp. 34–36; §6 identifies TRL 3–4. |
| Our assessment and relevance | Use task prerequisites and append-only workflow evidence. Contract upgradeability adds governance/security questions. The paper does not establish Tracework’s parallel ALL join, immutable per-request policy snapshot, separation-of-duties or historical authority replay. |

**Speaking notes.** The useful contribution is the explicit relationship between dependent tasks and deployed contract logic. Explain why an approval or payment operation needs a known predecessor, then relate this to Tracework’s transition guards. The paper’s upgrade coordinator preserves workflow continuity; this is different from preserving the exact policy version under which an earlier request was approved. Treat the two demonstrations as feasibility evidence. The authors themselves leave security assessment and stronger deployment validation open. Our own limitation assessment is that a public-chain function permission cannot be presented as encryption of everything stored on that chain. A second slide is justified if the review requires the hybrid partition and upgrade mechanism; keep it focused on the CSC/USC relationship and the limits above.

## P2 — BPMN verification and Go generation

**Bibliography.** Jun Jin, Le Yan, Yidan Zou, Jie Li, and Zhen Yu. “Research on Smart Contract Verification and Generation Method Based on BPMN.” *Mathematics* **12**(14) (**2024**), article **2158**. Published 10 July 2024. DOI: [10.3390/math12142158](https://doi.org/10.3390/math12142158).

**Access.** Full open publisher [PDF](https://mdpi-res.com/d_attachment/mathematics/mathematics-12-02158/article_deploy/mathematics-12-02158.pdf) read; [publisher HTML](https://www.mdpi.com/2227-7390/12/14/2158) was not directly accessible through this extraction tool. Page locators below are the PDF’s printed pages.

**Suggested slide: “P2 | Connect requirements to generated logic”**

- Problem: contract behavior can diverge from business requirements.
- Method: BPMN → Prolog checks → generated Go contract code.
- Evaluation: bank-loan example and model transformation experiments.
- Boundary: parallel gateways excluded; deployed ledger not reported.
- Tracework: map each workflow requirement to a guard and test.

| Evidence field | Verified description and locator |
|---|---|
| Problem and method | Process models are transformed into Prolog facts/rules, checked against structural and user-supplied business rules, then translated into Go. Duplicate-task reuse reduces repeated generated code. §§3.4–3.6, pp. 5–9. |
| Platform, consensus, language, tools | Prolog and Go; BPMN XML as input. No deployed blockchain platform, ordering/consensus, Fabric chaincode API or production storage product is established. Go alone is insufficient evidence for Fabric. |
| Smart contracts and partition | Generates task, sequence-flow and exclusive-branch logic. XML/rules/transformation are development artifacts. Production on-/off-chain placement is not reported. |
| Identity, privacy, delegation | Organizational enrollment, wallet/credential handling, confidentiality and authority delegation are not reported as implemented mechanisms. |
| Workload and metrics | Bank-loan assessment plus synthetic models with 10–50 tasks and 5–25 gateways; transformation duration, including duplicate-task reuse. Windows 11/Intel i5-1135G7. §4.1 and §§4.2.1–4.2.3, pp. 10–13. |
| Findings and baseline | Under the stated simpler conditions, BPMN→Prolog <0.5 s and BPMN→Go <0.3 s; overall process reported <1 s. At 50 tasks, reuse reduces transformation from 95 to 63 ms, about 30%. Baseline is internal before/after reuse, not a deployed-chain comparison. §§4.2.1–4.2.3. |
| Authors’ limitations | Parallel-gateway transformation explicitly omitted (§3.4, p. 6). Conclusion limits current work to BPMN 1.0→Go and proposes advanced BPMN 2.0 constructs/more languages (§5, p. 14). |
| Our assessment and relevance | A model check and fast generator do not prove production contract security or complete business-policy enforcement. Tracework borrows specification-to-test traceability; its parallel join needs independent semantics and tests. |

**Speaking notes.** Distinguish checking a process representation from proving all properties of the deployed system. The paper makes stakeholders’ intended control flow executable as a specification, which is valuable even without reproducing its generator. For Tracework, show one allowed transition and one rejected transition tied to a stated requirement. Then explain why self-approval, grant expiry and ancestor revocation require additional policy rules beyond a simple sequence diagram. The parallel-gateway exclusion is a precise boundary, not evidence that Tracework’s join is scientifically novel. The timing experiment measures development transformation, so it cannot be compared with transaction confirmation latency or throughput.

## P3 — Recovering process meaning from blockchain events

**Bibliography.** Fouzia Alzhrani, Kawther Saeedi, and Liping Zhao. “A process-aware framework to support Process Mining from blockchain applications.” *Journal of King Saud University – Computer and Information Sciences* **36**(2) (**2024**), article **101956**. Published 30 January 2024; February issue. DOI: [10.1016/j.jksuci.2024.101956](https://doi.org/10.1016/j.jksuci.2024.101956).

**Access.** Full [current publisher HTML](https://link.springer.com/article/10.1016/j.jksuci.2024.101956) read, including **§§6–7, now extractable**. [Original Elsevier record](https://www.sciencedirect.com/science/article/pii/S1319157824000454). [Authors’ BELA code repository](https://github.com/alzhraniFouz/BELA) is referenced by the paper; no separate code audit was performed.

**Suggested slide: “P3 | Transactions need business meaning”**

- Problem: raw ledger data may lack usable process traces.
- Method: recognize suitable applications; extract, decode and format events.
- Tools: BELA/Node.js, RPC/Etherscan, CSV and IBM Process Mining.
- Evidence: 201 applications screened; CryptoKitties process reconstructed.
- Tracework: emit request, activity, actor and evidence links deliberately.

| Evidence field | Verified description and locator |
|---|---|
| Method | Human/machine Process Awareness Recognizer (PAR-H/PAR-M); Event Log Generator (ELG) with Extractor, Decoder and Formatter. §§3–4. |
| Actual platform and consensus | Reads EVM applications. Final accessible network screening uses Ethereum Mainnet and POA Core; this is not a new blockchain/consensus implementation. No per-network consensus experiment is reported. §5.2.1. |
| Tools, language and storage | BELA is Node.js; uses verified contract ABIs, RPCs and Etherscan; JSON manifests/responses become local CSV; IBM Process Mining consumes the log. No graph database is required/reported. §§4.2, 5.1. |
| Smart contracts and partition | Reads existing event-producing contracts; does not add procurement approval contracts. Existing events remain on-chain; extracted/decoded logs and analysis are off-chain. |
| Identity, privacy and delegation | Contract/network accessibility is a selection condition. No new privacy, organizational enrollment or authority-delegation mechanism is implemented. |
| Workload and findings | 201 eligible-for-screening applications; 87 process-aware after filters. CryptoKitties: four contracts, 202 RPCs, 177,201 CSV entries; token ID used as process case ID. Discovery agrees with an earlier published model. §§5.1–5.2.2. This is feasibility/consistency evidence, not a performance baseline. |
| Authors’ limitations | RPC-provider limits and a retrieval/performance trade-off; heterogeneous event data complicate common CSV attributes. Human decisions may introduce bias; comprehensive performance/scalability testing, automated semantic recognition and non-EVM generalization are future work. §§6–7. |
| Our assessment and relevance | Stable request IDs and business events are necessary for a readable audit timeline. An extractor cannot recover a rationale or authority reference that was never recorded. Matching a discovered model does not establish policy compliance. |

**Speaking notes.** The central lesson is that ledger immutability and a meaningful process history are separate properties. BELA finds applications with suitable event interfaces and makes their events usable by a mining tool. Tracework can apply the same separation at a much smaller scope: collect receipts, decode domain events, then present an ordered history. The source’s 201 applications are the screening population, not 201 fully mined workflows; 87 survived the recognition steps, and detailed discovery used CryptoKitties. Its token identifier becomes a case identifier, analogous to Tracework’s request identifier. Our extension is to retain links to the decision’s policy and authority evidence, with explicit tests of that linkage. Do not describe the paper as already implementing those procurement semantics.

## P4 — ProcessChain and cross-organizational privacy

**Bibliography.** Sandeep Kumar Singh and Mamata Jenamani. “ProcessChain: a blockchain-based framework for privacy preserving cross-organizational business process mining from distributed event logs.” *Business Process Management Journal* **30**(1) (**2024**), **239–269**. First online 20 November 2023; final issue 5 February 2024. DOI: [10.1108/BPMJ-11-2022-0558](https://doi.org/10.1108/BPMJ-11-2022-0558).

**Access — abstract only, rechecked.** [Emerald structured abstract and metadata](https://doi.org/10.1108/BPMJ-11-2022-0558) still identify the article as available to purchase. [Publisher issue](https://www.emerald.com/bpmj/issue/30/1) and [ScienceDirect-hosted Emerald abstract](https://www.sciencedirect.com/org/science/article/abs/pii/S1463715423000286) corroborate the record. Exact-title, DOI, author, PDF and repository/manuscript searches did not locate a lawful open full text. No paywall was bypassed. All methodological claims below are **abstract-level evidence**; there are no verified full-text section/page locators.

**Suggested slide: “P4 | Share process visibility with privacy boundaries”**

- Problem: cross-organization mining exposes distributed private logs.
- Proposal: consortium blockchain and workflow nets with message factor.
- Claimed function: contract algorithm discovers organization-specific models.
- Demonstration: multimodal transportation; quantitative results unverified.
- Evidence boundary: abstract only; no verified privacy implementation.

| Evidence field | Verified description / boundary |
|---|---|
| Problem and method | Privacy-aware cross-organizational process mining; consortium blockchain, WF-nets and message factor. Publisher abstract: Purpose, Design/methodology/approach and Findings. |
| Platform, consensus, tools, languages | Consortium classification is verified; implementation product, consensus, programming language and tools are not verified. Do not label it Fabric or Ethereum. |
| Smart contracts and storage | Abstract says a smart-contract algorithm discovers organization-specific process models without a trusted third party. Exact on-/off-chain event-log placement and storage product are unverified. |
| Identity, privacy and delegation | Privacy is an objective/claim. Cryptographic mechanism, adversary model, identity lifecycle, access enforcement and delegation are unverified. |
| Evaluation and findings | Multimodal-transportation demonstration stated. Workload size, metrics, numerical findings, baselines and statistical evidence are unverified. The abstract claims applicability/model discovery, not a measured performance result available to this review. |
| Authors’ limitations | Not verified; no limitation statement accessible beyond the structured abstract. Do not present access limitations as the authors’ own admitted limitations. |
| Our assessment and relevance | Useful motivation for separating shared audit metadata from restricted supporting evidence. It cannot validate Tracework’s confidentiality or implementation. Distinguish our architectural interpretation from verified reproduction. |

**Speaking notes.** State the access boundary in one sentence before discussing the proposal. The relevant question for Tracework is which information an auditor needs to see and which evidence should stay access-controlled. This paper provides a directly relevant privacy/process-mining objective, but the abstract cannot support a technical explanation of how the privacy protection works. An academic review can retain a clearly marked abstract-only item; it must not manufacture a platform, throughput figure, encryption scheme or limitation section to fill a comparison table. If the review requires ten fully inspected papers, this item needs a lawful institutional copy or an explicitly approved replacement; changing the title alone would not resolve the evidence gap.

## P5 — Constrained capability delegation

**Bibliography.** Rahma Mukta, Shantanu Pal, Kowshik Chowdhury, Michael Hitchens, Hye-young Paik, and Salil S. Kanhere. “Zero trust-driven access control delegation using blockchain.” *Blockchain: Research and Applications* **7**(1) (February **2026**), article **100319**. DOI: [10.1016/j.bcra.2025.100319](https://doi.org/10.1016/j.bcra.2025.100319). [Author institution’s final-year record](https://research.unsw.edu.au/people/associate-professor-helen-paik/publications?type=journalarticles).

**Access.** Open publisher full-text sections checked through indexed [DOI/publisher content](https://doi.org/10.1016/j.bcra.2025.100319), especially §§4.1–4.3, 5.1–5.5 and 6. Direct HTML/PDF retrieval was unavailable, so section locators are given without fabricated page numbers. [Publisher article URL](https://www.sciencedirect.com/science/article/pii/S2096720925000466).

**Suggested slide 1: “P5 | Delegate a bounded capability”**

- Problem: fine-grained access rights must survive controlled delegation.
- Method: SSI/DIDs, capability templates and sanitizable signatures.
- Protection: attributes control who can update delegated sections.
- Implementation: Fabric, Node.js, CouchDB and MongoDB.
- Tracework: adapt request scope, expiry and linked grant ancestry.

**Suggested slide 2: “P5 | Feasibility is measured; revocation remains open”**

- Benchmark: four endorsers, one orderer; one 4-core/8-GB host.
- Tests: capability create/delegate/verify; attributes and users varied.
- Evidence: execution time, throughput, latency and full-process RTT.
- Boundary: no matched experimental baseline; real-world tests pending.
- Gap: efficient revocation is future work, not a verified guarantee.

| Evidence field | Verified description and locator |
|---|---|
| Method and contract responsibilities | SSI/DIDs and capability/attribute policies; sanitizable signatures combine chameleon hashing with attribute-based encryption of the update trapdoor. Registries and delegation contract support create/delegate/verify. §§4.1, 4.3. |
| Platform, consensus, tools and language | Hyperledger Fabric; Node.js interactions; Caliper; CouchDB ledger-state storage and MongoDB application/registry/policy storage. The paper reports Web3.js. Record this unusual combination as reported, without silently substituting a Fabric SDK. Chaincode language and ordering algorithm are not established; one orderer does not identify consensus. §5.1–5.2. |
| On-/off-chain partition | Architecture puts registries/templates/delegation operations on-chain; implementation also describes MongoDB registries. Shared capability files use demonstration Google Drive and recipient devices; verifier caches accepted rights until expiry. Preserve the architectural/implementation distinction. §§4.1, 4.3.4, 5.1. |
| Identity, privacy and delegation | DIDs/VCs, selective disclosure, controlled template sections, validity/expiry and permitted delegation count. This is not evidence for Tracework’s exact two-hop attenuation, ancestor revocation or historical replay. §§4.3.1–4.3.3, 5.5. |
| Workload and metrics | 100 algorithm runs; 4–32 attributes. Same-host Fabric/Caliper setup with four endorsers, one channel/orderer, 4 cores/8 GB. Measures algorithm time, TPS, latency and RTT; user load is varied. §§5.2.1–5.2.3. |
| Findings and baseline | At 32 attributes: creation ≈0.9 s; update/verification ≈0.08 s. At 16 attributes RTT 5.386 s versus another paper’s 4.5 s without delegation; authors explicitly deny a direct one-to-one baseline. Do not claim experimentally demonstrated superiority. §§5.2.1, 5.3. |
| Authors’ limitations | Demo storage replaces unavailable institutional storage; single-host constraints affect scaling; real-world assessment and efficient capability revocation remain future work. §§5.1, 5.2.2, 6. |
| Our assessment and relevance | Borrow bounded authority and explicit grant links, while independently testing every decision against scope, expiry and ancestor state. Basic wallet authentication is insufficient to claim this paper’s complete zero-trust architecture. |

**Speaking notes.** Explain delegation as permission to exercise specific authority within a stated policy, then show how capability templates constrain changes. The cryptography supports controlled updates; it is not necessary to reproduce all of it to implement a bounded procurement grant. Separate the paper’s identity/privacy mechanisms from Tracework’s wallet-based identity and local enrollment. Its architecture mentions on-chain registries, while implementation text also places registries in MongoDB; present both faithfully rather than drawing a more precise partition than the paper supports. The most relevant gap is revocation: the conclusion leaves an efficient process to future work. Tracework’s parent/child invalidation semantics therefore need its own tests and must not be attributed to this source. The reported RTT comparison includes different functionality and is not a matched benchmark. A mathematical model or qualitative privacy analysis is also different from a machine-checked security proof.

## Comparison statements safe to use in the deck

- **Workflow rules:** P1 links tasks; P2 links models to generated logic. Neither establishes Tracework’s precise approval/join invariants.
- **Readable history:** P3 demonstrates event-to-process extraction. Tracework deliberately records request/decision/authority relations needed by its auditor.
- **Privacy:** P4 motivates cross-organization boundaries, but its full mechanism remains unverified. P1’s function permissions must not be described as public-chain storage secrecy.
- **Delegation:** P5 supports bounded capability design; its efficient revocation is explicitly future work. Tracework’s lineage checks are a tested implementation adaptation.
- **Contribution framing:** the selected work motivates components; Tracework integrates and evaluates a procurement workflow, policy snapshots, bounded delegation, evidence commitments and historical reconstruction. This review does not establish that no prior system combines these elements.

## Verification changes to carry into existing literature notes

1. P3: replace “discussion limitations not verified” with the now-checked §§6–7 limitations above.
2. P5: add explicit efficient-revocation future work and the unmatched nature of the RTT comparison.
3. P1: retain author-manuscript provenance; qualify confidentiality, off-chain reliability and readiness claims against §5.4.
4. P4: retain abstract-only status after a fresh lawful-access search; no invented implementation or numerical results.
5. Keep final journal years rather than deriving years from DOI strings or early-online dates.
