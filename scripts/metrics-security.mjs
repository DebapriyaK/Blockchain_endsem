// Security metrics: (A) on-chain rule rejections, (B) off-chain audit-bundle tamper fuzzing.
// Run on a fresh chain:  npm run metrics:security
import { randomBytes } from "node:crypto";
import { connected } from "../lib/chain.mjs";
import { ledgerAudit, replay, commitment, json } from "../lib/audit.mjs";
import {
  accounts,
  send,
  act,
  create,
  grant,
  fresh,
  mdTable,
  saveResult,
  read,
  ruleOf,
  nowChain,
  seq,
  evidence,
  reason,
  ZERO,
  submission,
} from "../lib/metrics.mjs";
const c = connected(),
  TRIALS = Number(process.env.FUZZ_TRIALS ?? 200);
const rpc = (method, params = []) => c.publicClient.request({ method, params });

// ---------- A. On-chain attack / misuse cases (expected Rule code must be the observed one) ----------
const cases = [];
async function expect(name, expected, promiseFactory) {
  const got = await ruleOf(promiseFactory());
  cases.push({
    name,
    expected,
    observed: got ?? "ACCEPTED",
    detected: got === expected,
  });
}
{
  const { id } = await create(c, 40000n);
  await expect("Unenrolled account acts as manager", "ACTOR", () =>
    act(c, id, 11, 1),
  );
  await expect("Wrong-role member acts as manager", "ACTOR", () =>
    act(c, id, 3, 1),
  );
  await expect("Premature order before approvals", "DEPENDENCY", () =>
    act(c, id, 5, 4),
  );
  await expect("Stale expected sequence", "STATE_OR_SEQUENCE", () =>
    act(c, id, 2, 1, { sequence: 99n }),
  );
  await expect("Missing evidence commitment", "COMMITMENTS", () =>
    act(c, id, 2, 1, { ev: ZERO }),
  );
  await expect("Missing reason commitment", "COMMITMENTS", () =>
    act(c, id, 2, 1, { rs: ZERO }),
  );
  await act(c, id, 2, 1);
  await expect(
    "Order before parallel join completes (finance+technical missing)",
    "DEPENDENCY",
    () => act(c, id, 5, 4),
  );
  await expect(
    "Manager decision repeated (stage already completed)",
    "DEPENDENCY",
    () => act(c, id, 2, 1),
  );
  await act(c, id, 3, 2);
  await act(c, id, 4, 3);
  const op = fresh();
  await act(c, id, 5, 4, { op });
  await expect(
    "Replay of an already-used operation ID",
    "OPERATION",
    async () =>
      send(c, 1, "submit", [submission(fresh(), 40000n, ZERO, evidence), op]),
  );
  await act(c, id, 6, 5);
  await act(c, id, 7, 6);
  await expect(
    "Action on a completed (terminal) request",
    "STATE_OR_SEQUENCE",
    () => act(c, id, 7, 6),
  );
}
await expect("Unenrolled account submits a request", "REQUESTER", () =>
  send(c, 11, "submit", [submission(fresh(), 40000n, ZERO, evidence), fresh()]),
);
{
  const id = fresh();
  await send(c, 1, "submit", [submission(id, 40000n, ZERO, evidence), fresh()]);
  await expect("Duplicate request ID", "SUBMISSION", () =>
    send(c, 1, "submit", [submission(id, 40000n, ZERO, evidence), fresh()]),
  );
}
{
  // Delegation attacks
  const { id } = await create(c, 40000n);
  await expect("Delegate acts without any grant", "ACTOR", () =>
    act(c, id, 8, 1),
  );
  await expect("Non-principal issues a grant", "GRANT_ISSUER", () =>
    grant(c, 3, id, 8, { stage: 1 }),
  );
  await expect("Grant cap below request amount", "GRANT", () =>
    grant(c, 2, id, 8, { stage: 1, cap: 100n }),
  );
  await expect("Grant to the requester (conflict)", "GRANT_CONFLICT", () =>
    grant(c, 2, id, 1, { stage: 1 }),
  );
  const { g: g1 } = await grant(c, 2, id, 8, { stage: 1, actions: 1 });
  await expect("Sub-grant widens permitted actions", "ATTENUATION", () =>
    grant(c, 8, id, 9, { stage: 1, parent: g1, actions: 3 }),
  );
  await expect("Sub-grant raises monetary cap", "ATTENUATION", () =>
    grant(c, 8, id, 9, { stage: 1, parent: g1, cap: 90000n }),
  );
  await expect("Sub-grant outlives parent", "ATTENUATION", async () =>
    grant(c, 8, id, 9, {
      stage: 1,
      parent: g1,
      expiry: (await nowChain(c)) + 99999n,
    }),
  );
  await expect(
    "Third delegation hop (depth limit 2)",
    "ATTENUATION",
    async () => {
      const { g: g2 } = await grant(c, 8, id, 9, {
        stage: 1,
        parent: g1,
        actions: 1,
      });
      return grant(c, 9, id, 10, { stage: 1, parent: g2, actions: 1 });
    },
  );
  await expect("Reject-action with approve-only grant", "AUTHORITY", () =>
    act(c, id, 8, 1, { approve: false, grant: g1 }),
  );
  // ancestor revocation
  const id2 = (await create(c, 40000n)).id;
  const { g: p } = await grant(c, 2, id2, 8, { stage: 1 });
  const { g: ch } = await grant(c, 8, id2, 9, { stage: 1, parent: p });
  await send(c, 2, "revokeGrant", [p]);
  await expect(
    "Sub-delegate acts after ancestor grant revoked",
    "AUTHORITY",
    () => act(c, id2, 9, 1, { grant: ch }),
  );
  // expiry
  const id3 = (await create(c, 40000n)).id;
  const { g: short } = await grant(c, 2, id3, 8, {
    stage: 1,
    expiry: (await nowChain(c)) + 30n,
  });
  await rpc("evm_increaseTime", [120]);
  await rpc("evm_mine");
  await expect("Delegate acts with expired grant", "AUTHORITY", () =>
    act(c, id3, 8, 1, { grant: short }),
  );
  // grant for a different request
  const id4 = (await create(c, 40000n)).id;
  const { g: other } = await grant(c, 2, id4, 8, { stage: 1 });
  const id5 = (await create(c, 40000n)).id;
  await expect("Grant reused on a different request", "AUTHORITY", () =>
    act(c, id5, 8, 1, { grant: other }),
  );
}
const caseTable = mdTable(
  ["Attack / misuse", "Expected rule", "Observed", "Blocked"],
  cases.map((x) => [x.name, x.expected, x.observed, x.detected ? "yes" : "NO"]),
);
console.log(caseTable);
console.log(
  `On-chain: ${cases.filter((x) => x.detected).length}/${cases.length} blocked with the expected rule`,
);

// ---------- B. Audit-bundle tamper fuzzing ----------
const docs = Array.from({ length: 7 }, () => ({
  salt: randomBytes(32).toString("hex"),
  bytes: randomBytes(2048),
}));
docs.forEach((d) => (d.commitment = commitment(d.salt, d.bytes)));
const reqId = fresh();
await send(c, 1, "submit", [
  submission(reqId, 40000n, ZERO, docs[0].commitment),
  fresh(),
]);
const steps = [
  [2, 1],
  [3, 2],
  [4, 3],
  [5, 4],
  [6, 5],
  [7, 6],
];
for (const [k, [who, stage]] of steps.entries())
  await act(c, reqId, who, stage, {
    ev: docs[k + 1].commitment,
    rs: docs[k + 1].commitment,
  });
const audit = await ledgerAudit(c);
if (!audit.ok)
  throw Error("honest ledger failed its own audit: " + json(audit.errors));
const honest = {
  checkpoint: { ...audit.checkpoint },
  requestId: reqId,
  events: structuredClone(audit.events),
  evidence: docs.map((d) => ({
    commitment: d.commitment,
    salt: d.salt,
    bytes: d.bytes.toString("base64"),
  })),
};
// Same checks as scripts/audit.mjs, with the live ledger result passed in (layer 1) and a ledger-free replay (layer 2).
function verifyAgainstLedger(b) {
  try {
    if (b.checkpoint.blockHash !== audit.checkpoint.blockHash)
      return "checkpoint";
    if (json(b.events) !== json(audit.events)) return "events";
    const r = audit.requests.find((x) => x.id === b.requestId);
    if (!r) return "request";
    const need = [
      ...new Set(
        r.actions.flatMap((a) => [a.evidence, a.reason]).filter(Boolean),
      ),
    ];
    for (const dg of need) {
      const e = b.evidence.find((x) => x.commitment === dg);
      if (!e?.bytes || !e.salt) return "evidence-unavailable";
      if (commitment(e.salt, Buffer.from(e.bytes, "base64")) !== dg)
        return "evidence-mismatch";
    }
    return null;
  } catch {
    return "exception";
  }
}
function verifyReplayOnly(b) {
  // no ledger access: detects only what is self-inconsistent
  try {
    const r = replay(structuredClone(b.events));
    if (r.errors.length) return "replay-error";
    const rq = r.requests.find((x) => x.id === b.requestId);
    if (!rq) return "request";
    for (const dg of new Set(
      rq.actions.flatMap((a) => [a.evidence, a.reason]).filter(Boolean),
    )) {
      const e = b.evidence.find((x) => x.commitment === dg);
      if (!e?.bytes || !e.salt) return "evidence-unavailable";
      if (commitment(e.salt, Buffer.from(e.bytes, "base64")) !== dg)
        return "evidence-mismatch";
    }
    return null;
  } catch {
    return "exception";
  }
}
const pick = (n) => Math.floor(Math.random() * n);
const actionIdx = (b) =>
  b.events
    .map((e, i) =>
      e.eventName === "Action" && e.args.requestId === reqId ? i : -1,
    )
    .filter((i) => i >= 0);
const mutations = {
  "Flip one byte of a document": (b) => {
    const e = b.evidence[pick(b.evidence.length)];
    const buf = Buffer.from(e.bytes, "base64");
    buf[pick(buf.length)] ^= 1 << pick(8);
    e.bytes = buf.toString("base64");
  },
  "Swap a document's salt": (b) => {
    b.evidence[pick(b.evidence.length)].salt = randomBytes(32).toString("hex");
  },
  "Withhold a document": (b) => {
    b.evidence.splice(pick(b.evidence.length), 1);
  },
  "Delete one workflow event": (b) => {
    const a = actionIdx(b);
    b.events.splice(a[pick(a.length)], 1);
  },
  "Truncate history (drop last event)": (b) => {
    const a = actionIdx(b);
    b.events.splice(a[a.length - 1], 1);
  },
  "Reorder two adjacent events": (b) => {
    const a = actionIdx(b);
    const i = a[pick(a.length - 1)];
    [b.events[i], b.events[i + 1]] = [b.events[i + 1], b.events[i]];
  },
  "Change an event's actor address": (b) => {
    const a = actionIdx(b);
    b.events[a[pick(a.length)]].args.actor =
      "0x" + randomBytes(20).toString("hex");
  },
  "Flip one byte of an event payload": (b) => {
    const a = actionIdx(b);
    const ev = b.events[a[pick(a.length)]];
    const hex = ev.args.payload.slice(2);
    const p = pick(hex.length / 2) * 2;
    const v = (parseInt(hex.slice(p, p + 2), 16) ^ 0xff)
      .toString(16)
      .padStart(2, "0");
    ev.args.payload = "0x" + hex.slice(0, p) + v + hex.slice(p + 2);
  },
  "Forge a new approval event (copy + new operation)": (b) => {
    const a = actionIdx(b);
    const ev = structuredClone(b.events[a[pick(a.length)]]);
    ev.args.operation = "0x" + randomBytes(32).toString("hex");
    b.events.push(ev);
  },
  "Alter event timestamp": (b) => {
    const a = actionIdx(b);
    b.events[a[pick(a.length)]].args.timestamp += 1n;
  },
  "Substitute checkpoint block hash": (b) => {
    b.checkpoint.blockHash = "0x" + randomBytes(32).toString("hex");
  },
};
const fuzz = [];
let falsePositives = 0;
for (let i = 0; i < TRIALS; i++)
  if (
    verifyAgainstLedger(structuredClone(honest)) !== null ||
    verifyReplayOnly(structuredClone(honest)) !== null
  )
    falsePositives++;
for (const [name, mutate] of Object.entries(mutations)) {
  let ledger = 0,
    replayOnly = 0;
  for (let i = 0; i < TRIALS; i++) {
    const b = structuredClone(honest);
    mutate(b);
    if (verifyAgainstLedger(b) !== null) ledger++;
    if (verifyReplayOnly(b) !== null) replayOnly++;
  }
  fuzz.push({ name, trials: TRIALS, ledgerChecked: ledger, replayOnly });
}
const fuzzTable = mdTable(
  [
    "Tamper operation",
    "Trials",
    "Detected with ledger check",
    "Detected by ledger-free replay",
  ],
  fuzz.map((f) => [
    f.name,
    f.trials,
    `${f.ledgerChecked}/${f.trials}`,
    `${f.replayOnly}/${f.trials}`,
  ]),
);
console.log(
  "\n" +
    fuzzTable +
    `\nFalse positives on unmodified bundles: ${falsePositives}/${TRIALS}`,
);
const md = `### On-chain rule enforcement\n${caseTable}\n\n${cases.filter((x) => x.detected).length}/${cases.length} cases rejected with the expected rule code.\n\n### Audit-bundle tamper detection (${TRIALS} randomized trials per operation)\n${fuzzTable}\n\nFalse positives on ${TRIALS} unmodified bundles: ${falsePositives}.\n\nLedger-free replay cannot detect changes that keep the history internally consistent (for example a wholesale self-consistent rewrite); the ledger comparison closes that gap.`;
saveResult(
  "metrics-security",
  {
    date: new Date().toISOString(),
    onChain: cases,
    fuzz,
    falsePositives,
    trials: TRIALS,
  },
  md,
);
