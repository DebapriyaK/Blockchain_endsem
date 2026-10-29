// Repair the first generated local fixture without changing its genesis or keys.
import { readFileSync, writeFileSync } from "node:fs";
import { accounts } from "../lib/chain.mjs";
const enodes = JSON.parse(
  readFileSync("network/generated/static-nodes.json", "utf8"),
);
const contents =
  "nodes-allowlist=" +
  JSON.stringify(enodes) +
  "\naccounts-allowlist=" +
  JSON.stringify(
    accounts.slice(0, 11).map((a) => a.account.address.toLowerCase()),
  ) +
  "\n";
let compose = readFileSync("network/compose.yml", "utf8");
for (let i = 1; i <= 4; i++) {
  writeFileSync(`network/generated/node${i}/permissions.toml`, contents);
  compose = compose.replace(
    "./generated/permissions.toml:/network/permissions.toml:ro",
    `./generated/node${i}/permissions.toml:/network/permissions.toml`,
  );
}
writeFileSync("network/compose.yml", compose);
