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
