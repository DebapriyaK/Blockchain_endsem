// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

/// @notice Bounded policy-template interpreter for an academic procurement case study.
/// Amounts are integer INR, not payment balances. No tokens or funds are transferred.
contract Workflow {
    uint256 public constant REQUESTER = 1;
    uint256 public constant MANAGER = 2;
    uint256 public constant FINANCE = 4;
    uint256 public constant TECHNICAL = 8;
    uint256 public constant PROCUREMENT = 16;
    uint256 public constant SUPPLIER = 32;
    uint256 public constant BUYER = 64;
    uint256 public constant AUDITOR = 128;
    address public immutable admin;
    bytes32 public immutable runId;
    uint32 public activePolicy;
    struct Member {
        uint256 roles;
        uint64 epoch;
        uint32 org;
        bytes32 person;
    }
    struct Policy {
        uint128 threshold;
        uint8 extraReviews;
        bool exists;
    }
    struct Request {
        address requester;
        uint128 amount;
        uint32 policy;
        uint8 state;
        uint8 required;
        uint8 approved;
        uint64 sequence;
        bytes32 head;
        bytes32 evidence;
        bytes32 previousVersion;
        address manager;
        address finance;
        address technical;
        address procurement;
        address supplier;
        address buyer;
        address managerActor;
        address managerPrincipal;
    }
    struct Grant {
        bytes32 requestId;
        bytes32 parent;
        address principal;
        address issuer;
        address delegate;
        uint128 cap;
        uint64 expiry;
        uint64 epoch;
        uint8 stage;
        uint8 actions;
        uint8 depth;
        bool revoked;
    }
    struct Submission {
        bytes32 id;
        uint128 amount;
        bytes32 evidence;
        bytes32 previousVersion;
        address manager;
        address finance;
        address technical;
        address procurement;
        address supplier;
        address buyer;
    }
    mapping(address => Member) public members;
    mapping(bytes32 => address) public personWallet;
    mapping(uint32 => Policy) public policies;
    mapping(bytes32 => Request) public requests;
    mapping(bytes32 => Grant) public grants;
    mapping(bytes32 => bool) public usedOperations;
    event MemberChanged(
        address indexed account,
        uint256 roles,
        uint64 epoch,
        uint32 org,
        bytes32 person
    );
    event PolicyPublished(
        uint32 indexed version,
        uint128 threshold,
        uint8 extraReviews
    );
    event GrantChanged(
        bytes32 indexed id,
        bytes32 requestId,
        bytes32 parent,
        address principal,
        address issuer,
        address delegate,
        uint128 cap,
        uint64 expiry,
        uint64 epoch,
        uint8 stage,
        uint8 actions,
        uint8 depth,
        bool revoked
    );
    event Action(
        bytes32 indexed requestId,
        uint64 sequence,
        bytes32 previous,
        bytes32 head,
        bytes32 operation,
        uint8 kind,
        address actor,
        address principal,
        bytes32 grant,
        uint64 epoch,
        uint64 timestamp,
        bytes payload
    );
    error Rule(string code);
    modifier onlyAdmin() {
        if (msg.sender != admin) revert Rule("ADMIN");
        _;
    }
    constructor(bytes32 run) {
        admin = msg.sender;
        runId = run;
    }
    function enroll(
        address account,
        uint256 roles,
        uint32 org,
        bytes32 person
    ) external onlyAdmin {
        if (account == address(0) || person == 0 || org == 0 || roles > 255)
            revert Rule("MEMBER");
        Member storage m = members[account];
        if (m.person != 0 && m.person != person)
            revert Rule("IDENTITY_IMMUTABLE");
        if (
            personWallet[person] != address(0) &&
            personWallet[person] != account
        ) revert Rule("PERSON_ALREADY_ENROLLED");
        personWallet[person] = account;
        m.roles = roles;
        m.epoch++;
        m.org = org;
        m.person = person;
        emit MemberChanged(account, roles, m.epoch, org, person);
    }
    function publishPolicy(
        uint32 version,
        uint128 threshold,
        uint8 extraReviews
    ) external onlyAdmin {
        if (
            version == 0 ||
            policies[version].exists ||
            extraReviews > 3 ||
            threshold == 0
        ) revert Rule("POLICY");
        policies[version] = Policy(threshold, extraReviews, true);
        activePolicy = version;
        emit PolicyPublished(version, threshold, extraReviews);
    }
    function eligible(
        address a,
        uint8 stage,
        uint32 org
    ) internal view returns (bool) {
        return
            members[a].org == org &&
            (members[a].roles & (uint256(1) << stage)) != 0;
    }
    function submit(Submission calldata s, bytes32 operation) external {
        if (
            (members[msg.sender].roles & REQUESTER) == 0 ||
            members[msg.sender].org != 1
        ) revert Rule("REQUESTER");
        if (
            s.id == 0 ||
            requests[s.id].requester != address(0) ||
            s.amount == 0 ||
            s.evidence == 0 ||
            activePolicy == 0
        ) revert Rule("SUBMISSION");
        if (
            s.previousVersion != 0 &&
            requests[s.previousVersion].requester != msg.sender
        ) revert Rule("PREVIOUS_VERSION");
        if (
            !eligible(s.manager, 1, 1) ||
            !eligible(s.finance, 2, 1) ||
            !eligible(s.technical, 3, 1) ||
            !eligible(s.procurement, 4, 1) ||
            !eligible(s.supplier, 5, 2) ||
            !eligible(s.buyer, 6, 1)
        ) revert Rule("ASSIGNMENT");
        if (
            s.manager == msg.sender ||
            s.finance == msg.sender ||
            s.technical == msg.sender ||
            s.manager == s.finance
        ) revert Rule("ASSIGNMENT_CONFLICT");
        Request storage r = requests[s.id];
        r.requester = msg.sender;
        r.amount = s.amount;
        r.policy = activePolicy;
        r.state = 1;
        r.evidence = s.evidence;
        r.previousVersion = s.previousVersion;
        r.required =
            s.amount > policies[activePolicy].threshold
                ? policies[activePolicy].extraReviews
                : 0;
        r.manager = s.manager;
        r.finance = s.finance;
        r.technical = s.technical;
        r.procurement = s.procurement;
        r.supplier = s.supplier;
        r.buyer = s.buyer;
        append(
            s.id,
            operation,
            0,
            msg.sender,
            0,
            abi.encode(s, activePolicy, r.required)
        );
    }
    function assigned(
        Request storage r,
        uint8 stage
    ) internal view returns (address) {
        if (stage == 1) return r.manager;
        if (stage == 2) return r.finance;
        if (stage == 3) return r.technical;
        if (stage == 4) return r.procurement;
        if (stage == 5) return r.supplier;
        if (stage == 6) return r.buyer;
        revert Rule("STAGE");
    }
    function liveGrant(bytes32 id) public view returns (bool) {
        Grant memory g = grants[id];
        if (g.depth == 0) return false;
        for (uint8 i = 0; i < 2; i++) {
            if (
                g.revoked ||
                block.timestamp >= g.expiry ||
                members[g.principal].epoch != g.epoch ||
                !eligible(g.principal, g.stage, g.stage == 5 ? 2 : 1) ||
                members[g.delegate].roles == 0 ||
                members[g.delegate].org != members[g.principal].org ||
                members[g.issuer].roles == 0 ||
                members[g.issuer].org != members[g.principal].org
            ) return false;
            if (g.parent == 0) return true;
            g = grants[g.parent];
        }
        return false;
    }
    function createGrant(
        bytes32 id,
        bytes32 requestId,
        bytes32 parent,
        address delegate,
        uint8 stage,
        uint8 actions,
        uint128 cap,
        uint64 expiry
    ) external {
        Request storage r = requests[requestId];
        if (
            r.state == 0 ||
            r.state >= 6 ||
            id == 0 ||
            grants[id].depth != 0 ||
            stage < 1 ||
            stage > 3 ||
            actions == 0 ||
            actions > 3 ||
            cap < r.amount ||
            expiry <= block.timestamp ||
            delegate == msg.sender ||
            members[delegate].roles == 0 ||
            members[delegate].org != 1
        ) revert Rule("GRANT");
        address principal = assigned(r, stage);
        uint8 depth = 1;
        if (parent == 0) {
            if (msg.sender != principal || !eligible(principal, stage, 1))
                revert Rule("GRANT_ISSUER");
        } else {
            Grant memory p = grants[parent];
            if (
                !liveGrant(parent) ||
                p.delegate != msg.sender ||
                p.depth >= 2 ||
                p.requestId != requestId ||
                p.stage != stage ||
                p.principal != principal ||
                cap > p.cap ||
                expiry > p.expiry ||
                (actions & p.actions) != actions ||
                delegate == p.principal ||
                delegate == p.issuer
            ) revert Rule("ATTENUATION");
            depth = p.depth + 1;
        }
        if (delegate == principal || delegate == r.requester)
            revert Rule("GRANT_CONFLICT");
        grants[id] = Grant(
            requestId,
            parent,
            principal,
            msg.sender,
            delegate,
            cap,
            expiry,
            members[principal].epoch,
            stage,
            actions,
            depth,
            false
        );
        emitGrant(id);
    }
    function revokeGrant(bytes32 id) external {
        Grant storage g = grants[id];
        if (
            g.depth == 0 ||
            (msg.sender != g.principal &&
                msg.sender != g.issuer &&
                msg.sender != admin)
        ) revert Rule("REVOKE");
        g.revoked = true;
        emitGrant(id);
    }
    function emitGrant(bytes32 id) internal {
        Grant memory g = grants[id];
        emit GrantChanged(
            id,
            g.requestId,
            g.parent,
            g.principal,
            g.issuer,
            g.delegate,
            g.cap,
            g.expiry,
            g.epoch,
            g.stage,
            g.actions,
            g.depth,
            g.revoked
        );
    }
    function act(
        bytes32 id,
        uint8 stage,
        bool approve,
        bytes32 evidence,
        bytes32 reason,
        bytes32 grantId,
        uint64 expectedSequence,
        bytes32 operation
    ) external {
        Request storage r = requests[id];
        if (r.state == 0 || r.state >= 6 || expectedSequence != r.sequence)
            revert Rule("STATE_OR_SEQUENCE");
        if (evidence == 0 || reason == 0) revert Rule("COMMITMENTS");
        address principal = assigned(r, stage);
        if (!eligible(principal, stage, stage == 5 ? 2 : 1))
            revert Rule("PRINCIPAL_ROLE");
        if (grantId == 0) {
            if (msg.sender != principal) revert Rule("ACTOR");
        } else {
            Grant memory g = grants[grantId];
            if (
                !liveGrant(grantId) ||
                g.delegate != msg.sender ||
                g.requestId != id ||
                g.stage != stage ||
                g.principal != principal ||
                r.amount > g.cap ||
                (g.actions & (approve ? 1 : 2)) == 0
            ) revert Rule("AUTHORITY");
        }
        if (
            stage <= 3 &&
            (msg.sender == r.requester || principal == r.requester)
        ) revert Rule("SELF_APPROVAL");
        if (
            stage == 2 &&
            (msg.sender == r.managerActor ||
                msg.sender == r.managerPrincipal ||
                principal == r.managerActor ||
                principal == r.managerPrincipal)
        ) revert Rule("SEPARATION_OF_DUTIES");
        if (stage == 1) {
            if (r.state != 1) revert Rule("DEPENDENCY");
            r.managerActor = msg.sender;
            r.managerPrincipal = principal;
            r.state = approve ? (r.required == 0 ? 3 : 2) : 7;
        } else if (stage == 2 || stage == 3) {
            uint8 bit = stage == 2 ? 1 : 2;
            if (
                r.state != 2 ||
                (r.required & bit) == 0 ||
                (r.approved & bit) != 0
            ) revert Rule("DEPENDENCY");
            if (!approve) r.state = 7;
            else {
                r.approved |= bit;
                if (r.approved == r.required) r.state = 3;
            }
        } else if (stage == 4) {
            if (r.state != 3 || !approve) revert Rule("DEPENDENCY");
            r.state = 4;
        } else if (stage == 5) {
            if (r.state != 4 || !approve) revert Rule("DEPENDENCY");
            r.state = 5;
        } else if (stage == 6) {
            if (r.state != 5) revert Rule("DEPENDENCY");
            r.state = approve ? 6 : 8;
        }
        append(
            id,
            operation,
            stage,
            principal,
            grantId,
            abi.encode(approve, evidence, reason, r.state, r.approved)
        );
    }
    function append(
        bytes32 id,
        bytes32 op,
        uint8 kind,
        address principal,
        bytes32 grantId,
        bytes memory payload
    ) internal {
        if (op == 0 || usedOperations[op]) revert Rule("OPERATION");
        usedOperations[op] = true;
        Request storage r = requests[id];
        bytes32 previous = r.head;
        r.sequence++;
        uint64 epoch = members[principal].epoch;
        uint64 timestamp = uint64(block.timestamp);
        r.head = keccak256(
            abi.encode(
                id,
                r.sequence,
                previous,
                op,
                kind,
                msg.sender,
                principal,
                grantId,
                epoch,
                timestamp,
                keccak256(payload)
            )
        );
        emit Action(
            id,
            r.sequence,
            previous,
            r.head,
            op,
            kind,
            msg.sender,
            principal,
            grantId,
            epoch,
            timestamp,
            payload
        );
    }
}
