import { test, before } from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import {
  connected,
  accounts,
  send,
  read,
  submission,
  hash,
  ZERO,
} from "../lib/chain.mjs";
import { ledgerAudit, replay, commitment, json } from "../lib/audit.mjs";
const c = connected(),
  fresh = () => "0x" + randomBytes(32).toString("hex");
const evidence = hash("quote"),
  reason = hash("reason");
let initial;
before(async () => {
  initial = await c.publicClient.request({ method: "evm_snapshot" });
});
async function isolated(fn) {
  const s = await c.publicClient.request({ method: "evm_snapshot" });
  try {
    await fn();
  } finally {
    await c.publicClient.request({ method: "evm_revert", params: [s] });
  }
}
async function create(amount = 40000n, previous = ZERO) {
  const id = fresh();
  await send(c, 1, "submit", [
    submission(id, amount, previous, evidence),
    fresh(),
  ]);
  return id;
}
async function act(id, index, stage, approve = true, grant = ZERO, sequence) {
  const r = await read(c, "requests", [id]);
  return send(c, index, "act", [
    id,
    stage,
    approve,
    evidence,
    reason,
    grant,
    sequence ?? r[6],
    fresh(),
  ]);
}
async function state(id) {
  return (await read(c, "requests", [id]))[3];
}
async function fails(promise, code) {
  await assert.rejects(promise, (e) => {
    assert.match(e.message, new RegExp(code));
    return true;
  });
}
async function grant(
  id,
  index,
  delegate,
  stage = 1,
  parent = ZERO,
  cap = 50000n,
  expiry,
  actions = 3,
) {
  const g = fresh();
  const now = (await c.publicClient.getBlock({ blockTag: "latest" })).timestamp;
  const parentGrant =
    parent !== ZERO ? await read(c, "grants", [parent]) : null;
  await send(c, index, "createGrant", [
    g,
    id,
    parent,
    accounts[delegate].account.address,
    stage,
    actions,
    cap,
    expiry ?? (parentGrant ? parentGrant[6] : now + 3600n),
  ]);
  return g;
}
test("low-value workflow completes with separate supplier and buyer claims", () =>
  isolated(async () => {
    const id = await create(10000n);
    await act(id, 2, 1);
    assert.equal(await state(id), 3);
    await act(id, 5, 4);
    await act(id, 6, 5);
    assert.equal(await state(id), 5);
    await act(id, 7, 6);
    assert.equal(await state(id), 6);
    await fails(act(id, 7, 6), "STATE_OR_SEQUENCE");
  }));
test("parallel finance and technical ALL join allows either order; premature order fails", () =>
  isolated(async () => {
    for (const order of [
      [3, 2],
      [2, 3],
    ]) {
      const id = await create();
      await fails(act(id, 3, 2), "DEPENDENCY");
      await act(id, 2, 1);
      await act(id, order[0] === 2 ? 3 : 4, order[0]);
      assert.equal(await state(id), 2);
      await fails(act(id, 5, 4), "DEPENDENCY");
      await act(id, order[1] === 2 ? 3 : 4, order[1]);
      assert.equal(await state(id), 3);
    }
  }));
test("manager and parallel rejection are terminal, buyer dispute is terminal", () =>
  isolated(async () => {
    let id = await create();
    await act(id, 2, 1, false);
    await fails(act(id, 2, 1), "STATE_OR_SEQUENCE");
    id = await create();
    await act(id, 2, 1);
    await act(id, 3, 2, false);
    await fails(act(id, 4, 3), "STATE_OR_SEQUENCE");
    id = await create(100n);
    await act(id, 2, 1);
    await act(id, 5, 4);
    await act(id, 6, 5);
    await act(id, 7, 6, false);
    assert.equal(await state(id), 8);
  }));
test("unassigned actor, empty reason, duplicate IDs and duplicate operations are rejected atomically", () =>
  isolated(async () => {
    const id = await create();
    const before = await read(c, "requests", [id]);
    await fails(act(id, 11, 1), "ACTOR");
    await fails(
      send(c, 2, "act", [
        id,
        1,
        true,
        evidence,
        ZERO,
        ZERO,
        before[6],
        fresh(),
      ]),
      "COMMITMENTS",
    );
    await fails(send(c, 1, "submit", [submission(id), fresh()]), "SUBMISSION");
    assert.deepEqual(await read(c, "requests", [id]), before);
    const op = fresh();
    await send(c, 2, "act", [
      id,
      1,
      true,
      evidence,
      reason,
      ZERO,
      before[6],
      op,
    ]);
    const after = await read(c, "requests", [id]);
    await fails(
      send(c, 3, "act", [id, 2, true, evidence, reason, ZERO, after[6], op]),
      "OPERATION",
    );
    assert.deepEqual(await read(c, "requests", [id]), after);
  }));
test("two-hop delegated approval retains actor and principal; third hop and widening fail", () =>
  isolated(async () => {
    const id = await create(),
      now = (await c.publicClient.getBlock()).timestamp,
      g1 = await grant(id, 2, 8, 1, ZERO, 60000n, now + 7200n),
      g2 = await grant(id, 8, 9, 1, g1, 50000n, now + 3600n, 1);
    await fails(grant(id, 9, 4, 1, g2), "ATTENUATION");
    await fails(grant(id, 8, 9, 1, g1, 70000n), "ATTENUATION");
    await fails(grant(id, 8, 9, 1, g1, 50000n, now + 9000n), "ATTENUATION");
    await fails(grant(id, 8, 9, 2, g1), "ATTENUATION");
    await fails(grant(id, 8, 2, 1, g1), "ATTENUATION");
    await fails(act(id, 9, 1, false, g2), "AUTHORITY");
    await act(id, 9, 1, true, g2);
    const result = await ledgerAudit(c);
    assert.equal(result.ok, true, json(result.errors));
    const action = result.requests.find((r) => r.id === id).actions[1];
    assert.equal(
      action.actor.toLowerCase(),
      accounts[9].account.address.toLowerCase(),
    );
    assert.equal(
      action.principal.toLowerCase(),
      accounts[2].account.address.toLowerCase(),
    );
  }));
test("parent revocation invalidates descendants, historical decisions remain valid", () =>
  isolated(async () => {
    const id = await create(),
      g1 = await grant(id, 2, 8),
      g2 = await grant(id, 8, 9, 1, g1);
    await send(c, 2, "revokeGrant", [g1]);
    assert.equal(await read(c, "liveGrant", [g2]), false);
    await fails(act(id, 9, 1, true, g2), "AUTHORITY");
    const next = await create(),
      g = await grant(next, 2, 8);
    await act(next, 8, 1, true, g);
    await send(c, 2, "revokeGrant", [g]);
    const audit = await ledgerAudit(c);
    assert.equal(audit.ok, true, json(audit.errors));
  }));
test("expiry, requester delegation, wrong organization, narrowed action set and cap are enforced", () =>
  isolated(async () => {
    const id = await create(),
      now = (await c.publicClient.getBlock()).timestamp;
    await fails(grant(id, 2, 1), "GRANT_CONFLICT");
    await fails(grant(id, 2, 6), "GRANT");
    await fails(grant(id, 2, 8, 1, ZERO, 100n), "GRANT");
    const g = await grant(id, 2, 8, 1, ZERO, 50000n, now + 10n, 1);
    await fails(act(id, 8, 1, false, g), "AUTHORITY");
    await c.publicClient.request({ method: "evm_increaseTime", params: [11] });
    await c.publicClient.request({ method: "evm_mine" });
    await fails(act(id, 8, 1, true, g), "AUTHORITY");
  }));
test("separation of duties checks actor and effective principal across delegations", () =>
  isolated(async () => {
    const id = await create();
    const g = await grant(id, 2, 3);
    await act(id, 3, 1, true, g);
    await fails(act(id, 3, 2), "SEPARATION_OF_DUTIES");
    const id2 = await create(),
      m = await grant(id2, 2, 8),
      f = await grant(id2, 3, 8, 2);
    await act(id2, 8, 1, true, m);
    await fails(act(id2, 8, 2, true, f), "SEPARATION_OF_DUTIES");
  }));
test("membership epoch removal/re-addition never revives principal grants", () =>
  isolated(async () => {
    const id = await create(),
      g = await grant(id, 2, 8),
      person = hash("person:Manager");
    await send(c, 0, "enroll", [accounts[2].account.address, 0n, 1, person]);
    await send(c, 0, "enroll", [accounts[2].account.address, 2n, 1, person]);
    assert.equal(await read(c, "liveGrant", [g]), false);
    await fails(act(id, 8, 1, true, g), "AUTHORITY");
    await act(id, 2, 1);
  }));
test("frozen policy versions and replacement evidence require fresh approvals", () =>
  isolated(async () => {
    const id = await create(20000n);
    await send(c, 0, "publishPolicy", [2, 10000n, 3]);
    const next = await create(20000n, id);
    await act(id, 2, 1);
    assert.equal(await state(id), 3);
    assert.equal(await state(next), 1);
    await act(next, 2, 1);
    assert.equal(await state(next), 2);
    await fails(send(c, 0, "publishPolicy", [1, 5000n, 0]), "POLICY");
    const a = await ledgerAudit(c);
    assert.equal(a.ok, true, json(a.errors));
  }));
test("stale parallel actions must refresh sequence; repeat task cannot overwrite approval", () =>
  isolated(async () => {
    const id = await create();
    await act(id, 2, 1);
    const sequence = (await read(c, "requests", [id]))[6];
    await act(id, 3, 2, true, ZERO, sequence);
    await fails(act(id, 4, 3, true, ZERO, sequence), "STATE_OR_SEQUENCE");
    await fails(act(id, 3, 2), "DEPENDENCY");
    await act(id, 4, 3);
    assert.equal(await state(id), 3);
  }));
test("projection deletion, reordering and modification are detected, graph has causal and authority edges", () =>
  isolated(async () => {
    const id = await create(),
      g = await grant(id, 2, 8);
    await act(id, 8, 1, true, g);
    await act(id, 3, 2);
    await act(id, 4, 3);
    await act(id, 5, 4);
    const a = await ledgerAudit(c);
    assert.equal(a.ok, true, json(a.errors));
    assert(a.graph.edges.some((e) => e.type === "authorizedBy"));
    assert(a.graph.edges.some((e) => e.type === "dependsOn"));
    const filtered = a.events.filter(
      (e) =>
        !(
          e.eventName === "Action" &&
          e.args.requestId === id &&
          e.args.sequence === 2n
        ),
    );
    assert.equal(replay(filtered).ok, false);
    const reordered = structuredClone(a.events),
      positions = reordered.flatMap((e, i) =>
        e.eventName === "Action" && e.args.requestId === id ? [i] : [],
      );
    [reordered[positions[1]], reordered[positions[2]]] = [
      reordered[positions[2]],
      reordered[positions[1]],
    ];
    assert.equal(replay(reordered).ok, false);
    const changed = structuredClone(a.events);
    changed.find(
      (e) => e.eventName === "Action" && e.args.requestId === id,
    ).args.head = ZERO;
    assert.equal(replay(changed).ok, false);
  }));
test("chain reset/deployment mismatch is rejected", async () => {
  await assert.rejects(
    ledgerAudit({ ...c, d: { ...c.d, runId: ZERO } }),
    /CHAIN_RESET/,
  );
});
test("exact-byte salted commitment distinguishes changed content and salt", () => {
  const salt = "ab".repeat(32),
    a = commitment(salt, Buffer.from("quote\r\n"));
  assert.notEqual(a, commitment(salt, Buffer.from("quote\n")));
  assert.notEqual(a, commitment("cd".repeat(32), Buffer.from("quote\r\n")));
});
