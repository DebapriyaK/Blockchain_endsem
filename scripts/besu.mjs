import {
  mkdirSync,
  writeFileSync,
  readFileSync,
  readdirSync,
  copyFileSync,
  existsSync,
} from "node:fs";
import { resolve, join } from "node:path";
import { spawnSync } from "node:child_process";
import { accounts } from "../lib/chain.mjs";
const directory = resolve("network/generated"),
  image = "hyperledger/besu:26.10.1";
if (existsSync(join(directory, "genesis.json")))
  throw Error(
    "An existing network is configured. Keep its genesis and validator keys; use docker compose to restart it.",
  );
mkdirSync(directory, { recursive: true });
const config = {
  genesis: {
    config: {
      chainId: 1337,
      berlinBlock: 0,
      qbft: {
        blockperiodseconds: 2,
        epochlength: 30000,
        requesttimeoutseconds: 4,
      },
    },
    nonce: "0x0",
    timestamp: "0x58ee40ba",
    gasLimit: "0x1c9c380",
    difficulty: "0x1",
    mixHash:
      "0x63746963616c2062797a616e74696e65206661756c7420746f6c6572616e6365",
    coinbase: "0x0000000000000000000000000000000000000000",
    alloc: Object.fromEntries(
      accounts.map((a) => [
        a.account.address.slice(2).toLowerCase(),
        { balance: "0x21e19e0c9bab2400000" },
      ]),
    ),
  },
  blockchain: { nodes: { generate: true, count: 4 } },
};
writeFileSync(
  join(directory, "qbftConfigFile.json"),
  JSON.stringify(config, null, 2),
);
const output = "output-" + Date.now();
// Invoke the binary directly: this image's root entry script invokes operator commands
// during its path probe and again at execution, creating the output directory twice.
const result = spawnSync(
  "docker",
  [
    "run",
    "--rm",
    "--entrypoint=/opt/besu/bin/besu",
    "--mount",
    `type=bind,source=${directory},target=/network`,
    image,
    "operator",
    "generate-blockchain-config",
    "--config-file=/network/qbftConfigFile.json",
    "--to=/network/" + output,
    "--private-key-file-name=key",
  ],
  { stdio: "inherit" },
);
if (result.status !== 0)
  throw Error("Besu validator configuration generation failed");
const keys = readdirSync(join(directory, output, "keys")).sort();
copyFileSync(
  join(directory, output, "genesis.json"),
  join(directory, "genesis.json"),
);
const enodes = [];
keys.forEach((key, i) => {
  const node = join(directory, "node" + (i + 1));
  mkdirSync(node, { recursive: true });
  copyFileSync(join(directory, output, "keys", key, "key"), join(node, "key"));
  const pub = readFileSync(
    join(directory, output, "keys", key, "key.pub"),
    "utf8",
  )
    .trim()
    .replace(/^0x/, "");
  enodes.push(`enode://${pub}@172.29.74.${11 + i}:30303`);
});
const permissioning =
  "nodes-allowlist=" +
  JSON.stringify(enodes) +
  "\naccounts-allowlist=" +
  JSON.stringify(
    accounts.slice(0, 11).map((a) => a.account.address.toLowerCase()),
  ) +
  "\n";
writeFileSync(join(directory, "permissions.toml"), permissioning);
for (let i = 1; i <= 4; i++)
  writeFileSync(join(directory, "node" + i, "permissions.toml"), permissioning);
let compose = "name: tracework-qbft\nservices:\n";
for (let i = 1; i <= 4; i++) {
  const flags = [
    "--data-path=/data",
    "--node-private-key-file=/network/key",
    "--genesis-file=/network/genesis.json",
    "--network-id=1337",
    "--p2p-host=172.29.74." + (10 + i),
    "--p2p-port=30303",
    "--nat-method=NONE",
    "--discovery-enabled=false",
    "--static-nodes-file=/network/static-nodes.json",
    "--rpc-http-enabled",
    "--rpc-http-host=0.0.0.0",
    "--rpc-http-port=8545",
    "--rpc-http-api=ETH,NET,WEB3,QBFT,PERM",
    "--host-allowlist=localhost,127.0.0.1",
    "--rpc-http-cors-origins=http://127.0.0.1:5173,http://127.0.0.1:3001,http://127.0.0.1:3002",
    "--permissions-nodes-config-file-enabled=true",
    "--permissions-nodes-config-file=/network/permissions.toml",
    "--permissions-accounts-config-file-enabled=true",
    "--permissions-accounts-config-file=/network/permissions.toml",
    "--min-gas-price=0",
    "--logging=WARN",
  ];
  compose += `  validator${i}:\n    image: ${image}\n    environment:\n      JAVA_OPTS: "-Xms256m -Xmx768m"\n    command: ${JSON.stringify(flags)}\n    volumes:\n      - ./generated/genesis.json:/network/genesis.json:ro\n      - ./generated/node${i}/permissions.toml:/network/permissions.toml\n      - ./generated/static-nodes.json:/network/static-nodes.json:ro\n      - ./generated/node${i}/key:/network/key:ro\n      - validator${i}-data:/data\n    ports:\n      - "127.0.0.1:${8545 + i}:8545"\n    networks:\n      qbft:\n        ipv4_address: 172.29.74.${10 + i}\n`;
}
compose +=
  "networks:\n  qbft:\n    ipam:\n      config:\n        - subnet: 172.29.74.0/24\nvolumes:\n" +
  [1, 2, 3, 4].map((i) => `  validator${i}-data: {}`).join("\n") +
  "\n";
writeFileSync(
  join(directory, "static-nodes.json"),
  JSON.stringify(enodes, null, 2),
);
writeFileSync("network/compose.yml", compose);
console.log(
  "Generated four validators, consistent node/account allowlists and network/compose.yml",
);
console.log("Start: docker compose -f network/compose.yml up -d");
