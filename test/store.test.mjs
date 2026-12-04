import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { openStore } from "../server/store.mjs";
import { commitment } from "../lib/audit.mjs";

test("old evidence metadata migrates without changing retained bytes or salts", () => {
  const directory = join(".runtime", "legacy-store-" + Date.now());
  mkdirSync(join(directory, "evidence"), { recursive: true });
  const salt = "01".repeat(32),
    bytes = Buffer.from("Retained synthetic manager note"),
    digest = commitment(salt, bytes);
  const path = join(directory, "evidence", digest.slice(2) + ".bin");
  writeFileSync(path, bytes);
  const legacy = new DatabaseSync(join(directory, "workflow.sqlite"));
  legacy.exec(
    "CREATE TABLE evidence(commitment TEXT PRIMARY KEY,owner TEXT,request_id TEXT,name TEXT,mime TEXT,salt TEXT,size INTEGER,path TEXT,created INTEGER)",
  );
  legacy
    .prepare("INSERT INTO evidence VALUES(?,?,?,?,?,?,?,?,?)")
    .run(
      digest,
      "synthetic-owner",
      "synthetic-request",
      "decision-reason.txt",
      "text/plain",
      salt,
      bytes.length,
      path,
      Date.now(),
    );
  legacy.close();
  const store = openStore(directory);
  try {
    assert.equal(store.getEvidence(digest).salt, salt);
    assert.equal(store.verifyEvidence(digest).status, "verified");
    const note = store.saveEvidence({
      owner: "synthetic-owner",
      requestId: "synthetic-request",
      name: "internal.txt",
      mime: "text/plain",
      bytes: Buffer.from("New note"),
      purpose: "reason",
    });
    assert.equal(store.getEvidence(note.commitment).purpose, "reason");
  } finally {
    store.close();
  }
});
