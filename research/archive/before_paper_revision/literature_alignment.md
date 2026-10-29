# Literature alignment with the revised architecture

Checked 15 October 2026. This document assesses the current ten-paper survey against [scope_revision.md](scope_revision.md) and [architecture.md](architecture.md). The original ten-paper CSV/BibTeX remain the original selection; the two substitutions below are recommendations, not a claim that a new ten-paper comparison has already been completed.

## Do we need a different literature review?

**Revise the review’s emphasis and strengthen two areas. Most existing papers remain useful.** The review should organize established techniques around workflow correctness, authorization/delegation, historical context, provenance and enterprise ledger execution. It does not require every paper to use procurement as its application setting.

Do not rewrite what an author actually studied to make a paper appear closer to this project. A healthcare authorization method or scientific-workflow provenance method is explicitly a transferable technique, not direct procurement evidence. Changing the application scenario alone does not require replacing the literature; expanding technical claims requires checking the evidence behind those claims.

## Current support and limits

| Architecture module / claim | Existing support | Revision needed |
|---|---|---|
| Workflow tasks, dependencies and guarded transitions | P1 cascaded workflow contracts; P2 model checks | Keep both. P2 explicitly excludes parallel gateways, so do not cite it as validating our parallel approval join. Specify/test the join separately and seek direct concurrency evidence if making a literature-wide claim. |
| Business-event extraction and process history | P3 BELA/process-aware logs; P4 ProcessChain | Keep. P4’s full methods/privacy protocol remain unverified because access was abstract-only. |
| Scoped authority and delegation | P5 zero-trust-driven delegated capabilities | Keep as a major reference. Two-hop attenuation, ancestor revocation and actor/principal conflict handling are our specified adaptation, not a verified reproduction of all P5 features. |
| Evidence custody and integrity | P6 BBS; P8 BEATS | Keep. Separate retrieval/availability from digest checks; a proof of membership does not reconstruct a reason or authority path. |
| Hybrid architecture | P9 BlockDaSh survey | Keep as the main overview. A private/permissioned network still exposes public ledger metadata to its members. |
| Typed actor–activity–evidence provenance graph | Weak coverage in original set | Add a directly relevant provenance-modeling journal paper; use W3C PROV as a separate standards reference. |
| Policy constraints, separation of duties and integrity | Partial support in P5; original set is weak for formal policy analysis | Add a policy-verification study and map only its verified methods. |
| Immutable policy versions and authorization at an earlier action | No direct verification of our exact mechanism from the current ten | Present as a chosen implementation design; distinguish frozen workflow policy from live role/revocation checks and evaluate historical replay. Do not claim the literature has already proved this exact implementation. |
| Besu/QBFT deployment and node availability | P6 includes a historical Besu implementation; current official docs support the deployment choice | Use current Besu documentation. A paper using Besu PoA does not establish that it used QBFT or that our workload will have its performance. |

## Recommended targeted substitutions

Keep **P1–P6, P8 and P9**. Move P7 (specialized log-query indexes) and P10 (broad audit survey) to supplementary reading. Replace them with the following verified journal candidates after transferring their full methods/evaluation/access notes into the main comparison. The resulting required ten would contain **nine original research papers and one review**, still within the original selection rules.

### R1 — provenance graph modeling

Erik Kleinsteuber; Tarek Al Mustafa; Franziska Zander; Birgitta König-Ries; Samira Babalou. **Managing Provenance Data in Knowledge Graph Management Platforms.** *Datenbank-Spektrum* 24, 43–52 (2024). DOI [10.1007/s13222-023-00463-0](https://doi.org/10.1007/s13222-023-00463-0). [Publisher full text](https://link.springer.com/article/10.1007/s13222-023-00463-0); [publisher PDF](https://link.springer.com/content/pdf/10.1007/s13222-023-00463-0.pdf).

**Access:** open full text; provenance model, storage alternatives, implementation and conclusion reviewed. The authors capture workflow provenance using PROV concepts and describe graph-based and relational storage approaches, with an implementation in iKNOW. Their conclusion places extensive user evaluation in future work. This is transferable provenance-modeling evidence, not a blockchain procurement study. Our interpretation is that it strengthens the actor/action/evidence model and supports separating the logical graph from the choice of database. It does not require us to adopt the paper’s full stack or its undo-operation semantics for committed enterprise decisions.

### R2 — formal authorization constraints and policy integrity

Ramadan Abdunabi; Md Al Amin; Rejina Basnet. **Enforcing authorization policy in body area networks: a blockchain and smart contract-based approach for integrity assurance.** *International Journal of Information Security* 25, article 132 (2026); published 30 July 2026. DOI [10.1007/s10207-026-01300-7](https://doi.org/10.1007/s10207-026-01300-7).

**Access:** publisher-indexed full-text sections on architecture, policy analysis and integrity reviewed; direct article retrieval was inconsistent. The verified sections describe spatio-temporal attribute-based access control, timed colored Petri-net policy analysis, a separation-of-duties example, and blockchain-backed policy integrity. This is a healthcare access-control setting. Our interpretation is that its constraint-analysis approach transfers to workflow safety and authorization tests. It does not establish that our policy-version replay, delegation chains or proposed procurement rules are already verified, and it does not make Neo4j or medical/location features necessary for our application.

## Update the synthesis and evaluation discussion

The revised narrative should connect each module to a documented technique and then explain the adaptation. Example: dependency models → workflow guards; attribute/role constraints → eligibility and conflict checks; delegated capabilities → narrowed grants; PROV concepts → typed decision relationships; hybrid storage → retained evidence and chain commitments.

Add comparison columns or explicit cells for: parallelism/join semantics; separation of duties; delegation depth and ancestor revocation; policy versioning; actor/activity/entity representation; historical authority; audit replay; and trust/consensus assumptions. Use “not reported” or “not verified” honestly. The matrix should reveal partial coverage rather than imply every paper implements our entire system.

Keep the contribution as implementation/integration/evaluation of established ideas. An uncovered matrix cell is not proof of a scientific research gap. A literature review describes what others actually did; the project proposal describes the particular mechanisms we choose to build and evaluate.

## Supplementary standards and platform sources

- [W3C PROV-O](https://www.w3.org/TR/prov-o/): provenance categories and relations; a standard, not one of the ten journal papers.
- [Besu QBFT configuration](https://docs.besu-eth.org/private-networks/how-to/configure/consensus/qbft): current network behavior/configuration, not original project results.
- [Besu permissioning](https://docs.besu-eth.org/private-networks/how-to/use-local-permissioning): per-node account/node allowlists; distinct from contract authorization.
