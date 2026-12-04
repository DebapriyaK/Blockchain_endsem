import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  createWalletClient,
  createPublicClient,
  http,
  custom,
  defineChain,
  zeroHash,
  keccak256,
  toBytes,
} from "viem";
import { mnemonicToAccount } from "viem/accounts";
import "./style.css";
const ZERO = zeroHash,
  short = (s) => (s ? s.slice(0, 8) + "…" + s.slice(-4) : "—");
const states = [
  "",
  "Manager review",
  "Parallel reviews",
  "Authorized",
  "Order issued",
  "Fulfillment declared",
  "Completed",
  "Rejected",
  "Disputed",
];
const tasks = [
  "Submit",
  "Manager review",
  "Finance review",
  "Technical review",
  "Issue order",
  "Declare fulfillment",
  "Accept or dispute",
];
const money = (n) => "₹" + Number(n).toLocaleString("en-IN");
const random = () => {
  const a = crypto.getRandomValues(new Uint8Array(32));
  return "0x" + Array.from(a, (n) => n.toString(16).padStart(2, "0")).join("");
};
async function api(path, options) {
  const r = await fetch("/api" + path, {
    ...options,
    headers: { "Content-Type": "application/json", ...options?.headers },
  });
  const v = await r.json();
  if (!r.ok) throw Error(v.error ?? "Request failed");
  return v;
}
const post = (path, body) =>
  api(path, { method: "POST", body: JSON.stringify(body) });
function App() {
  const [boot, setBoot] = useState(),
    [data, setData] = useState(),
    [wallet, setWallet] = useState(),
    [address, setAddress] = useState(""),
    [demo, setDemo] = useState(false),
    [demoIndex, setDemoIndex] = useState(1);
  const [tab, setTab] = useState("workspace"),
    [selected, setSelected] = useState(""),
    [audit, setAudit] = useState(),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(""),
    [notice, setNotice] = useState(""),
    [showNew, setShowNew] = useState(false),
    [revision, setRevision] = useState(ZERO),
    [decisionStage, setDecisionStage] = useState(),
    [decisionGrant, setDecisionGrant] = useState(ZERO);
  useEffect(() => {
    api("/bootstrap")
      .then(setBoot)
      .catch((e) => setError(e.message));
  }, []);
  const refresh = async () => {
    const d = await api("/state");
    setData(d);
    return d;
  };
  const work = async (label, fn) => {
    setBusy(label);
    setError("");
    setNotice("");
    try {
      await fn();
    } catch (e) {
      setError(e.shortMessage ?? e.message);
    } finally {
      setBusy("");
    }
  };
  const chain =
    boot &&
    defineChain({
      id: boot.deployment.chainId,
      name: "Workflow Lab",
      nativeCurrency: {
        name: "Development Ether",
        symbol: "ETH",
        decimals: 18,
      },
      rpcUrls: { default: { http: [boot.deployment.rpcUrl] } },
    });
  const name = (a) =>
    boot?.accounts.find((v) => v.address.toLowerCase() === a?.toLowerCase())
      ?.name ?? short(a);
  async function connect(useDemo, index = demoIndex) {
    setAudit(null);
    setData(null);
    setWallet(null);
    setAddress("");
    setShowNew(false);
    setRevision(ZERO);
    let wc, who;
    if (useDemo) {
      if (!boot.demoEnabled) throw Error("Local demo wallets disabled");
      const account = mnemonicToAccount(
        "test test test test test test test test test test test junk",
        { addressIndex: index },
      );
      who = account.address;
      wc = createWalletClient({
        account,
        chain,
        transport: http(boot.deployment.rpcUrl),
      });
    } else {
      if (!window.ethereum)
        throw Error("Install a browser wallet, or select a local demo wallet.");
      const transport = custom(window.ethereum);
      wc = createWalletClient({ chain, transport });
      [who] = await wc.requestAddresses();
      try {
        await wc.switchChain({ id: chain.id });
      } catch (e) {
        if (e.code === 4902) {
          await wc.addChain({ chain });
          await wc.switchChain({ id: chain.id });
        } else throw e;
      }
    }
    const challenge = await post("/auth/challenge", { address: who });
    const signature = await wc.signMessage({
      account: wc.account ?? who,
      message: challenge.message,
    });
    await post("/auth/verify", { nonce: challenge.nonce, signature });
    setWallet(wc);
    setAddress(who);
    setDemo(useDemo);
    setAudit(null);
    await refresh();
  }
  useEffect(() => {
    if (!window.ethereum) return;
    const reset = () => {
      setWallet(null);
      setData(null);
      setAddress("");
      setAudit(null);
    };
    window.ethereum.on?.("accountsChanged", reset);
    window.ethereum.on?.("chainChanged", reset);
    return () => {
      window.ethereum.removeListener?.("accountsChanged", reset);
      window.ethereum.removeListener?.("chainChanged", reset);
    };
  }, []);
  async function tx(functionName, args) {
    const p = createPublicClient({
      chain,
      transport: http(boot.deployment.rpcUrl),
      pollingInterval: 150,
    });
    const { request } = await p.simulateContract({
      address: boot.deployment.address,
      abi: boot.abi,
      account: address,
      functionName,
      args,
    });
    const hash = await wallet.writeContract({
        ...request,
        account: wallet.account ?? address,
      }),
      receipt = await p.waitForTransactionReceipt({ hash });
    if (receipt.status !== "success")
      throw Error("Transaction reverted. Refresh the request before retrying.");
    setNotice("Committed · " + short(hash));
    await refresh();
    setAudit(null);
    return receipt;
  }
  async function upload(
    requestId,
    name,
    bytes,
    mime = "text/plain",
    purpose = "document",
  ) {
    const content = btoa(
      Array.from(bytes, (v) => String.fromCharCode(v)).join(""),
    );
    return post("/evidence", { requestId, name, content, mime, purpose });
  }
  const uploadText = (id, name, text, purpose = "document") =>
    upload(id, name, new TextEncoder().encode(text), "text/plain", purpose);
  const r = data?.requests.find((v) => v.id === selected);
  const doNew = async (event) => {
    event.preventDefault();
    const f = new FormData(event.currentTarget);
    await work("Submitting signed request", async () => {
      const id = random(),
        amount = BigInt(f.get("amount"));
      let e;
      const file = f.get("file");
      if (file?.size)
        e = await upload(
          id,
          file.name,
          new Uint8Array(await file.arrayBuffer()),
          file.type || "text/plain",
        );
      else
        e = await uploadText(
          id,
          "quotation.txt",
          `${f.get("title")}\nAmount INR: ${amount}\n${f.get("description")}\nSynthetic academic demonstration.`,
        );
      const pick = (i) => boot.accounts[i].address;
      await tx("submit", [
        {
          id,
          amount,
          evidence: e.commitment,
          previousVersion: revision,
          manager: pick(2),
          finance: pick(3),
          technical: pick(4),
          procurement: pick(5),
          supplier: pick(6),
          buyer: pick(7),
        },
        random(),
      ]);
      setSelected(id);
      setShowNew(false);
      setRevision(ZERO);
    });
  };
  const doAction = async (event) => {
    event.preventDefault();
    const f = new FormData(event.currentTarget);
    await work("Signing workflow decision", async () => {
      const reason = await uploadText(
        r.id,
        "decision-reason.txt",
        f.get("reason"),
        "reason",
      );
      let evidence = r.evidence;
      const file = f.get("file");
      if (file?.size)
        evidence = (
          await upload(
            r.id,
            file.name,
            new Uint8Array(await file.arrayBuffer()),
            file.type || "text/plain",
          )
        ).commitment;
      await tx("act", [
        r.id,
        Number(f.get("stage")),
        f.get("outcome") === "approve",
        evidence,
        reason.commitment,
        f.get("grant") || ZERO,
        BigInt(r.sequence),
        random(),
      ]);
    });
  };
  const doGrant = async (event) => {
    event.preventDefault();
    const f = new FormData(event.currentTarget);
    await work("Creating scoped delegation", async () => {
      await tx("createGrant", [
        random(),
        r.id,
        f.get("parent") || ZERO,
        f.get("delegate"),
        Number(f.get("stage")),
        Number(f.get("actions")),
        BigInt(f.get("cap")),
        BigInt(Math.floor(Date.now() / 1000) + Number(f.get("hours")) * 3600),
      ]);
    });
  };
  const select = (id) => {
    setSelected(id);
    setAudit(null);
  };
  const loadAudit = () =>
    work("Replaying ledger and checking evidence", async () =>
      setAudit(await api("/audit/" + r.id)),
    );
  const activeGrants = data?.grants.filter((g) => g.requestId === r?.id) ?? [];
  const isAuditor = data?.user.isAuditor === true;
  const pendingStages = r
    ? r.state === 1
      ? [1]
      : r.state === 2
        ? [
            ...(r.required & 1 && !(r.approved & 1) ? [2] : []),
            ...(r.required & 2 && !(r.approved & 2) ? [3] : []),
          ]
        : r.state === 3
          ? [4]
          : r.state === 4
            ? [5]
            : r.state === 5
              ? [6]
              : []
    : [];
  const decisionOptions = r?.availableActions ?? [];
  const relevantStages = [
    ...new Set(decisionOptions.map((option) => option.stage)),
  ];
  const selectedStage = relevantStages.includes(decisionStage)
    ? decisionStage
    : relevantStages[0];
  const authorities = decisionOptions.filter(
    (option) => option.stage === selectedStage,
  );
  const authority =
    authorities.find((option) => option.grant === decisionGrant) ??
    authorities[0];
  return (
    <div className="shell">
      <aside className="sidebar">
        <a className="brand" href="/">
          t<span>Tracework</span>
          <small>WORKFLOW PROVENANCE LAB</small>
        </a>
        <div className="nav-label">CONTROL ROOM</div>
        <nav>
          {[
            ["workspace", "▦", "Workspace"],
            ["architecture", "◫", "System modules"],
            ["admin", "⚙", "Administration"],
          ].map(([id, icon, label]) => (
            <button
              className={tab === id ? "active" : ""}
              onClick={() => setTab(id)}
              key={id}
            >
              <span>{icon}</span>
              {label}
            </button>
          ))}
        </nav>
        <div className="side-note">
          <div className="pulse" />
          SHARED RECORD
          <br />
          <strong>Every decision has a history.</strong>
          <p>Signed actions. Versioned policies. Traceable authority.</p>
        </div>
        <div className="chain-note">
          {boot ? "Chain " + boot.deployment.chainId : "Connecting…"}
          <br />
          Contract {short(boot?.deployment.address)}
        </div>
      </aside>
      <main>
        <header>
          <div>
            <span className="eyebrow">ENTERPRISE ACCOUNTABILITY</span>
            <h1>
              {tab === "workspace"
                ? "Decision workspace"
                : tab === "architecture"
                  ? "Six modules. One accountable process."
                  : "Policy & membership"}
            </h1>
          </div>
          <div className="wallet-area">
            {address ? (
              <>
                <span className="avatar">{name(address)[0]}</span>
                <div>
                  <strong>{name(address)}</strong>
                  <small>
                    {short(address)}
                    {demo ? " · demo signer" : ""}
                  </small>
                </div>
                <button
                  className="quiet"
                  onClick={() =>
                    work("Signing out", async () => {
                      await post("/auth/logout", {});
                      setWallet(null);
                      setData(null);
                      setAddress("");
                      setAudit(null);
                      setShowNew(false);
                      setRevision(ZERO);
                    })
                  }
                >
                  Disconnect
                </button>
              </>
            ) : (
              <button
                className="primary"
                disabled={!boot || !!busy}
                onClick={() => work("Connecting wallet", () => connect(false))}
              >
                Connect wallet ↗
              </button>
            )}
          </div>
        </header>
        {boot?.demoEnabled && (
          <div className="demo-bar">
            <span>
              <b>LOCAL DEMO</b> Public development keys · synthetic data only
            </span>
            <div>
              <select
                aria-label="Demo actor"
                value={demoIndex}
                onChange={(e) => setDemoIndex(Number(e.target.value))}
              >
                {boot.accounts
                  .filter((a) => a.role)
                  .map((a) => (
                    <option key={a.address} value={boot.accounts.indexOf(a)}>
                      {a.name}
                    </option>
                  ))}
              </select>
              <button
                disabled={!!busy}
                onClick={() =>
                  work("Signing in as " + boot.accounts[demoIndex].name, () =>
                    connect(true),
                  )
                }
              >
                Use demo wallet →
              </button>
            </div>
          </div>
        )}
        {error && (
          <div role="alert" className="alert error">
            {error}
            <button onClick={() => setError("")}>×</button>
          </div>
        )}
        {notice && <div className="alert success">{notice}</div>}
        {busy && (
          <div className="loading" role="status">
            <span className="spinner" />
            {busy}…
          </div>
        )}
        {tab === "architecture" ? (
          <>
            <p className="intro">
              The portal coordinates work. The ledger enforces workflow and
              policy rules. Private documents stay in the evidence module; the
              auditor checks their commitments against the signed history.
            </p>
            <div className="modules">
              {[
                [
                  "01",
                  "User portal",
                  "Create requests, review tasks, sign decisions, inspect history.",
                ],
                [
                  "02",
                  "Workflow management",
                  "Sequential stages, amount-based branches, parallel ALL-required join.",
                ],
                [
                  "03",
                  "Policy & delegation",
                  "Immutable policy versions, role checks, separation of duties, two-hop authority.",
                ],
                [
                  "04",
                  "Blockchain ledger",
                  "Atomic transitions, operation IDs, event sequence and action hash chain.",
                ],
                [
                  "05",
                  "Evidence management",
                  "Private documents, random salts, SHA-256 commitments, authorized downloads.",
                ],
                [
                  "06",
                  "Provenance & audit",
                  "Actor–activity–entity graph, historical replay, integrity checks and export.",
                ],
              ].map(([i, title, text]) => (
                <article className="module" key={i}>
                  <span>{i}</span>
                  <h2>{title}</h2>
                  <p>{text}</p>
                </article>
              ))}
            </div>
            <div className="callout">
              Workflow and policy enforcement execute in Solidity on the ledger.
              The graph and SQLite index can be rebuilt from committed events.
              Document truth and availability remain external responsibilities.
            </div>
          </>
        ) : tab === "admin" ? (
          <>
            <p className="intro">
              Policies are append-only versions. New requests bind to the active
              version; existing requests retain their original rules. Membership
              changes advance a role epoch and invalidate older principal
              grants.
            </p>
            <div className="admin-grid">
              <section className="panel">
                <h2>Publish a policy version</h2>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const f = new FormData(e.currentTarget);
                    work("Publishing policy", () =>
                      tx("publishPolicy", [
                        Number(f.get("version")),
                        BigInt(f.get("threshold")),
                        Number(f.get("mask")),
                      ]),
                    );
                  }}
                >
                  <label>
                    New version
                    <input
                      name="version"
                      type="number"
                      min="1"
                      required
                      defaultValue="2"
                    />
                  </label>
                  <label>
                    High-value threshold (INR)
                    <input
                      name="threshold"
                      type="number"
                      min="1"
                      required
                      defaultValue="10000"
                    />
                  </label>
                  <label>
                    Required extra reviews
                    <select name="mask">
                      <option value="3">Finance AND technical</option>
                      <option value="1">Finance only</option>
                      <option value="2">Technical only</option>
                      <option value="0">Manager only</option>
                    </select>
                  </label>
                  <button className="primary" disabled={!wallet || !!busy}>
                    Sign & publish
                  </button>
                </form>
              </section>
              <section className="panel">
                <h2>Update member roles</h2>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const f = new FormData(e.currentTarget),
                      a = boot.accounts[Number(f.get("member"))];
                    work("Updating membership", () =>
                      tx("enroll", [
                        a.address,
                        BigInt(f.get("roles")),
                        Number(f.get("org")),
                        keccak256(toBytes("person:" + a.name)),
                      ]),
                    );
                  }}
                >
                  <label>
                    Enrolled person
                    <select name="member">
                      {boot?.accounts
                        .filter((a) => a.role)
                        .map((a) => (
                          <option
                            key={a.address}
                            value={boot.accounts.indexOf(a)}
                          >
                            {a.name}
                          </option>
                        ))}
                    </select>
                  </label>
                  <label>
                    Role bitmask (0 revokes all)
                    <input
                      name="roles"
                      type="number"
                      min="0"
                      max="255"
                      defaultValue="0"
                      required
                    />
                  </label>
                  <label>
                    Organization
                    <select name="org">
                      <option value="1">Buyer organization</option>
                      <option value="2">Supplier organization</option>
                    </select>
                  </label>
                  <button className="primary" disabled={!wallet || !!busy}>
                    Sign role update
                  </button>
                </form>
                <small>
                  Role bits: requester 1 · manager 2 · finance 4 · technical 8 ·
                  procurement 16 · supplier 32 · buyer 64 · auditor 128.
                  Contract administrator only.
                </small>
              </section>
            </div>
          </>
        ) : (
          <>
            <div className="stats">
              <div>
                <span>VISIBLE REQUESTS</span>
                <strong>{data?.requests.length ?? "—"}</strong>
                <small>Assigned to your identity</small>
              </div>
              <div>
                <span>IN PROGRESS</span>
                <strong>
                  {data?.requests.filter((v) => v.state < 6).length ?? "—"}
                </strong>
                <small>Awaiting signed actions</small>
              </div>
              <div>
                <span>COMPLETED</span>
                <strong>
                  {data?.requests.filter((v) => v.state === 6).length ?? "—"}
                </strong>
                <small>Accepted by the buyer</small>
              </div>
              <div className="verified">
                <span>LEDGER INTEGRITY</span>
                <strong>{data ? "✓ Verified" : "Connect"}</strong>
                <small>
                  {data
                    ? "Replay at block " + data.checkpoint.blockNumber
                    : "Sign in to inspect history"}
                </small>
              </div>
            </div>
            <div className="section-heading">
              <div>
                <h2>Procurement requests</h2>
                <p>Follow the decision, the authority, and the evidence.</p>
              </div>
              <div className="row">
                <button
                  className="secondary"
                  disabled={!wallet || !!busy}
                  onClick={() => work("Refreshing ledger", refresh)}
                >
                  ↻ Refresh
                </button>
                <button
                  className="primary"
                  disabled={!wallet || !!busy}
                  onClick={() => {
                    setRevision(ZERO);
                    setShowNew(true);
                  }}
                >
                  + New request
                </button>
              </div>
            </div>
            {showNew && (
              <section className="panel new-request">
                <div className="section-heading">
                  <h2>
                    {revision !== ZERO
                      ? "New evidence version · fresh approvals"
                      : "Create a request"}
                  </h2>
                  <button className="quiet" onClick={() => setShowNew(false)}>
                    Close ×
                  </button>
                </div>
                <form onSubmit={doNew}>
                  <div className="form-grid">
                    <label>
                      Request title
                      <input
                        name="title"
                        placeholder="e.g. Laboratory equipment purchase"
                        required
                        maxLength="120"
                      />
                    </label>
                    <label>
                      Amount (INR, whole rupees)
                      <input
                        name="amount"
                        type="number"
                        min="1"
                        max="1000000000"
                        required
                        defaultValue="40000"
                      />
                    </label>
                  </div>
                  <label>
                    Quotation details
                    <textarea
                      name="description"
                      placeholder="Describe the synthetic procurement and quotation."
                      required
                    />
                  </label>
                  <label>
                    Quotation document (optional, max 2 MiB)
                    <input
                      name="file"
                      type="file"
                      accept=".txt,.json,.pdf,.png,.jpg,.jpeg"
                    />
                  </label>
                  <p className="muted">
                    The current policy and this evidence version are frozen on
                    submission. Demo assignments: Manager → Finance + Technical
                    → Procurement → Supplier → Buyer.
                  </p>
                  <button className="primary" disabled={!!busy}>
                    Commit evidence & sign request
                  </button>
                </form>
              </section>
            )}
            <div className="workspace-grid">
              <section className="request-list">
                {data?.requests.length ? (
                  data.requests
                    .slice()
                    .reverse()
                    .map((v) => (
                      <button
                        key={v.id}
                        data-request-id={v.id}
                        className={
                          "request-card " +
                          (selected === v.id ? "selected" : "")
                        }
                        onClick={() => select(v.id)}
                      >
                        <div className="row spread">
                          <span className="request-id">
                            PR · {v.id.slice(2, 10).toUpperCase()}
                          </span>
                          <span className={"status s" + v.state}>
                            {states[v.state]}
                          </span>
                        </div>
                        <strong>{money(v.amount)}</strong>
                        <p>
                          Policy V{v.policy} <span>·</span>{" "}
                          {v.required
                            ? "Additional review required"
                            : "Manager approval path"}
                        </p>
                        <div className="row spread">
                          <small>{v.actions.length} signed events</small>
                          <span>↗</span>
                        </div>
                      </button>
                    ))
                ) : (
                  <div className="empty">
                    <div className="empty-icon">▤</div>
                    <h3>
                      {wallet
                        ? "Your queue is clear"
                        : "Connect to your workspace"}
                    </h3>
                    <p>
                      {wallet
                        ? "Create a synthetic purchase request, or choose an actor assigned to an existing one."
                        : "Use an enrolled browser wallet or a local demo signer to start."}
                    </p>
                  </div>
                )}
              </section>
              <section className="detail">
                {!r ? (
                  <div className="panel placeholder">
                    <span>◎</span>
                    <h2>A complete decision trail</h2>
                    <p>
                      Select a request to inspect its current stage, delegated
                      authority, evidence and signed history.
                    </p>
                    <div className="mini-process">
                      Request → Review → Order → Delivery → Acceptance
                    </div>
                  </div>
                ) : (
                  <>
                    <div
                      className="panel request-detail"
                      data-request-id={r.id}
                    >
                      <div className="row spread">
                        <span className="eyebrow">
                          REQUEST {r.id.slice(2, 10).toUpperCase()}
                        </span>
                        <span className={"status s" + r.state}>
                          {states[r.state]}
                        </span>
                      </div>
                      <h2>
                        {money(r.amount)} <small>procurement request</small>
                      </h2>
                      <div className="facts">
                        <div>
                          <span>REQUESTER</span>
                          <b>{name(r.requester)}</b>
                        </div>
                        <div>
                          <span>POLICY</span>
                          <b>Version {r.policy}</b>
                        </div>
                        <div>
                          <span>SEQUENCE</span>
                          <b>{r.sequence} events</b>
                        </div>
                      </div>
                      <div className="process">
                        {[
                          "Manager",
                          "Finance",
                          "Technical",
                          "Order",
                          "Fulfillment",
                          "Buyer",
                        ].map((t, i) => (
                          <div
                            key={t}
                            className={
                              r.actions.some((a) => a.kind === i + 1)
                                ? "done"
                                : pendingStages.includes(i + 1)
                                  ? "current"
                                  : ""
                            }
                          >
                            <span>
                              {r.actions.some((a) => a.kind === i + 1)
                                ? "✓"
                                : i + 1}
                            </span>
                            <small>{t}</small>
                          </div>
                        ))}
                      </div>
                      <div className="row">
                        <button
                          className="secondary"
                          onClick={loadAudit}
                          disabled={!!busy}
                        >
                          {isAuditor
                            ? "Verify & inspect provenance ↗"
                            : "Verify documents ↗"}
                        </button>
                        {r.requester.toLowerCase() ===
                          address.toLowerCase() && (
                          <button
                            className="quiet"
                            onClick={() => {
                              setRevision(r.id);
                              setShowNew(true);
                            }}
                          >
                            Revise quotation
                          </button>
                        )}
                      </div>
                      {r.previousVersion !== ZERO && (
                        <p className="muted">
                          Revises {short(r.previousVersion)}. Earlier approvals
                          apply only to the earlier version.
                        </p>
                      )}
                    </div>
                    {relevantStages.length > 0 && (
                      <section className="panel">
                        <h2>Record a decision</h2>
                        <form
                          key={`${address}:${demoIndex}:${r.id}:${r.sequence}:${JSON.stringify(decisionOptions)}`}
                          onSubmit={doAction}
                        >
                          <div className="form-grid">
                            <label>
                              Available stage
                              <select
                                name="stage"
                                value={selectedStage}
                                onChange={(event) => {
                                  setDecisionStage(Number(event.target.value));
                                  setDecisionGrant(ZERO);
                                }}
                              >
                                {relevantStages.map((i) => (
                                  <option key={i} value={i}>
                                    {tasks[i]}
                                  </option>
                                ))}
                              </select>
                            </label>
                            <label>
                              Outcome
                              <select
                                key={`${selectedStage}:${authority?.grant}`}
                                name="outcome"
                              >
                                {authority?.outcomes.includes("approve") && (
                                  <option value="approve">
                                    Approve / confirm
                                  </option>
                                )}
                                {authority?.outcomes.includes("reject") && (
                                  <option value="reject">
                                    Reject / dispute
                                  </option>
                                )}
                              </select>
                            </label>
                          </div>
                          <label>
                            Authority
                            <select
                              name="grant"
                              value={authority?.grant ?? ZERO}
                              onChange={(event) =>
                                setDecisionGrant(event.target.value)
                              }
                            >
                              {authorities.map((option) => {
                                const grant = activeGrants.find(
                                  (g) => g.id === option.grant,
                                );
                                return (
                                  <option
                                    key={option.grant}
                                    value={option.grant}
                                  >
                                    {option.grant === ZERO
                                      ? "My assigned role (direct)"
                                      : `${tasks[option.stage]} · ${grant?.depth} hop · ${short(option.grant)}`}
                                  </option>
                                );
                              })}
                            </select>
                          </label>
                          <label>
                            Recorded reason
                            <textarea
                              name="reason"
                              required
                              minLength="3"
                              maxLength="3000"
                              placeholder="Explain the decision and the evidence considered."
                            />
                          </label>
                          <label>
                            Supporting evidence (optional; otherwise quotation
                            is referenced)
                            <input
                              name="file"
                              type="file"
                              accept=".txt,.json,.pdf,.png,.jpg,.jpeg"
                            />
                          </label>
                          <button className="primary" disabled={!!busy}>
                            Sign decision →
                          </button>
                          <small className="muted">
                            The contract checks your role, authority,
                            dependencies and current sequence. A stale
                            transaction requires an explicit refresh and a new
                            signature.
                          </small>
                        </form>
                      </section>
                    )}
                    <section className="panel">
                      <div className="row spread">
                        <h2>Decision history</h2>
                        <small className="muted">Ledger order</small>
                      </div>
                      <div className="timeline">
                        {r.actions.map((a) => (
                          <div className="timeline-item" key={a.id}>
                            <div className="timeline-dot" />
                            <div>
                              <b>
                                {tasks[a.kind]}{" "}
                                {a.kind > 0
                                  ? a.approve
                                    ? "· Confirmed"
                                    : "· Rejected / disputed"
                                  : ""}
                              </b>
                              <p>
                                {name(a.actor)}
                                {a.actor !== a.principal
                                  ? " acting for " + name(a.principal)
                                  : ""}{" "}
                                <span>·</span>{" "}
                                {new Date(
                                  Number(a.timestamp) * 1000,
                                ).toLocaleString()}
                              </p>
                              <small>
                                Authority epoch {a.epoch} · Tx{" "}
                                {short(a.transactionHash)}
                              </small>
                            </div>
                            <span className="sequence">#{a.sequence}</span>
                          </div>
                        ))}
                      </div>
                    </section>
                    <details className="panel">
                      <summary>
                        Scoped delegation{" "}
                        <small>{activeGrants.length} grants</small>
                      </summary>
                      <p className="muted">
                        Review stages only. A child grant must narrow its
                        parent's scope, actions, cap and expiry. Revoking a
                        parent stops future use of descendants.
                      </p>
                      <form onSubmit={doGrant}>
                        <div className="form-grid">
                          <label>
                            Stage
                            <select name="stage">
                              {[1, 2, 3].map((i) => (
                                <option key={i} value={i}>
                                  {tasks[i]}
                                </option>
                              ))}
                            </select>
                          </label>
                          <label>
                            Delegate
                            <select name="delegate">
                              {boot.accounts
                                .filter((a) =>
                                  [8, 9, 3, 4].includes(
                                    boot.accounts.indexOf(a),
                                  ),
                                )
                                .map((a) => (
                                  <option key={a.address} value={a.address}>
                                    {a.name}
                                  </option>
                                ))}
                            </select>
                          </label>
                          <label>
                            Amount cap (INR)
                            <input
                              name="cap"
                              type="number"
                              min={r.amount}
                              defaultValue={r.amount}
                              required
                            />
                          </label>
                          <label>
                            Expires in hours
                            <input
                              name="hours"
                              type="number"
                              min="1"
                              max="720"
                              defaultValue="24"
                              required
                            />
                          </label>
                          <label>
                            Actions
                            <select name="actions">
                              <option value="3">Approve and reject</option>
                              <option value="1">Approve only</option>
                              <option value="2">Reject only</option>
                            </select>
                          </label>
                          <label>
                            Parent authority
                            <select name="parent">
                              <option value={ZERO}>My assigned role</option>
                              {activeGrants
                                .filter(
                                  (g) =>
                                    g.delegate.toLowerCase() ===
                                      address.toLowerCase() &&
                                    g.depth === 1 &&
                                    !g.revoked,
                                )
                                .map((g) => (
                                  <option key={g.id} value={g.id}>
                                    {short(g.id)} · {tasks[g.stage]}
                                  </option>
                                ))}
                            </select>
                          </label>
                        </div>
                        <button className="secondary" disabled={!!busy}>
                          Sign delegation
                        </button>
                      </form>
                      {activeGrants.map((g) => (
                        <div className="grant" key={g.id}>
                          <div>
                            <b>
                              {name(g.issuer)} → {name(g.delegate)}
                            </b>
                            <small>
                              {tasks[g.stage]} · {g.depth} hop · cap{" "}
                              {money(g.cap)} · expires{" "}
                              {new Date(
                                Number(g.expiry) * 1000,
                              ).toLocaleString()}{" "}
                              {g.revoked ? "· REVOKED" : ""}
                            </small>
                          </div>
                          {!g.revoked && (
                            <button
                              className="quiet"
                              disabled={!!busy}
                              onClick={() =>
                                work("Revoking authority", () =>
                                  tx("revokeGrant", [g.id]),
                                )
                              }
                            >
                              Revoke
                            </button>
                          )}
                        </div>
                      ))}
                    </details>
                    {audit && (
                      <section className="panel audit-panel">
                        <div className="row spread">
                          <h2>
                            {isAuditor
                              ? "Provenance & integrity"
                              : "Document integrity"}
                          </h2>
                          <span className="status s6">
                            {audit.ok ? "Replay verified" : "Replay failed"}
                          </span>
                        </div>
                        <p className="muted">
                          Historical policy, authority, dependencies and action
                          hashes checked at block {audit.checkpoint.blockNumber}
                          .
                        </p>
                        {isAuditor && audit.graph && (
                          <div className="audit-counts">
                            <div>
                              <strong>{audit.graph.nodes.length}</strong>
                              <small>Typed nodes</small>
                            </div>
                            <div>
                              <strong>{audit.graph.edges.length}</strong>
                              <small>Relationships</small>
                            </div>
                          </div>
                        )}
                        <h3>Evidence commitments</h3>
                        {audit.evidence.map((e) => (
                          <div className="evidence" key={e.commitment}>
                            <div>
                              <b>{e.name ?? "Unavailable document"}</b>
                              <small>{short(e.commitment)}</small>
                            </div>
                            <span className={"evidence-status " + e.status}>
                              {e.status}
                            </span>
                            {e.status === "verified" && (
                              <a href={"/api/evidence/" + e.commitment}>↓</a>
                            )}
                          </div>
                        ))}
                        {boot.demoEnabled &&
                          audit.demoTransactions?.length > 0 && (
                            <details className="demo-transaction-log">
                              <summary>Demo transaction log</summary>
                              <p className="muted">
                                Local demo only. These are ledger records signed
                                by this account, showing the evidence
                                fingerprints attached to each action. Document
                                contents and salts are excluded. The full
                                provenance view remains Auditor-only.
                              </p>
                              <pre>
                                {JSON.stringify(
                                  audit.demoTransactions,
                                  null,
                                  2,
                                )}
                              </pre>
                            </details>
                          )}
                        {isAuditor && audit.graph && (
                          <>
                            <h3>What supported each decision?</h3>
                            {r.actions.map((a) => (
                              <div className="graph-row" key={a.id}>
                                <span>{name(a.actor)}</span>
                                <i>acted as →</i>
                                <span>{name(a.principal)}</span>
                                <i>for →</i>
                                <span>{tasks[a.kind]}</span>
                                <i>using →</i>
                                <span>Policy V{r.policy}</span>
                              </div>
                            ))}
                            <details>
                              <summary>
                                Inspect typed graph and authority links
                              </summary>
                              <pre>{JSON.stringify(audit.graph, null, 2)}</pre>
                            </details>
                          </>
                        )}
                        {isAuditor && (
                          <a
                            className="secondary export"
                            href={"/api/export/" + r.id}
                          >
                            Export private audit bundle ↓
                          </a>
                        )}
                        <p className="muted">
                          {audit.trust} Content verification checks committed
                          bytes; it does not establish document truth or
                          physical delivery.
                        </p>
                      </section>
                    )}
                  </>
                )}
              </section>
            </div>
          </>
        )}
        <footer>
          TRACEWORK · Academic prototype{" "}
          <span>Evidence integrity ≠ evidence truth · Synthetic data only</span>
        </footer>
      </main>
    </div>
  );
}
createRoot(document.getElementById("root")).render(<App />);
