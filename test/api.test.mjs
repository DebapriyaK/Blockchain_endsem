import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { writeFileSync, renameSync } from "node:fs";
import {
  connected,
  accounts,
  hash,
  ZERO,
  send,
  submission,
} from "../lib/chain.mjs";
import { openStore } from "../server/store.mjs";
import { createApp } from "../server/app.mjs";
const c = connected(),
  store = openStore(".runtime/api-test-" + Date.now()),
  origin = "http://127.0.0.1:5173";
let server, url, snapshot;
before(async () => {
  snapshot = await c.publicClient.request({ method: "evm_snapshot" });
  server = createApp(c, store, { origin }).listen(0, "127.0.0.1");
  await new Promise((r) => server.once("listening", r));
  url = "http://127.0.0.1:" + server.address().port;
});
after(async () => {
  await new Promise((r) => server.close(r));
  store.close();
  await c.publicClient.request({ method: "evm_revert", params: [snapshot] });
});
const req = (path, body, cookie, extra = {}) =>
  fetch(url + "/api" + path, {
    method: body ? "POST" : "GET",
    headers: {
      "Content-Type": "application/json",
      Origin: origin,
      ...(cookie ? { Cookie: cookie } : {}),
      ...extra,
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
async function login(index) {
  const address = accounts[index].account.address;
  const challenge = await (await req("/auth/challenge", { address })).json();
  const signature = await accounts[index].account.signMessage({
    message: challenge.message,
  });
  const response = await req("/auth/verify", {
    nonce: challenge.nonce,
    signature,
  });
  assert.equal(response.status, 200);
  return {
    cookie: response.headers.get("set-cookie").split(";")[0],
    challenge,
    signature,
  };
}
test("wallet challenge is origin-bound, one-use, signed and expiry checked", async () => {
  let r = await req(
    "/auth/challenge",
    { address: accounts[1].account.address },
    null,
    { Origin: "https://attacker.invalid" },
  );
  assert.equal(r.status, 403);
  const { cookie, challenge, signature } = await login(1);
  r = await req("/auth/verify", { nonce: challenge.nonce, signature });
  assert.equal(r.status, 401);
  assert.equal((await req("/state", null, cookie)).status, 200);
  assert.equal((await req("/state")).status, 401);
  const ch = await (
    await req("/auth/challenge", { address: accounts[1].account.address })
  ).json();
  const wrong = await accounts[2].account.signMessage({ message: ch.message });
  assert.equal(
    (await req("/auth/verify", { nonce: ch.nonce, signature: wrong })).status,
    401,
  );
  store.db
    .prepare("UPDATE challenges SET expires=0 WHERE nonce=?")
    .run(ch.nonce);
  assert.equal(
    (await req("/auth/verify", { nonce: ch.nonce, signature: wrong })).status,
    401,
  );
  assert.equal(
    (await req("/auth/challenge", { address: accounts[11].account.address }))
      .status,
    403,
  );
});
test("private evidence ACL, verified download, changed and missing bytes, auditor export", async () => {
  const one = await login(1),
    other = await login(8),
    auditor = await login(10),
    id = "0x" + randomBytes(32).toString("hex");
  const r = await req(
    "/evidence",
    {
      requestId: id,
      name: "quote.txt",
      content: Buffer.from("original quotation").toString("base64"),
      mime: "text/plain",
    },
    one.cookie,
  );
  assert.equal(r.status, 201);
  const e = await r.json();
  assert.equal(
    (await req("/evidence/" + e.commitment, null, other.cookie)).status,
    403,
  );
  assert.equal(
    (await req("/evidence/" + e.commitment, null, one.cookie)).status,
    200,
  );
  await send(c, 1, "submit", [
    submission(id, 40000n, ZERO, e.commitment),
    hash("api-submit:" + id),
  ]);
  const manager = await login(2);
  assert.equal(
    (await req("/evidence/" + e.commitment, null, manager.cookie)).status,
    200,
  );
  assert.equal((await req("/export/" + id, null, one.cookie)).status, 403);
  assert.equal((await req("/export/" + id, null, auditor.cookie)).status, 200);
  const row = store.getEvidence(e.commitment);
  writeFileSync(row.path, "tampered");
  assert.equal(store.verifyEvidence(e.commitment).status, "mismatched");
  assert.equal(
    (await req("/evidence/" + e.commitment, null, one.cookie)).status,
    409,
  );
  renameSync(row.path, row.path + ".missing");
  assert.equal(store.verifyEvidence(e.commitment).status, "unavailable");
  const audit = await (await req("/audit/" + id, null, auditor.cookie)).json();
  assert.equal(audit.evidence[0].status, "unavailable");
  assert.equal(audit.ok, true);
  assert.equal((await req("/audit/" + id, null, other.cookie)).status, 403);
});
test("revoking delegated authority removes future private-document access", async () => {
  const requester = await login(1),
    delegate = await login(8),
    id = hash("private-grant:" + Date.now());
  const upload = await req(
    "/evidence",
    {
      requestId: id,
      name: "private.txt",
      content: Buffer.from("quotation").toString("base64"),
    },
    requester.cookie,
  );
  const evidence = await upload.json();
  await send(c, 1, "submit", [
    submission(id, 40000n, ZERO, evidence.commitment),
    hash("private-submit:" + id),
  ]);
  const grant = hash("private-authority:" + id),
    now = (await c.publicClient.getBlock({ blockTag: "latest" })).timestamp;
  await send(c, 2, "createGrant", [
    grant,
    id,
    ZERO,
    accounts[8].account.address,
    1,
    3,
    50000n,
    now + 3600n,
  ]);
  assert.equal(
    (await req("/evidence/" + evidence.commitment, null, delegate.cookie))
      .status,
    200,
  );
  await send(c, 2, "revokeGrant", [grant]);
  assert.equal(
    (await req("/evidence/" + evidence.commitment, null, delegate.cookie))
      .status,
    403,
  );
  assert.equal((await req("/audit/" + id, null, delegate.cookie)).status, 403);
});

const privacySessions = new Map();
const privacyLogin = async (index) => {
  if (!privacySessions.has(index))
    privacySessions.set(index, await login(index));
  return privacySessions.get(index);
};

test("decision notes stay private across downloads, participant views and reused commitments", async () => {
  const requester = await privacyLogin(1),
    manager = await privacyLogin(2),
    finance = await privacyLogin(3),
    auditor = await privacyLogin(10),
    administrator = await privacyLogin(0);
  const id = hash("private-notes:" + Date.now());
  const upload = async (name, text, cookie, purpose) => {
    const response = await req(
      "/evidence",
      {
        requestId: id,
        name,
        content: Buffer.from(text).toString("base64"),
        purpose,
      },
      cookie,
    );
    assert.equal(response.status, 201);
    return response.json();
  };
  const quotation = await upload(
    "quotation.txt",
    "Three monitors",
    requester.cookie,
  );
  await send(c, 1, "submit", [
    submission(id, 40000n, ZERO, quotation.commitment),
    hash("private-notes-submit:" + id),
  ]);
  const staged = await upload(
    "internal-memo.txt",
    "Private staged manager draft",
    manager.cookie,
    "reason",
  );
  assert.equal(
    (await req("/evidence/" + staged.commitment, null, requester.cookie))
      .status,
    403,
  );
  const note = await upload(
    "approval-explanation.txt",
    "Private manager justification",
    manager.cookie,
  );
  await send(c, 2, "act", [
    id,
    1,
    true,
    quotation.commitment,
    note.commitment,
    ZERO,
    1n,
    hash("private-notes-manager:" + id),
  ]);
  for (const cookie of [requester.cookie, finance.cookie]) {
    assert.equal(
      (await req("/evidence/" + note.commitment, null, cookie)).status,
      403,
    );
    const audit = await (await req("/audit/" + id, null, cookie)).json();
    assert.equal(audit.graph, undefined);
    assert.equal(audit.request, undefined);
    assert.deepEqual(
      audit.evidence.map((e) => e.commitment),
      [quotation.commitment],
    );
    const state = await (await req("/state", null, cookie)).json();
    assert.equal(
      state.requests.find((r) => r.id === id).actions[1].reason,
      undefined,
    );
    assert.equal(
      (await req("/evidence/" + quotation.commitment, null, cookie)).status,
      200,
    );
  }
  for (const cookie of [manager.cookie, auditor.cookie]) {
    assert.equal(
      (await req("/evidence/" + note.commitment, null, cookie)).status,
      200,
    );
    const audit = await (await req("/audit/" + id, null, cookie)).json();
    assert.ok(audit.evidence.some((e) => e.commitment === note.commitment));
    assert.equal(Boolean(audit.graph), cookie === auditor.cookie);
  }
  assert.equal(
    (await req("/evidence/" + note.commitment, null, administrator.cookie))
      .status,
    403,
  );
  assert.equal(
    (await req("/audit/" + id, null, administrator.cookie)).status,
    403,
  );
  assert.equal(
    (await req("/export/" + id, null, administrator.cookie)).status,
    403,
  );
  // A private reason cannot be made public by reusing its digest as a quotation.
  const second = hash("reused-private-note:" + id);
  await send(c, 1, "submit", [
    submission(second, 40000n, ZERO, note.commitment),
    hash("reuse-submit:" + id),
  ]);
  assert.equal(
    (await req("/evidence/" + note.commitment, null, requester.cookie)).status,
    403,
  );
  const reused = await (
    await req("/audit/" + second, null, requester.cookie)
  ).json();
  assert.deepEqual(reused.evidence, []);
});

test("legacy named decision notes are private even before commitment", async () => {
  const requester = await privacyLogin(1),
    manager = await privacyLogin(2),
    id = hash("legacy-notes:" + Date.now());
  await send(c, 1, "submit", [
    submission(id),
    hash("legacy-note-submit:" + id),
  ]);
  const legacy = store.saveEvidence({
    owner: accounts[2].account.address,
    requestId: id,
    name: "decision-reason.txt",
    mime: "text/plain",
    bytes: Buffer.from("Existing retained note"),
  });
  assert.equal(
    (await req("/evidence/" + legacy.commitment, null, requester.cookie))
      .status,
    403,
  );
  assert.equal(
    (await req("/evidence/" + legacy.commitment, null, manager.cookie)).status,
    200,
  );
});

test("demo transaction logs contain only the signed actor's ledger metadata and are disabled outside local demo", async () => {
  const requester = await privacyLogin(1),
    manager = await privacyLogin(2),
    finance = await privacyLogin(3);
  const id = hash("demo-transaction-log:" + Date.now());
  await send(c, 1, "submit", [submission(id), hash("demo-log-submit:" + id)]);
  const text = "Private Manager explanation for demo-log regression";
  const upload = await req(
    "/evidence",
    {
      requestId: id,
      name: "decision-reason.txt",
      content: Buffer.from(text).toString("base64"),
      purpose: "reason",
    },
    manager.cookie,
  );
  const reason = await upload.json();
  await send(c, 2, "act", [
    id,
    1,
    true,
    hash("demo-log-quotation"),
    reason.commitment,
    ZERO,
    1n,
    hash("demo-log-manager:" + id),
  ]);
  const managerAudit = await (
    await req("/audit/" + id, null, manager.cookie)
  ).json();
  assert.equal(managerAudit.graph, undefined);
  assert.equal(managerAudit.demoTransactions.length, 1);
  const record = managerAudit.demoTransactions[0];
  assert.equal(record.stage, "Manager review");
  assert.equal(record.sequence, "2");
  assert.equal(
    record.signer.toLowerCase(),
    accounts[2].account.address.toLowerCase(),
  );
  assert.equal(record.evidenceCommitment, hash("demo-log-quotation"));
  assert.equal(record.reasonCommitment, reason.commitment);
  assert.equal(record.policyVersion, 1);
  assert.ok(
    record.blockNumber &&
      record.transactionHash &&
      record.actionHash &&
      record.previousActionHash,
  );
  const serialized = JSON.stringify(managerAudit.demoTransactions);
  assert.ok(!serialized.includes(text));
  assert.ok(!serialized.includes(store.getEvidence(reason.commitment).salt));
  const requesterAudit = await (
    await req("/audit/" + id, null, requester.cookie)
  ).json();
  assert.equal(requesterAudit.demoTransactions.length, 1);
  assert.equal(requesterAudit.demoTransactions[0].stage, "Submitted");
  assert.ok(
    !JSON.stringify(requesterAudit.demoTransactions).includes(
      reason.commitment,
    ),
  );
  const financeAudit = await (
    await req("/audit/" + id, null, finance.cookie)
  ).json();
  assert.deepEqual(financeAudit.demoTransactions, []);
  const otherServer = createApp(c, store, {
    origin: "https://example.invalid",
  }).listen(0, "127.0.0.1");
  await new Promise((resolve) => otherServer.once("listening", resolve));
  try {
    const response = await fetch(
      `http://127.0.0.1:${otherServer.address().port}/api/audit/${id}`,
      { headers: { Cookie: manager.cookie } },
    );
    assert.equal(response.status, 200);
    assert.equal((await response.json()).demoTransactions, undefined);
  } finally {
    await new Promise((resolve) => otherServer.close(resolve));
  }
});

test("decision options follow the signed actor, dependencies and live delegated authority", async () => {
  const requester = await privacyLogin(1),
    manager = await privacyLogin(2),
    finance = await privacyLogin(3),
    technical = await privacyLogin(4),
    delegate = await privacyLogin(8);
  const id = hash("decision-options:" + Date.now());
  await send(c, 1, "submit", [submission(id), hash("options-submit:" + id)]);
  const options = async (cookie) =>
    (await (await req("/state", null, cookie)).json()).requests.find(
      (r) => r.id === id,
    ).availableActions;
  assert.deepEqual(await options(requester.cookie), []);
  assert.deepEqual(await options(finance.cookie), []);
  assert.deepEqual(await options(manager.cookie), [
    { stage: 1, grant: ZERO, outcomes: ["approve", "reject"] },
  ]);
  const grant = hash("options-grant:" + id),
    now = (await c.publicClient.getBlock()).timestamp;
  await send(c, 2, "createGrant", [
    grant,
    id,
    ZERO,
    accounts[8].account.address,
    1,
    1,
    50000n,
    now + 3600n,
  ]);
  assert.deepEqual(await options(delegate.cookie), [
    { stage: 1, grant, outcomes: ["approve"] },
  ]);
  await send(c, 2, "revokeGrant", [grant]);
  assert.deepEqual(
    (await (await req("/state", null, delegate.cookie)).json()).requests.some(
      (r) => r.id === id,
    ),
    false,
  );
  const expiring = hash("options-expiring:" + id);
  await send(c, 2, "createGrant", [
    expiring,
    id,
    ZERO,
    accounts[8].account.address,
    1,
    1,
    50000n,
    now + 10n,
  ]);
  assert.deepEqual(await options(delegate.cookie), [
    { stage: 1, grant: expiring, outcomes: ["approve"] },
  ]);
  await c.publicClient.request({ method: "evm_increaseTime", params: [11] });
  await c.publicClient.request({ method: "evm_mine" });
  assert.equal(
    (await (await req("/state", null, delegate.cookie)).json()).requests.some(
      (r) => r.id === id,
    ),
    false,
  );
  await send(c, 2, "act", [
    id,
    1,
    true,
    hash("options-quote"),
    hash("options-manager-reason"),
    ZERO,
    1n,
    hash("options-manager:" + id),
  ]);
  assert.deepEqual(await options(manager.cookie), []);
  assert.deepEqual(await options(finance.cookie), [
    { stage: 2, grant: ZERO, outcomes: ["approve", "reject"] },
  ]);
  assert.deepEqual(await options(technical.cookie), [
    { stage: 3, grant: ZERO, outcomes: ["approve", "reject"] },
  ]);
  await send(c, 3, "createGrant", [
    hash("options-conflict:" + id),
    id,
    ZERO,
    accounts[2].account.address,
    2,
    3,
    50000n,
    now + 3600n,
  ]);
  assert.deepEqual(await options(manager.cookie), []);
  // Removing Finance's stage role must remove its direct decision option.
  await send(c, 0, "enroll", [
    accounts[3].account.address,
    1n,
    1,
    hash("person:Finance"),
  ]);
  assert.deepEqual(await options(finance.cookie), []);
  await send(c, 0, "enroll", [
    accounts[3].account.address,
    4n,
    1,
    hash("person:Finance"),
  ]);
});

test("malformed authentication and upload fields return client errors", async () => {
  assert.equal((await req("/auth/challenge", { address: 123 })).status, 400);
  assert.equal(
    (await req("/auth/verify", { nonce: {}, signature: [] })).status,
    400,
  );
  const requester = await login(1);
  assert.equal(
    (
      await req(
        "/evidence",
        { requestId: hash("invalid-name"), name: 123, content: "aGk=" },
        requester.cookie,
      )
    ).status,
    400,
  );
  const response = await fetch(url + "/api/auth/challenge", {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: origin },
    body: "[]",
  });
  assert.equal(response.status, 400);
});

test("uploads enforce size/type and revoked membership loses its session", async () => {
  const one = await login(1);
  const requestId = hash("bad-upload");
  assert.equal(
    (
      await req(
        "/evidence",
        { requestId, name: "script.html", mime: "text/html", content: "aGk=" },
        one.cookie,
      )
    ).status,
    400,
  );
  assert.equal(
    (
      await req(
        "/evidence",
        { requestId, name: "empty.txt", content: "" },
        one.cookie,
      )
    ).status,
    400,
  );
  assert.equal(
    (
      await req(
        "/evidence",
        {
          requestId,
          name: "oversize.txt",
          content: Buffer.alloc(2 * 1024 * 1024 + 1).toString("base64"),
        },
        one.cookie,
      )
    ).status,
    400,
  );
  await send(c, 0, "enroll", [
    accounts[1].account.address,
    0n,
    1,
    hash("person:Requester"),
  ]);
  assert.equal((await req("/state", null, one.cookie)).status, 403);
  assert.equal((await req("/auth/logout", {}, one.cookie)).status, 200);
});
