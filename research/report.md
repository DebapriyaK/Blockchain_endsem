# Policy-Driven Enterprise Workflow Accountability and Decision Provenance on a Permissioned Blockchain

**Finished one-column IEEE-style paper:** [PDF](../paper/ieee_paper.pdf) · [editable Word](../paper/ieee_paper.docx) · [manuscript text](../paper/ieee_paper.md). The report below is the expanded literature and project-design companion. Final verification is documented in [corrections and tests](../docs/VERIFICATION.md).

Initial source search: **15 October 2026**. Design and implementation revision: **27 October 2026**. This is a structured survey and practical academic project report. Measured results and exact runtime versions are maintained in [evaluation results](../evaluation/RESULTS.md).

## Executive recommendation

The selected project is a bounded workflow engine demonstrated through enterprise procurement. It enforces sequential dependencies, amount-based conditional branches and a finance-and-technical ALL-required join. It records who acted, whose authority they used, which immutable policy and evidence versions applied, and which preceding decisions permitted the action.

The six presentation modules are **User Portal, Workflow Management, Policy and Delegation, Blockchain Ledger, Evidence Management, and Provenance and Audit**. Workflow and policy guards execute in Solidity; the portal and API coordinate signed actions and private document access. [Layered architecture diagram](architecture.md).

The implemented stack is Node 24, JavaScript ESM, Solidity 0.8.30 compiled for the Berlin EVM, Hardhat 3, viem, Express 5, React/Vite and Node's built-in SQLite. JavaScript ESM replaces the initially proposed TypeScript stack; runtime validation and contract/API/browser tests cover the implemented interfaces. SQLite is experimental in the installed Node 24.11.1 release. A four-validator Besu QBFT configuration supplies the permissioned-network target; measured network status belongs in the results, not in literature findings.

The final selected literature contains **nine original journal research papers and one survey**. P7 now covers authorization constraints, separation of duties and policy integrity; P10 now covers PROV-inspired workflow provenance. The original specialized log-index paper and broad audit survey are retained as supplementary records. Superseded generated outputs have been removed. P4 remains abstract-only. No paper is described as proving our exact implementation, parallel join or historical authority replay.

The contribution is an integration and evaluation of established methods: process constraints, attenuated delegated authority, temporal authorization, provenance relationships and shared ledger execution. It is conceptually substantial without claiming a novel consensus protocol or full BPMN compiler. Schedule and staffing are not assumed.

Key limits: enrollment binds people to keys; ledger consensus does not prove documents truthful or goods delivered; private files require retention and backups; validators can read public metadata. A centralized signed log remains a credible alternative when one administrator is trusted. Independently controlled validator operators are required for organizational decentralization; processes on one host do not establish that trust separation.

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

There are **nine original research articles and one survey/review**. **P1–P4 directly address process/workflow techniques; P5–P8 contribute transferable delegation, evidence-custody, authorization-policy, and integrity-verification techniques; P9 provides architecture context and P10 provides provenance modeling.** The subject area was transparently broadened beyond purchase approvals because a title-exact collection would miss useful established techniques. This is not evidence that enterprise decision provenance is an untouched research gap.

### Access and selection cautions

“Full text reviewed” means the available article/manuscript’s relevant methods, evaluation, and discussion sections were inspected; it does not mean independent reproduction. P5 and P9 used indexed publisher full-text sections when direct retrieval failed. P1 used an author-posted manuscript, whose differences from the final article were not exhaustively checked. P4 is abstract-only. Replacement P7 and P10 were reviewed in publisher full text, including relevant methods and limitations. No selected article is metadata-only.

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
| [P7](https://doi.org/10.1007/s10207-026-01300-7) / research | Enforcing authorization policy in body area networks: a blockchain and smart contract-based approach for integrity assurance | Ramadan Abdunabi; Md Al Amin; Rejina Basnet | International Journal of Information Security 25, article 132 (2026) | [10.1007/s10207-026-01300-7](https://doi.org/10.1007/s10207-026-01300-7); [publisher](https://link.springer.com/article/10.1007/s10207-026-01300-7) | Full text: publisher PDF |
| [P8](https://doi.org/10.1109/ACCESS.2025.3582722) / research | BEATS: Practical Audit Trail in Blockchain Systems | Bilal Alagha; Ilker Ozcelik | IEEE Access 13, 109657–109669 (2025) | [10.1109/ACCESS.2025.3582722](https://doi.org/10.1109/ACCESS.2025.3582722); [publisher](https://ieeexplore.ieee.org/document/11048856/) | Full text: author-posted licensed article |
| [P9](https://doi.org/10.1145/3718082) / review | Blockchain-Empowered Trustworthy Data Sharing: Fundamentals, Applications, and Challenges | Thanh Linh Nguyen; Lam Nguyen; Thong Hoang; Dilum Bandara; Qin Wang; Qinghua Lu; Xiwei Xu; Liming Zhu; Shiping Chen | ACM Computing Surveys 57(8), article 195, 1–36 (2025) | [10.1145/3718082](https://doi.org/10.1145/3718082); [publisher](https://dl.acm.org/doi/10.1145/3718082) | Full text: indexed publisher sections |
| [P10](https://doi.org/10.1007/s13222-023-00463-0) / research | Managing Provenance Data in Knowledge Graph Management Platforms | Erik Kleinsteuber; Tarek Al Mustafa; Franziska Zander; Birgitta König-Ries; Samira Babalou | Datenbank-Spektrum 24, 43–52 (2024) | [10.1007/s13222-023-00463-0](https://doi.org/10.1007/s13222-023-00463-0); [publisher](https://link.springer.com/article/10.1007/s13222-023-00463-0) | Full text: publisher PDF |

### 2.2 Problem, method and blockchain

| Ref | Problem / setting | Method / architecture | Platform | Consensus |
| --- | --- | --- | --- | --- |
| [P1](https://doi.org/10.1016/j.autcon.2025.106695) | Interdependent construction tasks and changing process logic. | SC-CBPM with cascaded and upgradable contracts. | Ethereum Goerli and Sepolia in the reviewed manuscript. | Specific consensus configuration not reported in reviewed implementation text; do not infer it from the network names. |
| [P2](https://doi.org/10.3390/math12142158) | Alignment between business requirements and contract logic; bank loan assessment. | BPMN-to-Prolog checks followed by Go code generation. | Go contract output; deployed blockchain platform not reported. | Not reported. |
| [P3](https://doi.org/10.1016/j.jksuci.2024.101956) | Finding business-relevant event traces in EVM applications. | Process Awareness Recognizer plus Extractor/Decoder/Formatter; BELA tool. | EVM application data; evaluated application collection spans multiple platforms. | Not a new consensus design; per-application configurations not reported. |
| [P4](https://doi.org/10.1108/BPMJ-11-2022-0558) | Mining distributed process logs while respecting organization privacy. | Consortium blockchain; workflow nets and message factor. | Named implementation platform not verified. | Not verified. |
| [P5](https://doi.org/10.1016/j.bcra.2025.100319) | Fine-grained delegated resource access under zero-trust principles. | SSI/DIDs, capabilities, sanitizable signatures and attribute-based encryption. | Hyperledger Fabric; Node.js, CouchDB and MongoDB. | Ordering algorithm not reported in reviewed setup; one orderer is described. |
| [P6](https://doi.org/10.1016/j.sysarc.2024.103133) | Auditable sharing of large sensitive files outside the ledger. | Off-state file-sharing protocol with ledger custody records. | Fabric 2.3.3 and Hyperledger Besu Enterprise Ethereum. | Fabric Raft; Besu Proof of Authority, variant not specified. |
| [P7](https://doi.org/10.1007/s10207-026-01300-7) | Context-dependent access to body-area-network health information. | STABAC; timed colored Petri nets; authorization graph; policy-hash integrity checks. | Solidity/Brownie on Ethereum Goerli reported; Ethereum, Binance Smart Chain and Optimism cost comparisons. | Specific deployed consensus configurations not reported; do not infer them from platform names. |
| [P8](https://doi.org/10.1109/ACCESS.2025.3582722) | Cost of finding document-verification information in growing ledgers. | RSA cryptographic accumulator with hybrid document storage. | Hyperledger Sawtooth. | PBFT reported in experimental setup. |
| [P9](https://doi.org/10.1145/3718082) | Choosing trustworthy data-sharing architectures across application domains. | Survey/taxonomy and BlockDaSh reference architecture. | Multiple platforms; reference architecture is permissioned. | No single implemented consensus benchmark. |
| [P10](https://doi.org/10.1007/s13222-023-00463-0) | Capture, retain and retrieve the history of knowledge-graph generation. | PROV-aligned workflow records; RDF graph and relational storage alternatives; iKNOW implementation. | No blockchain; iKNOW with PostgreSQL/Blazegraph and web tooling. | Not applicable: no blockchain. |

### 2.3 Contract functions and storage

| Ref | Contract functionality | On-chain | Off-chain |
| --- | --- | --- | --- |
| [P1](https://doi.org/10.1016/j.autcon.2025.106695) | Task linkage, multi-level access control, logic updates. | Contract execution and linked workflow state. | BIM/process interface; complete data partition not verified. |
| [P2](https://doi.org/10.3390/math12142158) | Generated task and branch logic. | Production data placement not reported. | BPMN XML, Prolog rules and generation tooling. |
| [P3](https://doi.org/10.1016/j.jksuci.2024.101956) | Reads business events and ABIs; does not add approval enforcement. | Existing application events. | Manifests and decoded process logs. |
| [P4](https://doi.org/10.1108/BPMJ-11-2022-0558) | Algorithm discovers organization-specific process models. | Event-log specifications; exact placement not verified. | Exact storage partition not verified. |
| [P5](https://doi.org/10.1016/j.bcra.2025.100319) | DID/capability registration and delegation management. | Registry/delegation transactions and capability templates. | Application registries/policies in MongoDB; shared capability files. |
| [P6](https://doi.org/10.1016/j.sysarc.2024.103133) | Transfer authorization and key-request/transfer stages. | File-sharing transaction/custody evidence. | Large encrypted files in node-associated off-state storage. |
| [P7](https://doi.org/10.1007/s10207-026-01300-7) | Register, update and retrieve policy-class root hashes; authorization evaluation is off-chain. | Policy-class integrity fingerprints. | Policy content, attributes and Neo4j authorization graph. |
| [P8](https://doi.org/10.1109/ACCESS.2025.3582722) | Sawtooth transaction-processor APIs update verification state; not Solidity contracts. | Accumulator and document-verification metadata. | IPFS documents, intermediary service and witness management. |
| [P9](https://doi.org/10.1145/3718082) | Sharing, access and settlement in reference workflows. | Metadata/operation records in hybrid reference design. | Shared content in external storage. |
| [P10](https://doi.org/10.1007/s13222-023-00463-0) | Not applicable. | Not applicable. | Workflow provenance, input/output references, tools/configurations and generated graphs. |

### 2.4 Identity, privacy and delegation

| Ref | Identity / authorization | Privacy | Delegation |
| --- | --- | --- | --- |
| [P1](https://doi.org/10.1016/j.autcon.2025.106695) | Account-based interaction and multi-level access control. | Confidentiality mechanism not verified. | Human authority delegation not verified; cascaded execution is a different concept. |
| [P2](https://doi.org/10.3390/math12142158) | Enterprise identity policy not reported. | Not reported. | Not reported. |
| [P3](https://doi.org/10.1016/j.jksuci.2024.101956) | Reachability/access to logs is a selection condition. | No new confidentiality protocol verified. | Not the focus. |
| [P4](https://doi.org/10.1108/BPMJ-11-2022-0558) | Not verified. | Privacy-preserving objective stated; mechanism not verified. | Not verified. |
| [P5](https://doi.org/10.1016/j.bcra.2025.100319) | DIDs, verifiable credentials, capability/attribute policies. | Selective disclosure and restricted capability updates. | Policy-constrained capability updates. |
| [P6](https://doi.org/10.1016/j.sysarc.2024.103133) | Organization/user permissions and authenticated receivers. | Encryption and restricted transfer/key release. | Not the focus. |
| [P7](https://doi.org/10.1007/s10207-026-01300-7) | Certificates, attribute constraints and separation of duties. | Full policies remain in a private repository; no complete privacy guarantee verified. | Our bounded two-hop delegation semantics are not verified in this paper. |
| [P8](https://doi.org/10.1109/ACCESS.2025.3582722) | Owner/auditor distinction; detailed enterprise role lifecycle not verified. | Document hashes/proofs; complete confidentiality mechanism not verified. | Not the focus. |
| [P9](https://doi.org/10.1145/3718082) | Certificates, registered participants and cryptographic keys. | Discusses encryption and privacy-preserving techniques. | No purchase-specific delegation protocol verified. |
| [P10](https://doi.org/10.1007/s13222-023-00463-0) | Users/tools represented as agents; enterprise authorization enforcement not reported. | A blockchain confidentiality protocol is not applicable; enterprise privacy guarantees not reported. | Not reported. |

### 2.5 Evaluation and reported findings

| Ref | Evaluation | Data / workload | Baselines | Main findings |
| --- | --- | --- | --- | --- |
| [P1](https://doi.org/10.1016/j.autcon.2025.106695) | Two prototype scenarios; gas and transaction latency observations. | BIM design collaboration and payment automation. | Existing contract approach discussed; controlled benchmark baseline not verified. | Demonstrates linked execution and updates in those cases. |
| [P2](https://doi.org/10.3390/math12142158) | Loan case; transformation-time experiments; reuse comparison. | 10–50 task nodes; gateway counts varied. | Transformation before versus after duplicate-task reuse. | Reports feasible transformation times in tested models. |
| [P3](https://doi.org/10.1016/j.jksuci.2024.101956) | BELA applied to 201 applications; CryptoKitties process-discovery example. | Industry-developed application collection, filtered for usable data. | No controlled performance baseline verified. | Shows usable process traces depend on event semantics and availability. |
| [P4](https://doi.org/10.1108/BPMJ-11-2022-0558) | Multimodal transportation case stated in abstract. | Case details and workload not verified. | Not verified. | Authors report model discovery without a trusted third party. |
| [P5](https://doi.org/10.1016/j.bcra.2025.100319) | Four endorsing peers; Caliper throughput/latency; algorithm timings. | Synthetic capability requests; attribute count varied. | Detailed matched experimental baselines not verified. | Demonstrates a working delegated-capability prototype. |
| [P6](https://doi.org/10.1016/j.sysarc.2024.103133) | Three physical hosts; transfer latency and concurrency experiments. | Files 67 MB–5.3 GB; 1, 2, 4 and 8 parallel transfers. | Linux SFTP/SCP transfers. | Shows auditable off-ledger transfer; transfer costs grow with file size. |
| [P7](https://doi.org/10.1007/s10207-026-01300-7) | TCPN state-space checks, synthetic graph traversal, gas/read timing and projected deployment costs. | Generated graphs vary users, objects, operations and attributes; 1,000–5,000 policy-class costs are extrapolated. | Internal model/scaling comparisons; matched end-to-end enterprise baseline not verified. | Reports feasible constraint checks and policy-integrity operations in tested configurations. |
| [P8](https://doi.org/10.1109/ACCESS.2025.3582722) | Synthetic growing transaction collections; retrieval, verification and resource metrics. | Generated transactions; exact benchmark sizes not verified here. | Linear search, database-assisted search, platform-specific retrieval. | Reports constant-size verification state and efficient membership checking. |
| [P9](https://doi.org/10.1145/3718082) | Literature synthesis; no unified original performance experiment. | Surveyed application examples; no benchmark dataset. | Not applicable to a unified experiment. | Explains recurring architecture choices and unresolved tradeoffs. |
| [P10](https://doi.org/10.1007/s13222-023-00463-0) | Implemented applications and initial real-data tests; extensive user evaluation is future work. | iKNOW biodiversity setting; controlled benchmark workload not reported. | Architectural storage comparison, not a controlled blockchain benchmark. | Demonstrates structured capture/retrieval and workflow reuse. |

### 2.6 Limitations and practical reuse

| Ref | Authors' limitations / access limit | Advisor assessment | Project relevance | Specific reuse |
| --- | --- | --- | --- | --- |
| [P1](https://doi.org/10.1016/j.autcon.2025.106695) | Narrow proof-of-concept cases; no real-world deployment in this validation. | Do not generalize to enterprise readiness or reproduce upgrades in a first prototype. | Supports explicit task dependencies. | State-transition guards and per-function gas/latency measurements. |
| [P2](https://doi.org/10.3390/math12142158) | Parallel gateway transformation explicitly excluded. | Generation timing does not establish deployed contract security or business correctness. | Supports deriving contract rules from an explicit workflow model. | Transition specification and requirement-to-test mapping; no compiler required. |
| [P3](https://doi.org/10.1016/j.jksuci.2024.101956) | Specific limitations in discussion not verified from accessible extraction. | Case identifiers and business events must be designed explicitly; retrieval cannot recover unrecorded rationale. | Strong guidance for the accountability timeline. | Case ID, activity, actor, sequence and receipt-linked event export. |
| [P4](https://doi.org/10.1108/BPMJ-11-2022-0558) | Not verified from abstract. | A privacy claim cannot be converted into a verified confidentiality guarantee from the abstract alone. | Shows the distinction between shared process visibility and organization-private information. | Separate public audit metadata from restricted supporting records. |
| [P5](https://doi.org/10.1016/j.bcra.2025.100319) | Demo cloud storage used because live institutional storage was unavailable. | Complex cryptography and continuous-trust claims exceed the student prototype’s needs. | Strong source for treating delegation as bounded authority. | Request scope, allowed action, expiry, revocation and delegator reference. |
| [P6](https://doi.org/10.1016/j.sysarc.2024.103133) | Security analysis assumes secure underlying cryptographic primitives. | Custody integrity is distinct from evidence truth and retention. | Supports keeping quotations and completion files off-chain. | Bind evidence digests to actions and measure file verification separately from ledger latency. |
| [P7](https://doi.org/10.1007/s10207-026-01300-7) | Controlled synthetic evaluation; clinical pilot and device attestation remain future work. | Integrity anchoring differs from our on-chain rule enforcement; reported costs and complexity do not predict our system. | Supports explicit conflict, expiry and policy-integrity tests. | Constraint-to-test mapping and separate measurements for rule evaluation and integrity checks. |
| [P8](https://doi.org/10.1109/ACCESS.2025.3582722) | Membership verification does not provide document retrieval; witness updates have linear work. | Constant verification complexity is not constant total system cost. | Shows the distinction between integrity checking and finding/reading evidence. | Measure timeline retrieval and integrity verification separately; use direct hashes at student scale. |
| [P9](https://doi.org/10.1145/3718082) | Discusses scalability, storage, privacy, connectivity and key-management challenges. | Reference architecture should guide decomposition, not justify importing every component. | Strong foundation for the on-chain/off-chain decision. | Separate identity, ledger commitments and content storage. |
| [P10](https://doi.org/10.1007/s13222-023-00463-0) | Coarse granularity; earlier input versions must be retained for reproduction; broader user tests pending. | A provenance graph provides relationships, not immutable truth or independent ledger authenticity. | Strong model for actor–decision–evidence relationships and derived graph storage. | Agent/activity/entity mapping and graph queries backed by relational storage. |

### 2.7 Coverage of the expanded project mechanisms

| Ref | Parallel join | Separation of duties | Delegation/revocation | Policy versions | Provenance model | Historical authority replay |
| --- | --- | --- | --- | --- | --- | --- |
| [P1](https://doi.org/10.1016/j.autcon.2025.106695) | Not verified in reviewed material. | Not verified in reviewed material. | Not verified for our two-hop/ancestor-revocation design. | Our immutable per-request policy-version mechanism is not verified here. | No matching actor/decision/evidence graph verified. | Our historical actor/principal/epoch replay is not verified here. |
| [P2](https://doi.org/10.3390/math12142158) | Parallel gateways explicitly excluded. | Not verified in reviewed material. | Not verified for our two-hop/ancestor-revocation design. | Our immutable per-request policy-version mechanism is not verified here. | No matching actor/decision/evidence graph verified. | Our historical actor/principal/epoch replay is not verified here. |
| [P3](https://doi.org/10.1016/j.jksuci.2024.101956) | Not verified in reviewed material. | Not verified in reviewed material. | Not verified for our two-hop/ancestor-revocation design. | Our immutable per-request policy-version mechanism is not verified here. | No matching actor/decision/evidence graph verified. | Our historical actor/principal/epoch replay is not verified here. |
| [P4](https://doi.org/10.1108/BPMJ-11-2022-0558) | Not verified in reviewed material. | Not verified in reviewed material. | Not verified for our two-hop/ancestor-revocation design. | Our immutable per-request policy-version mechanism is not verified here. | No matching actor/decision/evidence graph verified. | Our historical actor/principal/epoch replay is not verified here. |
| [P5](https://doi.org/10.1016/j.bcra.2025.100319) | Not verified in reviewed material. | Not verified in reviewed material. | Constrained capability delegation verified; exact prototype lineage/revocation semantics not verified. | Our immutable per-request policy-version mechanism is not verified here. | No matching actor/decision/evidence graph verified. | Our historical actor/principal/epoch replay is not verified here. |
| [P6](https://doi.org/10.1016/j.sysarc.2024.103133) | Not verified in reviewed material. | Not verified in reviewed material. | Not verified for our two-hop/ancestor-revocation design. | Our immutable per-request policy-version mechanism is not verified here. | No matching actor/decision/evidence graph verified. | Our historical actor/principal/epoch replay is not verified here. |
| [P7](https://doi.org/10.1007/s10207-026-01300-7) | Concurrent sessions considered in policy analysis; procurement approval join not implemented. | Explicit TCPN separation-of-duties example and enforcement discussion. | Not verified for our two-hop/ancestor-revocation design. | Policy integrity/update operations; immutable per-request versions not verified. | Authorization graph, not our decision-provenance graph. | Our historical actor/principal/epoch replay is not verified here. |
| [P8](https://doi.org/10.1109/ACCESS.2025.3582722) | Not verified in reviewed material. | Not verified in reviewed material. | Not verified for our two-hop/ancestor-revocation design. | Our immutable per-request policy-version mechanism is not verified here. | No matching actor/decision/evidence graph verified. | Our historical actor/principal/epoch replay is not verified here. |
| [P9](https://doi.org/10.1145/3718082) | Not verified in reviewed material. | Not verified in reviewed material. | Not verified for our two-hop/ancestor-revocation design. | Our immutable per-request policy-version mechanism is not verified here. | No matching actor/decision/evidence graph verified. | Our historical actor/principal/epoch replay is not verified here. |
| [P10](https://doi.org/10.1007/s13222-023-00463-0) | Generation model assumes sequential tool execution. | Not verified in reviewed material. | Not verified for our two-hop/ancestor-revocation design. | Workflow/configuration history; enterprise authorization-policy versioning not reported. | PROV agents, activities and entities; graph and relational alternatives. | Our historical actor/principal/epoch replay is not verified here. |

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

### P7. Enforcing authorization policy in body area networks: a blockchain and smart contract-based approach for integrity assurance

**Ramadan Abdunabi; Md Al Amin; Rejina Basnet. International Journal of Information Security 25, article 132 (2026).**

**Relevance:** Transferable formal authorization constraints and policy-integrity techniques; healthcare setting. **Access:** Full text reviewed: open-access publisher PDF, especially policy model, formal analysis, implementation, evaluation and future work.

The paper addresses access to healthcare information when authorization depends on changing context. Its STABAC framework combines attribute constraints, timed colored Petri-net analysis, a Neo4j authorization graph, and blockchain policy-integrity fingerprints. Evaluation includes state-space checks, synthetic graph experiments and smart-contract measurements. Larger policy-class cost estimates are extrapolations rather than measurements of a full deployment. The authors identify synthetic evaluation and a future clinical pilot as limitations, and assume complementary device security. [Publisher PDF, Sections 5–11](https://link.springer.com/content/pdf/10.1007/s10207-026-01300-7.pdf).

My assessment is that the paper provides useful discipline for defining authorization conditions and checking conflicts. The procurement system can borrow the separation between a rule specification, its enforcement, and evidence that the applicable rule has not changed. It should explicitly test separation of duties, expired authority and unauthorized policy changes. The implementation differs: our workflow guards run in Solidity, while this paper anchors policy integrity and evaluates authorization off-chain. Its findings therefore do not establish the correctness of our contracts, delegation lineage or historical replay. We also need neither medical sensors nor location tracking. Reusing the formal reasoning approach means stating and testing precise invariants; it does not justify claiming a completed formal proof.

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

### P10. Managing Provenance Data in Knowledge Graph Management Platforms

**Erik Kleinsteuber; Tarek Al Mustafa; Franziska Zander; Birgitta König-Ries; Samira Babalou. Datenbank-Spektrum 24, 43–52 (2024).**

**Relevance:** Transferable workflow-provenance graph modeling; knowledge-graph generation setting, not blockchain. **Access:** Full text reviewed: open-access publisher HTML and PDF, including model, storage alternatives, implementation and conclusion.

This paper studies how a knowledge-graph portal can preserve the history of its generation processes. The authors map workflow records to PROV concepts and describe graph-based and relational storage alternatives. Their iKNOW implementation supports provenance retrieval and workflow reuse. Evaluation consists of implemented applications and initial tests; extensive user testing remains future work. The authors acknowledge coarse-grained capture and the need to retain earlier input versions for reproducibility. This is a non-blockchain study. [Publisher full text, Sections 3–5](https://link.springer.com/article/10.1007/s13222-023-00463-0).

My assessment is that the modeling approach transfers directly to our provenance module. People become agents, approvals become activities, and request versions, evidence, policies and grants become entities with documented relationships. A small relational database can retain those nodes and edges without requiring a separate graph server. However, the graph alone does not establish integrity or authority: its action links must be checked against committed ledger events, and its content against evidence commitments. Reuse the representation and retrieval ideas, while specifying our own authorization relations explicitly. The paper’s ability to undo generation operations must not be confused with rewriting committed approvals. In our system, corrections append new linked records and preserve the prior history.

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

## 8. Review preparation

The initial two-day preparation request is retained as a reusable preparation sequence, not an assertion that an October 17 meeting is still upcoming. Use the actual academic deadline.

| Window | Activity | Review artifact |
|---|---|---|
| First session | Read P9 for architecture, P1/P2 for process constraints, P3 for event history | Explain why a workflow engine is more than an approval log. |
| Second session | Study P5 delegation, P7 policy constraints and P10 provenance | Map each technique to an implemented module; disclose adjacent domains and access limits. |
| Third session | Inspect all ten reviews and the 41-column matrix | Consistent nine-research/one-review selection and DOI references. |
| Fourth session | Walk through a high-value request and two-hop delegation | Six-module diagram, workflow branch, authority lineage and join. |
| Fifth session | Run tests and inspect raw measured results | Honest distinction between source findings, design, and reproduced project results. |
| Final session | Rehearse the script, questions and live demo | Backup screenshots, startup instructions and known limitations. |

## 9. Implementation completion gates

No headcount or individual-hours assumption is imposed. Completion depends on reproducible evidence.

| Gate | Deliverable | Verification |
|---|---|---|
| Specification | Finite stages, policy masks, actor conflicts, two-hop authority and hash formats | Contract, architecture, design specification. |
| Engine | Conditional/parallel joins, rejection, order, fulfillment, acceptance/dispute | Meaningful direct-contract positive and negative tests. |
| Authority | Narrowed grants, ancestry revocation, epochs and immutable request versions | Delegation, conflict, role and version tests. |
| Application | Signed login and actions, document ACLs, UI, replay and graph | API tests and real-browser walkthrough. |
| Independent audit | Ledger/run validation, exported evidence checks and tamper detection | Standalone CLI with explicitly configured reader. |
| Evaluation | Raw transaction timings, baseline comparison and validator-outage observations | [Results](../evaluation/RESULTS.md), CSV/JSON artifacts and scripts. |
| Handoff | Startup, demo sequence, slides and limitations | Root README and documentation. |

## 10. Evaluation protocol

Correctness and integrity are primary outcomes. Pass counts and timing values belong to the measured results file, not to expected-outcome tables. Tests use synthetic identities, quotations and reasons; a document commitment does not validate the content's truth.

| Area | Required checks |
|---|---|
| Workflow | Low/high-value paths, both parallel orders, premature order rejection, duplicate stage, manager/parallel rejection, completed/disputed terminal states. |
| Identity/authority | Unassigned caller, requester conflict, wrong organization, unique enrollment, actor/principal conflicts through delegation. |
| Delegation | Two-hop success; scope/action/cap/expiry widening, third hop/cycle rejected; parent revocation; expiry; role-epoch invalidation. |
| History | V1 preserved after V2; replacement evidence starts fresh approvals; old decisions survive later authority revocation. |
| Integrity | Projection deletion/reordering/modification; exact-byte evidence change and unavailability; sequence/head/state matching; chain/run reset. |
| API | SIWE signature, nonce replay/expiry/origin checks; unauthorized document reads; revoked sessions; upload bounds; auditor export. |
| Browser | Real sign-in, create request, decisions across actors, parallel join, fulfillment, acceptance and audit inspection. |
| Performance | Local receipt latency, throughput and gas by operation/workload/concurrency; replay cost and evidence-size hashing. |
| Network | Four validators operating; one offline; two offline; recovery; actual block/receipt observations. |

The centralized baseline should match the finite workflow rules, signed actor decisions and hash-linked append-only history without a second UI. Report precisely which operation subset is timed; do not call a microbenchmark a full enterprise performance comparison. Use retained signatures and an external head/checkpoint when comparing tamper evidence. Describe governance differences separately from speed.

Report median and p95, sample count, concurrency, wall duration, success/failure count, compiler/runtime/network configuration and raw artifacts. Development automining and multiple validators on one host limit generalization. An outage experiment measures availability for this configuration, not proof of arbitrary Byzantine resilience. No estimated values may be presented as measured results.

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
