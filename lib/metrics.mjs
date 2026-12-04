// Shared helpers for the extended performance / security metrics scripts.
import { randomBytes } from "node:crypto";
import { writeFileSync, mkdirSync } from "node:fs";
import { accounts, hash, send, read, submission, ZERO } from "./chain.mjs";

export { accounts, hash, send, read, submission, ZERO };
export const fresh = () => "0x" + randomBytes(32).toString("hex");
export const evidence = hash("metrics quote");
export const reason = hash("metrics reason");

// Two-sided 97.5% Student-t critical values for df = 1..30 (then ~1.96).
const T = [
  12.706, 4.303, 3.182, 2.776, 2.571, 2.447, 2.365, 2.306, 2.262, 2.228, 2.201,
  2.179, 2.16, 2.145, 2.131, 2.12, 2.11, 2.101, 2.093, 2.086, 2.08, 2.074,
  2.069, 2.064, 2.06, 2.056, 2.052, 2.048, 2.045, 2.042,
];
export const tcrit = (df) => (df < 1 ? NaN : df <= 30 ? T[df - 1] : 1.96);

export function summarize(values) {
  const a = values.slice().sort((x, y) => x - y),
    n = a.length;
  if (!n) return { n: 0 };
  const mean = a.reduce((s, v) => s + v, 0) / n;
  const sd =
    n > 1 ? Math.sqrt(a.reduce((s, v) => s + (v - mean) ** 2, 0) / (n - 1)) : 0;
  const rank = (p) => a[Math.min(n - 1, Math.max(0, Math.ceil(n * p) - 1))];
  const ci95 = n > 1 ? (tcrit(n - 1) * sd) / Math.sqrt(n) : 0;
  return {
    n,
    mean,
    sd,
    ci95,
    min: a[0],
    p50: rank(0.5),
    p95: rank(0.95),
    p99: rank(0.99),
    max: a[n - 1],
  };
}
export const fmt = (v, d = 2) =>
  typeof v === "number" ? v.toFixed(d) : String(v ?? "");
export function mdTable(headers, rows) {
  const line = (r) => "| " + r.join(" | ") + " |";
  return [
    line(headers),
    line(headers.map(() => "---")),
    ...rows.map(line),
  ].join("\n");
}
export function saveResult(name, data, markdown) {
  mkdirSync("evaluation", { recursive: true });
  writeFileSync(
    `evaluation/${name}.json`,
    JSON.stringify(
      data,
      (_, v) => (typeof v === "bigint" ? v.toString() : v),
      2,
    ),
  );
  if (markdown) writeFileSync(`evaluation/${name}.md`, markdown + "\n");
  console.log(
    `\nSaved evaluation/${name}.json` + (markdown ? ` and ${name}.md` : ""),
  );
}
export const seq = async (c, id) => (await read(c, "requests", [id]))[6];
export const stateOf = async (c, id) => (await read(c, "requests", [id]))[3];
export const nowChain = async (c) =>
  (await c.publicClient.getBlock({ blockTag: "latest" })).timestamp;

export async function act(
  c,
  id,
  index,
  stage,
  {
    approve = true,
    grant = ZERO,
    ev = evidence,
    rs = reason,
    op = fresh(),
    sequence,
  } = {},
) {
  return send(c, index, "act", [
    id,
    stage,
    approve,
    ev,
    rs,
    grant,
    sequence ?? (await seq(c, id)),
    op,
  ]);
}
export async function create(c, amount = 40000n, ev = evidence) {
  const id = fresh();
  const receipt = await send(c, 1, "submit", [
    submission(id, amount, ZERO, ev),
    fresh(),
  ]);
  return { id, receipt };
}
export async function grant(
  c,
  issuerIndex,
  id,
  delegateIndex,
  { stage = 1, parent = ZERO, cap = 50000n, expiry, actions = 3 } = {},
) {
  const g = fresh();
  const exp =
    expiry ??
    (parent !== ZERO
      ? (await read(c, "grants", [parent]))[6]
      : (await nowChain(c)) + 3600n);
  const receipt = await send(c, issuerIndex, "createGrant", [
    g,
    id,
    parent,
    accounts[delegateIndex].account.address,
    stage,
    actions,
    cap,
    exp,
  ]);
  return { g, receipt };
}
// Returns the Rule("CODE") a call is rejected with, or null if it succeeded.
export async function ruleOf(promise) {
  try {
    await promise;
    return null;
  } catch (e) {
    let x = e;
    while (x) {
      if (x.data?.errorName === "Rule") return x.data.args[0];
      x = x.cause;
    }
    return "REVERT_UNKNOWN";
  }
}
