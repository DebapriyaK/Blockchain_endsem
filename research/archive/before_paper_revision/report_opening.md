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
