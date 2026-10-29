import { test } from "node:test";
import assert from "node:assert/strict";
import { getOrderedLogs } from "../lib/audit.mjs";
test("audit log retrieval pages long histories and adapts to smaller RPC limits", async () => {
  const accepted = [];
  const provider = {
    getLogs: async ({ fromBlock, toBlock }) => {
      if (toBlock - fromBlock + 1n > 3n)
        throw Object.assign(Error("range limit"), { code: -32005 });
      accepted.push([fromBlock, toBlock]);
      return Array.from(
        { length: Number(toBlock - fromBlock + 1n) },
        (_, i) => ({ blockNumber: fromBlock + BigInt(i), logIndex: 0 }),
      ).reverse();
    },
  };
  const logs = await getOrderedLogs(provider, {
    address: "fixture",
    fromBlock: 1n,
    toBlock: 22n,
    chunkSize: 10n,
  });
  assert.deepEqual(
    logs.map((x) => Number(x.blockNumber)),
    Array.from({ length: 22 }, (_, i) => i + 1),
  );
  assert(accepted.length > 3);
  assert.equal(new Set(logs.map((x) => String(x.blockNumber))).size, 22);
});
test("audit retrieval preserves non-range errors and rejects invalid page sizes", async () => {
  const provider = {
    getLogs: async () => {
      throw Error("reader unavailable");
    },
  };
  await assert.rejects(
    getOrderedLogs(provider, { fromBlock: 1n, toBlock: 5n }),
    /reader unavailable/,
  );
  await assert.rejects(
    getOrderedLogs(provider, { fromBlock: 1n, toBlock: 5n, chunkSize: 0n }),
    /positive/,
  );
});
