import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join } from "node:path";
const original = JSON.parse(
  readFileSync(process.argv[2] ?? "evaluation/demo-audit.json", "utf8"),
);
const output = process.argv[3] ?? "evaluation";
const temporary = join(".runtime", "audit-test-" + Date.now());
mkdirSync(temporary, { recursive: true });
mkdirSync(output, { recursive: true });
const cases = [
  ["valid", (b) => {}, 0],
  [
    "changed-evidence",
    (b) => {
      b.evidence[0].bytes =
        Buffer.from("tampered quotation").toString("base64");
    },
    2,
  ],
  [
    "missing-evidence",
    (b) => {
      delete b.evidence[0].bytes;
    },
    2,
  ],
  [
    "omitted-event",
    (b) => {
      b.events.splice(
        b.events.findIndex((e) => e.eventName === "Action"),
        1,
      );
    },
    2,
  ],
  [
    "changed-checkpoint",
    (b) => {
      b.checkpoint.blockHash = "0x" + "0".repeat(64);
    },
    2,
  ],
];
const results = [];
for (const [name, change, expected] of cases) {
  const b = structuredClone(original);
  change(b);
  const path = join(temporary, name + ".json");
  writeFileSync(path, JSON.stringify(b));
  const r = spawnSync(process.execPath, ["scripts/audit.mjs", path], {
    encoding: "utf8",
  });
  results.push({
    name,
    expectedExit: expected,
    actualExit: r.status,
    passed: r.status === expected,
    output: (r.stdout + r.stderr).trim(),
  });
}
writeFileSync(
  join(output, "standalone-audit-tests.json"),
  JSON.stringify(results, null, 2),
);
for (const r of results)
  console.log((r.passed ? "PASS" : "FAIL") + " " + r.name);
if (results.some((r) => !r.passed)) process.exitCode = 1;
