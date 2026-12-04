import express from "express";
import { randomBytes, createHash } from "node:crypto";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { createSiweMessage } from "viem/siwe";
import { verifyMessage, isAddress } from "viem";
import { accounts, read, ZERO } from "../lib/chain.mjs";
import { ledgerAudit, json } from "../lib/audit.mjs";
const tokenHash = (s) => createHash("sha256").update(s).digest("hex");
export function createApp(
  c,
  store,
  {
    origin = process.env.APP_ORIGIN ?? "http://127.0.0.1:3001",
    allowBesuDemo = process.env.ALLOW_BESU_DEMO === "1",
  } = {},
) {
  const app = express(),
    allowed = new URL(origin);
  let administrator;
  const localHttp = (url) => {
    try {
      const value = new URL(url);
      return (
        value.protocol === "http:" &&
        ["localhost", "127.0.0.1"].includes(value.hostname)
      );
    } catch {
      return false;
    }
  };
  const demoEnabled =
    localHttp(origin) &&
    localHttp(c.d.rpcUrl) &&
    (c.d.chainId === 31337 || (c.d.chainId === 1337 && allowBesuDemo));
  app.disable("x-powered-by");
  app.set("json replacer", (_, v) =>
    typeof v === "bigint" ? v.toString() : v,
  );
  app.use((req, res, next) => {
    res.set({
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "same-origin",
      "Cache-Control": "no-store",
    });
    if (
      req.method !== "GET" &&
      req.headers.origin &&
      req.headers.origin !== origin
    )
      return res.status(403).json({ error: "Unexpected origin" });
    next();
  });
  app.use(express.json({ limit: "4mb" }));
  app.use((req, res, next) => {
    if (
      req.method === "POST" &&
      (!req.body || typeof req.body !== "object" || Array.isArray(req.body))
    )
      return res.status(400).json({ error: "A JSON object is required" });
    next();
  });
  const limits = new Map();
  const limit = (req, res, next) => {
    const now = Date.now(),
      k = req.ip;
    let value = limits.get(k);
    if (!value || now > value.until) {
      value = { until: now + 60000, count: 0 };
      limits.set(k, value);
    }
    if (++value.count > 40)
      return res
        .status(429)
        .json({ error: "Too many authentication attempts" });
    next();
  };
  app.get("/api/health", (_req, res) => res.json({ ok: true }));
  app.get("/api/bootstrap", async (_req, res) => {
    res.json({
      deployment: c.d,
      abi: c.abi,
      accounts: accounts.map((a) => ({
        name: a.name,
        address: a.account.address,
        role: a.role,
      })),
      demoEnabled,
    });
  });
  app.post("/api/auth/challenge", limit, async (req, res) => {
    const address = req.body.address;
    if (typeof address !== "string" || !isAddress(address))
      return res.status(400).json({ error: "Valid wallet address required" });
    const m = await read(c, "members", [address]);
    if (m[0] === 0n)
      return res
        .status(403)
        .json({ error: "Wallet is not enrolled with an active role" });
    const nonce = randomBytes(16).toString("hex"),
      expires = Date.now() + 5 * 60000;
    const message = createSiweMessage({
      address,
      chainId: c.d.chainId,
      domain: allowed.host,
      uri: origin,
      version: "1",
      nonce,
      issuedAt: new Date(),
      expirationTime: new Date(expires),
      statement:
        "Sign in to Tracework. This signature does not approve a workflow action.",
    });
    store.db.prepare("DELETE FROM challenges WHERE expires<?").run(Date.now());
    store.db
      .prepare("INSERT INTO challenges VALUES(?,?,?,?)")
      .run(nonce, address.toLowerCase(), message, expires);
    res.json({ nonce, message });
  });
  app.post("/api/auth/verify", limit, async (req, res) => {
    const { nonce, signature } = req.body;
    if (typeof nonce !== "string" || typeof signature !== "string")
      return res
        .status(400)
        .json({ error: "Nonce and wallet signature are required" });
    const row = store.db
      .prepare("SELECT * FROM challenges WHERE nonce=?")
      .get(nonce ?? "");
    if (!row || row.expires < Date.now())
      return res.status(401).json({ error: "Challenge expired or consumed" });
    let valid = false;
    try {
      valid = await verifyMessage({
        address: row.address,
        message: row.message,
        signature,
      });
    } catch {}
    if (!valid)
      return res.status(401).json({ error: "Invalid wallet signature" });
    if (
      store.db.prepare("DELETE FROM challenges WHERE nonce=?").run(nonce)
        .changes !== 1
    )
      return res.status(401).json({ error: "Challenge already consumed" });
    const token = randomBytes(32).toString("hex");
    store.db
      .prepare("INSERT INTO sessions VALUES(?,?,?)")
      .run(tokenHash(token), row.address, Date.now() + 8 * 3600000);
    res
      .cookie("tracework", token, {
        httpOnly: true,
        sameSite: "strict",
        secure: allowed.protocol === "https:",
        maxAge: 8 * 3600000,
        path: "/",
      })
      .json({ address: row.address });
  });
  const auth = async (req, res, next) => {
    const token = (req.headers.cookie ?? "")
      .split(";")
      .map((s) => s.trim())
      .find((s) => s.startsWith("tracework="))
      ?.slice(10);
    const session =
      token &&
      store.db
        .prepare("SELECT * FROM sessions WHERE token=? AND expires>?")
        .get(tokenHash(token), Date.now());
    if (!session)
      return res
        .status(401)
        .json({ error: "Connect and sign in with an enrolled wallet" });
    const m = await read(c, "members", [session.address]);
    if (!m[0]) return res.status(403).json({ error: "Membership revoked" });
    if (administrator === undefined)
      administrator = (await read(c, "admin")).toLowerCase();
    req.user = {
      address: session.address,
      roles: m[0],
      isAuditor: (m[0] & 128n) !== 0n && session.address !== administrator,
    };
    next();
  };
  app.post("/api/auth/logout", (req, res) => {
    const token = (req.headers.cookie ?? "").match(/tracework=([^;]+)/)?.[1];
    if (token)
      store.db
        .prepare("DELETE FROM sessions WHERE token=?")
        .run(tokenHash(token));
    res.clearCookie("tracework").json({ ok: true });
  });
  const allowedRequest = (user, r) =>
    user.isAuditor ||
    [
      r.requester,
      r.manager,
      r.finance,
      r.technical,
      r.procurement,
      r.supplier,
      r.buyer,
    ].some((a) => a?.toLowerCase() === user.address);
  const canSee = async (user, r, grants) => {
    if (allowedRequest(user, r)) return true;
    for (const g of grants)
      if (
        g.requestId === r.id &&
        g.delegate.toLowerCase() === user.address &&
        (await read(c, "liveGrant", [g.id]))
      )
        return true;
    return false;
  };
  const privateReason = (row, result) =>
    row?.purpose === "reason" ||
    row?.name === "decision-reason.txt" ||
    result.requests.some((r) =>
      r.actions.some((a) => a.reason === row?.commitment),
    );
  const authorizeEvidence = async (user, row, result) => {
    if (row.owner === user.address || user.isAuditor) return true;
    result ??= await ledgerAudit(c);
    if (privateReason(row, result)) return false;
    const request = result.requests.find((r) => r.id === row.request_id);
    return Boolean(request && (await canSee(user, request, result.grants)));
  };
  const participantRequest = (user, request) =>
    user.isAuditor
      ? request
      : {
          ...request,
          actions: request.actions.map((action) => {
            const { reason, ...visible } = action;
            if (reason && store.getEvidence(reason)?.owner === user.address)
              visible.reason = reason;
            return visible;
          }),
        };
  const decisionOptions = async (user, request, grants) => {
    const stages =
      request.state === 1
        ? [1]
        : request.state === 2
          ? [
              ...(request.required & 1 && !(request.approved & 1) ? [2] : []),
              ...(request.required & 2 && !(request.approved & 2) ? [3] : []),
            ]
          : request.state >= 3 && request.state <= 5
            ? [request.state + 1]
            : [];
    const assigned = [
      request.requester,
      request.manager,
      request.finance,
      request.technical,
      request.procurement,
      request.supplier,
      request.buyer,
    ];
    const options = [];
    for (const stage of stages) {
      const authorities = [];
      if (assigned[stage]?.toLowerCase() === user.address)
        authorities.push(ZERO);
      authorities.push(
        ...grants
          .filter(
            (g) =>
              g.requestId === request.id &&
              g.stage === stage &&
              !g.revoked &&
              g.delegate.toLowerCase() === user.address,
          )
          .map((g) => g.id),
      );
      for (const grant of authorities) {
        const outcomes = [];
        for (const approve of stage === 4 || stage === 5
          ? [true]
          : [true, false]) {
          try {
            await c.publicClient.simulateContract({
              address: c.d.address,
              abi: c.abi,
              account: user.address,
              functionName: "act",
              args: [
                request.id,
                stage,
                approve,
                request.evidence,
                request.evidence,
                grant,
                request.sequence,
                "0x" + randomBytes(32).toString("hex"),
              ],
            });
            outcomes.push(approve ? "approve" : "reject");
          } catch (error) {
            // Contract reverts mean this actor/authority cannot take the action.
            // Transport and other infrastructure failures must not look like denial.
            if (
              !error.walk?.(
                (cause) => cause.name === "ContractFunctionRevertedError",
              )
            )
              throw error;
          }
        }
        if (outcomes.length) options.push({ stage, grant, outcomes });
      }
    }
    return options;
  };
  app.get("/api/state", auth, async (req, res) => {
    const result = await ledgerAudit(c);
    if (!result.ok)
      return res
        .status(409)
        .json({ error: "Audit replay failed", details: result.errors });
    store.project(result);
    const visible = await Promise.all(
      result.requests.map((r) => canSee(req.user, r, result.grants)),
    );
    const requests = await Promise.all(
      result.requests
        .filter((_r, i) => visible[i])
        .map(async (request) => ({
          ...participantRequest(req.user, request),
          availableActions: await decisionOptions(
            req.user,
            request,
            result.grants,
          ),
        })),
    );
    const requestIds = new Set(requests.map((r) => r.id));
    res.json({
      user: req.user,
      requests,
      policies: result.policies,
      members: result.members,
      grants: result.grants.filter((g) => requestIds.has(g.requestId)),
      checkpoint: result.checkpoint,
      integrity: "Ledger replay verified",
    });
  });
  app.post("/api/evidence", auth, async (req, res) => {
    const {
      name,
      content,
      mime = "text/plain",
      purpose = "document",
    } = req.body;
    const requestId =
      typeof req.body.requestId === "string"
        ? req.body.requestId.toLowerCase()
        : "";
    if (
      !/^0x[0-9a-f]{64}$/.test(requestId) ||
      typeof name !== "string" ||
      !name ||
      name.length > 160 ||
      typeof content !== "string" ||
      !["document", "reason"].includes(purpose) ||
      ![
        "text/plain",
        "application/json",
        "application/pdf",
        "image/png",
        "image/jpeg",
      ].includes(mime)
    )
      return res
        .status(400)
        .json({ error: "Invalid document metadata or unsupported type" });
    if (
      !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(
        content,
      )
    )
      return res.status(400).json({ error: "Invalid base64" });
    const bytes = Buffer.from(content, "base64");
    if (bytes.length === 0 || bytes.length > 2 * 1024 * 1024)
      return res
        .status(400)
        .json({ error: "Documents must contain 1 byte to 2 MiB" });
    const existing = await read(c, "requests", [requestId]);
    if (existing[0] !== "0x0000000000000000000000000000000000000000") {
      const result = await ledgerAudit(c),
        r = result.requests.find((r) => r.id === requestId);
      if (!r || !(await canSee(req.user, r, result.grants)))
        return res.status(403).json({ error: "Not a request participant" });
    }
    res.status(201).json(
      store.saveEvidence({
        owner: req.user.address,
        requestId,
        name: Buffer.from(name, "utf8")
          .toString("utf8")
          .replace(/[\r\n\\/]/g, "_"),
        mime,
        bytes,
        purpose: name === "decision-reason.txt" ? "reason" : purpose,
      }),
    );
  });
  app.get("/api/evidence/:digest", auth, async (req, res) => {
    const row = store.getEvidence(req.params.digest);
    if (!row) return res.status(404).json({ error: "Evidence unavailable" });
    if (!(await authorizeEvidence(req.user, row)))
      return res
        .status(403)
        .json({ error: "Not authorized for this document" });
    const status = store.verifyEvidence(req.params.digest);
    if (status.status !== "verified") return res.status(409).json(status);
    res.set({
      "Content-Type": "application/octet-stream",
      "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(row.name)}`,
    });
    res.send(readFileSync(row.path));
  });
  app.get("/api/audit/:id", auth, async (req, res) => {
    const result = await ledgerAudit(c),
      r = result.requests.find((r) => r.id === req.params.id.toLowerCase());
    if (!r) return res.status(404).json({ error: "Request not found" });
    if (!(await canSee(req.user, r, result.grants)))
      return res.status(403).json({ error: "Not a request participant" });
    const digests = [
      ...new Set(
        r.actions.flatMap((a) => [a.evidence, a.reason]).filter(Boolean),
      ),
    ];
    const activities = new Set(r.actions.map((a) => a.id));
    activities.add("request:" + r.id);
    const edges = result.graph.edges.filter(
      (e) =>
        activities.has(e.source) ||
        (e.source.startsWith("grant:") &&
          result.grants.find((g) => "grant:" + g.id === e.source)?.requestId ===
            r.id),
    );
    const ids = new Set(edges.flatMap((e) => [e.source, e.target]));
    const evidence = [];
    for (const digest of digests) {
      const row = store.getEvidence(digest);
      if (
        req.user.isAuditor ||
        (row && (await authorizeEvidence(req.user, row, result))) ||
        (!row &&
          !result.requests.some((request) =>
            request.actions.some((action) => action.reason === digest),
          ))
      )
        evidence.push(store.verifyEvidence(digest));
    }
    let demoTransactions;
    if (demoEnabled) {
      const events = new Map(
        result.events
          .filter((event) => event.eventName === "Action")
          .map((event) => [event.transactionHash, event]),
      );
      demoTransactions = participantRequest(req.user, r)
        .actions.filter(
          (action) => action.actor.toLowerCase() === req.user.address,
        )
        .map((action) => {
          const event = events.get(action.transactionHash);
          return {
            stage: result.graph.nodes.find((node) => node.id === action.id)
              ?.label,
            sequence: action.sequence,
            decision:
              action.kind === 0
                ? "Submitted"
                : action.approve
                  ? "Approve / confirm"
                  : "Reject / dispute",
            signer: action.actor,
            effectivePrincipal: action.principal,
            authorityEpoch: action.epoch,
            delegationId: action.grant,
            policyVersion: r.policy,
            evidenceCommitment: action.evidence,
            ...(action.reason ? { reasonCommitment: action.reason } : {}),
            transactionHash: action.transactionHash,
            blockNumber: event.blockNumber,
            timestamp: action.timestamp,
            previousActionHash: event.args.previous,
            actionHash: event.args.head,
          };
        });
    }
    res.json({
      ok: result.ok,
      errors: result.errors,
      ...(req.user.isAuditor
        ? {
            request: r,
            graph: {
              nodes: result.graph.nodes.filter((n) => ids.has(n.id)),
              edges,
            },
          }
        : {}),
      checkpoint: result.checkpoint,
      trust: result.trust,
      evidence,
      ...(demoEnabled ? { demoTransactions } : {}),
    });
  });
  app.get("/api/export/:id", auth, async (req, res) => {
    if (!req.user.isAuditor)
      return res
        .status(403)
        .json({ error: "Auditor role required for private audit exports" });
    const result = await ledgerAudit(c),
      r = result.requests.find((r) => r.id === req.params.id);
    if (!r) return res.status(404).json({ error: "Unknown request" });
    // Registry history is required to interpret authority at each action, not just current roles.
    const evidence = [
      ...new Set(
        r.actions.flatMap((a) => [a.evidence, a.reason]).filter(Boolean),
      ),
    ].map((digest) => {
      const row = store.getEvidence(digest),
        status = store.verifyEvidence(digest);
      return row && existsSync(row.path)
        ? {
            ...status,
            salt: row.salt,
            bytes: readFileSync(row.path).toString("base64"),
          }
        : status;
    });
    res.attachment(`audit-${r.id.slice(2, 10)}.json`).json({
      deployment: c.d,
      requestId: r.id,
      checkpoint: result.checkpoint,
      evidence,
      events: result.events,
    });
  });
  if (existsSync("dist/index.html")) {
    app.use(express.static(resolve("dist"), { index: false }));
    app.get("/{*splat}", (req, res, next) =>
      req.path.startsWith("/api/")
        ? next()
        : res.sendFile(resolve("dist/index.html")),
    );
  }
  app.use((error, _req, res, _next) =>
    res
      .status(error.status ?? 500)
      .json({ error: error.message ?? "Request failed" }),
  );
  return app;
}
