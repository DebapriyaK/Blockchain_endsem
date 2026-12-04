# Implementation specification

The delivered engine interprets a fixed vocabulary of procurement tasks. Immutable policy versions select an amount threshold and a two-bit extra-review mask. This is a bounded template interpreter, not a general graph editor or BPMN compiler.

## States and transitions

| State | Allowed next action | Result |
|---|---|---|
| 1 Manager review | Assigned manager or valid delegate approves/rejects | Approved: 2 if extra reviews selected, otherwise 3; rejected: 7 |
| 2 Parallel review | Selected finance/technical stage, once each | Rejected: 7; approved: set its bit; 3 only when mask equals required mask |
| 3 Authorized | Assigned procurement confirms order | 4 |
| 4 Ordered | Assigned supplier confirms fulfillment | 5 |
| 5 Fulfillment declared | Assigned buyer accepts/disputes | 6 / 8 |
| 6 Completed, 7 Rejected, 8 Disputed | None | Terminal |

Task numbers match role bit positions: manager 1, finance 2, technical 3, procurement 4, supplier 5, buyer 6. Requester is bit 0; auditor is bit 7. Role masks combine bits. The administrator is the immutable deployer, a separate contract privilege. Buyer organization is 1; supplier organization is 2. Amounts are integer INR, with no payment functionality.

At submission, eligible assigned actors and exact evidence commitment are frozen with the active policy. Required reviews are `amount > threshold ? extraReviews : 0`, where finance=1 and technical=2. A revision is a new request with `previousVersion` pointing to an earlier request owned by the same requester. Earlier approvals do not transfer. A revision does not cancel the earlier request automatically.

## Identity and conflicts

Enrollment requires a nonzero wallet, organization and person commitment. A person commitment maps to one wallet; changing a wallet's person identity is forbidden. Administrators remain responsible for verifying that two invented commitments do not represent the same real person. Any membership update increments the epoch, including a role change with the same role mask.

The requester cannot be assigned as manager, finance or technical reviewer, cannot receive review delegation, and cannot review directly or as effective principal. Manager and finance assignments must differ. Finance approval checks both its actor/principal against the earlier manager actor/principal. Technical review is independently required but no additional manager/technical or finance/technical conflict is imposed in this version. Explain this exact conflict matrix rather than claiming universal separation of every duty.

Assigned principals must have the appropriate current role and organization. A delegate must be an active member of the same organization; the grant supplies its scoped review authority. Current eligibility affects new actions, while historical event replay uses membership and grants as they existed before each committed action.

## Delegation semantics

Grants contain ID, request, parent, root principal, issuer, delegate, stage, action mask, amount cap, expiry, principal epoch, depth and revocation status. Only manager/finance/technical stages are delegable. Approve=1, reject=2. Direct grants are issued by the assigned eligible principal. A child is issued by the parent's delegate, with the same request, principal and stage, a subset of actions, no higher cap, and no later expiry. The cap must still cover the request amount. Depth is at most two. Self/cyclic delegation and requester delegates fail.

On use, every ancestor must be unrevoked, unexpired, tied to the principal's current epoch, and have active issuer/delegate membership in the principal's organization. The root principal retains the stage role. The leaf caller must equal the granted delegate. Revocation is allowed to principal, issuer or contract administrator and invalidates future descendant use. Earlier valid decisions remain in history. Principal epoch changes invalidate existing grants permanently; this version does not pin separate delegate epochs.

## Ledger and commitment formats

The Action event records request ID, sequence, prior head, new head, operation ID, task kind, actor, effective principal, grant ID, principal epoch, timestamp and ABI payload. Submission payload is `(Submission, uint32 policyVersion, uint8 requiredMask)`; decision payload is `(bool approved, bytes32 evidence, bytes32 reason, uint8 resultingState, uint8 approvedMask)`.

`head = keccak256(abi.encode(requestId, sequence, priorHead, operationId, kind, actor, principal, grantId, epoch, timestamp, keccak256(payload)))`.

All IDs/commitments are bytes32. The initial head is zero. Operation IDs are unique across the deployment. Actions require the expected current sequence. State changes and emitted records are atomic. Concurrent human reviews still commit in ledger order; stale signed contexts must be refreshed and explicitly signed again.

Private evidence/reasons commit as `SHA-256(random32ByteSalt || exactBytes)`. Salts and bytes remain in restricted storage. Never substitute standardized SHA3-256 for Ethereum Keccak-256. Byte normalization changes the commitment. Nonzero commitments may still point to unavailable content; storage availability is outside contract execution.

## API and storage

The Express API binds to 127.0.0.1. Signed login uses an EIP-4361 message containing expected domain, URI, chain, address, one-use nonce and five-minute expiry. Verification uses the exact server-stored message and recovered EOA identity. Sessions are hashed server-side, expire after eight hours, and use HttpOnly/SameSite=Strict cookies; HTTPS origins add Secure. Current on-chain membership is rechecked on authenticated requests. Contract-wallet authentication is outside scope.

Uploads accept text, JSON, PDF, PNG or JPEG and contain at most 2 MiB. Bodies are capped; documents are served as attachments with no MIME sniffing. Names are metadata only; filenames on disk are digest-derived, outside the public web root. An uploader can access their staged evidence. Shared quotation/supporting documents are accessible to authorized request participants, live delegates and the Auditor. Decision reasons are accessible only to their uploader and the Auditor, including through direct download URLs. New notes carry a private purpose marker; old named notes and every digest used as a reason in the ledger are also restricted, even if reused as evidence on another request. Existing SQLite databases gain a purpose column without rewriting retained files or salts. Backup SQLite, evidence files and salts together. The application does not provide encrypted-at-rest storage or a production retention scheduler.

Participants receive document-integrity results and basic workflow history; the detailed provenance graph and private export are Auditor-only. The Administrator identity is excluded from application Auditor access even though the original development enrollment used the same role bit. Ledger metadata remains visible to validators and direct RPC readers; this application ACL does not conceal transaction commitments or change already recorded history.

An optional explanation log is present only when the existing local-demo guard is enabled (loopback HTTP origin/RPC, supported development chain, explicit Besu opt-in). The backend whitelists ledger metadata for actions signed by the authenticated account and excludes other accounts' actions, raw document contents and salts. The UI labels it Demo transaction log. Ordinary provenance and document ACLs remain enforced; enabling the log does not grant Auditor privileges.

Each participant request response includes available decision options derived from contract simulation for the signed actor, pending stage, direct assignment or delegated grant, and allowed outcome. This preserves contract enforcement of current roles, expiry/revocation, scope and conflicts. Contract reverts remove forbidden options; infrastructure errors are reported rather than treated as permission denial. The form is remounted on actor, request, sequence or permission changes, discarding old reason text and file selections. It disappears when the actor has no permitted action at the current stage.

SQLite holds sessions, staged evidence metadata, a derived request projection and checkpoint. The projection is rebuilt from the ledger on refresh. It is replaceable, not an authority source. Staged documents remain if a transaction is rejected; operator retention/cleanup is a documented follow-up responsibility, not an automatic deletion routine.

## Provenance and verifier

Node categories are agents, action activities and request/evidence/policy/authority entities. Links include actedBy, effectivePrincipal, actsOn, underPolicy, supportedBy, statedReason, authorizedBy, derivedFrom, revisionOf, previous and dependsOn. The graph is PROV-inspired, with project-specific authority links. The complete typed graph is not claimed to be a DAG or a fully conformant PROV serialization.

The interpreter processes ordered events from the expected contract/start block, checks the deployment run and genesis, reconstructs historical memberships/policies/grants, verifies actor authority and task dependencies, recomputes sequence/head, and compares replay with state at the checkpoint block. Log retrieval uses bounded block pages and divides them further when a reader enforces a smaller range limit. Ledger reads return only successful committed events. It distinguishes verified, mismatched and unavailable supplied content.

The standalone CLI reads its own configured deployment identity and ledger, verifies the supplied checkpoint and complete event history, then checks all required evidence bytes/salts. Exported history alone is not self-authenticating. Set an independently operated reader or explicitly trust a separately established checkpoint. A malicious application operator controlling the only RPC endpoint can substitute a whole apparent history.

## Deliberate boundaries

No tokens, fund transfers, AI, IPFS, arbitrary executable workflow policies, loops, full BPMN compilation, code upgrades, automatic physical-delivery proof or dispute resolution. The UI uses seeded assignments; the contract submission API accepts any eligible assignments consistent with the conflict rules. The functional and network tests characterize an academic implementation. See measured evidence and limits in evaluation/RESULTS.md.
