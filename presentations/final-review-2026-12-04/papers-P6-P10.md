# Verified literature notes: P6-P10

Verified 4 December 2026 against original articles, not only the repository summaries. `research/papers.json`, `research/references.bib`, and `research/literature_alignment.md` were read. The workspace PDF search found project reports/slides, but no original P6-P10 article PDFs. Links below identify exactly which original text was accessible. "Not reported/verified" does not mean a feature is absent from every possible version. Slide text is a proposed condensation; speaker notes distinguish the papers' evidence from our interpretation.

## P6 - BBS: secure custody of large files

**Bibliography.** Shan Wang, Ming Yang, Shan Jiang, Fei Chen, Yue Zhang, and Xinwen Fu. "BBS: A secure and autonomous blockchain-based big-data sharing system." *Journal of Systems Architecture* **150** (2024), 103133. DOI: [10.1016/j.sysarc.2024.103133](https://doi.org/10.1016/j.sysarc.2024.103133). Available online 27 March 2024; final volume May 2024. [Publisher](https://www.sciencedirect.com/science/article/pii/S1383762124000705); [author-hosted original article PDF](https://ws1994.github.io/shanwang.github.io/files/J2_JSA2024_BBS.pdf).

**Access.** Full 14-page author-hosted published article reviewed. Direct publisher retrieval failed; the PDF contains final journal metadata and DOI.

**Proposed slide - five lines**

- Problem: auditable custody of sensitive files too large for ledgers.
- Method: contract-coordinated off-state transfer and staged key release.
- Platforms: Fabric/Raft; Besu/Proof of Authority.
- Evidence: 67 MB-5.3 GB files, up to eight parallel transfers.
- Tracework: commit evidence digests; test availability separately.

**Speaker notes - reported implementation and evaluation.** "Off-state" specifically means node-local storage outside ledger/world state, rather than IPFS. Fabric 2.3.3 uses Go chaincode, Node.js clients, Docker and SFTP. Besu uses Solidity plus Java precompiled contracts and Node.js; its exact PoA variant is unspecified. Ledger records contain file metadata/hashes and custody transactions. Files stay in authorized users' off-state spaces; Fabric private-data collections / Ethereum private transactions isolate key material. Identity-based organization rules authorize receivers; metadata remains visible to participants. Human authority delegation is not evaluated. (§§4-5, pp. 4-7; §7.1, p. 8; §8.2.4, p. 12.)

Three physical Wi-Fi hosts run the Fabric setup. Tests measure per-transaction and whole-session latency, compare Linux SFTP/SCP, and vary 1/2/4/8 simultaneous sessions with 16 transfers per condition. File transfer dominates; latency increases with size and contention. The reported SFTP comparison depends on differing buffer configurations. (§7, pp. 8-10, Tables 3-4, Figs. 8-22.)

**Authors' stated bounds.** Security assumes secure hashing/encryption (§6, pp. 7-8). The Ethereum discussion identifies manual precompile deployment/trust and absence of Fabric-style transient parameters; final decryption is local in that variant (§8.1-8.2, pp. 11-12).

**Our assessment and Tracework gap.** Reuse the custody/evidence separation, not their complete transfer engine. A matching digest can demonstrate consistency with a commitment; it cannot demonstrate that a quotation is honest or goods arrived. A missing file still prevents inspection. Demonstrate successful verification, tampered bytes, and unavailable bytes as distinct outcomes. Measure byte retrieval/hashing separately from the approval transaction. Their organization endorsement is not a parallel human approval join, and their autonomous file service is not delegated organizational authority. Our scoped delegation, separation of duties, request-policy binding and historical authority replay need their own specification and tests. The small host experiment does not establish node-count scalability despite the discussion's argument that node count has little effect.

**Source locators.** [Model/protocol, PDF pp. 4-7, §§4-5](https://ws1994.github.io/shanwang.github.io/files/J2_JSA2024_BBS.pdf#page=4); [Fabric setup/results, pp. 8-10, §7](https://ws1994.github.io/shanwang.github.io/files/J2_JSA2024_BBS.pdf#page=8); [Ethereum adaptation, pp. 11-12, §8](https://ws1994.github.io/shanwang.github.io/files/J2_JSA2024_BBS.pdf#page=11).

## P7 - STABAC: contextual authorization and policy integrity

**Bibliography.** Ramadan Abdunabi, Md Al Amin, and Rejina Basnet. "Enforcing authorization policy in body area networks: a blockchain and smart contract-based approach for integrity assurance." *International Journal of Information Security* **25** (2026), article 132. Published 30 July 2026. DOI: [10.1007/s10207-026-01300-7](https://doi.org/10.1007/s10207-026-01300-7). [Publisher full text](https://link.springer.com/article/10.1007/s10207-026-01300-7); [40-page publisher PDF](https://link.springer.com/content/pdf/10.1007/s10207-026-01300-7.pdf).

**Access.** Open publisher HTML and PDF reviewed. Some numerical statements conflict internally; retain the caveats below.

**Proposed slide - five lines**

- Problem: time/location-dependent access to BAN health information.
- Method: STABAC + timed coloured Petri nets + authorization graph.
- Blockchain anchors policy-class roots; authorization runs off-chain.
- Evaluation: bounded formal models, synthetic graphs, contract measurements.
- Tracework: explicit conflicts and expiry; independently test replay.

**Speaker notes - reported implementation.** STZones enable attributes; constraints include separation of duties and context-triggered revocation. CPN Tools 4.0.1/ML performs state-space analysis. Neo4j 5.15.0/OpenJDK 17 supports the DFS plugin and Java duty-conflict check. Solidity/Brownie(Python), MetaMask and Infura implement policy-hash registration/update/retrieval, with Goerli named in the text; specific consensus configuration is not reported. Complete policies/attributes and graph remain private off-chain; only policy-class ID/Merkle root is anchored. Certificates/centrally issued keys identify users. Ongoing token access can be revoked on context change; bounded human delegation is not established. (§§5,7-9.)

**Evaluation evidence.** Three separate TCPN models have 12-15 reachable nodes and ten repeated runs. Generated graph dimensions vary users, objects, operations and attributes. Timing/resource, read/write and gas costs are reported; 1,000-5,000-class costs are explicitly extrapolated. There is no matched end-to-end enterprise deployment baseline. (§§7.6-7.7,8.4-8.6,9.4.)

**Authors' limitations/future work.** Controlled synthetic evaluation; clinical pilot pending; sensor/actuator security assumed; attestation and automated STZone administration deferred (§11).

**Our assessment and presentation cautions.** This is a useful precedent for defining conflicts and verifying integrity before evaluating a rule. It does not place the healthcare authorization algorithm in a smart contract. Tracework's contract guards and historical replay therefore require independent evidence. Do not transfer its medical context monitoring into our procurement application.

Avoid a precise latency headline. On publisher PDF p. 24, Tables 6-7 label Polygon/Optimism/Arbitrum, while surrounding prose refers to Goerli and different means (13.66 s writing / 0.16 s reading). Several tabulated means also differ from the listed rows. These are source inconsistencies, not corrections made in our deck. The authors describe near-flat graph timing and empirical O(1) behavior, but §9.4.4 separately gives size-dependent theoretical complexity; a flat benchmark cannot prove constant-time graph authorization. Treat the stated 40-byte record as logical policy payload, not a measurement of total replicated ledger/storage overhead. The reported public-chain cost figures are historical estimates, not present prices. Compact TCPN examples do not formally verify our full implementation or arbitrary concurrent workloads.

For Tracework, reuse the discipline of identifying a constraint, locating its enforcement point and testing failure. Distinguish policy immutability for a request from a policy hash that can be updated. This source does not establish our two-hop attenuation, ancestry revocation, actor/principal conflict semantics, ALL approval join or replay under prior identity epochs.

**Source locators.** [TCPN, §§7.6-7.7, PDF pp. 19-22](https://link.springer.com/content/pdf/10.1007/s10207-026-01300-7.pdf#page=19); [policy anchoring and contract, §8, pp. 22-27; conflicting timings p. 24](https://link.springer.com/content/pdf/10.1007/s10207-026-01300-7.pdf#page=22); [Neo4j implementation and experiments, §§9.2-9.4, pp. 28-34](https://link.springer.com/content/pdf/10.1007/s10207-026-01300-7.pdf#page=28); [authors' future work, §11](https://link.springer.com/article/10.1007/s10207-026-01300-7).

## P8 - BEATS: membership checking is not evidence retrieval

**Bibliography.** Bilal Alagha and Ilker Ozcelik. "BEATS: Practical Audit Trail in Blockchain Systems." *IEEE Access* **13** (2025), 109657-109669. DOI: [10.1109/ACCESS.2025.3582722](https://doi.org/10.1109/ACCESS.2025.3582722). Published 24 June 2025; current version 1 July 2025. [IEEE publisher record](https://ieeexplore.ieee.org/document/11048856/); [author-posted full published article text](https://www.researchgate.net/publication/392995972_BEATS_Practical_Audit_Trail_in_Blockchain_Systems).

**Access.** IEEE returned an anti-bot page. ResearchGate exposes the full final article text, including final DOI, dates and page numbers. Its January 2025 repository label is not the publication date. A separately accessible [12-page accepted manuscript](https://www.researchgate.net/publication/392995972_BEATS_Practical_Audit_Trail_in_Blockchain_Systems/fulltext/685bb736cdf1a35eb17524dd/BEATS-Practical-Audit-Trail-in-Blockchain-Systems.pdf) has placeholder IEEE headers/DOI/date; do not cite those as final metadata. Exact table ranges below are explicitly tied to that version because the final table is not text-extracted. PDF screenshot retrieval failed.

**Proposed slide - five lines**

- Problem: verification becomes expensive when audit ledgers grow.
- Method: RSA accumulator proves membership without scanning transactions.
- Stack: Sawtooth 1.2/PBFT, IPFS, off-chain intermediary.
- Reported verification under 0.5 ms; excludes document retrieval.
- Tracework: measure finding, fetching and checking separately.

**Speaker notes - reported implementation and evidence.** A client API/transaction-processor API updates on-chain accumulator/verification state; this is not a Solidity deployment. Documents and witness maintenance are off-chain. Users interact through an intermediary; owner/auditor roles are defined. Implementation language and enterprise enrollment/delegation lifecycle are not reported in reviewed text; hashes/membership do not establish complete confidentiality. (§§III.D-IV, pp. 109661-109663.)

Sawtooth 1.2 (Chime) runs on Kubernetes/PBFT, Ubuntu, Ryzen 3/6 GB RAM. Generated transactions and absent-target queries compare linear, database-assisted and platform-specific search; measured quantities include retrieval/verification time, CPU and RAM. The final text reports accumulator retrieval 7-20 ms and verification under 0.5 ms. The accepted manuscript Table 1 covers 5K-954K transactions; do not silently claim this as a visually rechecked final-table range. (§§V-VI, pp. 109663-109666.)

**Authors' limitations.** Specific document location/retrieval remains unresolved; witness updates grow linearly, with partitioning/batching proposed (§VI). Only additive accumulator operations are implemented (§III.D).

**Our assessment and Tracework gap.** The paper usefully separates a membership question from a search question. An auditor who already has a candidate digest and witness can check inclusion; this does not explain which business decision to inspect or deliver its supporting file. For a modest student prototype, direct digest comparison plus a rebuildable local index is easier to audit. Retain separate measurements for timeline queries, evidence retrieval and byte verification. Show missing evidence as well as altered evidence. Do not describe total system cost as O(1): proof preparation, witness updates, stored documents and retained transaction history remain outside the constant verification-state claim. Avoid importing the paper's unsupported-by-this-review gas comparison or treating its stated accumulator bit count as a security recommendation. Its hardware-specific node crash near 20K transactions does not establish a universal Sawtooth capacity limit. BEATS does not validate request-specific policy, workflow dependencies, human delegation or historical authority.

**Source locators.** [Final author-posted text, §§III.D-IV (109661-109663), V (109663-109664), VI (109664-109666)](https://www.researchgate.net/publication/392995972_BEATS_Practical_Audit_Trail_in_Blockchain_Systems); [accepted manuscript p. 8, Table 1](https://www.researchgate.net/publication/392995972_BEATS_Practical_Audit_Trail_in_Blockchain_Systems/fulltext/685bb736cdf1a35eb17524dd/BEATS-Practical-Audit-Trail-in-Blockchain-Systems.pdf#page=8). Version-specific figure numbers differ: final Figs. 9-11 versus accepted Figs. 8-10.

## P9 - Survey: architectural context, not a new performance experiment

**Bibliography.** Thanh Linh Nguyen, Lam Nguyen, Thong Hoang, Dilum Bandara, Qin Wang, Qinghua Lu, Xiwei Xu, Liming Zhu, and Shiping Chen. "Blockchain-Empowered Trustworthy Data Sharing: Fundamentals, Applications, and Challenges." *ACM Computing Surveys* **57**(8) (2025), article 195, 1-36. Published 7 March 2025. DOI: [10.1145/3718082](https://doi.org/10.1145/3718082). [ACM record](https://dl.acm.org/doi/10.1145/3718082); [indexed final ACM full-text route](https://doi.org/10.1145%2F3718082).

**Access.** Direct ACM/DOI open and direct PDF retrieval failed. Search indexing exposed final full-text sections; the [final published article reproduction](https://www.academia.edu/130342413/Blockchain_Empowered_Trustworthy_Data_Sharing_Fundamentals_Applications_and_Challenges) exposes final author list, ACM reference format and page labels, agreeing with indexed ACM sections. This is a primary article hosted on a repository, not a secondary review of the article. No claim that a direct ACM PDF was downloaded. Do not substitute the 2023 arXiv author list/year.

**Proposed slide - five lines**

- Survey of trustworthy data-sharing architectures and applications.
- BlockDaSh separates processing, storage and sharing responsibilities.
- Permissioned reference design: ledger metadata; encrypted external content.
- Literature synthesis; no single implementation or unified benchmark.
- Tracework: justify each component and its remaining trust assumptions.

**Speaker notes - reported design and evidence.** BlockDaSh comprises providers, aggregators, blockchain, requesters and service providers. CAs/certificates/keys enroll participants; smart-contract examples cover access/usage agreements, expiry, payment and reputation. Metadata, identifiers, hashes, storage addresses and operation records are on-chain; encrypted content uses cloud/IPFS. It does not prescribe one implemented platform, consensus algorithm, language, database or contract toolchain. Human organizational delegation is not demonstrated. (§§4.3-4.4, pp. 195:13-195:19.)

Comparative tables, reviewed deployments and domain lessons cover healthcare, transportation, smart grids and decarbonization. There is no original BlockDaSh workload, baseline or common measured performance result; numbers about individual surveyed systems belong to those cited studies. (§§4.2,5.)

**Authors' open challenges.** Connectivity, security, privacy, incentives, scalability and redactability; legal compliance, adoption and key handling remain concerns (§6). Off-chain storage only partly addresses erasure because metadata persists (§5.1).

**Our assessment and Tracework gap.** Use the reference architecture as a responsibility checklist, not an implemented platform comparison. Tracework needs a declared identity/enrollment process, a ledger commitment layer and evidence retention, but does not need tokens, federated learning, model aggregation, a rating market or a new storage network. A permissioned ledger still needs an explanation of who operates nodes and who can inspect metadata. Avoid repeating broad survey statements as unconditional guarantees that blockchain ensures availability, privacy, truthful input or regulatory compliance. That distinction is especially useful when explaining why purchase reasons and files are handled separately from public audit metadata. Treat this as the retained survey among the ten selected papers. It frames the tradeoffs; our evaluation must establish our prototype's behavior. No purchase approval join, separation of duties, scoped two-hop delegation, policy pinning or epoch-based historical replay is established by this survey.

**Source locators.** [Final article reproduction, §§4.3-4.4, pp. 195:13-195:19; §5.1; §§6-7](https://www.academia.edu/130342413/Blockchain_Empowered_Trustworthy_Data_Sharing_Fundamentals_Applications_and_Challenges); [indexed original ACM sections](https://doi.org/10.1145%2F3718082). Section/page claims refer to printed article page labels, not browser line numbers.

## P10 - Knowledge-graph provenance: adjacent-domain modeling

**Bibliography.** Erik Kleinsteuber, Tarek Al Mustafa, Franziska Zander, Birgitta König-Ries, and Samira Babalou. "Managing Provenance Data in Knowledge Graph Management Platforms." *Datenbank-Spektrum* **24** (2024), 43-52. Published 5 February 2024; issue March 2024. DOI: [10.1007/s13222-023-00463-0](https://doi.org/10.1007/s13222-023-00463-0). The DOI's 2023 component is not the final publication year. [Publisher full text](https://link.springer.com/article/10.1007/s13222-023-00463-0); [publisher PDF](https://link.springer.com/content/pdf/10.1007/s13222-023-00463-0.pdf).

**Access.** Full open publisher HTML reviewed, including model, implementation, applications and conclusion.

**Proposed slide - five lines**

- Problem: retain how, by whom and from what a KG was generated.
- Method: PROV agents, activities, entities and ordered workflow records.
- iKNOW: Django/Python, PostgreSQL, Blazegraph and Svelte tooling.
- Initial real-data applications; extensive user validation remains future work.
- Tracework: provenance explains relationships; ledger checks establish anchoring.

**Speaker notes - reported implementation.** This is **not a blockchain system**: consensus, smart contracts and on-chain storage are not applicable. Sequential tools transform one input file into one output. Coarse workflow provenance maps users/tools to agents, phases to activities and files/configurations to entities. Storage alternatives are RDF provenance linked to the KG, or relational JSON records linked by KG/provenance IDs. (§§3-3.2.)

iKNOW uses Django/Python, the `prov` package, Svelte/SvelteKit/Skeleton, Docker, PostgreSQL and Blazegraph. Applications demonstrate reproducibility, changed reruns, undo and provenance retrieval, with initial biodiversity real-data tests. No quantified workload, controlled timing baseline or measured blockchain result is reported. (§4.) Representing a user is attribution, not demonstrated enterprise authorization/privacy/delegation enforcement.

**Authors' limitations/future work.** Coarse granularity; sequential/single-input-output assumptions; earlier input versions must be retained separately for identical reruns; extensive scientist/user tests and multi-input/output extensions are future work (§§3,3.2.1,4.2,5).

**Our assessment and Tracework gap.** This is a strong representation precedent for connecting an actor, decision, request version, policy, grant and evidence. It can inform a typed relational projection without requiring another graph database. A provenance graph records relationships asserted by an application; it does not independently authenticate an action or make a claim immutable. Our graph edges should therefore be reconstructible from verified committed events and content commitments. A corrected business decision should append history rather than apply the paper's KG-generation undo model to approval records. Their sequential tool pipeline is not a demonstration of our parallel ALL join. Their configuration history is not an immutable authorization-policy version pinned to a request. Their agents are not proof of the actor's historical authority. These distinctions preserve the source's genuine relevance while avoiding a fabricated blockchain or procurement implementation.

**Source locators.** [Framework and PROV mapping, §§3-3.1](https://link.springer.com/article/10.1007/s13222-023-00463-0); [storage alternatives, §3.2](https://link.springer.com/article/10.1007/s13222-023-00463-0); [actual stack and applications, §§4.1-4.2; future work §5](https://link.springer.com/article/10.1007/s13222-023-00463-0). Section labels are authoritative; do not infer unverified PDF page positions.

## Deck-level synthesis

- P6 supports evidence custody; P8 supports separating membership verification from retrieval.
- P7 supports explicit authorization constraints and policy-integrity checking, with important source-level numerical caveats.
- P9 is a survey/reference architecture, and P10 is a non-blockchain provenance implementation.
- Together they motivate components; none is evidence that Tracework's exact join, delegation lineage, policy binding or historical authority replay is correct or scientifically novel.
- Use one main slide per paper and preserve these notes; split P7 into model/architecture and evidence/limitations if the five-line overview cannot carry the necessary distinction.
