"""Draw the code-native architecture as SVG and PNG and assemble its explanation."""
from pathlib import Path
from html import escape
import math
import xml.etree.ElementTree as ET
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent
W, H, SCALE = 1700, 1280, 2
img = Image.new("RGB", (W * SCALE, H * SCALE), "#f7f9fc")
draw = ImageDraw.Draw(img)
svg = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" role="img" aria-labelledby="title desc">',
       '<title id="title">Enterprise workflow accountability architecture</title>',
       '<desc id="desc">Actor-signed Solidity workflow actions on a four-validator Besu network, with off-chain evidence, a derived provenance graph and a standalone audit verifier.</desc>',
       f'<rect width="{W}" height="{H}" fill="#f7f9fc"/>']


def font(size, bold=False):
    filename = "seguisb.ttf" if bold else "segoeui.ttf"
    p = Path("C:/Windows/Fonts") / filename
    if not p.exists():
        p = Path("C:/Windows/Fonts/arial.ttf")
    return ImageFont.truetype(str(p), round(size * SCALE))


def text(x, y, value, size=18, color="#26364d", bold=False, anchor="start"):
    svg.append(f'<text x="{x}" y="{y}" font-family="Segoe UI,Arial,sans-serif" font-size="{size}" fill="{color}" font-weight="{600 if bold else 400}" text-anchor="{anchor}">{escape(value)}</text>')
    f = font(size, bold)
    length = draw.textlength(value, font=f)
    px = x * SCALE - (length / 2 if anchor == "middle" else length if anchor == "end" else 0)
    draw.text((round(px), round(y * SCALE)), value, font=f, fill=color, anchor="ls")


def rect(x, y, w, h, fill, stroke, radius=14, width=1.6):
    svg.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{radius}" fill="{fill}" stroke="{stroke}" stroke-width="{width}"/>')
    draw.rounded_rectangle((round(x*SCALE), round(y*SCALE), round((x+w)*SCALE), round((y+h)*SCALE)), radius=round(radius*SCALE), fill=fill, outline=stroke, width=max(1, round(width*SCALE)))


def box(x, y, w, h, title, lines, kind="app"):
    palette = {"app": ("#e9f6f2", "#82b8a8", "#1c5948"),
               "chain": ("#eaf2ff", "#8daed6", "#234d86"),
               "storage": ("#fff7e7", "#d7b776", "#70551b"),
               "audit": ("#f1ebfc", "#b29bd5", "#5c4085"),
               "neutral": ("#ffffff", "#c3cedd", "#273d5b")}
    fill, stroke, ink = palette[kind]
    rect(x, y, w, h, fill, stroke)
    text(x+20, y+32, title, 21, ink, True)
    for i, line in enumerate(lines):
        text(x+20, y+61+25*i, line, 17.5)


def path(points, color="#5c738d", width=2.3, arrow=True, dashed=False):
    d = "M " + " L ".join(f"{x},{y}" for x, y in points)
    dash = ' stroke-dasharray="7 5"' if dashed else ""
    svg.append(f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{width}" stroke-linejoin="round"{dash}/>')
    if dashed:
        for (x1,y1),(x2,y2) in zip(points,points[1:]):
            length = math.hypot(x2-x1,y2-y1)
            if not length:
                continue
            for start in range(0, math.ceil(length), 12):
                end = min(start+7, length)
                draw.line(((x1+(x2-x1)*start/length)*SCALE,(y1+(y2-y1)*start/length)*SCALE,
                           (x1+(x2-x1)*end/length)*SCALE,(y1+(y2-y1)*end/length)*SCALE), fill=color,width=round(width*SCALE))
    else:
        draw.line([(round(x*SCALE),round(y*SCALE)) for x,y in points],fill=color,width=round(width*SCALE),joint="curve")
    if arrow:
        x,y=points[-1]; px,py=points[-2]
        angle=math.atan2(y-py,x-px)
        tri=[(x,y),(x-11*math.cos(angle-0.42),y-11*math.sin(angle-0.42)),(x-11*math.cos(angle+0.42),y-11*math.sin(angle+0.42))]
        svg.append(f'<polygon points="{" ".join(f"{a},{b}" for a,b in tri)}" fill="{color}"/>')
        draw.polygon([(round(a*SCALE),round(b*SCALE)) for a,b in tri],fill=color)


text(40, 49, "Enterprise Workflow Accountability & Decision Provenance", 32, "#162b48", True)
text(40, 82, "Proposed system architecture  |  Policy-driven workflow  |  Permissioned EVM  |  15 October 2026", 18, "#586b83")
box(40, 108, 1620, 90, "Business actors and governance", ["Requester  ·  Manager  ·  Finance  ·  Technical reviewer  ·  Procurement  ·  Supplier  ·  Administrator  ·  Auditor"], "neutral")

box(40, 244, 340, 118, "Web portal", ["React + Vite", "Tasks, decisions, graph view"])
box(500, 244, 520, 118, "Application API", ["Express / TypeScript: sessions and uploads", "Authorized reads, queries and audit exports"])
box(1110, 244, 550, 118, "Standalone audit verifier", ["Historical replay, authority and dependencies", "Hash/link checks against trusted ledger data"], "audit")
box(40, 410, 340, 130, "Actor wallet", ["User controls the signing key", "Login challenge signature", "Signs each workflow action"])
box(500, 420, 260, 130, "SQLite", ["Drafts and payloads", "Derived graph / query index", "Sessions and pending ops"], "storage")
box(790, 420, 230, 130, "Private evidence", ["Quotes, reasons, receipts", "Exact bytes and salts", "Retained backups"], "storage")
box(1110, 420, 550, 130, "Audit output", ["Who acted, under whose authority, and in what order", "Which policy and evidence versions applied", "Verified / mismatched / unavailable content"], "audit")
box(40, 614, 340, 100, "Besu JSON-RPC", ["Signed writes; state, receipts and logs"], "chain")
box(500, 614, 520, 100, "Event indexer + graph projector", ["Valid committed events only; replay and rebuild"])

path([(210,198),(210,244)])
path([(1385,198),(1385,244)])
path([(380,303),(500,303)], "#2d806a")
text(440,289,"content / queries",14,"#356653",anchor="middle")
path([(210,362),(210,410)],"#2d806a")
text(220,390,"signature request",14,"#356653")
path([(210,540),(210,614)],"#3561a7")
text(220,583,"actor-signed transaction",14,"#3561a7")
path([(630,362),(630,420)],"#a47c31")
path([(905,362),(905,420)],"#a47c31")
path([(500,339),(430,339),(430,679),(380,679)],"#3561a7")
text(445,588,"read state / receipts",14,"#3561a7")
path([(380,643),(500,643)],"#2d806a")
text(440,629,"commit logs",14,"#356653",anchor="middle")
path([(630,614),(630,550)],"#2d806a")
text(642,588,"derived projection",14,"#356653")
path([(1020,303),(1110,303)],"#7654a6")
text(1065,286,"audit bundle",14,"#7654a6",anchor="middle")
path([(1385,362),(1385,420)],"#7654a6")
path([(380,700),(415,700),(415,740),(1065,740),(1065,340),(1110,340)],"#7654a6")
text(1105,593,"Ledger read from an auditor-controlled",16,"#7654a6")
text(1105,618,"node or an explicitly trusted checkpoint",16,"#7654a6")

rect(40,770,1620,435,"#ffffff","#91acd1",18,2)
text(65,805,"PERMISSIONED BESU NETWORK — authoritative workflow state, authority and commitments",23,"#234d86",True)
box(70,835,360,123,"Workflow engine",["Task state, assignments and branches","ALL-required parallel approval join"],"chain")
box(460,835,360,123,"Policy + identity registry",["Immutable templates/policy versions","Roles, organizations, authority epochs"],"chain")
box(850,835,360,123,"Delegation manager",["Scope, cap, expiry and two-hop lineage","Ancestor revocation and eligibility"],"chain")
box(1240,835,390,123,"Provenance events",["Actor, principal, policy and grant refs","Evidence hashes and predecessor links"],"chain")
path([(210,714),(210,750),(25,750),(25,895),(70,895)],"#3561a7")
text(230,751,"contract invocation",14,"#3561a7")
for x in (250,640,1030,1435):
    path([(x,958),(x,984)],"#91acd1",arrow=False,dashed=True)
path([(250,984),(1435,984)],"#91acd1",arrow=False,dashed=True)
text(850,1014,"Same Solidity application replicated on all nodes • QBFT consensus",20,"#234d86",True,anchor="middle")
for x,number,operator in [(70,1,"Buyer organization"),(460,2,"Supplier organization"),(850,3,"Auditor organization"),(1240,4,"Consortium operator")]:
    width=390 if number==4 else 360
    box(x,1042,width,100,f"Validator {number}",[operator],"neutral")
path([(250,1160),(1435,1160)],"#3561a7",arrow=False)
for x in (250,640,1030,1435):
    path([(x,1142),(x,1160)],"#3561a7",arrow=False)
text(850,1190,"Consistent per-node allowlists + contract authorization; validator consensus is separate from human approval",16,"#526982",anchor="middle")
text(40,1240,"Trust boundary: the ledger enforces workflow rules. Off-chain services retain content and build a verifiable, rebuildable view.",18,"#465b75")
text(40,1268,"Private content stays off-chain. A local multi-node setup simulates organizational separation; independent control requires independent operators.",16,"#586b83")

svg.append("</svg>")
svg_text="\n".join(svg)
ET.fromstring(svg_text)
(ROOT/"architecture.svg").write_text(svg_text,encoding="utf-8")
img.save(ROOT/"architecture.png",optimize=True)

mmd=(ROOT/"architecture.mmd").read_text(encoding="utf-8")
md="""# System architecture

Current scope: **Policy-Driven Enterprise Workflow Accountability and Decision Provenance on a Permissioned Blockchain**. Proposed architecture, not an implemented system.

[SVG for slides](architecture.svg) · [PNG](architecture.png) · [Editable Mermaid](architecture.mmd) · [Scope](scope_revision.md) · [Literature alignment](literature_alignment.md)

```mermaid
"""+mmd+"\n```\n\n"+"""## Read the diagram

The web portal provides task queues, decision forms, governance controls and the provenance view. A user wallet signs login messages and the actual workflow transactions. The API stores content and provides authorized reads; it does not act as every user's shared signing identity.

The workflow engine is the final enforcement point for task dependencies and transitions. It consults immutable template/policy versions, current identity/role epochs, and the delegation lineage. Business approval checks and validator consensus are separate responsibilities.

The logical Solidity modules can be implemented as a small contract suite with a single controlled transition entry point; boxes do not require a microservice per module. The same application is replicated on the network validators. Hardhat is used for development/tests and is not an extra consensus participant in the deployed Besu network.

The indexer reads successful committed transactions/events and maintains the SQLite graph projection. An indexed transaction hash is not enough: verify expected contract/run, receipt success, actor and envelope fields before projecting. The derived graph uses node/edge tables or JSON; it does not require a graph database.

The standalone verifier reconstructs decisions, policy context, delegation authority and dependencies using trusted ledger data, and recomputes the supplied content commitments. It treats the API's graph/evidence bundle as input to verify, not as authority. Missing evidence remains unavailable; matching bytes do not prove a claim is truthful.

## Responsibilities and placement

| Component | Responsibility | Main data |
|---|---|---|
| Portal / wallet | Present tasks and sign user actions | Current account, requested action, content commitments |
| API | Login, validation, durable uploads, authorized reads, exports | Sessions, retained rationale/evidence references, pending operations |
| Policy/identity registry | Versioned rule vocabulary, role/org eligibility, role epochs | Immutable policy/template IDs and role change history |
| Workflow engine | Task assignment, conditions, stage decisions, joins and terminal outcomes | Workflow/task states, actors/principals, dependency results |
| Delegation manager | Attenuation and ancestor validity at action time | Request/stage scope, action mask, cap, expiry, parent, revocation |
| Provenance events | Bind context to a committed action | Sequence, predecessor, actor, policy/grant refs, evidence commitments |
| Besu / QBFT | Shared EVM execution and validator agreement | Blockchain, receipts and replicated state |
| SQLite / evidence storage | Retained private content and rebuildable application view | Exact bytes/salts, drafts, payloads, graph nodes/edges, indexes |
| Indexer / verifier | Projection and independent checks | Valid committed events, trusted checkpoint, evidence bundle |

## Example transaction path

1. Save exact decision payload/evidence bytes durably, with salts. The browser checks their commitments.
2. The actor signs a decision referencing the request/task, policy version, grant, expected sequence and commitments.
3. The engine checks dependencies, assignment, conflicts and every applicable delegation ancestor. Rejection leaves workflow state unchanged.
4. A valid call atomically updates task/request state and emits the provenance envelope. QBFT validators agree on the block containing it.
5. After a successful receipt, the indexer updates the derived graph. Interrupted indexing can be recovered by replaying the ledger.
6. The auditor checks the ledger context and retained bytes, and follows actor, authority, policy, evidence and predecessor relationships.

## Important architecture decisions

- Freeze workflow/template policy versions for a request; recheck live role/revocation eligibility for future actions. Preserve historical references for past decisions.
- Evaluate rules on-chain using deterministic inputs. An off-chain policy editor/preflight check is helpful, but cannot be the only enforcement point.
- Keep names, reason text, quotations and receipts off-chain. Hashes and public metadata remain visible to network members.
- Enroll organizational identities explicitly. Multiple wallets alone do not prove different employees or independent organizations.
- Apply current Besu node/account allowlists consistently on each node; contract authorization remains necessary.
- Compare four-validator normal operation, one-validator outage, two-validator outage and recovery. An outage experiment is not a full Byzantine-security proof.
- Treat graph and signed-log baseline measurements separately from consensus/network measurements.

Besu documents QBFT and a four-validator private-network tutorial; the PROV-inspired graph vocabulary follows W3C's entities, activities and agents. These support the selected platform/model, not claims of completed project results. [Besu QBFT](https://docs.besu-eth.org/private-networks/how-to/configure/consensus/qbft), [network tutorial](https://docs.besu-eth.org/private-networks/tutorials/qbft), [W3C PROV-O](https://www.w3.org/TR/prov-o/).
"""
(ROOT/"architecture.md").write_text(md,encoding="utf-8")
assert sum(line.strip().startswith("subgraph ") for line in mmd.splitlines()) == sum(line.strip()=="end" for line in mmd.splitlines())
assert img.size==(3400,2560)
print("Created architecture.md, editable Mermaid, SVG and 3400×2560 PNG; SVG XML validated.")
