import { test } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../server/app.mjs";

async function bootstrap(chainId, rpcUrl, options = {}) {
  const c = { d: { chainId, rpcUrl }, abi: [] };
  const server = createApp(c, {}, options).listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  try {
    return await (
      await fetch(`http://127.0.0.1:${server.address().port}/api/bootstrap`)
    ).json();
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test("local Hardhat demo wallets remain enabled by default", async () => {
  assert.equal(
    (await bootstrap(31337, "http://127.0.0.1:8545")).demoEnabled,
    true,
  );
});

test("local Besu demo wallets require explicit opt-in", async () => {
  const origin = "http://127.0.0.1:3002";
  assert.equal(
    (await bootstrap(1337, "http://127.0.0.1:8546", { origin })).demoEnabled,
    false,
  );
  assert.equal(
    (
      await bootstrap(1337, "http://127.0.0.1:8546", {
        origin,
        allowBesuDemo: true,
      })
    ).demoEnabled,
    true,
  );
});

test("demo opt-in cannot enable remote RPCs origins or other chains", async () => {
  for (const [chainId, rpcUrl, origin] of [
    [1337, "https://example.invalid", "http://127.0.0.1:3002"],
    [1337, "http://127.0.0.1:8546", "https://example.invalid"],
    [1, "http://127.0.0.1:8546", "http://127.0.0.1:3002"],
    [1337, "http://localhost.example.invalid:8546", "http://127.0.0.1:3002"],
    [31337, "http://127.0.0.1:8545", "https://example.invalid"],
  ]) {
    assert.equal(
      (await bootstrap(chainId, rpcUrl, { origin, allowBesuDemo: true }))
        .demoEnabled,
      false,
    );
  }
});
