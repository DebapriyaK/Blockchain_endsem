# Policy-Driven Enterprise Workflow Accountability and Decision Provenance on a Permissioned Blockchain

**Abstract—** Enterprise workflow records often preserve an outcome without preserving a sufficient explanation of the authority, policy, evidence, and preceding decisions behind it. This paper presents Tracework, a bounded procurement workflow that combines deterministic smart-contract execution with scoped delegation and a reconstructable provenance model. The system supports sequential tasks, an amount-dependent branch, an ALL-required parallel approval join, immutable policy and evidence versions, and delegation chains limited to two hops. Every decision identifies its actual actor and effective principal and commits to its supporting evidence and recorded reason. Private documents remain off-chain, while a separate interpreter reconstructs historical authority, checks process dependencies, and verifies supplied bytes against ledger commitments. A structured review of ten journal articles informs the design. Evaluation combines fresh-deployment contract and API tests, a real-browser walkthrough, a signed centralized-log comparison, and a four-validator Besu QBFT experiment. All 24 automated tests passed. A development-chain workload committed 1,890 operations at 47.83 operations per second under the declared local configuration. The permissioned network continued with one validator offline, stalled with two offline, and resumed after recovery. The contribution is an implemented and evaluated integration of established mechanisms; the results establish bounded execution and verification behavior rather than evidence truth, production scalability, or independent organizational decentralization.

**Index Terms—** Blockchain, business process management, capability delegation, decision provenance, permissioned networks, separation of duties, smart contracts.

## I. Introduction

Enterprise procurement involves multiple decisions whose validity depends on both process order and organizational authority. A manager may approve a request, finance may confirm available funds, technical staff may evaluate suitability, a supplier may declare fulfillment, and the buyer may accept or dispute it. Recording only the final status leaves several questions unanswered: who actually signed, whose authority was exercised, which quotation and policy applied, and which earlier approvals permitted the outcome? Smart-contract workflow research demonstrates that interdependent tasks can be represented and guarded programmatically [1]. Process-model verification research further emphasizes the need to connect a business specification to the behavior of its implementation [2].

A ledger transaction is not automatically a useful business record. Process-aware event extraction requires stable identifiers, interpretable event semantics, and a deliberate mapping from technical transactions to business activities [3]. Cross-organizational process research also highlights the tension between shared accountability and disclosure of sensitive event information [4]. A practical system therefore needs to capture decision context when actions occur and distinguish shared commitments from restricted content.

Authority introduces a second source of complexity. Delegated access must remain constrained when it passes between participants [5]. Evidence-management research shows why large or confidential files should remain outside the ledger while their custody and integrity are recorded [6]. Policy-integrity research adds explicit authorization constraints and separation-of-duties considerations [7]. Audit-trail research, in turn, distinguishes efficient verification from locating and retrieving the underlying document [8]. These concerns interact: a correctly sequenced approval can still be unauthorized, and an authorized approval may refer to an unavailable or superseded quotation.

Hybrid reference architectures provide a basis for separating ledger operations, identities, and external storage [9]. Provenance models supply agents, activities, and entities for expressing the relationships among people, decisions, and information versions [10]. However, using those ingredients does not automatically establish historical authority or process conformance. The relationships must be linked to committed actions and checked against the rules that applied at the time.

This project investigates four questions. RQ1 asks whether the bounded engine enforces sequential, conditional, and parallel dependencies under both direct and delegated authority. RQ2 asks whether historical policy, authority, and evidence context can be reconstructed and whether altered or incomplete audit material is detected. RQ3 measures local execution and verification overhead and compares a restricted signed centralized-log workload. RQ4 examines availability when validators in a four-node permissioned configuration are stopped and restarted.

The contributions are a specified workflow and authority model, an implemented six-module application, a ledger-backed provenance interpreter and standalone verifier, and reproducible correctness and performance evidence. The procurement case study makes the interactions concrete. The work does not introduce a new consensus algorithm, claim universal workflow support, or establish a previously unstudied scientific gap.

## II. Literature Review

### A. Selection and Evidence Boundaries

The review contains ten distinct journal articles: nine original studies and one survey, published between 2024 and 2026. The initial structured search was performed on 15 October 2026 using publisher records, DOI searches, accessible publisher full text, and lawful author manuscripts. It was a selective structured survey rather than a systematic review with an exhaustive database-search claim. Titles, authors, venues, years, and DOI identifiers are retained in the accompanying comparison dataset. The selection was revised to strengthen policy constraints and provenance modeling. Relevant full-text sections were examined where accessible; ProcessChain [4] remains limited to its publisher record and structured abstract. Findings below are restricted to the material actually reviewed.

### B. Cascaded Workflow Execution

Ye et al. [1] propose cascaded and upgradable contracts for construction business-process management. The reviewed manuscript connects dependent tasks and evaluates prototype scenarios involving BIM design collaboration and payment automation. Its gas and latency observations support implementation feasibility under those scenarios; narrow proof-of-concept validation does not establish general enterprise effectiveness. The transferable contribution is explicit dependency management and measurement of individual contract operations. Tracework adopts guarded transitions but excludes contract-code upgrades. Instead, policy versions are immutable records selected at request submission. This avoids conflating a later business-rule change with replacement of the code or reinterpretation of an earlier decision. Construction-task cascades are also distinct from human delegation: a task calling another task does not itself explain whose organizational authority a person exercised.

### C. Process Specification and Contract Generation

Jin et al. [2] transform BPMN into Prolog for checks and into Go for contract generation. A bank-loan case and model-size experiments evaluate the transformation procedure, including duplicate-task reuse. The reviewed approach explicitly excludes parallel gateway transformation, and a deployed consensus configuration was not established from the reviewed text. The paper supports specification discipline: define the intended process first and make implementation guards traceable to it. It cannot serve as evidence that Tracework's parallel approval join is correct. The present project therefore specifies its own two-bit ALL-required join, tests both review orders, and checks that procurement remains blocked after only one review. Behavioral tests are not described as a completed formal-verification proof.

### D. Process-Aware Blockchain Logs

Alzhrani et al. [3] address the extraction of usable process traces from blockchain applications. Their framework identifies suitable applications, decodes events, and formats them for process analysis. The BELA implementation is evaluated using 201 applications, with a CryptoKitties example illustrating process discovery. Its relevance is the separation between raw ledger transactions and meaningful business events. Tracework follows that separation by assigning stable request identifiers and emitting explicit action context. It deliberately captures actor, effective principal, reason commitment, evidence, policy, and authority references. An extractor cannot infer an omitted justification or reconstruct evidence that was never retained. The present application uses deterministic replay and graph inspection rather than claiming a general process-mining algorithm.

### E. Cross-Organizational Visibility

Singh and Jenamani's ProcessChain [4] studies privacy-preserving process mining from distributed organizational event logs. Its publisher abstract describes a consortium blockchain, workflow-net representations, and a multimodal transportation case. Full implementation, privacy-protocol, workload, and quantitative-evaluation details were unavailable in the reviewed material. Accordingly, this article contributes problem framing rather than an adopted or verified privacy mechanism. It motivates separating shared coordination metadata from private purchase documents and reasons. Tracework applies application-level access controls to off-chain content, while explicitly acknowledging that validators can read public ledger state. It does not equate a private network, salted commitment, or authenticated API with comprehensive confidentiality from every network participant.

### F. Delegated Capabilities

Mukta et al. [5] combine self-sovereign identity, decentralized identifiers, capabilities, sanitizable signatures, and attribute-based encryption for constrained access delegation. Their Fabric prototype includes registry and delegation operations, with reported peer and Caliper experiments. This is a richer security architecture than the present project implements. The transferable idea is that delegation should describe a limited capability rather than temporarily grant an unrestricted global role. Tracework restricts a grant to one request, one review stage, selected actions, an amount cap, and an expiry. A child can only narrow those limits, and all ancestors are checked when used. The two-hop limit, principal epochs, and manager/finance conflict checks are specified adaptations, not a reproduction of the paper's full zero-trust or credential architecture.

### G. Evidence Custody Outside the Ledger

Wang et al. [6] present BBS, a blockchain-backed sharing system for sensitive files too large to replicate on-chain. Its off-state protocol coordinates authorized transfer and retains ledger evidence. Reviewed implementations use Fabric with Raft and Besu with proof of authority, and experiments vary file sizes and parallel transfers. These historical configurations do not establish Tracework's QBFT performance. The project reuses the distinction between file custody and ledger commitments while implementing a smaller local evidence store. It separately tests retrieval, exact-byte integrity, and unavailability. A document hash neither guarantees that the document can be retrieved nor proves its contents truthful. The complete BBS transfer and key-coordination protocol is outside the selected scope.

### H. Authorization Constraints and Policy Integrity

Abdunabi et al. [7] investigate authorization in body-area networks using contextual attributes, timed colored Petri-net analysis, a Neo4j authorization graph, and blockchain-anchored policy fingerprints. The reviewed study includes separation-of-duties constraints, synthetic graph experiments, and contract measurements. Larger policy-class cost estimates are extrapolations rather than full-scale deployments. The healthcare setting and complementary device-security assumptions limit direct transfer to procurement. Tracework borrows the discipline of explicit constraints and policy integrity but evaluates its bounded workflow guards on-chain. The source evaluates authorization off-chain and does not validate the present contract, immutable request-policy binding, or historical delegation replay. The implementation also does not require medical devices, location tracking, or Neo4j.

### I. Audit Verification and Retrieval

Alagha and Ozcelik [8] propose BEATS, using an RSA accumulator to reduce the work of membership verification as audit data grow. The reviewed article describes a Sawtooth/PBFT implementation, off-chain documents, and comparisons with several search approaches. Its verification result must be distinguished from document retrieval and witness-update work. Tracework does not implement the accumulator. Its bounded workload uses direct commitments and a derived index, and measurements distinguish event replay, adjacency queries, and evidence hashing. This choice makes the verification procedure easier to inspect and avoids implying that a fast membership check explains a decision's authority, reason, or physical-world truth. Changed and missing evidence are reported as different outcomes.

### J. Hybrid Architecture

Nguyen et al. [9] survey blockchain-backed trustworthy data sharing and present the BlockDaSh reference architecture. The survey separates registered participants, ledger metadata and operations, and externally stored content, while discussing privacy, scalability, storage, connectivity, and key-management challenges. It supplies architectural context rather than a controlled benchmark of one implementation. Tracework adopts the hybrid separation but limits its storage to private files and SQLite metadata. It does not infer that a reference architecture proves a particular ledger necessary, secure, or fast. Organizational enrollment remains distinct from wallet key control, and private-network participation remains distinct from confidentiality of all public state. This survey is the only review article counted toward the ten-paper selection.

### K. Typed Workflow Provenance

Kleinsteuber et al. [10] model knowledge-graph-generation histories using PROV concepts and describe relational and graph-based storage alternatives. Their iKNOW implementation supports provenance retrieval and workflow reuse; extensive user testing remains future work. The generation method assumes sequential tools and acknowledges coarse-grained capture and the need to retain prior inputs. These findings support representing people, decisions, and information versions as typed nodes without requiring a separate graph server. They do not validate Tracework's parallel approval semantics or enterprise authority rules. In particular, undoing a graph-generation operation is not equivalent to rewriting a committed approval. Tracework represents corrections as new linked request versions and preserves the original decision history.

### L. Synthesis and Design Position

Table I maps the reviewed contributions to the implemented mechanisms. None of the sources is presented as establishing every element of the combined system. Parallel join semantics, two-hop revocation propagation, actor/principal conflicts, and replay under historical authority are specified and evaluated as project mechanisms. The contribution is their coherent integration and experimental examination, not a novelty claim inferred from empty comparison cells.

**TABLE I. RELATIONSHIP BETWEEN THE TEN REVIEWED PAPERS AND TRACEWORK**

| Reference | Verified emphasis | Adopted design idea | Boundary of reuse |
|---|---|---|---|
| [1] | Cascaded construction workflows | Dependency guards | No contract-code upgrades |
| [2] | BPMN checking and generation | Specification-to-test traceability | Parallel gateways excluded in source |
| [3] | Process-aware event extraction | Stable business-event semantics | No general process-mining claim |
| [4] | Distributed-log privacy objective | Shared/private data separation | Abstract-only access |
| [5] | Constrained delegated capabilities | Attenuated authority lineage | No full credential/zero-trust stack |
| [6] | Off-chain custody and ledger evidence | Separate integrity and retrieval | No full file-transfer protocol |
| [7] | Authorization constraints and policy integrity | Explicit conflicts and rule context | Healthcare, off-chain policy evaluation |
| [8] | Efficient audit membership verification | Separate query, retrieval, verification | No RSA accumulator |
| [9] | Hybrid data-sharing architecture | Ledger/content responsibility split | Survey, not performance validation |
| [10] | PROV-based workflow history | Agent/activity/entity graph | Sequential source model; no approval rewriting |

## III. Problem Definition and Requirements

The system coordinates a buying organization, a supplier organization, and an auditor using synthetic procurement requests. Network validators and business approvers have different responsibilities: validators agree on committed execution, whereas designated personnel make the manager, finance, and technical decisions. The local deployment emulates these roles but does not establish independently controlled organizations.

A request contains an immutable identifier, integer amount in INR, requester, assigned stage principals, evidence commitment, previous-version link, and selected policy version. A policy contains a threshold and a two-bit extra-review mask. In illustrative policy V1, requests above INR 25,000 require both finance and technical review after manager approval. This threshold is an experiment parameter, not a legal or industry rule. Procurement issues an order only after all selected approvals; the supplier declares fulfillment and the buyer accepts or disputes it.

The principal safety requirements are dependency correctness, terminal-state preservation, authorized execution, separation of manager and finance duties, attenuated delegation, immutable decision context, and agreement between replay and committed state. Rejected, completed, and disputed requests are terminal. A replacement quotation creates a new linked request and requires fresh approvals; it does not automatically cancel its predecessor.

The adversarial cases include an unassigned caller, a requester attempting review, a delegate exceeding a cap or expiry, ancestor revocation, role changes, duplicate and stale submissions, altered evidence, missing files, and manipulated audit projections. Trusted enrollment must associate wallet identities with real organizational people. Compromised valid keys, dishonest evidence authors, denial of file access, and a completely substituted operator-controlled RPC history remain outside the guarantees of hashing alone.

## IV. System Architecture

Fig. 1 presents six logical modules. The **User Portal** creates requests, signs actions, and displays tasks and audit results. **Workflow Management** enforces the finite task vocabulary and conditional/parallel transitions. **Policy and Delegation** manages membership, conflict checks, immutable policies, and scoped authority. The **Blockchain Ledger** commits atomic transitions and ordered events. **Evidence Management** retains private documents and salts with authenticated access. **Provenance and Audit** reconstructs typed relationships and verifies historical execution and content consistency.

![Layered architecture with six modules, on-chain enforcement, private storage and audit paths.](../research/architecture.png)

**Fig. 1.** Layered architecture of the six implemented modules. Workflow and policy enforcement share one Solidity contract boundary. The portal sends actor-signed actions to the ledger; the audit module combines historical replay with private evidence verification. Ordinary response/read paths are omitted for clarity.

The implementation uses a React/Vite browser application, viem wallet transactions, Express, and Node's SQLite API. Private files reside outside the static web root. The API authenticates externally owned wallets using a stored EIP-4361 challenge with domain, URI, chain, nonce, and expiry [11]. User actions remain individually signed; the backend does not substitute one shared signing identity. Public local-development signers are clearly marked as synthetic fixtures.

Hardhat supports isolated development and correctness tests. The same Solidity artifact targets a four-validator Besu QBFT network for permissioned execution [12]. The compiler is Solidity 0.8.30 with optimization, 200 runs, IR compilation, and the Berlin EVM target, matching the configured private-chain fork. Exact installed versions and generated artifacts accompany the source. SQLite is a derived index and storage catalog, not an authority source; its API is experimental in the installed Node 24.11.1 runtime.

## V. Methodology

### A. Bounded Workflow Semantics

The interpreter uses a fixed procurement vocabulary rather than arbitrary executable policies. Its state is summarized by the tuple S = (q, v, m, a, n, h), where q is the current stage/outcome, v the immutable policy version, m the required review mask, a the approved mask, n the action sequence, and h the action-chain head. Finance occupies mask bit 1 and technical review bit 2. At submission, m is zero for the lower-value branch and equals the policy's extra-review mask otherwise.

For a selected review bit b, a successful approval updates a′ = a OR b. Procurement authorization follows only when a′ = m. Either finance/technical order is permitted; duplicate review bits and premature ordering are rejected. A negative required review enters Rejected immediately. After order and fulfillment, the buyer chooses Completed or Disputed. Terminal states admit no further task transitions. Each mutation includes an expected sequence and a globally unique operation identifier. A stale concurrent action must be refreshed and explicitly signed again.

### B. Identity, Conflict Checks, and Temporal Policy

Enrollment records a wallet, person commitment, organization, role mask, and role epoch. One person commitment maps to one wallet, and an existing wallet's person identity is immutable. This mechanism does not prevent a dishonest registrar from inventing multiple person identifiers; organizational identity verification is an explicit governance assumption.

For each review, the contract distinguishes the actual actor from the assigned effective principal. The requester cannot be a review actor or principal. Manager and finance assignments differ, and the finance actor/principal set must be disjoint from the recorded manager actor/principal set. This is the implemented conflict matrix; the system does not claim that every possible pair of duties is mutually exclusive.

The active policy is selected at submission and remains frozen for that request. Publishing V2 changes later submissions without reinterpreting V1 decisions. Current membership and revocation still govern new actions. Every membership update advances the principal's epoch, so removing and restoring a role does not revive its old grants. Historical replay processes role and grant events in their original order, allowing a previously valid decision to remain attributable after later authority changes.

### C. Attenuated Two-Hop Delegation

A grant contains request, stage, action set, amount cap, expiry, issuer, delegate, root principal, principal epoch, parent, and depth. Only the three review stages are delegable. Direct grants are issued by the eligible assigned principal. For a child g derived from parent p, the request and stage remain equal, actions(g) are a subset of actions(p), cap(g) does not exceed cap(p), and expiry(g) does not exceed expiry(p). The cap must still cover the request amount. Depth is at most two; self/cyclic delegation and requester delegation are rejected.

At use, the leaf caller must be the named delegate. Every ancestor must remain unrevoked and unexpired, its principal epoch must match, the principal must retain the stage role, and issuer/delegate membership must remain active in the appropriate organization. Revoking a parent blocks future use of descendants. Previous successful actions are not rewritten. The bounded ancestry check limits contract work and makes the authority path directly inspectable.

### D. Evidence and Action Commitments

An evidence commitment is C = SHA-256(s ∥ B), where s is a random 32-byte salt and B the exact document or reason bytes. Salts and content are retained off-chain with controlled access. No text normalization is applied. The salt reduces disclosure from direct dictionary matching against predictable content; it does not encrypt the document or guarantee its retention.

Each action head is Hᵢ = Keccak-256(ABI(R, i, Hᵢ₋₁, O, K, A, P, G, E, T, Keccak-256(D))), where R is request ID, O operation ID, K task kind, A actor, P principal, G grant, E principal epoch, T ledger timestamp, and D the ABI payload. The initial head is zero. Ethereum Keccak-256 is distinct from standardized SHA3-256. Contract state changes and the corresponding event occur atomically in a successful transaction.

The API restricts content type and size to at most 2 MiB and serves documents as attachments. Reads require ownership, assignment, an active applicable delegation, or auditor privilege. Revoking a delegation removes subsequent delegated access to another participant's private document. Evidence supplied by its owner may remain accessible to that owner. Application access control does not hide public ledger metadata from validators.

### E. Provenance Construction and Independent Verification

The graph is inspired by PROV-O's agents, activities, and entities [13]. People are agents; decisions are activities; request versions, evidence, policies, and grants are entities. Project-specific edges identify actual actor, effective principal, supporting evidence, stated reason, applicable policy, authority ancestry, prior action, revision, and process dependency. The model does not claim complete PROV serialization conformance or that the entire typed graph is acyclic.

The interpreter checks the expected deployment/run and genesis, retrieves committed contract events in ledger order, and reconstructs memberships, policies, grants, and request states. It verifies sequence/head commitments, historical authority, conflict checks, dependency transitions, and resulting state, then compares replay with state at the selected checkpoint. A standalone tool checks an exported history against its own configured ledger reader before checking all required evidence bytes and salts.

The verification procedure produces separate ledger and content outcomes. Changed bytes are mismatched; absent content is unavailable. An export cannot authenticate itself merely by containing internally consistent hashes. Removing reliance on the application operator requires an independently operated ledger reader or a separately established trusted checkpoint. The procedure explains recorded authority and stated reasons; it does not infer hidden motives.

### F. Test Isolation and Error Correction

The final test harness compiles the current source, starts a dedicated development chain on a separate local port, deploys a fresh run, enrolls fixtures, executes the tests, and terminates only its own processes. This prevents the earlier risk of testing a stale deployment or disturbing an interactive demonstration. Deployment descriptors retain source and runtime-code hashes; development startup replaces an invalid or outdated run rather than silently using changed source against old code.

Negative tests require rejection without state/head advancement. API tests exercise malformed fields, nonce replay/expiry, revoked membership, document authorization, and upload limits. A real browser performs the complete high-value path, verifies that one review leaves the join pending, exports the audit, and checks desktop/mobile layouts. Separate audit mutations change evidence, remove evidence, omit an event, or forge a checkpoint. These are finite implementation checks, not a mathematical safety proof or an exhaustive security audit.

## VI. Experimental Design

All workloads use synthetic identities, quotations, and reasons. The local benchmark executes 30 independent high-value requests for each of three offered-concurrency settings (1, 5, and 10), repeated three times. Each request has seven committed operations, giving 1,890 observations. Timing starts before simulation and includes local signing, RPC broadcast, and receipt observation. Broadcasts from a stage's shared signer are ordered by nonce; offered concurrency does not imply separate organizational machines or unconstrained transaction submission.

The signed centralized baseline consumes the same successful direct-workflow events under fixed membership and policy. It verifies actor signatures, checks each independent request with the same interpreter, enforces global operation uniqueness, and appends to an in-memory SQLite hash-linked log. The workload excludes cross-request revisions and delegated actions from timing. Its lack of network service, disk persistence, and independent consensus makes it a bounded comparison, not a fair claim of equivalent deployment costs.

Pure replay is measured over the available request subsets with three repeats. Indexed queries retrieve evidence, policy, and effective-principal adjacency for 1,000 activity samples, excluding index construction, network, SQL, and UI overhead. Evidence hashing uses 100 samples per declared byte size. Reported p50 is the sorted observation at floor(0.5n); p95 uses nearest rank. This empirical p50 convention is stated explicitly rather than silently treating it as an interpolated median.

The Besu experiment, retained from 27 October 2026, uses four validator containers on one host with static peers and consistent initial node/account allowlists. It executes a full high-value workflow and observes progress with four online, one offline, two offline, and after restart. The two-second block period and QBFT timeout configuration are fixed. Recovery includes container startup and reconnection as well as consensus timeout effects. Crashing validators tests availability in this configuration; it does not simulate arbitrary Byzantine behavior.

## VII. Results and Analysis

### A. Functional Correctness and Integrity

The final isolated suite passed 24 of 24 tests, with no failing or skipped cases. The browser walkthrough completed all seven workflow events, observed the pending join after finance alone, and verified the quotation plus six decision-reason commitments. The standalone audit suite passed all five cases: a valid bundle was accepted, while changed content, missing content, an omitted event, and a forged checkpoint produced failed or incomplete verification. Exact logs and machine-readable summaries accompany the project.

These results answer RQ1 for the declared task and policy vocabulary and RQ2 for the tested historical and tamper scenarios. They do not establish that every external document is available or truthful. Missing content can coexist with a valid ledger history, which is why the system reports those dimensions separately.

### B. Development-Chain Performance

All 1,890 benchmark transactions committed successfully. The complete workload took 39.51 s, yielding 47.83 operations/s. Table II reports latency by offered concurrency. Fig. 2 shows local latency and pure replay measurements. The development chain automines; these measurements characterize the implemented local path and cannot be substituted for Besu throughput.

**TABLE II. OBSERVED LOCAL OPERATION LATENCY**

| Offered concurrency | Samples | p50 (ms) | p95 (ms) |
| --- | --- | --- | --- |
| 1 | 630 | 21.39 | 34.48 |
| 5 | 630 | 79.10 | 116.13 |
| 10 | 630 | 194.65 | 310.10 |

![Measured local latency and replay behavior.](../evaluation/performance.png)

**Fig. 2.** Development-chain latency and provenance replay measurements. The plotted workloads and sample counts are declared in Section VI; they do not measure a distributed enterprise deployment.

Gas usage varies by stage because submission creates request state and the manager action records conflict-checking context. Table III summarizes measured operation gas. Gas units express EVM execution cost; there are no token payments or public-network fee estimates in this experiment.

**TABLE III. MEAN GAS BY WORKFLOW OPERATION**

| Operation | Samples | Mean gas |
| --- | --- | --- |
| Submission | 270 | 321143 |
| Manager review | 270 | 118348 |
| Finance review | 270 | 78637 |
| Technical review | 270 | 74382 |
| Order | 270 | 71868 |
| Fulfillment | 270 | 71901 |
| Buyer acceptance | 270 | 71834 |

### C. Signed Centralized Baseline and Audit Overhead

The signed SQLite path processed the same 1,890 direct-workflow events with p50 10.08 ms and p95 14.86 ms; final signature/head verification passed. This supports the practical viability of a simpler signed log where one trusted operator suffices. It does not prove the blockchain path is universally slower or faster: the two measured paths differ in RPC, persistence, and governance assumptions. The reason to retain a permissioned ledger is shared execution and operator governance, not a performance advantage established by this comparison.

Table IV reports pure replay and indexed adjacency timings. Simple indexed lookups remain small because they retrieve a few edges per activity; these are not arbitrary multi-hop graph analytics. Hashing 2,097,152 bytes took p50 2.320 ms and p95 3.533 ms, excluding upload and disk work. These measurements separate execution, lookup, and content verification for RQ3.

**TABLE IV. PROVENANCE REPLAY AND INDEXED LOOKUPS**

| Requests | Events | Mean replay (ms) | Indexed query p95 (ms) |
| --- | --- | --- | --- |
| 10 | 82 | 32.75 | 0.002000 |
| 100 | 712 | 358.15 | 0.001400 |
| 250 | 1762 | 631.49 | 0.005100 |

### D. Validator Availability

Table V presents the retained permissioned-network observations. Four online validators produced seven blocks during 14.03 s; with one offline, five blocks were produced during 14.02 s and a submission committed. With two offline, no blocks were produced during the 14.02 s observation after settling. Following restart, advancing height was observed after 78.63 s and a subsequent receipt confirmed resumed execution. Historical replay matched ledger state.

**TABLE V. RETAINED BESU QBFT AVAILABILITY EXPERIMENT**

| Configuration | Blocks produced | Observation (s) | Interpretation |
| --- | --- | --- | --- |
| four-online | 7 | 14.03 | Progress observed |
| one-offline | 5 | 14.02 | Progress observed |
| two-offline | 0 | 14.02 | No progress observed |
| recovery | 2 | 78.63 | First advancing height |

The initial recovery observation used only 22 s and did not observe progress within that window; a later transaction nevertheless committed. That run remains in the artifacts. The final experiment extended observation up to 120 s and recorded the actual recovery delay. This is a substantive operational result: restart did not imply immediate progress under the measured startup and timeout conditions. For RQ4, the results show continued availability with one failed validator, loss of progress with two, and eventual recovery in this configuration.

## VIII. Discussion and Threats to Validity

### A. Blockchain Necessity and Governance

The strongest justification is coordination among organizations that want jointly governed execution and history. A single application administrator should not be able to change an approval or disregard a required predecessor without the ledger enforcing the transition. However, an authenticated database and signed append-only log can provide strong evidence under a trusted owner. The baseline therefore serves as a credible alternative rather than a deliberately weak comparator. A blockchain choice is defensible only when governance and shared validation requirements justify its operational cost.

Multiple validators on one host do not demonstrate independent organizational administration. Likewise, consensus votes are not finance or manager approvals. The project distinguishes these layers and leaves real consortium membership, key management, and independent hosting as deployment responsibilities.

### B. Internal and Construct Validity

Automated tests cover declared cases and cannot prove absence of all defects. Synthetic data, known identities, and public development keys simplify execution and do not approximate production key custody. The measured centralized path shares the replay implementation, which reduces semantic mismatch but also makes the implementations less independent. Its in-memory database and fixed direct-action workload limit performance comparisons. Indexed-query timings exclude storage and index-building work and should not be presented as end-to-end audit latency.

The ledger interpreter relies on an authentic configured reader. A fully substituted RPC service can present a different internally consistent history. The standalone verifier removes dependence on the application export only when its reader or checkpoint has separate trust. Similarly, commitments detect byte inconsistency but cannot prove a quotation accurate, a reason sincere, or delivery physically completed.

### C. External Validity and Literature Limits

The interpreter supports a fixed task vocabulary, threshold, and review mask rather than arbitrary BPMN, loops, or external policy expressions. Delegation is limited to review tasks and two hops. The implemented conflict policy covers requester review and manager/finance actor-principal overlap; it is not universal duty separation. Larger organizations may require richer identity lifecycle, policy languages, dispute handling, and retention controls.

Performance is specific to the declared host, runtime, compiler, local RPC, automining, and synthetic corpus. The availability experiment is a short outage test, not a Byzantine-attack proof or a statistical reliability study. The selected literature is not exhaustive, one article remains abstract-only, and adjacent healthcare, construction, data-sharing, and knowledge-graph methods are adaptations rather than direct procurement validation.

## IX. Conclusion and Future Work

Tracework implements a procurement workflow in which a decision is linked to its signer, effective principal, policy, evidence, authority lineage, and predecessors. The system combines deterministic process guards, an ALL-required parallel join, bounded attenuated delegation, immutable request context, private evidence, and historical provenance replay. The final tests and browser walkthrough support correctness for the declared semantics; audit mutations demonstrate detection of the tested inconsistencies. Local measurements characterize execution and verification overhead, while an actual four-validator Besu run exhibits the expected one-outage/two-outage distinction and a measurable recovery delay.

The result is a working academic prototype with reproducible evidence, not proof of document truth, unlimited scalability, or production security. Future work should examine independently operated validators, stronger organizational identity lifecycle, richer but analyzable templates, longer availability trials, durable service-level baseline comparisons, and externally reviewed retention and access policies. These extensions should preserve the current distinction between authentic ledger history, conformance to recorded authority, availability of evidence, and truth of physical-world claims.

## Acknowledgment

AI-assisted tooling supported implementation, test development, literature synthesis, and manuscript preparation. The included artifacts document what was executed and measured. Author names and institutional details are intentionally represented by the three requested placeholders; no funding, institutional approval, independent deployment, or third-party security certification is claimed.

## Data and Code Availability

The delivered project includes contracts, browser application, API, fresh-chain test harness, benchmark scripts, standalone verifier, raw transaction CSV, test logs, network observations, evidence examples, and literature metadata. Commands and trust boundaries are documented in the root README. The development chain is ephemeral; rechecking a sample bundle against a restarted chain correctly fails until a fresh bundle for that run is generated. Private runtime directories, real credentials, and generated validator keys are excluded from the source handoff archive.

## References

[1] X. Ye, X. Tao, J. C. P. Cheng, M. König, “Cascaded and upgradable smart contracts for blockchain-aided construction business process management,” *Autom. Construction*, vol. 182, Art. no. 106695, 2026, doi: [10.1016/j.autcon.2025.106695](https://doi.org/10.1016/j.autcon.2025.106695).

[2] J. Jin, L. Yan, Y. Zou, J. Li, Z. Yu, “Research on Smart Contract Verification and Generation Method Based on BPMN,” *Mathematics*, vol. 12, no. 14, Art. no. 2158, 2024, doi: [10.3390/math12142158](https://doi.org/10.3390/math12142158).

[3] F. Alzhrani, K. Saeedi, L. Zhao, “A process-aware framework to support Process Mining from blockchain applications,” *J. King Saud Univ. Comput. Inf. Sci.*, vol. 36, no. 2, Art. no. 101956, 2024, doi: [10.1016/j.jksuci.2024.101956](https://doi.org/10.1016/j.jksuci.2024.101956).

[4] S. K. Singh, M. Jenamani, “ProcessChain: a blockchain-based framework for privacy preserving cross-organizational business process mining from distributed event logs,” *Bus. Process Manage. J.*, vol. 30, no. 1, pp. 239–269, 2024, doi: [10.1108/BPMJ-11-2022-0558](https://doi.org/10.1108/BPMJ-11-2022-0558).

[5] R. Mukta, S. Pal, K. Chowdhury, M. Hitchens, H. Paik, S. S. Kanhere, “Zero trust-driven access control delegation using blockchain,” *Blockchain Res. Appl.*, vol. 7, no. 1, Art. no. 100319, 2026, doi: [10.1016/j.bcra.2025.100319](https://doi.org/10.1016/j.bcra.2025.100319).

[6] S. Wang, M. Yang, S. Jiang, F. Chen, Y. Zhang, X. Fu, “BBS: A secure and autonomous blockchain-based big-data sharing system,” *J. Syst. Archit.*, vol. 150, Art. no. 103133, 2024, doi: [10.1016/j.sysarc.2024.103133](https://doi.org/10.1016/j.sysarc.2024.103133).

[7] R. Abdunabi, M. A. Amin, R. Basnet, “Enforcing authorization policy in body area networks: a blockchain and smart contract-based approach for integrity assurance,” *Int. J. Inf. Secur.*, vol. 25, Art. no. 132, 2026, doi: [10.1007/s10207-026-01300-7](https://doi.org/10.1007/s10207-026-01300-7).

[8] B. Alagha, I. Ozcelik, “BEATS: Practical Audit Trail in Blockchain Systems,” *IEEE Access*, vol. 13, pp. 109657–109669, 2025, doi: [10.1109/ACCESS.2025.3582722](https://doi.org/10.1109/ACCESS.2025.3582722).

[9] T. L. Nguyen et al., “Blockchain-Empowered Trustworthy Data Sharing: Fundamentals, Applications, and Challenges,” *ACM Comput. Surv.*, vol. 57, no. 8, Art. no. 195, pp. 1–36, 2025, doi: [10.1145/3718082](https://doi.org/10.1145/3718082).

[10] E. Kleinsteuber, T. Al Mustafa, F. Zander, B. König-Ries, S. Babalou, “Managing Provenance Data in Knowledge Graph Management Platforms,” *Datenbank-Spektrum*, vol. 24, pp. 43–52, 2024, doi: [10.1007/s13222-023-00463-0](https://doi.org/10.1007/s13222-023-00463-0).

[11] W. Chang, G. Rocco, B. Millegan, N. Johnson, and O. Terbu, “ERC-4361: Sign-In with Ethereum,” Ethereum Improvement Proposals, 2021. [Online]. Available: https://eips.ethereum.org/EIPS/eip-4361. Accessed: Oct. 29, 2026.

[12] Besu contributors, “Create a private network using QBFT,” Besu Documentation. [Online]. Available: https://docs.besu-eth.org/private-networks/tutorials/qbft. Accessed: Oct. 29, 2026.

[13] T. Lebo, S. Sahoo, and D. McGuinness, Eds., “PROV-O: The PROV Ontology,” W3C Recommendation, Apr. 30, 2013. [Online]. Available: https://www.w3.org/TR/prov-o/.
