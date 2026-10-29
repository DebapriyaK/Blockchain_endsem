import { readFileSync, writeFileSync } from "node:fs";
import { connected, clients } from "../lib/chain.mjs";
import { ledgerAudit, commitment, json } from "../lib/audit.mjs";
const path = process.argv[2];
try {
  let c = connected();
  if (process.env.AUDITOR_RPC_URL)
    c = { ...c, ...clients(process.env.AUDITOR_RPC_URL, c.d.chainId) };
  if (!path) {
    const result = await ledgerAudit(c);
    console.log(
      json({
        ok: result.ok,
        requests: result.requests.length,
        checkpoint: result.checkpoint,
        errors: result.errors,
        trust: result.trust,
      }),
    );
    if (!result.ok) process.exitCode = 2;
  } else {
    const bundle = JSON.parse(readFileSync(path, "utf8"));
    for (const field of ["address", "runId", "genesisHash", "chainId"])
      if (bundle.deployment[field] !== c.d[field])
        throw Error("Untrusted deployment identity: " + field);
    const result = await ledgerAudit(c, BigInt(bundle.checkpoint.blockNumber));
    if (result.checkpoint.blockHash !== bundle.checkpoint.blockHash)
      throw Error("Checkpoint does not match configured ledger");
    if (json(result.events) !== json(bundle.events))
      throw Error("Exported event history was omitted, reordered or altered");
    const r = result.requests.find((r) => r.id === bundle.requestId);
    if (!r) throw Error("Unknown request");
    const required = [
      ...new Set(
        r.actions.flatMap((a) => [a.evidence, a.reason]).filter(Boolean),
      ),
    ];
    const evidence = required.map((digest) => {
      const e = bundle.evidence.find((e) => e.commitment === digest);
      return {
        commitment: digest,
        status:
          !e?.bytes || !e.salt
            ? "unavailable"
            : commitment(e.salt, Buffer.from(e.bytes, "base64")) === digest
              ? "verified"
              : "mismatched",
      };
    });
    const ok = result.ok && evidence.every((e) => e.status === "verified");
    const report = {
      ok,
      ledgerVerified: result.ok,
      evidence,
      requestId: r.id,
      checkpoint: result.checkpoint,
      trust: result.trust,
    };
    console.log(json(report));
    writeFileSync(
      path + ".verification.json",
      JSON.stringify(JSON.parse(json(report)), null, 2),
    );
    if (!ok) process.exitCode = 2;
  }
} catch (error) {
  console.error("Audit failed:", error.message);
  process.exitCode = 2;
}
