import { DatabaseSync } from "node:sqlite";
import { mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { join } from "node:path";
import { commitment, json } from "../lib/audit.mjs";
export function openStore(directory = ".runtime") {
  mkdirSync(join(directory, "evidence"), { recursive: true });
  const db = new DatabaseSync(join(directory, "workflow.sqlite"));
  db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;
 CREATE TABLE IF NOT EXISTS challenges(nonce TEXT PRIMARY KEY,address TEXT,message TEXT,expires INTEGER);
 CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,address TEXT,expires INTEGER);
 CREATE TABLE IF NOT EXISTS evidence(commitment TEXT PRIMARY KEY,owner TEXT,request_id TEXT,name TEXT,mime TEXT,salt TEXT,size INTEGER,path TEXT,created INTEGER);
 CREATE TABLE IF NOT EXISTS projection(id TEXT PRIMARY KEY,body TEXT,updated INTEGER);
 CREATE TABLE IF NOT EXISTS metadata(key TEXT PRIMARY KEY,value TEXT);`);
  if (
    !db
      .prepare("PRAGMA table_info(evidence)")
      .all()
      .some((column) => column.name === "purpose")
  )
    db.exec(
      "ALTER TABLE evidence ADD COLUMN purpose TEXT NOT NULL DEFAULT 'document'",
    );
  function saveEvidence({
    owner,
    requestId,
    name,
    mime,
    bytes,
    purpose = "document",
  }) {
    const salt = randomBytes(32).toString("hex"),
      digest = commitment(salt, bytes);
    const path = join(directory, "evidence", digest.slice(2) + ".bin");
    writeFileSync(path, bytes, { flag: "wx", mode: 0o600 });
    db.prepare(
      "INSERT INTO evidence (commitment,owner,request_id,name,mime,salt,size,path,created,purpose) VALUES(?,?,?,?,?,?,?,?,?,?)",
    ).run(
      digest,
      owner.toLowerCase(),
      requestId,
      name,
      mime,
      salt,
      bytes.length,
      path,
      Date.now(),
      purpose,
    );
    return { commitment: digest, name, mime, size: bytes.length };
  }
  const getEvidence = (digest) =>
    db.prepare("SELECT * FROM evidence WHERE commitment=?").get(digest);
  function verifyEvidence(digest) {
    const row = getEvidence(digest);
    if (!row || !existsSync(row.path))
      return { commitment: digest, status: "unavailable" };
    const actual = commitment(row.salt, readFileSync(row.path));
    return {
      commitment: digest,
      status: actual === digest ? "verified" : "mismatched",
      name: row.name,
      size: row.size,
    };
  }
  const project = (result) => {
    db.exec("BEGIN");
    try {
      db.prepare("DELETE FROM projection").run();
      for (const r of result.requests)
        db.prepare("INSERT INTO projection VALUES(?,?,?)").run(
          r.id,
          json(r),
          Date.now(),
        );
      db.prepare("INSERT OR REPLACE INTO metadata VALUES(?,?)").run(
        "checkpoint",
        json(result.checkpoint),
      );
      db.exec("COMMIT");
    } catch (e) {
      db.exec("ROLLBACK");
      throw e;
    }
  };
  return {
    db,
    saveEvidence,
    getEvidence,
    verifyEvidence,
    project,
    close: () => db.close(),
  };
}
