# Enterprise workflow accountability and decision provenance using blockchain

Research and practical project recommendation. **Search date: 15 October 2026 (Asia/Kolkata).** Review target: approximately **17 October 2026**. No application implementation or benchmark has been performed.

> **Scope update:** Following the request for greater conceptual depth, [scope_revision.md](scope_revision.md) is the current recommendation. Its policy-driven workflow, historical authority, provenance graph and permissioned-network scope supersede this report’s simpler baseline recommendation and effort estimate. The literature review below remains applicable.

## Executive recommendation

**Build a purchase-request accountability prototype with contract-enforced workflow rules and off-chain decision evidence.** Demonstrate submission, approval or rejection with a reason, one-level request-specific delegation, assignment of a completion task, completion evidence, and an auditor’s chronological view. A purchase request makes authority, responsibility, and supporting documents easy to explain without introducing payment processing.

**Recommended stack:** Node.js 24 LTS, TypeScript, Hardhat 3 with Solidity 0.8.37 and viem, Express 5, SQLite through better-sqlite3, React with Vite, a browser wallet, and local files. Run one local EVM development node. Use synthetic people, requests, quotations, and receipts. Current official support is checked in the tooling section; installation and the complete dependency combination still need a week-one smoke test.

**Feasibility:** one individual, a normal laptop, limited budget, limited blockchain experience, and about **12 hours per week for eight weeks** are assumed. One fixed workflow, one contract, one backend, one database, and one small interface keep the work bounded. There are no token purchases or public-chain transaction fees. The principal costs are learning, setup, and implementation time.

**Present in two days:** the verified ten-paper survey, what prior work already establishes, the selected scope, workflow/state diagram, architecture, data-placement and delegation decisions, evaluation scenarios, and an eight-week schedule. Show a labeled paper walkthrough or mock timeline; a completed application is not expected.

**Main limitations:** two selected papers were available only as abstracts/previews; some others were read through author manuscripts or indexed publisher full text. A local node is controlled by the laptop operator and demonstrates no independent organizational consensus. Hashes establish consistency with committed bytes, not truth or availability. Wallets establish key control, while organizational identity and authority still depend on enrollment and governance.

**Navigation:** [search method](#1-field-orientation-and-search-method) · [comparison matrices](#2-ten-paper-comparison-matrix) · [individual analyses](#3-individual-paper-analyses) · [synthesis](#4-synthesis-and-implications) · [scope](#5-scope-options-and-selected-project) · [blockchain justification](#6-honest-blockchain-justification-and-threat-model) · [architecture/tools](#7-architecture-and-verified-tooling-recommendation) · [48-hour preparation](#8-preparation-during-the-next-48-hours) · [implementation plan](#9-implementation-after-the-review) · [evaluation](#10-evaluation-protocol) · [proposal and presentation materials](#11-review-ready-material).

## 1. Field orientation and search method

An enterprise workflow defines who may perform an action and when: submit a request, review it, approve or reject it, and complete the resulting task. Blockchain research applies contracts to those rules and uses ledger records to make execution inspectable. Process-provenance work asks how actions connect; access-control work asks under whose authority an action occurred; hybrid-storage work asks how evidence can be checked without replicating entire documents. These overlap but do not automatically produce a complete explanation of a decision. [P1](https://doi.org/10.1016/j.autcon.2025.106695), [P3](https://doi.org/10.1016/j.jksuci.2024.101956), [P5](https://doi.org/10.1016/j.bcra.2025.100319), [P9](https://doi.org/10.1145/3718082).

Here, **decision provenance** means an inspectable link among an outcome, recorded reason, evidence commitments, actor, applicable authority, policy version, and preceding events. This is the project’s operational definition. Recording the reason documents what the actor stated; it does not establish their actual motives or the reason’s correctness.

### Search procedure

This is a **structured literature survey**, not a claimed systematic review. Live web search located publisher/DOI records, then accessible publisher text and lawful author-hosted copies were inspected. Sources reached included ScienceDirect/Elsevier, Springer Nature’s current journal hosting, Emerald, IEEE Xplore, ACM Digital Library, MDPI, Frontiers, institutional author records, and author-posted manuscripts. DBLP helped cross-check metadata. There was no authenticated Scopus or Web of Science database search. The search is selective and not exhaustive.

The preferred window was **2022–2026 inclusive**, the five most recent publication years including the current partial year. The final set lies entirely in **2024–2026**: **five 2024, two 2025, and three 2026 papers**. No older foundational paper was needed to satisfy the ten-paper requirement.

Actual search combinations included:

- `blockchain business process management workflow journal 2024 2025 smart contracts`
- `blockchain decision provenance workflow accountability journal 2023 2024`
- `blockchain delegation access control enterprise workflow journal 2025`
- `blockchain business process workflow 2026 journal provenance`
- `blockchain data provenance framework journal 2024 2025 permissioned audit trail`
- `blockchain BPMN smart contract workflow journal 2025 2026 verification full text`
- Exact-title searches plus `pdf`, `authors`, `consensus`, and DOI identifiers to verify candidates and locate full text.

Inclusion required a distinct journal article, a verifiable publisher/DOI publication record, relevance to workflow/accountability or a clearly transferable technique, and a defensible account of access. Excluded material included conference proceedings, preprints as substitutes for journal articles, theses, blogs, patents, unverified venues, irrelevant token/market studies, and duplicates. No journal quartiles or impact factors are claimed.

There are **eight original research articles and two surveys/reviews**. **P1–P4 directly address process/workflow techniques; P5–P8 contribute transferable delegation, evidence-custody, log-search, and integrity-verification techniques; P9–P10 provide architecture/audit context.** The subject area was transparently broadened beyond purchase approvals because a title-exact collection would miss useful established techniques. This is not evidence that enterprise decision provenance is an untouched research gap.

### Access and selection cautions

“Full text reviewed” means the available article/manuscript’s relevant methods, evaluation, and discussion sections were inspected; it does not mean independent reproduction. P5 and P9 used indexed publisher full-text sections when direct retrieval failed. P1 used an author-posted manuscript, whose differences from the final article were not exhaustively checked. P4 is abstract-only; P7 adds limited preview excerpts but remains in the abstract-only category. No selected article is metadata-only.

Two version issues matter: P4 was first online in 2023 but appears in a 2024 issue; P1 and P5 have 2025 DOI suffixes but 2026 final issues. P9’s early arXiv author list differs from the final ACM author list; this package follows the journal record. Full details and excluded candidates are in [search_log.md](search_log.md).

The comparison is split into linked tables for readability. Together they contain every requested comparison field; [literature_comparison.csv](literature_comparison.csv) has one complete row per paper. “Not reported” means the reviewed material did not provide the item; “not verified” means access or extraction was insufficient to establish it. Neither label proves the original paper lacks that feature.

## 2. Ten-paper comparison matrix

### 2.1 Bibliographic identity and access

| Ref / type | Exact title | Authors | Year / journal | DOI / publisher | Access |
| --- | --- | --- | --- | --- | --- |
| [P1](https://doi.org/10.1016/j.autcon.2025.106695) / research | Cascaded and upgradable smart contracts for blockchain-aided construction business process management | Xuling Ye; Xingyu Tao; Jack C. P. Cheng; Markus König | Automation in Construction 182, 106695 (2026) | [10.1016/j.autcon.2025.106695](https://doi.org/10.1016/j.autcon.2025.106695); [publisher](https://www.sciencedirect.com/science/article/pii/S0926580525007356) | Full text: author manuscript |
| [P2](https://doi.org/10.3390/math12142158) / research | Research on Smart Contract Verification and Generation Method Based on BPMN | Jun Jin; Le Yan; Yidan Zou; Jie Li; Zhen Yu | Mathematics 12(14), 2158 (2024) | [10.3390/math12142158](https://doi.org/10.3390/math12142158); [publisher](https://www.mdpi.com/2227-7390/12/14/2158) | Full text: publisher PDF |
| [P3](https://doi.org/10.1016/j.jksuci.2024.101956) / research | A process-aware framework to support Process Mining from blockchain applications | Fouzia Alzhrani; Kawther Saeedi; Liping Zhao | Journal of King Saud University - Computer and Information Sciences 36(2), 101956 (2024) | [10.1016/j.jksuci.2024.101956](https://doi.org/10.1016/j.jksuci.2024.101956); [publisher](https://www.sciencedirect.com/science/article/pii/S1319157824000454) | Full text: publisher HTML; extraction caveat |
| [P4](https://doi.org/10.1108/BPMJ-11-2022-0558) / research | ProcessChain: a blockchain-based framework for privacy preserving cross-organizational business process mining from distributed event logs | Sandeep Kumar Singh; Mamata Jenamani | Business Process Management Journal 30(1), 239–269 (2024) | [10.1108/BPMJ-11-2022-0558](https://doi.org/10.1108/BPMJ-11-2022-0558); [publisher](https://doi.org/10.1108/BPMJ-11-2022-0558) | Abstract only; paywalled |
| [P5](https://doi.org/10.1016/j.bcra.2025.100319) / research | Zero trust-driven access control delegation using blockchain | Rahma Mukta; Shantanu Pal; Kowshik Chowdhury; Michael Hitchens; Hye-young Paik; Salil S. Kanhere | Blockchain: Research and Applications 7(1), 100319 (2026) | [10.1016/j.bcra.2025.100319](https://doi.org/10.1016/j.bcra.2025.100319); [publisher](https://www.sciencedirect.com/science/article/pii/S2096720925000466) | Full text: indexed publisher sections |
| [P6](https://doi.org/10.1016/j.sysarc.2024.103133) / research | BBS: A secure and autonomous blockchain-based big-data sharing system | Shan Wang; Ming Yang; Shan Jiang; Fei Chen; Yue Zhang; Xinwen Fu | Journal of Systems Architecture 150, 103133 (2024) | [10.1016/j.sysarc.2024.103133](https://doi.org/10.1016/j.sysarc.2024.103133); [publisher](https://www.sciencedirect.com/science/article/pii/S1383762124000705) | Full text: author-hosted PDF |
| [P7](https://doi.org/10.1016/j.comnet.2024.110683) / research | A secure and efficient log storage and query framework based on blockchain | Wenxian Li; Yong Feng; Nianbo Liu; Yingna Li; Xiaodong Fu; YongTao Yu | Computer Networks 252, 110683 (2024) | [10.1016/j.comnet.2024.110683](https://doi.org/10.1016/j.comnet.2024.110683); [publisher](https://www.sciencedirect.com/science/article/pii/S1389128624005152) | Abstract/preview only; paywalled |
| [P8](https://doi.org/10.1109/ACCESS.2025.3582722) / research | BEATS: Practical Audit Trail in Blockchain Systems | Bilal Alagha; Ilker Ozcelik | IEEE Access 13, 109657–109669 (2025) | [10.1109/ACCESS.2025.3582722](https://doi.org/10.1109/ACCESS.2025.3582722); [publisher](https://ieeexplore.ieee.org/document/11048856/) | Full text: author-posted licensed article |
| [P9](https://doi.org/10.1145/3718082) / review | Blockchain-Empowered Trustworthy Data Sharing: Fundamentals, Applications, and Challenges | Thanh Linh Nguyen; Lam Nguyen; Thong Hoang; Dilum Bandara; Qin Wang; Qinghua Lu; Xiwei Xu; Liming Zhu; Shiping Chen | ACM Computing Surveys 57(8), article 195, 1–36 (2025) | [10.1145/3718082](https://doi.org/10.1145/3718082); [publisher](https://dl.acm.org/doi/10.1145/3718082) | Full text: indexed publisher sections |
| [P10](https://doi.org/10.3389/fbloc.2026.1821246) / review | The application of blockchain technology in the audit system | Jianfeng Wu; Haining Wang; Xinze Xu | Frontiers in Blockchain 9, 1821246 (2026) | [10.3389/fbloc.2026.1821246](https://doi.org/10.3389/fbloc.2026.1821246); [publisher](https://www.frontiersin.org/journals/blockchain/articles/10.3389/fbloc.2026.1821246/full) | Full text: publisher PDF |

### 2.2 Problem, method and blockchain

| Ref | Problem / setting | Method / architecture | Platform | Consensus |
| --- | --- | --- | --- | --- |
| [P1](https://doi.org/10.1016/j.autcon.2025.106695) | Interdependent construction tasks and changing process logic. | SC-CBPM with cascaded and upgradable contracts. | Ethereum Goerli and Sepolia in the reviewed manuscript. | Specific consensus configuration not reported in reviewed implementation text; do not infer it from the network names. |
| [P2](https://doi.org/10.3390/math12142158) | Alignment between business requirements and contract logic; bank loan assessment. | BPMN-to-Prolog checks followed by Go code generation. | Go contract output; deployed blockchain platform not reported. | Not reported. |
| [P3](https://doi.org/10.1016/j.jksuci.2024.101956) | Finding business-relevant event traces in EVM applications. | Process Awareness Recognizer plus Extractor/Decoder/Formatter; BELA tool. | EVM application data; evaluated application collection spans multiple platforms. | Not a new consensus design; per-application configurations not reported. |
| [P4](https://doi.org/10.1108/BPMJ-11-2022-0558) | Mining distributed process logs while respecting organization privacy. | Consortium blockchain; workflow nets and message factor. | Named implementation platform not verified. | Not verified. |
| [P5](https://doi.org/10.1016/j.bcra.2025.100319) | Fine-grained delegated resource access under zero-trust principles. | SSI/DIDs, capabilities, sanitizable signatures and attribute-based encryption. | Hyperledger Fabric; Node.js, CouchDB and MongoDB. | Ordering algorithm not reported in reviewed setup; one orderer is described. |
| [P6](https://doi.org/10.1016/j.sysarc.2024.103133) | Auditable sharing of large sensitive files outside the ledger. | Off-state file-sharing protocol with ledger custody records. | Fabric 2.3.3 and Hyperledger Besu Enterprise Ethereum. | Fabric Raft; Besu Proof of Authority, variant not specified. |
| [P7](https://doi.org/10.1016/j.comnet.2024.110683) | Tamper-evident logs with efficient search. | BLSQ; inverted index, Merkle adaptive radix and Merkle B+ trees. | Preview names Geth 1.10.13; complete network setup not verified. | Not verified; a Geth version does not identify consensus. |
| [P8](https://doi.org/10.1109/ACCESS.2025.3582722) | Cost of finding document-verification information in growing ledgers. | RSA cryptographic accumulator with hybrid document storage. | Hyperledger Sawtooth. | PBFT reported in experimental setup. |
| [P9](https://doi.org/10.1145/3718082) | Choosing trustworthy data-sharing architectures across application domains. | Survey/taxonomy and BlockDaSh reference architecture. | Multiple platforms; reference architecture is permissioned. | No single implemented consensus benchmark. |
| [P10](https://doi.org/10.3389/fbloc.2026.1821246) | Blockchain’s role in evidence, automation and collaborative auditing. | PRISMA-described review of 73 publications. | Multiple systems; no new deployed platform. | No single implemented mechanism. |

### 2.3 Contract functions and storage

| Ref | Contract functionality | On-chain | Off-chain |
| --- | --- | --- | --- |
| [P1](https://doi.org/10.1016/j.autcon.2025.106695) | Task linkage, multi-level access control, logic updates. | Contract execution and linked workflow state. | BIM/process interface; complete data partition not verified. |
| [P2](https://doi.org/10.3390/math12142158) | Generated task and branch logic. | Production data placement not reported. | BPMN XML, Prolog rules and generation tooling. |
| [P3](https://doi.org/10.1016/j.jksuci.2024.101956) | Reads business events and ABIs; does not add approval enforcement. | Existing application events. | Manifests and decoded process logs. |
| [P4](https://doi.org/10.1108/BPMJ-11-2022-0558) | Algorithm discovers organization-specific process models. | Event-log specifications; exact placement not verified. | Exact storage partition not verified. |
| [P5](https://doi.org/10.1016/j.bcra.2025.100319) | DID/capability registration and delegation management. | Registry/delegation transactions and capability templates. | Application registries/policies in MongoDB; shared capability files. |
| [P6](https://doi.org/10.1016/j.sysarc.2024.103133) | Transfer authorization and key-request/transfer stages. | File-sharing transaction/custody evidence. | Large encrypted files in node-associated off-state storage. |
| [P7](https://doi.org/10.1016/j.comnet.2024.110683) | ABAC and legitimate query handling in preview. | Index entries and integrity-related metadata. | Log contents; preview describes encrypted log-server storage. |
| [P8](https://doi.org/10.1109/ACCESS.2025.3582722) | Sawtooth transaction-processor APIs update verification state; not Solidity contracts. | Accumulator and document-verification metadata. | IPFS documents, intermediary service and witness management. |
| [P9](https://doi.org/10.1145/3718082) | Sharing, access and settlement in reference workflows. | Metadata/operation records in hybrid reference design. | Shared content in external storage. |
| [P10](https://doi.org/10.3389/fbloc.2026.1821246) | Discusses audit automation and access control. | Multiple designs; no single data partition. | Multiple designs; no single data partition. |

### 2.4 Identity, privacy and delegation

| Ref | Identity / authorization | Privacy | Delegation |
| --- | --- | --- | --- |
| [P1](https://doi.org/10.1016/j.autcon.2025.106695) | Account-based interaction and multi-level access control. | Confidentiality mechanism not verified. | Human authority delegation not verified; cascaded execution is a different concept. |
| [P2](https://doi.org/10.3390/math12142158) | Enterprise identity policy not reported. | Not reported. | Not reported. |
| [P3](https://doi.org/10.1016/j.jksuci.2024.101956) | Reachability/access to logs is a selection condition. | No new confidentiality protocol verified. | Not the focus. |
| [P4](https://doi.org/10.1108/BPMJ-11-2022-0558) | Not verified. | Privacy-preserving objective stated; mechanism not verified. | Not verified. |
| [P5](https://doi.org/10.1016/j.bcra.2025.100319) | DIDs, verifiable credentials, capability/attribute policies. | Selective disclosure and restricted capability updates. | Policy-constrained capability updates. |
| [P6](https://doi.org/10.1016/j.sysarc.2024.103133) | Organization/user permissions and authenticated receivers. | Encryption and restricted transfer/key release. | Not the focus. |
| [P7](https://doi.org/10.1016/j.comnet.2024.110683) | Attribute-based access-control contract. | Encryption/access control described in preview; full analysis not verified. | Not verified. |
| [P8](https://doi.org/10.1109/ACCESS.2025.3582722) | Owner/auditor distinction; detailed enterprise role lifecycle not verified. | Document hashes/proofs; complete confidentiality mechanism not verified. | Not the focus. |
| [P9](https://doi.org/10.1145/3718082) | Certificates, registered participants and cryptographic keys. | Discusses encryption and privacy-preserving techniques. | No purchase-specific delegation protocol verified. |
| [P10](https://doi.org/10.3389/fbloc.2026.1821246) | Discussed across reviewed work; no unified implementation. | Privacy and source authenticity identified as challenges. | No concrete delegated-approval design verified. |

### 2.5 Evaluation and reported findings

| Ref | Evaluation | Data / workload | Baselines | Main findings |
| --- | --- | --- | --- | --- |
| [P1](https://doi.org/10.1016/j.autcon.2025.106695) | Two prototype scenarios; gas and transaction latency observations. | BIM design collaboration and payment automation. | Existing contract approach discussed; controlled benchmark baseline not verified. | Demonstrates linked execution and updates in those cases. |
| [P2](https://doi.org/10.3390/math12142158) | Loan case; transformation-time experiments; reuse comparison. | 10–50 task nodes; gateway counts varied. | Transformation before versus after duplicate-task reuse. | Reports feasible transformation times in tested models. |
| [P3](https://doi.org/10.1016/j.jksuci.2024.101956) | BELA applied to 201 applications; CryptoKitties process-discovery example. | Industry-developed application collection, filtered for usable data. | No controlled performance baseline verified. | Shows usable process traces depend on event semantics and availability. |
| [P4](https://doi.org/10.1108/BPMJ-11-2022-0558) | Multimodal transportation case stated in abstract. | Case details and workload not verified. | Not verified. | Authors report model discovery without a trusted third party. |
| [P5](https://doi.org/10.1016/j.bcra.2025.100319) | Four endorsing peers; Caliper throughput/latency; algorithm timings. | Synthetic capability requests; attribute count varied. | Detailed matched experimental baselines not verified. | Demonstrates a working delegated-capability prototype. |
| [P6](https://doi.org/10.1016/j.sysarc.2024.103133) | Three physical hosts; transfer latency and concurrency experiments. | Files 67 MB–5.3 GB; 1, 2, 4 and 8 parallel transfers. | Linux SFTP/SCP transfers. | Shows auditable off-ledger transfer; transfer costs grow with file size. |
| [P7](https://doi.org/10.1016/j.comnet.2024.110683) | Authors report formal analysis and experimental query comparisons. | Dataset and complete workload not verified. | State-of-the-art schemes claimed; matched configurations not verified. | Abstract reports lower average query times for the proposed indexes. |
| [P8](https://doi.org/10.1109/ACCESS.2025.3582722) | Synthetic growing transaction collections; retrieval, verification and resource metrics. | Generated transactions; exact benchmark sizes not verified here. | Linear search, database-assisted search, platform-specific retrieval. | Reports constant-size verification state and efficient membership checking. |
| [P9](https://doi.org/10.1145/3718082) | Literature synthesis; no unified original performance experiment. | Surveyed application examples; no benchmark dataset. | Not applicable to a unified experiment. | Explains recurring architecture choices and unresolved tradeoffs. |
| [P10](https://doi.org/10.3389/fbloc.2026.1821246) | Secondary synthesis; 38 journal and 35 conference publications. | Publication corpus, not an operational dataset. | No new controlled operational baseline. | Maps audit mechanisms and adoption challenges. |

### 2.6 Limitations and practical reuse

| Ref | Authors' limitations / access limit | Advisor assessment | Project relevance | Specific reuse |
| --- | --- | --- | --- | --- |
| [P1](https://doi.org/10.1016/j.autcon.2025.106695) | Narrow proof-of-concept cases; no real-world deployment in this validation. | Do not generalize to enterprise readiness or reproduce upgrades in a first prototype. | Supports explicit task dependencies. | State-transition guards and per-function gas/latency measurements. |
| [P2](https://doi.org/10.3390/math12142158) | Parallel gateway transformation explicitly excluded. | Generation timing does not establish deployed contract security or business correctness. | Supports deriving contract rules from an explicit workflow model. | Transition specification and requirement-to-test mapping; no compiler required. |
| [P3](https://doi.org/10.1016/j.jksuci.2024.101956) | Specific limitations in discussion not verified from accessible extraction. | Case identifiers and business events must be designed explicitly; retrieval cannot recover unrecorded rationale. | Strong guidance for the accountability timeline. | Case ID, activity, actor, sequence and receipt-linked event export. |
| [P4](https://doi.org/10.1108/BPMJ-11-2022-0558) | Not verified from abstract. | A privacy claim cannot be converted into a verified confidentiality guarantee from the abstract alone. | Shows the distinction between shared process visibility and organization-private information. | Separate public audit metadata from restricted supporting records. |
| [P5](https://doi.org/10.1016/j.bcra.2025.100319) | Demo cloud storage used because live institutional storage was unavailable. | Complex cryptography and continuous-trust claims exceed the student prototype’s needs. | Strong source for treating delegation as bounded authority. | Request scope, allowed action, expiry, revocation and delegator reference. |
| [P6](https://doi.org/10.1016/j.sysarc.2024.103133) | Security analysis assumes secure underlying cryptographic primitives. | Custody integrity is distinct from evidence truth and retention. | Supports keeping quotations and completion files off-chain. | Bind evidence digests to actions and measure file verification separately from ledger latency. |
| [P7](https://doi.org/10.1016/j.comnet.2024.110683) | Complete limitations not verified. | Indexed search can leak metadata; optimization evidence cannot be independently assessed from this preview. | Distinguishes useful queries from merely appending hashes. | Simple indexed local projection checked against authoritative chain events. |
| [P8](https://doi.org/10.1109/ACCESS.2025.3582722) | Membership verification does not provide document retrieval; witness updates have linear work. | Constant verification complexity is not constant total system cost. | Shows the distinction between integrity checking and finding/reading evidence. | Measure timeline retrieval and integrity verification separately; use direct hashes at student scale. |
| [P9](https://doi.org/10.1145/3718082) | Discusses scalability, storage, privacy, connectivity and key-management challenges. | Reference architecture should guide decomposition, not justify importing every component. | Strong foundation for the on-chain/off-chain decision. | Separate identity, ledger commitments and content storage. |
| [P10](https://doi.org/10.3389/fbloc.2026.1821246) | Highlights scalability, integration, regulation and organizational adoption barriers. | Do not treat secondary case percentages as independently verified causal effects. | Supports a cautious accountability argument. | Audit questions covering actor, evidence, permission and event order. |

## 3. Individual paper analyses

Each analysis contains approximately 150–250 words. Source findings are separated from the advisor’s assessment and recommendation. No claimed result has been independently reproduced.

### P1. Cascaded and upgradable smart contracts for blockchain-aided construction business process management

**Xuling Ye; Xingyu Tao; Jack C. P. Cheng; Markus König. Automation in Construction 182, 106695 (2026).**

**Relevance:** Direct workflow research; construction setting. **Access:** Full text reviewed: author-posted manuscript; final publisher metadata verified. Manuscript/version-of-record differences not exhaustively compared.

The paper addresses construction workflows in which tasks depend on preceding tasks and process rules may change after deployment. Its SC-CBPM design connects cascaded contracts with an upgradable contract mechanism. The reviewed author manuscript describes BIM design collaboration and payment automation, including gas and latency observations from Ethereum test networks. These are demonstrations of implementation feasibility rather than evidence of broad organizational effectiveness. The authors explicitly acknowledge narrow proof-of-concept validation without a real-world deployment. [Publisher](https://www.sciencedirect.com/science/article/pii/S0926580525007356); [reviewed manuscript, Sections 4–5](https://www.researchgate.net/publication/398373948_Cascaded_and_upgradable_smart_contracts_for_blockchain-aided_construction_business_process_management).

My assessment is that this paper is useful primarily for defining dependencies clearly. A purchase cannot be marked completed before approval, just as a dependent construction task should not start prematurely. Contract upgradeability would introduce governance and storage-layout questions that are unnecessary for this student project. I recommend one fixed contract version, a small transition table, and explicit events whenever responsibility changes. Reusing the evaluation idea means measuring individual operations under a declared setup; it does not mean expecting the manuscript’s test-network timings on a local development node. This is an adaptation of an established workflow pattern, not a claim of scientific originality.

### P2. Research on Smart Contract Verification and Generation Method Based on BPMN

**Jun Jin; Le Yan; Yidan Zou; Jie Li; Zhen Yu. Mathematics 12(14), 2158 (2024).**

**Relevance:** Direct workflow verification/generation research. **Access:** Full text reviewed: open-access publisher PDF.

This paper studies whether a contract’s business logic corresponds to the process that stakeholders actually specified. It transforms BPMN into Prolog for checks and into Go for contract generation. A bank loan case and experiments with varying model sizes support the proposed development procedure. The measured experiments concern transformation time, including a comparison with and without duplicate-task reuse. The authors explicitly exclude parallel gateway transformation. A deployed ledger platform and consensus mechanism are not reported in the reviewed text. [Publisher PDF, Sections 3–5](https://mdpi-res.com/d_attachment/mathematics/mathematics-12-02158/article_deploy/mathematics-12-02158.pdf).

My assessment is that generating code quickly is different from demonstrating that deployed code enforces every organizational policy. A student should therefore reuse the specification discipline rather than attempt to reproduce the transformation tool. Draw the purchase workflow first, write a table of allowed transitions, and give each transition a positive and negative test. Include cases that the diagram alone cannot express easily, such as self-approval and expired authority. This keeps the implementation manageable while providing a traceable relationship between requirements, contract guards, and observed behavior. The paper provides a useful modeling precedent, but it does not establish that the proposed purchase application is formally verified.

### P3. A process-aware framework to support Process Mining from blockchain applications

**Fouzia Alzhrani; Kawther Saeedi; Liping Zhao. Journal of King Saud University - Computer and Information Sciences 36(2), 101956 (2024).**

**Relevance:** Direct process logging/mining research; transferable application examples. **Access:** Full text reviewed: open-access current publisher HTML; some discussion content was not extractable.

The authors address a practical problem: blockchain transactions do not automatically form a useful business-process history. Their framework recognizes suitable applications and then extracts, decodes, and formats events. The BELA implementation was evaluated using 201 applications, with a CryptoKitties example illustrating process discovery. The evidence supports the feasibility of producing usable traces when contracts expose suitable events and interfaces. It does not show that every blockchain application records meaningful organizational decisions. Specific author-stated limitations in the discussion were not verified from the extracted text. [Publisher full text, Sections 3–5 and 7](https://link.springer.com/article/10.1016/j.jksuci.2024.101956).

My assessment is that this is one of the most useful papers for the proposed accountability view. A transaction hash alone will not explain which request changed, who acted, or why. The project should emit business events with a stable request identifier and reconstruct them in ledger order. Reasons and evidence references must be deliberately captured when an action occurs; an event extractor cannot infer them afterward. Reuse the separation between extraction, decoding, and presentation, while keeping the student’s exporter much smaller than a general process-mining framework. An understandable timeline is a stronger demonstration here than adding a mining algorithm.

### P4. ProcessChain: a blockchain-based framework for privacy preserving cross-organizational business process mining from distributed event logs

**Sandeep Kumar Singh; Mamata Jenamani. Business Process Management Journal 30(1), 239–269 (2024).**

**Relevance:** Direct cross-organizational process research. **Access:** Abstract only: publisher metadata and structured abstract; purchase required. No lawful open manuscript located in this search.

ProcessChain addresses process discovery across organizations whose event logs cannot simply be pooled without privacy concerns. The publisher’s structured abstract describes a consortium blockchain, workflow-net representations, and a smart-contract algorithm for discovering organization-specific process models without a trusted third party. A multimodal transportation case is identified as the demonstration. That is the extent of the verified methodological and evaluation evidence used here. The implementation platform, privacy protocol, workload, quantitative results, and authors’ limitations were not verified because full text was unavailable. [Publisher record and structured abstract](https://doi.org/10.1108/BPMJ-11-2022-0558).

My assessment is that the paper is relevant to the visibility question even though this project will not perform process discovery. An auditor may need to establish the order and authority of actions without every network participant receiving the complete purchase justification or quotation. That motivates a deliberate split between shared metadata and access-controlled evidence. This recommendation is an architectural interpretation, not a reproduction of ProcessChain’s unverified privacy mechanism. For the review meeting, discuss the verified objective and case only. Do not describe its privacy guarantees, performance, or implementation as established facts until an institutional copy or lawful manuscript has been read.

### P5. Zero trust-driven access control delegation using blockchain

**Rahma Mukta; Shantanu Pal; Kowshik Chowdhury; Michael Hitchens; Hye-young Paik; Salil S. Kanhere. Blockchain: Research and Applications 7(1), 100319 (2026).**

**Relevance:** Transferable delegation and authorization techniques. **Access:** Full text reviewed through indexed open-access publisher sections, including architecture, implementation and security analysis; direct PDF retrieval unavailable.

This paper addresses delegated access rights whose scope must remain constrained as users pass authority to others. The architecture combines self-sovereign identity, decentralized identifiers, capabilities, sanitizable signatures, and attribute-based encryption. Its Fabric prototype includes registry and delegation operations. The reviewed publisher sections describe four endorsing peers and Caliper measurements, along with capability-operation timing experiments. The authors use demonstration cloud storage because institutional storage was unavailable. These results support prototype feasibility under the reported setup. [Publisher full-text sections 4–5](https://doi.org/10.1016/j.bcra.2025.100319).

My assessment is that a narrow student implementation should borrow the authority model without claiming to implement this complete zero-trust architecture. A useful delegation record states who granted authority, who received it, the specific request, the allowed decision, and the validity period. Every decision should recheck the grant’s status and link back to it. That is more defensible than temporarily assigning someone a global manager role. The student need not implement decentralized credentials, sanitizable signatures, or adaptive trust scoring. Nor should basic wallet authentication be labeled zero trust. The proposed project adapts a limited delegation pattern and evaluates its boundaries; it does not reproduce the paper’s full security model.

### P6. BBS: A secure and autonomous blockchain-based big-data sharing system

**Shan Wang; Ming Yang; Shan Jiang; Fei Chen; Yue Zhang; Xinwen Fu. Journal of Systems Architecture 150, 103133 (2024).**

**Relevance:** Transferable evidence custody/hybrid storage techniques. **Access:** Full text reviewed: author-hosted article PDF; publisher DOI and institutional author record verified.

BBS studies how to record the custody of sensitive files that are too large to place in a blockchain ledger. Its off-state protocol coordinates authorized transfer and key-related stages while retaining ledger evidence. Implementations use Fabric with Raft and Enterprise Ethereum through Besu with Proof of Authority. Experiments vary file size and parallel transfers and compare transfer behavior with Linux SFTP/SCP. The security analysis depends on the underlying cryptographic assumptions. [Author-hosted full text, Sections 4–8](https://ws1994.github.io/shanwang.github.io/files/J2_JSA2024_BBS.pdf); [publisher](https://www.sciencedirect.com/science/article/pii/S1383762124000705).

My assessment is that its central lesson transfers well to purchase evidence, but its complete file-sharing protocol would be excessive here. Store a synthetic quotation and completion receipt locally, associate their digests with the relevant actions, and give the auditor a way to verify the bytes. A matching digest establishes consistency with a recorded commitment, not that the quotation is honest or the goods were delivered. Likewise, a digest remains useless for reading a missing file. The student should measure evidence verification separately from contract confirmation and explicitly demonstrate a missing-file condition. This preserves the useful custody concept while keeping storage and operations understandable on one laptop.

### P7. A secure and efficient log storage and query framework based on blockchain

**Wenxian Li; Yong Feng; Nianbo Liu; Yingna Li; Xiaodong Fu; YongTao Yu. Computer Networks 252, 110683 (2024).**

**Relevance:** Transferable audit-log storage/query techniques. **Access:** Abstract only plus publisher preview excerpts; complete full text unavailable. No lawful open manuscript located.

The paper addresses the storage and search overhead of blockchain-backed logs. Its abstract and publisher preview describe BLSQ, which keeps logs off-chain and uses on-chain indexes, specialized Merkle structures, and an attribute-based access-control contract. The authors report security analysis and experimental improvements in average query time. The preview names Geth, but the complete dataset, network configuration, baseline settings, and limitations were not verified. Those missing details prevent an independent assessment of the reported comparison. [Publisher abstract and preview](https://www.sciencedirect.com/science/article/abs/pii/S1389128624005152).

My assessment is that the student can reuse the separation between authoritative commitments and convenient queries without implementing these specialized indexes. A SQLite projection indexed by request identifier, actor, and sequence is sufficient for a small demonstration. The viewer should still verify projected entries against contract logs, since an ordinary database administrator can alter that projection. Also consider what index fields reveal: a public keyword index can expose information even when document contents are encrypted. For the review meeting, describe the paper’s architectural pattern and label performance as an author-reported abstract finding. Do not present the proposed project as reproducing BLSQ’s optimization or security proof.

### P8. BEATS: Practical Audit Trail in Blockchain Systems

**Bilal Alagha; Ilker Ozcelik. IEEE Access 13, 109657–109669 (2025).**

**Relevance:** Transferable efficient integrity/audit verification. **Access:** Full text reviewed: author-posted published article text bearing CC BY-NC-ND license; IEEE metadata verified.

BEATS addresses the increasing cost of locating verification information as an audit ledger grows. It uses an RSA accumulator so that an auditor can check membership without scanning individual transactions. The reviewed article describes Sawtooth with PBFT, off-chain documents, and comparisons with linear, database-assisted, and platform-specific search. Its reported efficiency concerns verification and associated state. The authors explicitly distinguish this from document retrieval and discuss linear witness-update work. [IEEE publisher record](https://ieeexplore.ieee.org/document/11048856/); [reviewed article, Sections V–VI](https://www.researchgate.net/publication/392995972_BEATS_Practical_Audit_Trail_in_Blockchain_Systems).

My assessment is that this distinction is more useful to the student than the accumulator itself. The project has three separate jobs: locate a decision, retrieve its supporting bytes, and check that those bytes match the commitment. A fast membership proof does not complete the other two jobs. Direct document hashing and a small local index are easier to explain and adequate for the proposed workload. Report timeline-query latency separately from file-verification latency, and demonstrate both modified evidence and unavailable evidence. Do not repeat a constant-time claim as if it covered witness maintenance, storage, or the entire audit process. The project’s contribution is a tested implementation of these clearly separated responsibilities.

### P9. Blockchain-Empowered Trustworthy Data Sharing: Fundamentals, Applications, and Challenges

**Thanh Linh Nguyen; Lam Nguyen; Thong Hoang; Dilum Bandara; Qin Wang; Qinghua Lu; Xiwei Xu; Liming Zhu; Shiping Chen. ACM Computing Surveys 57(8), article 195, 1–36 (2025).**

**Relevance:** Transferable hybrid architecture and tradeoff context. **Access:** Full text reviewed through indexed open-access ACM sections, especially 1, 4 and 6–7; direct PDF retrieval unavailable.

This survey organizes blockchain-backed data-sharing designs and presents the BlockDaSh reference architecture. Its hybrid design separates ledger metadata and operations from externally stored content, with registered participants and cryptographic identities. The surveyed applications and discussion identify continuing difficulties around privacy, scalability, storage, connectivity, and key management. Its evidence is literature synthesis rather than a single controlled implementation benchmark. The final ACM journal record was used for the author list and publication details. [ACM full-text sections 1, 4 and 6–7](https://doi.org/10.1145%2F3718082).

My assessment is that the architecture is a useful checklist for deciding which component owns which responsibility. It should not become a shopping list of technologies for the student project. Local files can satisfy the prototype’s content-storage requirement without adding a distributed storage network. Likewise, one wallet-based identity scheme is enough to demonstrate authenticated actions, provided the report acknowledges the separate organizational enrollment step. Reuse the hybrid separation and discuss the confidentiality and availability costs openly. A reference architecture does not establish that any particular implementation is secure, necessary, or fast. This paper is best read early for orientation and revisited when explaining why the proposed ledger stores commitments rather than purchase documents.

### P10. The application of blockchain technology in the audit system

**Jianfeng Wu; Haining Wang; Xinze Xu. Frontiers in Blockchain 9, 1821246 (2026).**

**Relevance:** Transferable audit/accountability context. **Access:** Full text reviewed: open-access publisher PDF and indexed HTML.

This review examines how blockchain is used in collecting audit evidence, automating checks, and coordinating auditing across parties. It reports a PRISMA-described selection of 73 publications, including 38 journal articles and 35 conference papers. The paper identifies source authenticity, privacy, scalability, integration, and organizational adoption as continuing concerns. These are synthesis findings, not measurements from a new enterprise deployment. Its publication history and review type are visible on the publisher record. [Publisher PDF, Sections 3 and 6–8](https://www.frontiersin.org/journals/blockchain/articles/10.3389/fbloc.2026.1821246/pdf).

My assessment is that the student should use it to frame practical audit questions and limitations, while relying on original technical papers for implementation claims. Secondary organizational case percentages should not be repeated as independently verified performance evidence. In particular, an immutable record does not certify that the original input was truthful. The prototype should demonstrate what an auditor can actually reconstruct: the actor, decision, supporting commitment, applicable authority, and preceding action. It should also display missing evidence and acknowledge administrator powers. This paper is contextual support for a modest auditability demonstration; it is not proof that adding a blockchain automatically improves an organization’s accountability or removes the need for human review.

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

## 8. Preparation during the next 48 hours

Assume the meeting is around **17 October 2026**; confirm the actual slot separately. Allocate approximately **12–15 focused hours**, with breaks and normal sleep. This preparation plan is separate from the 96-hour implementation estimate.

| Elapsed window | Focused effort | Action | Material to show |
|---|---|---|---|
| Hours 0–6 | 2 h | Read this recommendation, P9’s architecture, and P3’s event-log design; understand the access labels | Explain workflow state, commitment, and provenance in plain language. |
| Hours 6–14 | 3 h | Read P1’s model/cases, P2’s specification checks, P5’s delegation design; skim P6/P8 evidence concepts | Annotated notes connecting each selected design to a paper. |
| Hours 14–24 | 2 h | Review all ten entries, particularly P4/P7’s evidence limits and P10’s cautious audit context | Comparison CSV and consistent references; no claim of having personally read inaccessible full texts. |
| Hours 24–34 | 2 h | Turn the proposal and architecture into the ten-slide outline; draw one request/authority timeline | Proposal, workflow diagram, data table, architecture. |
| Hours 34–42 | 2 h | Walk through approval/delegation, rejection, expired grant, and changed evidence on paper | Labeled illustrative timeline and expected test outcomes, explicitly not implementation results. |
| Hours 42–48 | 1–3 h | Practice the script and faculty questions; check citations and export slides/PDF | Final presentation and reading notes. Optional environment version check only if time remains. |

Do not rush into installing every platform, building the whole application, or fabricating a performance table. At the meeting, state current progress accurately: **literature surveyed and scope/design/evaluation finalized; implementation has not started**. If institutional access is available, obtain P4/P7 afterward to strengthen their reviews; the present package already discloses the limitation.

## 9. Implementation after the review

**Assumption:** one beginner working 12 hours/week for eight weeks, about **96 hours** total. Weeks 1–6 establish the MVP, week 7 evaluates it, and week 8 provides documentation and recovery margin. Preserve the sequence of dependencies rather than treating all parts as parallel tasks.

| Phase | Time | Depends on | Concrete completion gate |
|---|---|---|---|
| 1. Learn and verify setup | Week 1, 12 h | Approved bounded scope | Record versions; sample contract compiles/deploys; one signed action/event can be read; SQLite driver opens a database. No application claim until this works. |
| 2. Core workflow contract | Week 2, 12 h | Phase 1 | Enrollment, immutable submission, approval/rejection, completion assignment and completion; guards and meaningful negative tests pass. |
| 3. Delegation and provenance contract | Week 3, 12 h | Phase 2 | Scope/action/cap/expiry/revocation/principal-epoch checks; operation IDs, sequences, commitment links and authority events pass tests. |
| 4. API, storage and replay | Week 4, 12 h | Stable contract ABI | SIWE sessions, staged uploads, retained byte commitments, authorized content reads and receipt-based projection; crash-after-commit replay works. |
| 5. Interface | Week 5, 12 h | Contract and API behavior | Request form, reviewer queue, delegation controls, assigned completion, auditor timeline; pending/reverted/verified/unavailable states visible. |
| 6. Integration and usable MVP | Week 6, 12 h | Phases 3–5 | Complete six-account walkthrough; rejection branch; role removal; tampered/missing evidence; fresh-run seed and chain-reset detection. |
| 7. Evaluation | Week 7, 12 h | Repeatable MVP | Execute declared scenarios, save raw receipts/timing CSV, summarize medians/p95/throughput and failure counts; document failures, not just successes. |
| 8. Documentation and margin | Week 8, 12 h | Evaluation records | Fresh start from README, final report/demo recording, data/keys hygiene, known limitations, reproducible archived artifacts. |

Definition of completion: another reviewer can start the documented local setup, load synthetic accounts/data, execute the approved/delegated/completed and rejected paths, reproduce every required negative scenario, verify evidence and event links, rebuild the projection, and inspect raw measured results. Completion does not require public hosting, distributed deployment, novel algorithms or a production security audit.

## 10. Evaluation protocol

Correctness and integrity are the primary outcomes. Performance measurements characterize this particular local implementation; they are not proof of enterprise scalability or independent-validator behavior. All expected results below are **test criteria**, not results already obtained.

| Scenario | Procedure | Measurement / pass criterion | What it establishes |
|---|---|---|---|
| Valid direct workflow | Submit → assigned manager approves and assigns → procurement completes | Three successful transitions, correct states/actors, linked commitments | End-to-end implementation works for the defined happy path. |
| Rejection | Submit → assigned manager rejects with recorded reason | Rejected terminal state; retained reason commitment verifies; completion then fails | Rejection is an auditable decision, not merely a UI status. |
| Unauthorized approval | Unassigned account calls contract directly, bypassing API/UI | Revert or rejected simulation, asserted error; state/sequence/head unchanged | Guards exist at the contract boundary. Also include a mined reverted call in automated tests. |
| Valid delegation | Assigned reviewer grants request-specific APPROVE authority; delegate approves | Grant and decision link; correct effective principal/epoch | Authority can be traced and used within scope. |
| Invalid delegation/use | Wrong request, REJECT under APPROVE-only mask, cap too low, requester as delegate, re-delegation | Each asserted failure leaves state/head unchanged | Scope/action/cap/separation rules are enforced. |
| Expiry and revocation | Advance test chain to expiry; revoke a live grant; remove/re-add principal role | Usage fails in each case; old role epoch never revives grant; boundary second tested | Time/revocation/role-lifecycle semantics match specification. |
| Invalid transition | Complete Submitted; decide Rejected; decide Completed | Reverts, no successful ActionEnvelope, no state change | The defined state machine is enforced. |
| Duplicate and race | Repeat request/op ID; submit competing decisions against same sequence | Exactly one decision commits; duplicates/stale calls fail without second event | Retry/race handling preserves one authoritative transition. |
| Modified evidence / reason | Flip one byte after commit; recompute with retained salt | Original matches, mutation mismatches | Detects post-commit byte changes relative to retained chain commitments. |
| Missing evidence | Remove a test copy from the application’s available storage | Unavailable status, never “verified” | Availability is distinct from integrity. |
| Provenance reconstruction | Rebuild timeline from chain and join retained content; compare with synthetic ground truth | 100% required fields/links on committed test actions; order and authority correct | The implemented schema supports the promised questions. |
| Projection tampering/recovery | Alter/drop/reorder a cached event; restart indexer after a committed transaction missed by API | Sequence/head discrepancy detected; replay restores projection; absent payload remains unavailable | Database convenience does not become unverified authority. |
| Authentication replay / wrong identity | Replay consumed SIWE nonce; wrong domain/chain; expired challenge; deactivated account reads | Session rejected or access denied with explicit reason | Login and off-chain read controls follow the stated prototype policy. |
| Chain reset | Start a separately identified deployment/run | Run mismatch detected; histories not silently merged | The local demonstration acknowledges resettable infrastructure. |

Build a small **synthetic ground-truth corpus of 20 requests**, including 10 direct approvals/completions, five delegated approvals/completions, and five rejections, with known actors, reasons and documents. Keep negative scenarios in independent fixtures so failed attempts do not distort the expected successful histories. The target of 100% reconstruction applies to the declared test corpus, not arbitrary production data or omitted human actions.

### Basic performance experiment

Use automated viem clients so human wallet confirmation time does not contaminate transaction-processing measurements. Also separately report one manual end-to-end interaction including the wallet, clearly labeled as a usability observation rather than a comparable benchmark.

1. Record CPU/RAM, OS, Node/npm, every package/compiler version, contract bytecode/source commit, optimizer/EVM settings, run ID, block gas limit and mining mode. Use the same laptop and a single stable setup throughout.
2. For standalone write tests, use ready **independent request instances**. Test submission, delegation, decision and completion separately, rather than issuing state-dependent operations concurrently on one request. Seed prerequisites before each timed run.
3. Warm up with 20 calls. For each operation at concurrency **1, 5 and 10**, measure **200 attempted calls**, repeated **three times**. Use a pool of test accounts and serialize nonces per account. Concurrency ten is a load condition, not ten organizations or validators.
4. Record monotonic `t_send` immediately before broadcast and `t_receipt` after a successful/reverted receipt. Report median, p95, minimum/maximum, successful count, reverted count, errors/timeouts, and gas used. Do not count RPC reads or simulations as committed transactions.
5. Define observed committed throughput as `successful receipts / (last measured receipt time − first measured broadcast time)`. Record offered concurrency and queueing; do not call the highest observed value maximum chain capacity. Use a declared timeout (for example 30 seconds) and disclose censored/failed samples.
6. Use default automining for the main result and label it prominently. If time permits, repeat a smaller run with a fixed one-second mining interval to show sensitivity; report it as a separate configuration. A single development node has neither network propagation among independent operators nor real distributed finality.
7. For timeline reads, generate **100, 1,000 and 5,000 synthetic events**, run 100 queries per size, and compare cached SQLite query latency with direct log reconstruction after a documented cache condition. These are implementation alternatives with different work, not evidence of stronger security or blockchain superiority.
8. For file verification, use **10 KB, 100 KB and 1 MB** synthetic files, 30 runs each. Measure content fetch and hash computation separately, noting cache state. Report failure/missing-content behavior as well as timing.

An optional conventional-database workflow baseline is valuable only if time remains and the same authorization/state rules and workload are implemented. Compare latency/cost and trust assumptions separately. A faster/slower localhost result cannot settle whether independent shared governance is desirable. No paper’s performance numbers are predictions for this implementation.

### Risks and simpler fallbacks

| Risk | Fallback | Scope consequence |
|---|---|---|
| Hardhat/Node/plugin mismatch | Use the official Hardhat 3 starter, supported Node 24, matching package versions and ESM; avoid mixed old tutorials | No new platform or public chain needed. |
| Native SQLite driver installation fails | Use Node 24’s built-in `node:sqlite` behind a tiny repository interface, pinning a patch that includes it | Official docs label the API release-candidate; disclose that stability limit. [Node 24 SQLite](https://nodejs.org/docs/latest-v24.x/api/sqlite.html). |
| Wallet/UI integration consumes too long | Keep contract tests and add a minimal browser form; demonstrate test-account signatures through a clearly labeled harness first | An intermediate milestone, not a claim of finished end-user authentication. |
| Delegation becomes too complex | Keep exactly one live grant per request, no onward delegation, fixed cap and maximum seven-day lifetime | This is already the chosen MVP simplification; do not drop delegation silently. |
| Event indexer misses confirmations | Poll/replay from last verified block on startup and before audit export | Less responsive UI, simpler correctness model. |
| Content lost or mismatched after restart | Back up exact bytes/salts and use run-specific manifests; show unavailable rather than reconstructing evidence from hashes | Integrity demonstration remains honest; retention limitation stays explicit. |
| Laptop resource pressure | One EVM node, small files, fewer browser tabs, shorter timed batches with disclosed workload changes | Do not substitute the Fabric network merely to solve load. |
| Deadline/learning overrun | Complete Option A as a separately documented reduced-scope fallback if the academic supervisor accepts the change | The original contract-enforced/delegation scope remains unfinished until requirements are revised explicitly. |
| Need stronger real enterprise trust/privacy | Treat independent nodes, CA/governance and private-data design as a subsequent project | A local role-restricted EVM app must not be relabeled a production consortium. |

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
