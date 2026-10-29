import { test } from "node:test";
import assert from "node:assert/strict";
import {
  connected,
  accounts,
  send,
  read,
  submission,
  hash,
  ZERO,
} from "../lib/chain.mjs";
const c = connected();
test("enrollment preserves one-wallet person identity and administrator control", async () => {
  await assert.rejects(
    send(c, 1, "enroll", [
      accounts[11].account.address,
      1n,
      1,
      hash("person:New"),
    ]),
    /ADMIN/,
  );
  await assert.rejects(
    send(c, 0, "enroll", [
      accounts[11].account.address,
      1n,
      1,
      hash("person:Requester"),
    ]),
    /PERSON_ALREADY_ENROLLED/,
  );
  await assert.rejects(
    send(c, 0, "enroll", [
      accounts[1].account.address,
      1n,
      1,
      hash("person:Different"),
    ]),
    /IDENTITY_IMMUTABLE/,
  );
  const s = submission(hash("self-assign:" + Date.now()));
  s.manager = accounts[1].account.address;
  await assert.rejects(
    send(c, 1, "submit", [s, hash("self-op:" + Date.now())]),
    /ASSIGNMENT/,
  );
});
test("an intermediate delegate changing organization invalidates descendant use", async () => {
  const snapshot = await c.publicClient.request({ method: "evm_snapshot" });
  try {
    const id = hash("ancestor-org:" + Date.now()),
      parent = hash("parent:" + id),
      child = hash("child:" + id),
      now = (await c.publicClient.getBlock({ blockTag: "latest" })).timestamp;
    await send(c, 1, "submit", [submission(id), hash("submit:" + id)]);
    await send(c, 2, "createGrant", [
      parent,
      id,
      ZERO,
      accounts[8].account.address,
      1,
      3,
      50000n,
      now + 3600n,
    ]);
    await send(c, 8, "createGrant", [
      child,
      id,
      parent,
      accounts[9].account.address,
      1,
      1,
      40000n,
      now + 3500n,
    ]);
    assert.equal(await read(c, "liveGrant", [child]), true);
    await send(c, 0, "enroll", [
      accounts[8].account.address,
      1n,
      2,
      hash("person:Delegate"),
    ]);
    assert.equal(await read(c, "liveGrant", [child]), false);
  } finally {
    await c.publicClient.request({ method: "evm_revert", params: [snapshot] });
  }
});
