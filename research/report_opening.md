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
