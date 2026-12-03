import test from "node:test";
import assert from "node:assert/strict";
import { deploymentInputMatches } from "../lib/deployment.mjs";

const prefix = "0x6080604052600055";
const metadata = (digest, compiler = "00081e") =>
  "a2646970667358221220" +
  digest.repeat(64) +
  "64736f6c6343" +
  compiler +
  "0033";
const bytecode = prefix + metadata("a");
const args = "0x" + "1".repeat(64);

test("deployment input accepts exact code and a changed metadata digest", () => {
  assert.ok(deploymentInputMatches(bytecode + args.slice(2), bytecode, args));
  assert.ok(
    deploymentInputMatches(
      prefix + metadata("b") + args.slice(2),
      bytecode,
      args,
    ),
  );
});

test("deployment input rejects changed executable code, compiler or constructor", () => {
  assert.equal(
    deploymentInputMatches(
      "0x6081604052600055" + metadata("a") + args.slice(2),
      bytecode,
      args,
    ),
    false,
  );
  assert.equal(
    deploymentInputMatches(
      prefix + metadata("a", "00081f") + args.slice(2),
      bytecode,
      args,
    ),
    false,
  );
  assert.equal(
    deploymentInputMatches(bytecode + "2".repeat(64), bytecode, args),
    false,
  );
  assert.equal(
    deploymentInputMatches(
      bytecode.slice(0, -1) + "4" + args.slice(2),
      bytecode,
      args,
    ),
    false,
  );
});
