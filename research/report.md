# Policy Driven Enterprise Workflow Accountability and Decision Provenance on a Permissioned Blockchain

## ACKNOWLEDGEMENTS

We express our gratitude to [GUIDE NAME AND DESIGNATION], Department of Computer Science and Engineering, Amrita School of Computing, Bengaluru, for guidance and academic support during this project.

We thank the project review panel and faculty members for their suggestions and support. We also acknowledge our families and classmates for their encouragement throughout the work.

We acknowledge the authors of the research cited in this report and the contributors to the open-source software used for implementation and evaluation. AI-assisted tooling supported code development, verification, literature synthesis and report preparation; the report distinguishes the implemented mechanisms and recorded measurements from proposed future work.

## ABSTRACT

Enterprise workflow outcomes are difficult to explain retrospectively when the applicable policy, reviewer authority and evidence versions are not retained together. This project implements a bounded procurement workflow combining smart-contract guards, scoped delegation, private evidence and historical decision provenance. It supports sequential stages, amount-selected reviews, an ALL-required finance-and-technical join, immutable policy versions and two-hop attenuated delegation. Each decision records its actual actor, effective principal, evidence and stated reason commitments. Documents and random salts remain in restricted file storage with SQLite metadata. A separate interpreter reconstructs historical rules and authority, checks action linkage and compares replay with ledger state; a standalone verifier checks exported history and required evidence against its configured reader. Ten journal articles inform the design. The recorded evaluation on 22 November 2026 includes 24 passing automated tests, successful browser scenarios and five expected audit-bundle outcomes. An isolated Hardhat workload committed 1,890 operations at 31.24 operations per second under the declared local setup. A four-validator Besu QBFT experiment continued with one validator offline, stalled with two offline and recovered after approximately 83 seconds in the completed repeat. The result is an implemented academic prototype with bounded evidence of workflow and audit behavior. It does not establish document truth, physical delivery, production security or independent organizational decentralization; reviewer reassignment and cancellation or supersession remain future enhancements.

# CHAPTER 1 INTRODUCTION

## 1.1 Project overview

Policy Driven Enterprise Workflow Accountability and Decision Provenance on a Permissioned Blockchain is an implemented academic project for recording and verifying organizational decisions. The application uses a procurement workflow to make the problem concrete. A requester submits a purchase requirement, assigned reviewers decide whether it may proceed, procurement records an order, a supplier declares fulfillment, and a buyer accepts or disputes that declaration. Each action is associated with its signer, authority, evidence and applicable policy. The implementation is bounded to these tasks and does not execute arbitrary business process models.

The central concern is whether a later reviewer can reconstruct why a recorded action was permitted. An Approved status is an outcome. A defensible explanation also needs the earlier quotation, the rules applicable to that request, the identities and authority of the reviewers, any delegation they used, and the reviews on which the next action depended. The project captures these relationships when actions occur, enforces selected rules in a smart contract, and supplies an interpreter that checks the historical record.

## 1.2 Existing problem and decision context

Consider a request for laboratory equipment costing INR 40,000. A quotation is a supplier's statement of the goods or services offered and their price. The requester supplies that document so reviewers know what they are considering. Under the initial project policy, every request needs manager review, while amounts strictly above INR 25,000 additionally need both finance and technical review. Finance considers the funding justification; technical review considers suitability. Procurement may record the order only after all required approvals succeed.

Several details can change after an approval. A reviewer can move to another role, the organization can publish a different approval threshold, and the supplier can issue a revised quotation. Those later changes do not automatically invalidate an earlier action that was valid when committed. They do make retrospective explanation harder if a system retains only current memberships, current rules or the latest file. An auditor needs the earlier context rather than an assumption that current rules always applied.

Some organizations maintain integrated procurement and identity systems with comprehensive histories. Others use combinations of applications, shared storage and email. Fragmentation is therefore a possible deployment condition, not a claim about every organization. A conventional application can preserve policy versions, delegated authority and document histories if it is designed to do so. The difficulty addressed here is the reliable capture and verification of that context, particularly when several participants need a common authoritative record.

## 1.3 Motivation and blockchain suitability

Smart contracts provide a common execution point for rules whose outcomes are shared among participants. A transaction that attempts to issue an order prematurely can be rejected by the contract even if an interface permits the user to attempt it. The successful state change and corresponding event are committed together. Multiple ledger readers can then obtain an ordered record for the audit interpreter. Workflow research, delegated access control and provenance modeling provide the conceptual basis for this combination [1]–[10].

The strongest blockchain justification depends on the governance setting. If a buyer, supplier and oversight body operate independently and do not want one application administrator to control the sole authoritative history, jointly operated validators can supply a common execution and history service. The design still depends on membership administration, validator governance, key custody and trustworthy access to the ledger. A private network label alone does not establish these organizational arrangements.

A signed centralized append-only log is a credible alternative when one operator is trusted to retain and serve the record. Such a system can enforce equivalent business rules and preserve versioned evidence commitments. The project includes a restricted signed SQLite baseline to acknowledge that alternative. Its local timings characterize overhead for the declared workload. They do not show that blockchain is faster or necessary for every procurement application.

## 1.4 Aim and objectives

The aim is to implement and evaluate a bounded workflow whose decisions can be checked together with the policy, authority and evidence context that permitted them. The application must enforce sequential dependencies, select additional reviews from an immutable request policy, and require all selected parallel reviews before ordering. A successful decision must identify both the actual signer and the effective principal whose review responsibility is being exercised. The objectives also include bounded delegation, evidence integrity, historical replay and measured evaluation of the implemented rules.

## 1.5 Scope and implemented boundaries

The workflow uses a fixed vocabulary of manager review, finance review, technical review, order issuance, fulfillment declaration and buyer acceptance or dispute. Amounts are integer INR values. There are no token transfers, payment settlement or vendor ordering integrations. A supplier declaration is a signed claim; acceptance records the buyer's decision about that claim. The application does not automatically observe a delivery or verify an invoice against an accounting system.

Requests retain their original policy version, amount, initial quotation commitment and assigned participants. A quotation revision is a new linked request owned by the original requester. It starts fresh approvals. The implementation does not automatically cancel the earlier request, and the earlier version remains actionable while its own state permits it. Likewise, the implementation has no in-place reviewer reassignment operation. These boundaries are significant for operational deployment and are treated as future enhancements.

Signed login follows the message structure defined by EIP-4361 [11], while the permissioned deployment follows the configured Besu QBFT model [12]. The provenance representation is inspired by agents, activities and entities in the W3C PROV model [13]. It adds project-specific authority and workflow links. It is not presented as a fully conformant PROV serialization, a formal proof of every possible workflow property, or a new consensus protocol. Procurement is the implemented application scenario. Reusing the ideas in leave approval, expense claims or other domains would require new task semantics and appropriate validation.

# CHAPTER 2 LITERATURE REVIEW

## 2.1 Review method and evidence boundaries

The selected literature comprises ten journal articles published between 2024 and 2026: nine original research articles and one survey. The initial structured search was conducted on 15 October 2026 and subsequently refined to cover workflow execution, event interpretation, delegated authority, evidence management, authorization constraints and provenance. The sources were located using publisher and DOI records, accessible article text and lawful author manuscripts. The search was selective; it was not an exhaustive systematic review of authenticated bibliographic databases.

The review separates a paper's reported implementation from the features adopted in this project. A platform name does not establish a particular consensus configuration, a prototype does not establish enterprise readiness, and an adjacent domain does not validate procurement rules without adaptation. Access limitations are retained explicitly. In particular, ProcessChain [4] was reviewed through its publisher record and structured abstract; detailed implementation and quantitative claims are not inferred for that article.

## 2.2 Cascaded workflow execution

Ye et al. [1] propose cascaded and upgradable contracts for construction business-process management. The reviewed manuscript connects dependent tasks and evaluates prototype scenarios involving BIM design collaboration and payment automation. Its gas and latency observations support implementation feasibility under those scenarios; narrow proof-of-concept validation does not establish general enterprise effectiveness. The transferable contribution is explicit dependency management and measurement of individual contract operations. Tracework adopts guarded transitions but excludes contract-code upgrades. Instead, policy versions are immutable records selected at request submission. This avoids conflating a later business-rule change with replacement of the code or reinterpretation of an earlier decision. Construction-task cascades are also distinct from human delegation: a task calling another task does not itself explain whose organizational authority a person exercised.

Reported tools and platform: Ethereum Goerli and Sepolia in the reviewed manuscript.

## 2.3 Process verification and generation

Jin et al. [2] transform BPMN into Prolog for checks and into Go for contract generation. A bank-loan case and model-size experiments evaluate the transformation procedure, including duplicate-task reuse. The reviewed approach explicitly excludes parallel gateway transformation, and a deployed consensus configuration was not established from the reviewed text. The paper supports specification discipline: define the intended process first and make implementation guards traceable to it. It cannot serve as evidence that Tracework's parallel approval join is correct. The present project therefore specifies its own two-bit ALL-required join, tests both review orders, and checks that procurement remains blocked after only one review. Behavioral tests are not described as a completed formal-verification proof.

Reported tools and platform: Go contract output; deployed blockchain platform not reported.

## 2.4 Process aware event logs

Alzhrani et al. [3] address the extraction of usable process traces from blockchain applications. Their framework identifies suitable applications, decodes events, and formats them for process analysis. The BELA implementation is evaluated using 201 applications, with a CryptoKitties example illustrating process discovery. Its relevance is the separation between raw ledger transactions and meaningful business events. Tracework follows that separation by assigning stable request identifiers and emitting explicit action context. It deliberately captures actor, effective principal, reason commitment, evidence, policy, and authority references. An extractor cannot infer an omitted justification or reconstruct evidence that was never retained. The present application uses deterministic replay and graph inspection rather than claiming a general process-mining algorithm.

Reported tools and platform: EVM application data; evaluated application collection spans multiple platforms.

## 2.5 Cross organizational process visibility

Singh and Jenamani's ProcessChain [4] studies privacy-preserving process mining from distributed organizational event logs. Its publisher abstract describes a consortium blockchain, workflow-net representations, and a multimodal transportation case. Full implementation, privacy-protocol, workload, and quantitative-evaluation details were unavailable in the reviewed material. Accordingly, this article contributes problem framing rather than an adopted or verified privacy mechanism. It motivates separating shared coordination metadata from private purchase documents and reasons. Tracework applies application-level access controls to off-chain content, while explicitly acknowledging that validators can read public ledger state. It does not equate a private network, salted commitment, or authenticated API with comprehensive confidentiality from every network participant.

Reported tools and platform: Named implementation platform not verified.

## 2.6 Constrained delegated capabilities

Mukta et al. [5] combine self-sovereign identity, decentralized identifiers, capabilities, sanitizable signatures, and attribute-based encryption for constrained access delegation. Their Fabric prototype includes registry and delegation operations, with reported peer and Caliper experiments. This is a richer security architecture than the present project implements. The transferable idea is that delegation should describe a limited capability rather than temporarily grant an unrestricted global role. Tracework restricts a grant to one request, one review stage, selected actions, an amount cap, and an expiry. A child can only narrow those limits, and all ancestors are checked when used. The two-hop limit, principal epochs, and manager/finance conflict checks are specified adaptations, not a reproduction of the paper's full zero-trust or credential architecture.

Reported tools and platform: Hyperledger Fabric; Node.js, CouchDB and MongoDB.

## 2.7 Evidence custody outside the ledger

Wang et al. [6] present BBS, a blockchain-backed sharing system for sensitive files too large to replicate on-chain. Its off-state protocol coordinates authorized transfer and retains ledger evidence. Reviewed implementations use Fabric with Raft and Besu with proof of authority, and experiments vary file sizes and parallel transfers. These historical configurations do not establish Tracework's QBFT performance. The project reuses the distinction between file custody and ledger commitments while implementing a smaller local evidence store. It separately tests retrieval, exact-byte integrity, and unavailability. A document hash neither guarantees that the document can be retrieved nor proves its contents truthful. The complete BBS transfer and key-coordination protocol is outside the selected scope.

Reported tools and platform: Fabric 2.3.3 and Hyperledger Besu Enterprise Ethereum.

## 2.8 Authorization constraints and policy integrity

Abdunabi et al. [7] investigate authorization in body-area networks using contextual attributes, timed colored Petri-net analysis, a Neo4j authorization graph, and blockchain-anchored policy fingerprints. The reviewed study includes separation-of-duties constraints, synthetic graph experiments, and contract measurements. Larger policy-class cost estimates are extrapolations rather than full-scale deployments. The healthcare setting and complementary device-security assumptions limit direct transfer to procurement. Tracework borrows the discipline of explicit constraints and policy integrity but evaluates its bounded workflow guards on-chain. The source evaluates authorization off-chain and does not validate the present contract, immutable request-policy binding, or historical delegation replay. The implementation also does not require medical devices, location tracking, or Neo4j.

Reported tools and platform: Solidity/Brownie on Ethereum Goerli reported; Ethereum, Binance Smart Chain and Optimism cost comparisons.

## 2.9 Audit verification and retrieval

Alagha and Ozcelik [8] propose BEATS, using an RSA accumulator to reduce the work of membership verification as audit data grow. The reviewed article describes a Sawtooth/PBFT implementation, off-chain documents, and comparisons with several search approaches. Its verification result must be distinguished from document retrieval and witness-update work. Tracework does not implement the accumulator. Its bounded workload uses direct commitments and a derived index, and measurements distinguish event replay, adjacency queries, and evidence hashing. This choice makes the verification procedure easier to inspect and avoids implying that a fast membership check explains a decision's authority, reason, or physical-world truth. Changed and missing evidence are reported as different outcomes.

Reported tools and platform: Hyperledger Sawtooth.

## 2.10 Hybrid data sharing architecture

Nguyen et al. [9] survey blockchain-backed trustworthy data sharing and present the BlockDaSh reference architecture. The survey separates registered participants, ledger metadata and operations, and externally stored content, while discussing privacy, scalability, storage, connectivity, and key-management challenges. It supplies architectural context rather than a controlled benchmark of one implementation. Tracework adopts the hybrid separation but limits its storage to private files and SQLite metadata. It does not infer that a reference architecture proves a particular ledger necessary, secure, or fast. Organizational enrollment remains distinct from wallet key control, and private-network participation remains distinct from confidentiality of all public state. This survey is the only review article counted toward the ten-paper selection.

Reported tools and platform: Multiple platforms; reference architecture is permissioned.

## 2.11 Typed workflow provenance

Kleinsteuber et al. [10] model knowledge-graph-generation histories using PROV concepts and describe relational and graph-based storage alternatives. Their iKNOW implementation supports provenance retrieval and workflow reuse; extensive user testing remains future work. The generation method assumes sequential tools and acknowledges coarse-grained capture and the need to retain prior inputs. These findings support representing people, decisions, and information versions as typed nodes without requiring a separate graph server. They do not validate Tracework's parallel approval semantics or enterprise authority rules. In particular, undoing a graph-generation operation is not equivalent to rewriting a committed approval. Tracework represents corrections as new linked request versions and preserves the original decision history.

Reported tools and platform: No blockchain; iKNOW with PostgreSQL/Blazegraph and web tooling.

## 2.12 Comparative assessment

Table 2.1 summarizes the platform or tooling reported for each source and the principal idea relevant to this project. It is a comparison of reviewed evidence, not a ranking of the papers. Where a deployed platform or consensus configuration was not established, the table states that limitation. This prevents an output language, reference architecture or application domain from being presented as a verified deployment.

Table 2.1 Literature tools and relevance

| Ref | Platform or tooling | Relevant contribution |
| --- | --- | --- |
| [1] | Ethereum test networks; cascaded and upgradable contracts | Explicit dependent tasks; no verified human delegation mechanism. |
| [2] | BPMN XML, Prolog and Go generation | Specification alignment; parallel gateways excluded. |
| [3] | BELA; event extraction, decoding and formatting | Business event semantics; 201 application inputs. |
| [4] | Consortium blockchain stated; platform unverified | Distributed log privacy objective; abstract-only access. |
| [5] | Fabric, Node.js, CouchDB, MongoDB and Caliper | Constrained delegation; richer credential and encryption stack. |
| [6] | Fabric 2.3.3 with Raft; Besu with PoA | Off-chain custody and transfer; PoA variant unspecified. |
| [7] | Timed colored Petri nets, Neo4j, Solidity and Brownie | Authorization constraints; off-chain policy evaluation with anchored integrity. |
| [8] | Sawtooth, PBFT, RSA accumulator and IPFS | Membership verification distinct from document retrieval. |
| [9] | BlockDaSh reference architecture; multiple platforms | Hybrid architecture survey; no unified original benchmark. |
| [10] | iKNOW, PostgreSQL, Blazegraph and web tools | PROV-aligned workflow provenance; no blockchain. |

The studies address complementary parts of the problem. Process execution work establishes the usefulness of explicit dependencies. Event extraction work shows that interpretable business events must be captured deliberately. Access-control studies motivate restricted delegation and explicit authorization constraints. Evidence-sharing and audit-verification studies distinguish file custody from integrity checks. Provenance research supplies a structure for connecting actors, actions and information versions. None of these findings by itself proves the correctness of the combined project.

# CHAPTER 3 SYSTEM REQUIREMENTS AND ANALYSIS

## 3.1 Stakeholders and responsibilities

Table 3.1 maps the actors to their permitted responsibilities. The interface uses seeded demonstration identities for reproducibility. The contract submission interface can accept other eligible assignments that satisfy its conflict rules, but the present portal does not provide a general participant-selection or organizational onboarding workflow.

Table 3.1 Stakeholder responsibilities

| Actor | Responsibility |
| --- | --- |
| Requester | Submit a requirement and quotation; create a linked revision. |
| Manager | Perform the first review directly or through a valid scoped grant. |
| Finance | Perform the selected financial review; satisfy actor and principal conflict checks. |
| Technical | Perform the selected technical review. |
| Procurement | Record order issuance after all required approvals. |
| Supplier | Declare fulfillment as the assigned supplier organization member. |
| Buyer | Accept or dispute fulfillment. |
| Delegate and Subdelegate | Exercise only the active review capability supplied by a valid grant lineage. |
| Auditor | Inspect authorized histories and evidence; verify and export audit bundles. |
| Administrator | Enroll or update members and publish new policy versions. |

## 3.2 Functional requirements

The system must authenticate an enrolled wallet before allowing private application access. A successful login proves control of the wallet key through a signed challenge. The current ledger membership must still be checked when a session is used. Authentication is distinct from workflow approval: signing a login message must not be interpreted as approving a purchase request.

A request must have a unique identifier, positive amount, nonzero initial evidence commitment and eligible assigned participants. The contract must bind it to the active policy at submission and calculate the selected extra-review mask from that version. Every request must first reach a manager decision. When extra reviews are selected, each required review must succeed before procurement can record an order.

Every decision must have a nonzero evidence reference and reason commitment, an unused operation identifier and the expected current sequence. The contract must reject an actor who lacks direct or delegated authority. It must preserve the actual actor and effective principal in the event. Repeated tasks, stale actions and actions after a terminal outcome must not overwrite the history.

Evidence handling must accept authorized uploads within the declared size and content-type bounds. Files must be served outside the public web root and checked against their recorded commitments. The audit must distinguish a verified file, a mismatched file and an unavailable file. An exported bundle must include sufficient event and evidence material for the standalone verifier to compare it with its separately configured ledger context.

## 3.3 Software requirements

Table 3.2 records the implemented software environment. Versions shown are the versions recorded in the project artifacts and pinned dependency lockfile, rather than a recommendation to install whichever release is newest. The application uses JavaScript ECMAScript modules. Solidity compiles to Berlin-targeted EVM bytecode with optimization and via-IR enabled. The same compiled artifact is used for Hardhat development and the retained Besu experiment.

Table 3.2 Implemented software environment

| Component | Recorded version or configuration | Purpose |
| --- | --- | --- |
| Node.js | 24.11.1; JavaScript ESM | Application, scripts and built-in SQLite API. |
| Solidity | 0.8.30; Berlin; optimizer 200 runs; via-IR | Workflow contract compilation. |
| Hardhat | 3.21.1 | Development and isolated test chains. |
| viem | 2.57.12 | Wallet signing, ABI calls and receipts. |
| Express | 5.3.0 | Authentication and private evidence API. |
| React | 19.3.1 | Browser interface. |
| Vite | 7.3.7 | Development server and frontend build. |
| Besu | 26.10.1; QBFT; chain 1337 | Four-validator permissioned experiment. |
| SQLite | Node built-in node:sqlite | Metadata, sessions and derived projection. |
| Playwright and Chrome | 1.64.1; installed Chrome | Real-browser scenario checks. |

SQLite is a relational database, not a blockchain component. It holds evidence metadata, salts, sessions, challenges and a replaceable projection of request state. Exact evidence bytes are written to private files. The ledger remains the authority for the workflow history. The built-in Node SQLite API was experimental in the recorded Node 24.11.1 environment; this is an implementation constraint rather than a claim that SQLite itself is experimental.

## 3.4 Hardware and deployment requirements

The application was evaluated on one Windows x64 host. A browser, Node.js runtime and writable local storage are needed for the development demonstration. The four-validator configuration additionally needs Docker Desktop with its Linux engine and enough memory and disk capacity for four Besu containers. Each configured JVM uses an initial heap of 256 MiB and maximum heap of 768 MiB; those heap values exclude other container, operating-system and application overhead.

No controlled minimum-CPU, minimum-RAM or disk-capacity study was performed. Consequently, this report does not present an invented hardware minimum as an experimental finding. Capacity for an organizational deployment would need to be sized from workload, retention, availability and recovery requirements. Four containers on one laptop or desktop do not provide four independent physical failure domains.

Services bind to loopback for the local demonstration. The development chain uses port 8545, the API uses 3001, and the Vite application uses 5173. The retained Besu readers are exposed on ports 8546 to 8549. A production deployment would need a reviewed network boundary, HTTPS, private key custody and operational monitoring. Those changes are not established merely by placing the current files on a cloud virtual machine.

## 3.5 Quality requirements and security assumptions

Integrity requires that a successful decision have an ordered, hash-linked event and that the replayed state match the contract at the verification checkpoint. Authorization requires current eligibility for new actions and historical eligibility for retrospective replay. Confidentiality requires restricting private file access, while recognizing that ledger metadata remains visible to validators. Availability requires the private evidence and sufficient validator participation to remain accessible.

The design assumes that administrators verify organizational membership and that wallet owners protect their signing keys. A signature establishes that a key signed a message or transaction, not that a human identity was enrolled honestly. Likewise, a salt and hash do not encrypt a document. Independently operated readers and validator governance are required to reduce reliance on the application operator's account of ledger history.

# CHAPTER 4 SYSTEM DESIGN

## 4.1 Architectural overview

The architecture separates user interaction, rule execution, shared history and private evidence custody. The user portal collects an intended action and obtains a signature from the selected wallet. The smart contract checks the action against the request state, assigned authority and pinned policy. The ledger commits successful changes and events. The evidence service retains restricted files and salts. The audit interpreter reads the ledger and obtains authorized evidence to reconstruct and verify the decision context.

Figure 4.1 shows the six functional modules and the principal data flows. Workflow management and policy enforcement are implemented within the contract; the drawing does not imply that an ordinary API service can authorize an action in place of those checks. Evidence bytes and salts reach the verifier through the private store, while the ordered event history reaches it through a ledger reader. Both inputs are necessary to verify supplied evidence and explain the recorded decision.

![Figure 4.1 System architecture](diagrams/report-architecture.png)

The modules are responsibilities rather than six separate network servers. This distinction matters when discussing deployment: several responsibilities execute in one contract or application process. Their conceptual separation makes their trust boundaries explicit without inventing a distributed service for every box in the diagram.

## 4.2 Request lifecycle and conditional reviews

Table 4.1 defines the state machine. A request begins in Manager review. A manager rejection is terminal. A successful manager review leads to Parallel review if the pinned policy selects extra reviews, otherwise to Authorized. Finance and technical reviews may occur in either order. Procurement can issue the order only from Authorized. A supplier declaration moves Ordered to Fulfillment declared, and the buyer then chooses Completed or Disputed.

Table 4.1 Workflow states and transitions

| State | Permitted action | Result |
| --- | --- | --- |
| 1 Manager review | Manager or valid delegate approves or rejects | Parallel review if selected; otherwise Authorized; rejection to 7. |
| 2 Parallel review | Selected finance and technical stages, once each | Authorized only after all required bits; rejection to 7. |
| 3 Authorized | Assigned procurement confirms order | 4 Ordered. |
| 4 Ordered | Assigned supplier declares fulfillment | 5 Fulfillment declared. |
| 5 Fulfillment declared | Assigned buyer accepts or disputes | 6 Completed or 8 Disputed. |
| 6 Completed; 7 Rejected; 8 Disputed | No further workflow action | Terminal. |

![Figure 4.2 Approval flow](diagrams/report-approval-flow.png)

Figure 4.2 presents the approval portion of the state machine for a policy selecting both extra reviews. The decision diamonds separate manager outcome and policy-selected branching. Either finance or technical may act next. A rejected review immediately ends the request; after an approval, the join checks whether every required approval is present. The loop represents an outstanding review, not a requirement to repeat a completed review. The Authorized result permits the later order, fulfillment and buyer stages listed in Table 4.1.

The initial policy has threshold INR 25,000 and extra-review mask 3. The amount comparison is strictly greater than the threshold. Therefore, INR 25,000 follows the manager-only branch, while INR 25,001 selects the extra reviews. Finance is bit 1 in the review mask and technical is bit 2. The mask concerns selected extra reviews and is separate from the membership role bitmask used for people.

For an INR 40,000 request under that policy, required equals 3 and approved initially equals 0. Finance approval changes approved to 1; technical approval changes it to 3. If technical acts first, the intermediate value is 2. The contract reaches Authorized only when all required bits are present. The decisions are independent in the workflow dependency sense, but blockchain transactions still commit in a total order.

Each successful action increments a request sequence. Two reviewers can both read the same sequence and prepare actions, but after one action commits the other context is stale. The second actor must refresh and sign again. This prevents a stale signature from silently authorizing an action against a changed request context. It also means the prototype does not provide unrestricted concurrent writes without a retry step.

## 4.3 Policy versions and pending requests

Publishing a policy appends a version with a positive threshold and an extra-review mask between 0 and 3. A version identifier cannot be overwritten. The administrator can make a new policy active, and new submissions bind to it. Existing requests keep the version and required-review mask they received at submission. Policy publication and contract-code upgrade are different operations; no code-upgrade mechanism is implemented here.

Suppose an INR 20,000 request is submitted under V1 with threshold INR 25,000. Before its manager acts, the administrator publishes V2 with threshold INR 10,000. The pending V1 request retains the manager-only branch, whereas an otherwise equivalent V2 request requires finance and technical review. The browser verification exercised this difference. It then published V3 with threshold INR 25,000 to restore the original demonstration behavior without rewriting V1 or V2.

Membership remains current for new actions even when policy is pinned. If an assigned manager loses the necessary role before acting, the contract blocks the manager's next decision. A prior decision that was valid before the role change remains historically valid. These rules answer different questions: policy binding determines the request's business requirements, while eligibility determines whether the present signer can exercise an assigned responsibility now.

## 4.4 Identity and separation of duties

Enrollment records a wallet, role mask, organization, person commitment and membership epoch. Person commitments are constrained to one wallet, and a wallet cannot later be relabeled with a different person commitment. This prevents some inconsistent enrollments inside the model. It does not prevent a dishonest administrator from inventing different commitments for the same real individual. Real-world identity verification remains an organizational responsibility.

The requester cannot be assigned as manager, finance or technical reviewer and cannot become a review delegate. Manager and finance assignments must differ. When finance approves, the contract checks the finance actor and principal against the earlier manager actor and principal. This is important under delegation: using another key should not allow the same effective reviewer to satisfy both separated responsibilities.

The current conflict matrix does not impose every possible pairwise separation. In particular, the model does not add a universal manager-versus-technical or finance-versus-technical conflict beyond its specified checks. Accurate reporting therefore describes the implemented conflicts rather than claiming complete separation of all duties. Extending the matrix would require defined business requirements and new tests.

## 4.5 Delegated authority design

A direct review grant is issued by the assigned eligible principal. Its fields include request, principal, issuer, delegate, stage, permitted actions, amount cap, expiry, principal epoch and depth. Only manager, finance and technical review stages are delegable. Procurement ordering, supplier fulfillment and buyer acceptance are not covered by the grant mechanism. The delegate must remain an active member of the principal's organization.

A second-hop grant is issued by the first delegate and refers to its parent. It must preserve the request, principal and stage, use a subset of the parent's permitted actions, have no larger amount cap and expire no later. The cap must still cover the request amount. Depth is limited to two. These checks express attenuation: passing authority onward cannot enlarge the original capability.

For example, the manager of an INR 40,000 request can grant Delegate manager-review authority capped at INR 50,000 for 24 hours. Delegate can grant Subdelegate a cap of INR 45,000 and expiry after 23 hours. A fresh 24-hour child would normally extend beyond the parent's expiry and must be rejected. Subdelegate signs the eventual decision, while the manager remains the effective principal responsible for that review stage.

At use time, the contract checks the leaf signer and all ancestors. The lineage must be unrevoked, unexpired and tied to the principal's current epoch; the relevant memberships and organization must remain eligible. Revoking a parent invalidates future use of descendants. Revocation does not erase an earlier decision that was valid when committed. The audit interpreter processes these events in order so later revocation is not incorrectly applied retroactively.

## 4.6 Evidence storage and commitments

The private evidence store contains quotations, uploaded supporting files and stated decision reasons. The application generates a random 32-byte salt for each stored item and computes SHA-256 over the concatenation of the salt and exact file bytes. The resulting commitment is referenced by the workflow. The salt remains with the private metadata rather than being published as a public search aid.

A salt is an additional random value, not an encryption key. With a low-entropy document such as a short standard decision reason, an unsalted hash could be compared with hashes of guessed text. A secret, independently generated salt makes such public precomputation less useful while the salt remains unavailable. Once authorized bytes and salt are supplied, the verifier can recompute the commitment. The mechanism does not provide confidentiality if the file or salt is disclosed.

Exact bytes matter. Editing a word, changing an image, altering line endings or using a different salt changes the calculated digest. The application does not normalize text before hashing. A successful hash check means the supplied bytes match the recorded commitment. It does not establish that a quotation came from an honest supplier or that the stated reason accurately describes the actor's reasoning.

Files reside outside the public static directory, with digest-derived filenames. SQLite records the owner, request identifier, original filename, MIME type, salt, size and file path. Both the files and metadata are needed for later verification. Copying only the database or only the evidence directory is not a complete backup. The prototype does not implement automated backup recovery, encrypted-at-rest storage or a retention scheduler.

## 4.7 Ledger records and derived storage

The ledger records membership changes, policies, grant changes and workflow Action events. Each Action includes the request identifier, sequence, previous head, new head, operation identifier, task kind, actor, effective principal, grant reference, authority epoch, timestamp and ABI-encoded payload. Submission payloads include the request and policy context; decision payloads include outcome, evidence and reason commitments and resulting state.

The new action head uses Ethereum Keccak-256 over the encoded action context and a digest of the payload. Including the prior head and sequence connects each record to its predecessor. SHA-256 is used for private evidence commitments; Ethereum Keccak-256 is used for the action-chain format. These are distinct algorithms, and standardized SHA3-256 is not substituted for Ethereum Keccak-256.

SQLite also holds a derived request projection and checkpoint. On refresh, the current implementation retrieves and replays ledger events and rewrites that projection. The projection is replaceable and can be rebuilt; it does not become an alternative source of authority for approvals. This design is simple to inspect at the academic workload size, but repeated full-history replay will become expensive as the history grows.

## 4.8 Provenance and audit procedure

The provenance model represents people as agents, decisions as activities, and requests, policy versions, authority grants and evidence as entities. Typed edges express who acted, for whom they acted, which request was affected, which policy applied, what evidence and reason were referenced, which authority was used, and how actions depended on or revised earlier material. The representation supports explanation rather than just counting transactions.

The verifier first establishes its configured deployment identity, chain, run and genesis context. It retrieves ordered events from the expected contract and start block, reconstructs membership, policy and grant state, and checks every action under the context that existed before that action. It recalculates sequences and heads, checks workflow dependencies, and compares replayed requests with contract state at the checkpoint. Log retrieval uses bounded pages and adapts to readers with smaller range limits.

Evidence verification is a separate step. Authorized bytes and salts are matched to the commitments required by the request history. Missing content is reported as unavailable; changed content is reported as mismatched. A standalone export verifier compares the supplied checkpoint and event history with its own configured ledger reader before accepting the bundle. An export alone is not a self-authenticating proof of the complete ledger.

If the application operator also controls the only RPC reader, the operator can present a substituted apparent history. An independently operated reader or separately established trusted checkpoint is needed to address that trust boundary. Running the verifier in another process on the same computer is useful software separation, but it does not by itself create an independent organizational witness.

## 4.9 Threat model and controls

The threat model covers wallet identity, workflow integrity, private evidence and network operation. Table 4.2 summarizes implemented controls and remaining responsibilities. The wording distinguishes a software guard that exists in the prototype from an organizational control that must be provided at deployment.

Table 4.2 Threats controls and remaining responsibilities

| Risk | Implemented control and remaining responsibility |
| --- | --- |
| Stolen keys or false enrollment | Signed login and transaction checks, current membership and revocation are implemented. Real identity checks, private production keys and key recovery remain organizational responsibilities. |
| Delegation abuse or rule errors | Request/stage scope, cap, actions, expiry, ancestry, epoch and conflict guards are enforced and tested. External review and a wider assurance programme remain necessary. |
| Sensitive metadata disclosure | Files and salts remain in restricted storage. Ledger metadata is visible to validators; data minimization and deployment access policy remain necessary. |
| Evidence altered lost or false | Commitment checks distinguish mismatched and unavailable bytes. Accurate content, physical delivery, complete backups and retention require separate controls. |
| Validator outage or operator capture | Four-node process-outage behavior and reader agreement were tested. Independent operators, host separation and governance were not established by this single-host experiment. |

# CHAPTER 5 SYSTEM IMPLEMENTATION

## 5.1 Implementation organization

The application is implemented as JavaScript ECMAScript modules with a Solidity contract. The main contract is contracts/Workflow.sol. Browser behavior is implemented in web/main.jsx with its stylesheet. server/app.mjs defines authenticated routes and evidence access, server/store.mjs manages SQLite and file storage, and lib/audit.mjs reconstructs the history. lib/chain.mjs supplies deployment-aware clients and the explicitly public demonstration accounts. lib/baseline.mjs implements the restricted signed centralized comparison.

Table 5.1 Modules and implementation files

| Module | Implementation | Responsibility |
| --- | --- | --- |
| User Portal | web/main.jsx | Wallet connection, requests, decisions, grants, administration and audit views. |
| Workflow Management | contracts/Workflow.sol | State transitions, selected parallel join, terminal and sequence guards. |
| Policy and Delegation | contracts/Workflow.sol | Membership epochs, policy records, capability lineage and conflicts. |
| Blockchain Ledger | Hardhat; network/compose.yml | Atomic state and events; development or Besu QBFT execution. |
| Evidence Management | server/app.mjs and server/store.mjs | Signed login, private file access, salts and metadata. |
| Provenance and Audit | lib/audit.mjs and scripts/audit.mjs | Historical replay, typed graph, state comparison and bundle checks. |

## 5.2 User portal and signing

The local demonstration selector derives known development accounts from the public Hardhat fixture mnemonic. Selecting an actor and using the demo wallet still produces a transaction signed for that actor, and the contract checks the actual transaction sender. These keys are intentionally public and suitable only for synthetic demonstration data. A separate browser-extension connection path exists, but that path was not freshly exercised in the November readiness checks.

The portal uses viem to simulate a contract call before sending it. If simulation succeeds, the wallet signs and broadcasts the transaction. The application waits for a receipt and treats a reverted receipt as a failure. It refreshes the ledger-backed state after a successful transaction. Simulation improves feedback but does not replace the contract checks at execution time, because the state could change between simulation and inclusion.

## 5.3 Signed login and sessions

Private application access begins with a Sign-In with Ethereum challenge following the message structure of EIP-4361 [11]. The challenge contains the expected domain, URI, chain identifier, wallet address, a random one-use nonce and a five-minute expiry. The server stores the exact message, and verification checks the signature against that message and expected wallet. A consumed or expired challenge cannot be reused successfully.

After verification, the server creates an eight-hour session. The browser receives an HttpOnly, SameSite Strict cookie, while the server retains a hash of the session token. HTTPS origins add the Secure cookie attribute. The server checks current on-chain membership for authenticated requests, so a session does not remain sufficient after the wallet loses all active roles. Login and workflow signatures serve different purposes and are not interchangeable.

The API checks the expected origin for non-GET requests when an Origin header is supplied. Authentication routes also have a per-IP attempt limit. The implemented authentication verifies externally owned account signatures; support for contract-wallet authentication is outside the current scope. Production identity lifecycle and recovery processes would need to be defined alongside the cryptographic message checks.

## 5.4 Workflow contract implementation

The submit function validates the request identifier, amount, evidence and assigned participants. It checks organization and role eligibility, requester conflicts, manager and finance separation, and linked-version ownership. It binds the request to the active immutable policy and computes its extra-review requirement. The initial successful action records the submission and starts the request sequence.

The act function validates the expected sequence and unused operation identifier, determines the assigned principal for the selected stage, and checks either direct authority or a supplied grant. It applies actor/principal conflicts and enforces the permitted transition. For finance and technical stages, it updates the approved mask and reaches Authorized only after all selected bits are satisfied. Rejection and dispute lead to their defined terminal states.

The append operation computes the next action head and emits the Action event within the same transaction as the state change. Reverted transactions do not appear as successful business actions. This atomicity is important: the off-chain timeline must not record an approval as committed merely because a user clicked a button or because simulation succeeded. The receipt and successful ledger event are the relevant evidence.

## 5.5 Membership and delegation implementation

The enroll operation is restricted to the administrator and increments the affected membership epoch on every update. Removing and later restoring a principal's role does not revive grants tied to the earlier epoch. This prevents a grant from becoming valid again solely because the same role bit was re-added. The system retains the earlier events so retrospective verification can still evaluate actions that preceded the change.

The liveGrant check traverses the lineage and evaluates current conditions. Principal epoch validity is explicit. The implementation does not pin separate delegate epochs in each grant; current issuer and delegate membership is checked instead. This is an important boundary when describing identity revocation behavior. Broader identity-lifecycle rules would require corresponding changes to the grant model and replay interpreter.

## 5.6 Evidence service implementation

The evidence endpoint accepts authenticated uploads for supported text, JSON, PDF, PNG and JPEG content types. Decoded content must contain between one byte and 2 MiB. The server validates metadata and base64 shape before writing. Original filenames are metadata; digest-derived filenames are used for stored bytes so user-supplied names do not determine a filesystem path.

The upload and the blockchain transaction are separate operations. A user may upload a reason and subsequently have the contract reject the decision. In that event, a staged private item can remain without a successful workflow reference. The prototype has no automatic retention or cleanup scheduler for such items. An operational policy should address them without deleting evidence still required by committed history.

Downloads are authorized at the API and served as attachments with MIME sniffing disabled. Before serving retained bytes, the service verifies that they still match the stored salt and commitment. An altered file is not silently presented as verified evidence, and a missing file is reported as unavailable. Request participants and auditors have the implemented application access, while delegated access depends on a live applicable grant.

## 5.7 SQLite records and API behavior

SQLite stores challenges, sessions, evidence metadata, the derived projection and a checkpoint record. Challenges support one-use signed login. Sessions store token hashes, addresses and expiries. Evidence rows link a commitment to its owner, request, salt and file location. The projection stores reconstructed requests as serialized records. The checkpoint identifies the ledger context from which that projection was rebuilt.

The main state route invokes ledger replay and refuses to present a verified projection when that replay fails. It then filters visible requests using the caller's role, participation and live delegation. The audit route returns verified request context and evidence status, while export returns the private bundle for authorized verification. The API health route confirms that the service responds, but it is not a complete readiness probe for chain synchronization, disk space or backups.

## 5.8 Example execution through the application

Table 5.2 traces an INR 40,000 request under the initial INR 25,000 threshold. User actions are paired with the backend changes. Finance and technical reviews can occur in either order, but ordering remains blocked until both succeed. The quotations and reasons are synthetic; the order and delivery entries are signed workflow claims.

Table 5.2 Illustrative request execution

| Stage | User action | Backend outcome |
| --- | --- | --- |
| Request | Requester enters amount and uploads a quotation. | API stores exact bytes and salt; signed submission pins policy and starts manager review. |
| Manager | Manager reads the quotation, records a reason and approves. | Contract checks authority and sequence; the request enters parallel review. |
| Finance | Finance records its funding review and approves. | Approved mask becomes 1 of required 3; ordering stays blocked. |
| Technical | Technical records suitability and approves. | Approved mask becomes 3; request becomes Authorized. |
| Order | Procurement records order issuance. | Contract checks assigned procurement authority and moves to Ordered; no payment is made. |
| Fulfillment | Supplier submits a signed delivery declaration. | State becomes Fulfillment declared; physical delivery is not automatically proven. |
| Buyer | Buyer accepts or disputes the declaration. | State becomes Completed or Disputed; both are terminal. |
| Audit | Auditor verifies history, files and export. | Interpreter checks past rules and authority; verifier checks supplied bytes and checkpoint. |

## 5.9 Revision example and current operational limits

Suppose the requester changes a requirement from ten items at INR 40,000 to twelve items at INR 48,000. Whether an organization should revise the original request or create a separate incremental request depends on its purchasing rules. In this implementation, Revise quotation creates a new linked request with the new amount and commitment. The earlier approvals are not transferred because they referred to the earlier scope and evidence.

The new request starts at Manager review and records its link to the original through previousVersion. The original remains accessible and, if nonterminal, actionable. The application currently does not mark it Superseded or prevent both versions from progressing. This behavior preserves history but leaves an important business-control gap. A cancellation or supersession operation should be designed before operational use where duplicate purchasing is possible.

# CHAPTER 6 SYSTEM TESTING

## 6.1 Verification strategy

Verification covers contract behavior, API access, browser integration, exported audit material and network availability. The contract and API test command compiles the current source, starts an isolated local chain, deploys a fresh fixture and runs the test files sequentially. The deployment has its own run identifier. This avoids relying on an older contract that happens to exist at a familiar address.

## 6.2 Contract behavior tests

Workflow tests exercise the low-value path and high-value paths with both orders of the finance and technical reviews. They attempt premature ordering, repeated stages and actions after completion, rejection or dispute. Duplicate identifiers and operation identifiers, empty commitments and stale sequences are also checked. These cases verify that the transition guards enforce the declared state model instead of merely allowing a happy-path script to execute.

Authority tests exercise two-hop success, third-hop rejection, widening attempts, cap and expiry restrictions, requester conflicts, wrong organizations and actor/principal separation. They also exercise parent revocation, membership removal and re-addition, and organization changes in an intermediate delegate. Historical decisions are checked after later revocation so the interpreter does not apply current conditions retroactively.

Versioning tests publish a new policy after an older request exists and verify the earlier request's pinned behavior. Evidence revisions create new linked requests requiring fresh approvals. Projection tests remove, reorder or modify recorded material and verify detection. A chain-reset or deployment mismatch must be rejected. Table 6.1 summarizes the automated coverage recorded in the TAP output.

Table 6.1 Automated test coverage

| Area | Coverage | Passed |
| --- | --- | --- |
| API and evidence | Signed challenges, private ACLs, altered or missing files, revoked sessions and malformed uploads. | 5/5 |
| Ledger retrieval | Paged histories, adaptive log ranges and error handling. | 2/2 |
| Central baseline | Signatures, workflow constraints and log tampering. | 1/1 |
| Enrollment and organization | Administrator control, person identity and intermediate delegate organization changes. | 2/2 |
| Workflow and provenance | Branches, joins, terminal states, delegation, revocation, conflicts, versions, stale sequences, replay and commitments. | 14/14 |

## 6.3 API and private evidence tests

Authentication tests check signed challenges, expected origin context, one-use nonces, expiry and malformed input. Session tests verify that role removal prevents continued authenticated use. Upload checks cover type, size and invalid field shapes, so invalid client inputs return client errors rather than uncontrolled server failures.

Evidence tests verify authorized retrieval, unauthorized access denial, auditor export, changed bytes and missing files. Delegation access is tested before and after revocation. These checks are necessary because contract authorization alone does not protect an ordinary file-download endpoint. The file service must evaluate its own application access rules before returning private content.

## 6.4 Browser integration tests

The main Chrome walkthrough signs in as Requester, creates an INR 40,000 request, and commits its quotation. It then switches through Manager, Finance, Technical, Procurement, Supplier and Buyer. After finance approval it checks that the request still waits for technical review. After acceptance it signs in as Auditor, verifies replay and evidence, exports the bundle, and checks a narrow mobile viewport for horizontal overflow.

An additional browser scenario uses an uploaded synthetic file and two-hop delegation. It verifies that the leaf delegate signs while the manager remains principal, revokes a parent and checks loss of descendant use and request visibility, creates a linked quotation revision, rejects a request, and compares a pending V1 request with a new V2 request. Historical replay remains verified after these changes. V3 restores the original threshold, and a final normal purchase walkthrough succeeds under that configuration.

These checks use the local in-browser demonstration accounts on Hardhat. They exercise real signatures and transactions for those fixtures. The browser-extension wallet route and the website served against Besu with an enrolled external wallet were not freshly tested in this review. The report does not extend the observed browser result to those untested paths.

## 6.5 Standalone audit mutation tests

The audit checks use a newly exported bundle from the matching live deployment. The valid bundle must verify. Four altered copies exercise changed evidence bytes, missing evidence bytes, an omitted event and a changed checkpoint hash. Each altered case must return the expected failure or incomplete-verification exit result. Table 6.2 records the five outcomes.

Table 6.2 Standalone audit bundle outcomes

| Case | Expected outcome | Result |
| --- | --- | --- |
| Unchanged bundle | Verified | Pass |
| Evidence bytes changed | Rejected or incomplete | Pass |
| Evidence bytes missing | Rejected or incomplete | Pass |
| Committed event omitted | Rejected or incomplete | Pass |
| Checkpoint hash changed | Rejected or incomplete | Pass |

## 6.6 Performance experiment design

The isolated development-chain benchmark creates 30 independent high-value requests per repeat. It performs three repeats at each offered concurrency of 1, 5 and 10. Each request has seven operations: submission, manager review, finance review, technical review, ordering, fulfillment and buyer acceptance. This gives 30 multiplied by 3 multiplied by 3 multiplied by 7, or 1,890 timed operations. The completed corpus contains 270 requests.

Timing begins before simulation and includes signing, RPC broadcast and receipt observation. Broadcasts for each stage actor are ordered by nonce. Offered concurrency describes outstanding independent request work in the workload generator; it does not mean that ten independent validator organizations were participating. Hardhat automining and the single host materially limit interpretation of the timing results.

The signed centralized baseline uses the same successful direct workflow events with a fixed registry and policy, actor signatures, per-request replay and global duplicate-operation checks. Its SQLite append log is in memory. There is no equivalent external network service, durable database comparison, revision/delegation workload or multi-operator consensus. Its timings are useful for a bounded overhead comparison, not an enterprise database performance ranking.

## 6.7 Permissioned network experiment

The retained deployment uses four Besu 26.10.1 validator containers on chain 1337, with persistent volumes, static peers and local node/account permissioning. The network test first observes block progress with four validators and completes a high-value request using technical-before-finance review. It stops one validator, observes progress and obtains a committed submission receipt. It then stops a second validator and observes whether progress stalls during the declared interval.

The test restarts the two validators, observes recovery for up to 120 seconds and submits another transaction after progress resumes. A final check reads all four RPC processes at a common height and verifies block agreement and historical contract replay. The script restarts stopped validators in its final cleanup path. This procedure tests selected crash/outage conditions rather than arbitrary malicious-validator behavior.

The first November recovery attempt timed out during an interrupted observation session. That failure is retained in the readiness report rather than silently treated as a success. A subsequent uninterrupted run completed the workflow, one-offline progress, two-offline stall and recovery checks. The results chapter reports that completed run and keeps its scope separate from the earlier October experiment.

# CHAPTER 7 RESULTS AND ANALYSIS

## 7.1 Evaluation context

This chapter reports measurements produced by the project rather than performance claims taken from the literature. The main numerical tables use the completed readiness repeat dated 22 November 2026. Its files use the readiness-2026-11-22 prefix. The earlier October experiment files remain separately retained. The two runs must not be combined as though they were one measurement or averaged without a defined analysis protocol.

The recorded environment is Windows x64 with Node 24.11.1. The contract was compiled using Solidity 0.8.30, optimization with 200 runs, via-IR and the Berlin EVM target. Its deployed bytecode size was 11,672 bytes. Development-chain timings use Hardhat automining. Permissioned-network observations use the retained four-validator Besu 26.10.1 deployment. All application identities, quotations and reasons used for evaluation are synthetic.

## 7.2 Functional and application results

All 24 isolated automated tests passed with zero failures in the recorded readiness run. The frontend build and formatting check passed. The main browser workflow completed seven signed workflow events, checked that ordering remained blocked while technical review was outstanding, verified evidence, exported the audit bundle and passed the narrow-viewport overflow check. The final browser report recorded no console errors.

## 7.3 Local transaction throughput and latency

The November development-chain repeat committed all 1,890 operations successfully. Its total timed chain-workload duration was 60.49 seconds, giving 31.24 operations per second over that run. Table 7.1 reports latency by offered concurrency. Each setting contains 630 observations, comprising 30 requests, three repeats and seven operations per request.

Table 7.1 Local transaction latency by concurrency

| Concurrency | Samples | Median ms | p95 ms |
| --- | --- | --- | --- |
| 1 | 630 | 33.59 | 62.01 |
| 5 | 630 | 107.55 | 166.40 |
| 10 | 630 | 284.98 | 589.11 |

Per-operation latency increased as more independent request work was offered concurrently to the single development environment. The median increased from 33.59 ms at concurrency 1 to 284.98 ms at concurrency 10. This result characterizes the script, RPC, signing and receipt path under local automining. It is not a throughput guarantee for Besu, a multi-organization deployment or an ordinary user completing human reviews.

Table 7.2 reports operation-level latency and mean gas. Submission has the largest mean gas because it initializes the request and records its context. Gas is an execution-work measure for the configured EVM. The private configuration uses zero minimum gas price, so these gas counts are not presented as a measured financial cost in INR or as a public-network fee prediction.

Table 7.2 Operation latency and mean gas

| Operation | Count | Median ms | p95 ms | Mean gas |
| --- | --- | --- | --- | --- |
| Submission | 270 | 115.42 | 424.53 | 321142 |
| Manager review | 270 | 97.23 | 362.87 | 118348 |
| Finance review | 270 | 103.39 | 539.71 | 78636 |
| Technical review | 270 | 114.01 | 348.15 | 74382 |
| Order record | 270 | 103.88 | 375.74 | 71867 |
| Fulfillment claim | 270 | 104.89 | 295.92 | 71901 |
| Buyer acceptance | 270 | 105.81 | 672.33 | 71834 |

## 7.4 Signed centralized baseline

The signed in-memory SQLite baseline processed 1,890 successful direct-workflow events, and final signature/head verification passed. In the November repeat, median time was 11.82 ms and p95 was 42.06 ms under its declared measurement path. The baseline has no external service network, durable database comparison, multi-operator ordering, or revision/delegation workload. These differences prevent a direct claim that the timing ratio measures only the cost of blockchain consensus.

The observation supports the practical argument that a trusted centralized operator can maintain a simpler signed workflow history with lower local overhead. The reason to consider the permissioned ledger is shared execution and history under a governance arrangement with independently controlled participants. That argument must be assessed separately from speed. The measurements do not support claiming that blockchain performs ordinary database operations more efficiently.

## 7.5 Replay and provenance query results

Retrieval, replay and request-state comparisons for the November benchmark's 270 requests and 1,902 events took 5,879.75 ms in one measured pass. The event count includes registry and policy events as well as the 1,890 workflow operations. This is distinct from the pure in-process replay and indexed query measurements summarized in Table 7.3.

Table 7.3 Pure replay and indexed adjacency query timings

| Requests | Events | Mean replay ms | Query median ms | Query p95 ms |
| --- | --- | --- | --- | --- |
| 10 | 82 | 14.07 | 0.0005 | 0.0013 |
| 100 | 712 | 249.00 | 0.0009 | 0.0014 |
| 250 | 1762 | 396.12 | 0.0007 | 0.0015 |

The pure replay experiment used three runs for each selected history size. The query experiment used 1,000 simple indexed adjacency lookups per size and returned evidence, policy and effective-principal relationships for actual activities. The very small query times exclude network reads, database work, user-interface rendering and index construction. They are not timings for arbitrary graph analytics or complete independent audits.

## 7.6 Four-validator availability results

The completed November Besu run executed a high-value request and verified its history. Table 7.4 records the block observations. Four-online and one-offline intervals produced blocks, the two-offline interval produced none, and the restored network resumed progress. A transaction receipt was obtained with all validators online, with one offline and after recovery.

Table 7.4 Completed November validator outage observations

| Scenario | Start block | End block | Blocks | Seconds |
| --- | --- | --- | --- | --- |
| four-online | 32523 | 32530 | 7 | 14.04 |
| one-offline | 32540 | 32545 | 5 | 14.05 |
| two-offline | 32546 | 32546 | 0 | 14.03 |
| recovery | 32546 | 32547 | 1 | 83.07 |

Recovery in the completed repeat was observed after 83.07 seconds from the recovery observation start. That interval includes container restart, peer reconnection and consensus timeout effects. It is not an isolated consensus-only latency. A later check found all four readers agreeing on the same common checkpoint block and passing historical replay.

All validators share a single Windows host through Docker Desktop's Linux engine. The experiment therefore measures selected process-outage behavior. A host power failure, Docker failure or shared storage problem could affect all nodes together. It does not demonstrate independent organizational administration or prove resilience against every Byzantine or governance attack.

# CHAPTER 8 CONCLUSION AND FUTURE SCOPE

## 8.1 Conclusion

The project implements a bounded procurement workflow that links each committed decision to its signer, effective principal, policy, evidence and preceding actions. Smart-contract guards enforce sequential tasks, an amount-dependent branch and an ALL-required finance-and-technical join. Scoped delegation supports two hops with attenuation, ancestry checks and revocation. Immutable policy and evidence references preserve the context required for retrospective explanation.

The recorded evaluation includes 24 passing automated tests, successful normal and extended browser scenarios, five expected audit-bundle outcomes, 1,890 successful development-chain operations and a completed four-validator outage/recovery experiment. The results support the declared implementation. The contribution remains an integration and evaluation of established techniques, with no claim of a new consensus protocol, universal process support or automatic proof of document truth and physical delivery.

## 8.2 Auditable reviewer reassignment

The highest-priority lifecycle enhancement is an explicit reassignment operation for pending work. If a reviewer leaves a role, current eligibility checks correctly block that person's next action, but the request can remain stranded. A reassignment design should identify the authorized administrator, reason, effective point and affected stage, and preserve the earlier assignment and decisions as history.

## 8.3 Cancellation and supersession

The second priority is a controlled way to cancel or supersede a request. A linked revision currently starts fresh approvals but does not disable the original. An organizational deployment may need to prevent both versions from resulting in duplicate orders. A supersession event could identify the old and new request, authorized actor and reason while retaining both histories.

The rule should depend on lifecycle stage. A request not yet ordered may be safely canceled under one policy, while an already issued order may require a separate cancellation or amendment process involving the supplier. This report does not assume that an old approval should simply be deleted. Corrections and operational changes should be new authorized events with clearly defined consequences for future actions.

## 8.4 Audit presentation and application usability

An interactive provenance graph would make the existing actor, principal, policy, evidence and authority links easier to inspect. It should be generated from the verified graph rather than maintained as an unrelated diagram. Selecting an action could reveal its evidence status, reason, authority lineage and prerequisites. Missing and mismatched evidence should remain visibly different outcomes.

The administration interface could replace role bitmasks with labeled controls, allow eligible reviewer selection, and show only actions the current user can perform. Automatic status refresh and notifications would reduce confusion when users work in separate sessions. These changes would improve demonstration and operational usability while preserving contract enforcement as the final authority for state changes.

## 8.5 Persistence governance and broader evaluation

A persistent demonstration configuration and reproducible scenario setup would reduce the risk of an ephemeral development-chain restart invalidating an earlier export. A larger deployment also needs verified incremental indexing, pagination, complete backup and restore procedures, encrypted storage where required, retention rules and key-management processes. These improvements should be tested rather than described as automatic benefits of moving the files to cloud storage.

Independent validator operators would be needed to evaluate the intended organizational trust separation. Broader experiments should include longer outage periods, realistic identity changes, external wallets, a durable service-level centralized baseline and private-store recovery. Any expansion to other workflows should retain an explicit task model, authority rules and tests. The guiding requirement is that the system preserve enough context to explain a decision and enough independent evidence to verify the explanation it presents.

# REFERENCES

[1] X. Ye, X. Tao, J. C. P. Cheng, M. König, "Cascaded and upgradable smart contracts for blockchain-aided construction business process management," *Autom. Construction*, vol. 182, Art. no. 106695, 2026, doi: [10.1016/j.autcon.2025.106695](https://doi.org/10.1016/j.autcon.2025.106695).

[2] J. Jin, L. Yan, Y. Zou, J. Li, Z. Yu, "Research on Smart Contract Verification and Generation Method Based on BPMN," *Mathematics*, vol. 12, no. 14, Art. no. 2158, 2024, doi: [10.3390/math12142158](https://doi.org/10.3390/math12142158).

[3] F. Alzhrani, K. Saeedi, L. Zhao, "A process-aware framework to support Process Mining from blockchain applications," *J. King Saud Univ. Comput. Inf. Sci.*, vol. 36, no. 2, Art. no. 101956, 2024, doi: [10.1016/j.jksuci.2024.101956](https://doi.org/10.1016/j.jksuci.2024.101956).

[4] S. K. Singh, M. Jenamani, "ProcessChain: a blockchain-based framework for privacy preserving cross-organizational business process mining from distributed event logs," *Bus. Process Manage. J.*, vol. 30, no. 1, pp. 239–269, 2024, doi: [10.1108/BPMJ-11-2022-0558](https://doi.org/10.1108/BPMJ-11-2022-0558).

[5] R. Mukta, S. Pal, K. Chowdhury, M. Hitchens, H. Paik, S. S. Kanhere, "Zero trust-driven access control delegation using blockchain," *Blockchain Res. Appl.*, vol. 7, no. 1, Art. no. 100319, 2026, doi: [10.1016/j.bcra.2025.100319](https://doi.org/10.1016/j.bcra.2025.100319).

[6] S. Wang, M. Yang, S. Jiang, F. Chen, Y. Zhang, X. Fu, "BBS: A secure and autonomous blockchain-based big-data sharing system," *J. Syst. Archit.*, vol. 150, Art. no. 103133, 2024, doi: [10.1016/j.sysarc.2024.103133](https://doi.org/10.1016/j.sysarc.2024.103133).

[7] R. Abdunabi, M. A. Amin, R. Basnet, "Enforcing authorization policy in body area networks: a blockchain and smart contract-based approach for integrity assurance," *Int. J. Inf. Secur.*, vol. 25, Art. no. 132, 2026, doi: [10.1007/s10207-026-01300-7](https://doi.org/10.1007/s10207-026-01300-7).

[8] B. Alagha, I. Ozcelik, "BEATS: Practical Audit Trail in Blockchain Systems," *IEEE Access*, vol. 13, pp. 109657–109669, 2025, doi: [10.1109/ACCESS.2025.3582722](https://doi.org/10.1109/ACCESS.2025.3582722).

[9] T. L. Nguyen et al., "Blockchain-Empowered Trustworthy Data Sharing: Fundamentals, Applications, and Challenges," *ACM Comput. Surv.*, vol. 57, no. 8, Art. no. 195, pp. 1–36, 2025, doi: [10.1145/3718082](https://doi.org/10.1145/3718082).

[10] E. Kleinsteuber, T. Al Mustafa, F. Zander, B. König-Ries, S. Babalou, "Managing Provenance Data in Knowledge Graph Management Platforms," *Datenbank-Spektrum*, vol. 24, pp. 43–52, 2024, doi: [10.1007/s13222-023-00463-0](https://doi.org/10.1007/s13222-023-00463-0).

[11] W. Chang, G. Rocco, B. Millegan, N. Johnson, and O. Terbu, "ERC-4361: Sign-In with Ethereum," Ethereum Improvement Proposals, 2021. [Online]. Available: https://eips.ethereum.org/EIPS/eip-4361. Accessed: Oct. 29, 2026.

[12] Besu contributors, "Create a private network using QBFT," Besu Documentation. [Online]. Available: https://docs.besu-eth.org/private-networks/tutorials/qbft. Accessed: Oct. 29, 2026.

[13] T. Lebo, S. Sahoo, and D. McGuinness, Eds., "PROV-O: The PROV Ontology," W3C Recommendation, Apr. 30, 2013. [Online]. Available: https://www.w3.org/TR/prov-o/.

