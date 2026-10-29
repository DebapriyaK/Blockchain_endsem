# Local QBFT experiment

Four Besu 26.10.1 Linux containers run through Docker Desktop. RPC ports 8546–8549 bind to 127.0.0.1. The private Docker subnet is 172.29.74.0/24. Static peers and matching per-node node/account allowlists restrict the local fixture. All demo signer balances are allocated at genesis; these keys are public development fixtures.

Generate once with `node scripts/besu.mjs`, then run `docker compose -f network/compose.yml up -d`. Existing generated keys/genesis are protected from accidental overwrite. Persistent Docker volumes must always be paired with their original genesis and keys. The generator invokes the Besu binary directly because this image's root entrypoint probes operator commands before executing them and otherwise creates the output twice. Each allowlist is writable because Besu normalizes/persists it at startup; synchronize intended permissioning changes across nodes.

The genesis enables Berlin, chain 1337, 30 million block gas, two-second QBFT block period, epoch length 30000 and four-second initial request timeout. Compilation targets Berlin to match the deliberately bounded experiment. This is not a recommendation to disable newer forks on an existing production network. JVM settings are 256 MiB initial/768 MiB maximum per local fixture; the measured small workload does not establish a general memory requirement or enterprise capacity.

Deploy using RPC_URL http://127.0.0.1:8546, CHAIN_ID 1337, DEPLOYMENT_FILE .runtime/besu-deployment.json. Run scripts/network-test.mjs to execute actual contract transitions and four/three/two/four-validator availability observations. All containers are restored after the test. If a run is interrupted outside the process's control, `docker compose -f network/compose.yml start` restores all four.

`docker compose -f network/compose.yml stop` preserves the network. No cleanup command that deletes volumes is needed for normal use. Generated files and keys are excluded from version control; the generator is the reproducible source. Local RPC includes QBFT/PERM APIs for inspection and is not exposed on external interfaces. Network consensus is distinct from manager/finance/technical business approvals.

Official references: [QBFT tutorial](https://docs.besu-eth.org/private-networks/tutorials/qbft), [permissioning tutorial](https://docs.besu-eth.org/private-networks/tutorials/permissioning), [release 26.10.1](https://github.com/besu-eth/besu/releases/tag/26.10.1). Measured results are in [../evaluation/RESULTS.md](../evaluation/RESULTS.md).
