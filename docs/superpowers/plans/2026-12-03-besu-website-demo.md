# Besu Website Demo Implementation Plan

> For execution in this chat using the executing-plans workflow. The user selected the existing demo-wallet selector for the local Besu demonstration.

Goal: Start the existing four-validator Besu network and serve the procurement website with browser-signed fixture transactions, then verify submission through independent audit.

Design: Keep the same contract, participants, UI and private evidence API. Add an explicit local-only Besu demo-wallet option and a dedicated startup command at http://127.0.0.1:3002, with separate evidence/session storage. Preserve existing genesis, keys, volumes, deployment and Hardhat configuration. Verify chain, run, genesis, deployed bytecode and four readers before serving. Never silently replace an existing deployment when identity checks fail. The user chose the demo selector over an external wallet; public fixture keys remain restricted to the local educational network.

Tech stack: Existing Node ESM, Express, viem, Solidity, Chrome/Playwright and Docker Compose/Besu. No new dependencies.

- [x] Add bootstrap tests proving Hardhat's existing default, Besu opt-in, and rejection of remote origins/RPCs and unsupported chains. Run before implementation and confirm the opt-in case fails.
- [x] Implement the minimal bootstrap configuration guard. Add a Besu-specific startup script and npm command, with Docker prerequisite messaging, bounded readiness checks, source/deployment verification, separate storage and port-conflict handling. Extend allowed local RPC CORS origins to 3002.
- [x] Make the browser walkthrough output-directory and expected-chain aware. On Besu, verify the actual committed request and checkpoint from all four validator readers. Preserve original Hardhat evidence. Make audit mutation checks accept an explicit bundle/output directory.
- [x] Run bootstrap tests, full isolated suite, build and formatting checks. Start Besu website, complete the browser workflow, verify private evidence and exports, and check a bundle through a second validator endpoint. Save dated evidence and update startup documentation.

Execution findings: The existing contract's executable creation code and constructor arguments match the current build; only the Solidity IPFS metadata digest differs. Added narrowly scoped metadata-digest normalization and regression checks. The actual Besu browser run exposed node-side signing caused by overriding viem's local account with an address; preserved the local account for both login and workflow signatures. Fresh code review found startup cancellation needed to abort child processes and readiness waits; corrected and reviewed. The shared cross-port cookie remains documented; use one backend per browser profile. See [verification record](../../BESU_WEBSITE_VERIFICATION.md) for measured outcomes and scope.

Review focus: Explicit opt-in must not enable public fixture signing for remote networks; stopped Docker must have an actionable message; saved deployment mismatches must fail; private storage must not mix Hardhat and Besu sessions; a green browser workflow must actually refer to chain 1337 and agree with all four readers.

Scope: No contract behavior changes, no new business features and no changes to the existing report or presentation artifacts. Work in this shared checkout for the requested live demo; leave the user's report changes intact. Do not create a worktree or commit without a request.
