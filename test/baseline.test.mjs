import { test } from "node:test";
import assert from "node:assert/strict";
import { connected, accounts, hash, send, submission } from "../lib/chain.mjs";
import { ledgerAudit, json } from "../lib/audit.mjs";
import { SignedBaseline } from "../lib/baseline.mjs";
test("centralized signed baseline rejects altered signatures, invalid workflow and log tampering", async () => {
  const c = connected(),
    id = hash("baseline-test:" + Date.now());
  const snapshot = await c.publicClient.request({ method: "evm_snapshot" });
  try {
    await send(c, 1, "submit", [
      submission(id),
      hash("baseline-test-operation:" + id),
    ]);
    const history = await ledgerAudit(c),
      first = history.events.find(
        (e) => e.eventName === "Action" && e.args.requestId === id,
      );
    const registry = history.events.filter((e) => e.eventName !== "Action"),
      baseline = new SignedBaseline(registry);
    const account = accounts.find(
      (a) => a.account.address.toLowerCase() === first.args.actor.toLowerCase(),
    ).account;
    const signature = await account.signMessage({
      message: "Tracework centralized baseline v1\n" + json(first),
    });
    await baseline.append(first, signature);
    assert.equal(await baseline.verify(), true);
    await assert.rejects(baseline.append(first, signature), /Workflow rule/);
    const modified = structuredClone(first);
    modified.args.actor = accounts[11].account.address;
    await assert.rejects(
      baseline.append(modified, signature),
      /Invalid actor signature/,
    );
    const checkpoint = baseline.head;
    baseline.db
      .prepare("UPDATE log SET head=? WHERE position=1")
      .run(hash("tampered"));
    assert.equal(await baseline.verify(checkpoint), false);
    baseline.close();
  } finally {
    await c.publicClient.request({ method: "evm_revert", params: [snapshot] });
  }
});
