import { DatabaseSync } from "node:sqlite";
import { verifyMessage } from "viem";
import { hash } from "./chain.mjs";
import { replay, json } from "./audit.mjs";
/// Signed append-only baseline; independent-request benchmarks use bounded request
/// replay. This is not an optimized enterprise database service.
export class SignedBaseline {
  constructor(registry, path = ":memory:", { isolatedRequests = false } = {}) {
    this.registry = registry;
    this.events = [];
    this.head = hash("baseline-genesis");
    this.isolatedRequests = isolatedRequests;
    this.byRequest = new Map();
    this.operations = new Set();
    this.db = new DatabaseSync(path);
    this.db.exec(
      "PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS log(position INTEGER PRIMARY KEY,previous TEXT,head TEXT,event TEXT,signature TEXT,actor TEXT)",
    );
  }
  async append(event, signature) {
    const message = "Tracework centralized baseline v1\n" + json(event);
    if (
      !(await verifyMessage({ address: event.args.actor, message, signature }))
    )
      throw Error("Invalid actor signature");
    if (this.operations.has(event.args.operation))
      throw Error("Workflow rule: duplicate operation");
    const history = this.isolatedRequests
      ? (this.byRequest.get(event.args.requestId) ?? [])
      : this.events;
    if (this.isolatedRequests && event.args.grant !== "0x" + "0".repeat(64))
      throw Error("Isolated benchmark accepts direct actions only");
    const result = replay([...this.registry, ...history, event]);
    if (!result.ok) throw Error("Workflow rule: " + result.errors[0].error);
    if (
      this.isolatedRequests &&
      result.requests.some((r) => r.previousVersion !== "0x" + "0".repeat(64))
    )
      throw Error("Isolated benchmark excludes cross-request revisions");
    const previous = this.head,
      head = hash(previous + json(event) + signature);
    this.db
      .prepare(
        "INSERT INTO log(previous,head,event,signature,actor) VALUES(?,?,?,?,?)",
      )
      .run(previous, head, json(event), signature, event.args.actor);
    this.events.push(event);
    this.operations.add(event.args.operation);
    this.byRequest.set(event.args.requestId, [...history, event]);
    this.head = head;
    return result;
  }
  async verify(expectedHead = this.head) {
    let head = hash("baseline-genesis");
    for (const row of this.db
      .prepare("SELECT * FROM log ORDER BY position")
      .all()) {
      if (
        row.previous !== head ||
        hash(head + row.event + row.signature) !== row.head
      )
        return false;
      if (
        !(await verifyMessage({
          address: row.actor,
          message: "Tracework centralized baseline v1\n" + row.event,
          signature: row.signature,
        }))
      )
        return false;
      head = row.head;
    }
    return head === expectedHead;
  }
  close() {
    this.db.close();
  }
}
