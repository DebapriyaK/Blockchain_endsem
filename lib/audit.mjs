import {
  decodeEventLog,
  decodeAbiParameters,
  encodeAbiParameters,
  parseAbiParameters,
  keccak256,
} from "viem";
import { createHash } from "node:crypto";
import { ZERO } from "./chain.mjs";
export const submissionType = parseAbiParameters(
  "(bytes32 id,uint128 amount,bytes32 evidence,bytes32 previousVersion,address manager,address finance,address technical,address procurement,address supplier,address buyer),uint32 policy,uint8 required",
);
const decisionType = parseAbiParameters(
  "bool approve,bytes32 evidence,bytes32 reason,uint8 state,uint8 approved",
);
const hashType = parseAbiParameters(
  "bytes32,uint64,bytes32,bytes32,uint8,address,address,bytes32,uint64,uint64,bytes32",
);
export const commitment = (salt, bytes) =>
  "0x" +
  createHash("sha256")
    .update(Buffer.from(salt.replace(/^0x/, ""), "hex"))
    .update(bytes)
    .digest("hex");
const key = (x) => x.toLowerCase();
export function replay(events) {
  const members = new Map(),
    policies = new Map(),
    grants = new Map(),
    requests = new Map(),
    operations = new Set(),
    errors = [];
  const nodes = new Map(),
    edges = [];
  const node = (id, type, label, data = {}) => {
    if (!nodes.has(id)) nodes.set(id, { id, type, label, ...data });
    return id;
  };
  const edge = (source, target, type) => edges.push({ source, target, type });
  const must = (condition, message) => {
    if (!condition) throw Error(message);
  };
  const role = (who, stage, org) => {
    const m = members.get(key(who));
    return m && m.org === org && (m.roles & (1n << BigInt(stage))) !== 0n;
  };
  const authority = (id, time) => {
    const first = grants.get(id);
    if (!first) return false;
    let g = first;
    for (let depth = 0; depth < 2; depth++) {
      const root = members.get(key(g.principal)),
        leaf = members.get(key(g.delegate)),
        issuer = members.get(key(g.issuer));
      if (
        g.revoked ||
        time >= g.expiry ||
        root?.epoch !== g.epoch ||
        !role(g.principal, g.stage, g.stage === 5 ? 2 : 1) ||
        !leaf?.roles ||
        leaf.org !== root.org ||
        !issuer?.roles ||
        issuer.org !== root.org
      )
        return false;
      if (g.parent === ZERO) return true;
      g = grants.get(g.parent);
      if (!g) return false;
    }
    return false;
  };
  for (const event of events) {
    try {
      const a = event.args;
      if (event.eventName === "MemberChanged") {
        members.set(key(a.account), a);
        node("actor:" + key(a.account), "agent", a.account, {
          person: a.person,
        });
        continue;
      }
      if (event.eventName === "PolicyPublished") {
        must(!policies.has(a.version), "duplicate policy");
        policies.set(a.version, a);
        node("policy:" + a.version, "policy", `Policy V${a.version}`, {
          threshold: String(a.threshold),
          extraReviews: a.extraReviews,
        });
        continue;
      }
      if (event.eventName === "GrantChanged") {
        grants.set(a.id, a);
        node("grant:" + a.id, "authority", `Delegation (${a.depth} hop)`, a);
        nodes.get("grant:" + a.id).revoked = a.revoked;
        edge("grant:" + a.id, "actor:" + key(a.principal), "principal");
        edge("grant:" + a.id, "actor:" + key(a.delegate), "delegate");
        if (a.parent !== ZERO)
          edge("grant:" + a.id, "grant:" + a.parent, "derivedFrom");
        continue;
      }
      if (event.eventName !== "Action") continue;
      must(!operations.has(a.operation), "duplicate operation");
      operations.add(a.operation);
      const old = requests.get(a.requestId);
      must(
        a.sequence === (old?.sequence ?? 0n) + 1n,
        "sequence gap or reordered projection",
      );
      must(a.previous === (old?.head ?? ZERO), "previous action hash mismatch");
      const calculated = keccak256(
        encodeAbiParameters(hashType, [
          a.requestId,
          a.sequence,
          a.previous,
          a.operation,
          a.kind,
          a.actor,
          a.principal,
          a.grant,
          a.epoch,
          a.timestamp,
          keccak256(a.payload),
        ]),
      );
      must(calculated === a.head, "action hash mismatch");
      const principalMember = members.get(key(a.principal));
      must(
        principalMember?.epoch === a.epoch,
        "historical role epoch mismatch",
      );
      let r, evidence, reason, approve;
      if (a.kind === 0) {
        must(!old, "duplicate request");
        const [s, version, required] = decodeAbiParameters(
          submissionType,
          a.payload,
        );
        const p = policies.get(version);
        must(p, "unknown policy");
        must(s.id === a.requestId, "request identity mismatch");
        must(
          a.actor.toLowerCase() === a.principal.toLowerCase() &&
            role(a.actor, 0, 1),
          "invalid submitter",
        );
        must(s.amount > 0n && s.evidence !== ZERO, "invalid submission");
        must(
          required === (s.amount > p.threshold ? p.extraReviews : 0),
          "conditional policy mismatch",
        );
        must(
          [
            ["manager", 1, 1],
            ["finance", 2, 1],
            ["technical", 3, 1],
            ["procurement", 4, 1],
            ["supplier", 5, 2],
            ["buyer", 6, 1],
          ].every(([field, stage, org]) => role(s[field], stage, org)),
          "ineligible assignment",
        );
        must(
          ![s.manager, s.finance, s.technical].some(
            (v) => key(v) === key(a.actor),
          ) && key(s.manager) !== key(s.finance),
          "assignment conflict",
        );
        if (s.previousVersion !== ZERO)
          must(
            key(requests.get(s.previousVersion)?.requester ?? "") ===
              key(a.actor),
            "invalid previous version",
          );
        r = {
          ...s,
          requester: a.actor,
          policy: version,
          required,
          state: 1,
          approved: 0,
          actions: [],
        };
        evidence = s.evidence;
        node("request:" + s.id, "entity", `Request ${s.id.slice(2, 10)}`, {
          amount: String(s.amount),
        });
        if (s.previousVersion !== ZERO)
          edge("request:" + s.id, "request:" + s.previousVersion, "revisionOf");
      } else {
        must(old && old.state < 6, "terminal or missing request");
        r = old;
        [approve, evidence, reason] = decodeAbiParameters(
          decisionType,
          a.payload,
        );
        const [, , , newState, newApproved] = decodeAbiParameters(
          decisionType,
          a.payload,
        );
        const assigned = [
          r.requester,
          r.manager,
          r.finance,
          r.technical,
          r.procurement,
          r.supplier,
          r.buyer,
        ][a.kind];
        must(
          assigned &&
            key(assigned) === key(a.principal) &&
            role(a.principal, a.kind, a.kind === 5 ? 2 : 1),
          "wrong principal/role",
        );
        if (a.grant === ZERO)
          must(
            key(a.actor) === key(a.principal),
            "unsigned principal authority",
          );
        else {
          const g = grants.get(a.grant);
          must(
            authority(a.grant, a.timestamp) &&
              key(g.delegate) === key(a.actor) &&
              g.requestId === a.requestId &&
              g.stage === a.kind &&
              key(g.principal) === key(a.principal) &&
              r.amount <= g.cap &&
              (g.actions & (approve ? 1 : 2)) !== 0,
            "invalid historical delegation",
          );
        }
        must(
          evidence !== ZERO && reason !== ZERO,
          "empty decision commitments",
        );
        if (a.kind <= 3)
          must(
            key(a.actor) !== key(r.requester) &&
              key(a.principal) !== key(r.requester),
            "self approval",
          );
        if (a.kind === 2)
          must(
            ![r.managerActor, r.managerPrincipal].some(
              (w) => key(w) === key(a.actor) || key(w) === key(a.principal),
            ),
            "separation of duties",
          );
        let expected = r.state,
          mask = r.approved;
        if (a.kind === 1) {
          must(r.state === 1, "manager dependency");
          expected = approve ? (r.required ? 2 : 3) : 7;
          r.managerActor = a.actor;
          r.managerPrincipal = a.principal;
        } else if (a.kind === 2 || a.kind === 3) {
          const bit = a.kind === 2 ? 1 : 2;
          must(
            r.state === 2 && (r.required & bit) !== 0 && (mask & bit) === 0,
            "parallel dependency",
          );
          if (!approve) expected = 7;
          else {
            mask |= bit;
            if (mask === r.required) expected = 3;
          }
        } else if (a.kind === 4) {
          must(r.state === 3 && approve, "order dependency");
          expected = 4;
        } else if (a.kind === 5) {
          must(r.state === 4 && approve, "fulfillment dependency");
          expected = 5;
        } else if (a.kind === 6) {
          must(r.state === 5, "acceptance dependency");
          expected = approve ? 6 : 8;
        } else must(false, "unknown task");
        must(
          newState === expected && newApproved === mask,
          "transition result mismatch",
        );
        r.state = expected;
        r.approved = mask;
      }
      r.sequence = a.sequence;
      r.head = a.head;
      requests.set(a.requestId, r);
      const actionId = `action:${a.requestId}:${a.sequence}`;
      node(
        actionId,
        "activity",
        [
          "Submitted",
          "Manager review",
          "Finance review",
          "Technical review",
          "Order issued",
          "Supplier fulfillment",
          "Buyer acceptance",
        ][a.kind],
        {
          ...a,
          approve,
          evidence,
          reason,
          blockNumber: event.blockNumber,
          transactionHash: event.transactionHash,
        },
      );
      edge(actionId, "actor:" + key(a.actor), "actedBy");
      edge(actionId, "actor:" + key(a.principal), "effectivePrincipal");
      edge(actionId, "request:" + a.requestId, "actsOn");
      edge(actionId, "policy:" + r.policy, "underPolicy");
      node(
        "evidence:" + evidence,
        "entity",
        "Evidence " + evidence.slice(2, 10),
      );
      edge(actionId, "evidence:" + evidence, "supportedBy");
      if (reason) {
        node("evidence:" + reason, "entity", "Recorded reason");
        edge(actionId, "evidence:" + reason, "statedReason");
      }
      if (a.grant !== ZERO) edge(actionId, "grant:" + a.grant, "authorizedBy");
      if (a.sequence > 1n)
        edge(actionId, `action:${a.requestId}:${a.sequence - 1n}`, "previous");
      const requiredKinds =
        a.kind === 4
          ? [1, ...(r.required & 1 ? [2] : []), ...(r.required & 2 ? [3] : [])]
          : a.kind === 2 || a.kind === 3
            ? [1]
            : a.kind === 5
              ? [4]
              : a.kind === 6
                ? [5]
                : [];
      for (const kind of requiredKinds) {
        const predecessor = r.actions.find((x) => x.kind === kind);
        if (predecessor) edge(actionId, predecessor.id, "dependsOn");
      }
      r.actions.push({
        id: actionId,
        kind: a.kind,
        actor: a.actor,
        principal: a.principal,
        evidence,
        reason,
        approve,
        sequence: a.sequence,
        transactionHash: event.transactionHash,
        timestamp: a.timestamp,
        grant: a.grant,
        epoch: a.epoch,
      });
    } catch (error) {
      errors.push({
        event: event.eventName,
        transactionHash: event.transactionHash,
        error: error.message,
      });
      break;
    }
  }
  return {
    ok: errors.length === 0,
    errors,
    requests: [...requests.values()],
    members: [...members.values()],
    policies: [...policies.values()],
    grants: [...grants.values()],
    graph: { nodes: [...nodes.values()], edges },
  };
}
export async function getOrderedLogs(
  publicClient,
  { address, fromBlock, toBlock, chunkSize = 5000n },
) {
  if (chunkSize < 1n) throw Error("Log page size must be positive");
  const fetchRange = async (start, end) => {
    try {
      return await publicClient.getLogs({
        address,
        fromBlock: start,
        toBlock: end,
      });
    } catch (error) {
      if (error.code !== -32005 || start === end) throw error;
      const middle = (start + end) / 2n;
      return [
        ...(await fetchRange(start, middle)),
        ...(await fetchRange(middle + 1n, end)),
      ];
    }
  };
  const logs = [];
  for (let start = fromBlock; start <= toBlock; start += chunkSize) {
    const end = start + chunkSize - 1n;
    logs.push(...(await fetchRange(start, end < toBlock ? end : toBlock)));
  }
  return logs.sort((a, b) =>
    a.blockNumber < b.blockNumber
      ? -1
      : a.blockNumber > b.blockNumber
        ? 1
        : Number(a.logIndex) - Number(b.logIndex),
  );
}

export async function ledgerAudit(c, atBlock) {
  const { publicClient: p, d, abi } = c;
  const genesis = await p.getBlock({ blockNumber: 0n });
  if (genesis.hash !== d.genesisHash)
    throw Error("CHAIN_RESET: genesis mismatch");
  const run = await p.readContract({
    address: d.address,
    abi,
    functionName: "runId",
  });
  if (run !== d.runId) throw Error("CHAIN_RESET: deployment run mismatch");
  const blockNumber = atBlock ?? (await p.getBlockNumber({ cacheTime: 0 }));
  const checkpoint = await p.getBlock({ blockNumber });
  const logs = await getOrderedLogs(p, {
    address: d.address,
    fromBlock: BigInt(d.startBlock),
    toBlock: blockNumber,
  });
  const events = [];
  for (const log of logs) {
    if (log.removed) throw Error("Removed event");
    const event = decodeEventLog({
      abi,
      data: log.data,
      topics: log.topics,
      strict: true,
    });
    events.push({
      ...event,
      blockNumber: log.blockNumber,
      transactionHash: log.transactionHash,
      logIndex: log.logIndex,
    });
  }
  const result = replay(events);
  for (const r of result.requests) {
    const state = await p.readContract({
      address: d.address,
      abi,
      functionName: "requests",
      args: [r.id],
      blockNumber,
    });
    if (state[7] !== r.head || state[6] !== r.sequence || state[3] !== r.state)
      result.errors.push({
        error: "Ledger state differs from replay",
        requestId: r.id,
      });
  }
  result.ok = result.errors.length === 0;
  return {
    ...result,
    events,
    checkpoint: {
      blockNumber,
      blockHash: checkpoint.hash,
      runId: run,
      address: d.address,
      genesisHash: d.genesisHash,
    },
    trust:
      "Read from configured RPC. Use an independently operated reader to remove reliance on the application operator.",
  };
}
export const json = (value) =>
  JSON.stringify(value, (_, v) => (typeof v === "bigint" ? v.toString() : v));
