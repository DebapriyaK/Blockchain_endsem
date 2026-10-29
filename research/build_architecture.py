"""Draw the code-native architecture as SVG and PNG and assemble its explanation."""
from pathlib import Path
from html import escape
import math
import xml.etree.ElementTree as ET
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent
W, H, SCALE = 1680, 1130, 2
img = Image.new("RGB", (W * SCALE, H * SCALE), "white")
draw = ImageDraw.Draw(img)
svg = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" role="img" aria-labelledby="title desc">',
       '<title id="title">Enterprise workflow accountability architecture</title>',
       '<desc id="desc">Actor-signed Solidity workflow actions on a four-validator Besu network, with off-chain evidence, a derived provenance graph and a standalone audit verifier.</desc>',
       f'<rect width="{W}" height="{H}" fill="white"/>']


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


INK, MUTED = "#17324d", "#52667d"
TEAL, BLUE, GOLD, PURPLE = "#166c69", "#255ba1", "#986016", "#694a91"


def card(x, y, w, h, fill, stroke):
    rect(x+3, y+6, w, h, "#e9edf3", "#e9edf3")
    rect(x, y, w, h, fill, stroke)


def number(x, y, value, color):
    rect(x, y, 38, 38, color, color, 10)
    text(x+19, y+27, str(value), 23, "white", True, "middle")


def label(x, y, value, color=MUTED, size=21):
    width = draw.textlength(value, font=font(size)) / SCALE + 20
    rect(x-width/2, y-size, width, size+9, "white", "white", 5)
    text(x, y, value, size, color, False, "middle")


# People, application, execution/storage and consensus form a visible hierarchy.
text(60, 53, "TRACEWORK", 31, INK, True)
text(315, 53, "System architecture", 31, INK)
text(60, 88, "Six modules · Signed decisions, constrained authority and verifiable history", 23, MUTED)
rect(60, 113, 1560, 56, "#f2f5f8", "#e0e7ee", 12)
text(840, 149, "Requester  /  Reviewers  /  Procurement  /  Supplier  /  Buyer  /  Auditor", 24, MUTED, False, "middle")
path([(840,169),(840,201)], TEAL)
card(60, 202, 1560, 112, "#f0f9f7", "#98c8bd")
number(86, 228, 1, TEAL)
text(140, 255, "User Portal", 28, TEAL, True)
text(140, 288, "React interface + wallet", 23, MUTED)
text(655, 248, "Create requests  ·  Review tasks  ·  Sign actions", 24, INK)
text(655, 282, "Manage grants  ·  Inspect history  ·  Export audit", 24, INK)
path([(265,314),(265,420)], GOLD)
label(265, 354, "Private files / signed login", GOLD)
path([(840,314),(840,420)], BLUE, 3)
label(840, 354, "Signed actions + commitments", BLUE)
path([(1415,314),(1415,420)], PURPLE)
label(1415, 354, "Inspect / export audit", PURPLE)
label(265, 400, "PRIVATE STORAGE · OFF-CHAIN", GOLD, 21)
label(840, 400, "SMART CONTRACT · ON-CHAIN", BLUE, 21)
label(1415, 400, "DERIVED VIEW · OFF-CHAIN", PURPLE, 21)

card(60, 420, 410, 300, "#fffbf2", "#dfc99e")
number(84, 444, 5, GOLD)
text(137, 471, "Evidence Management", 26, GOLD, True)
text(84, 518, "Authenticated Express API", 24, INK, True)
text(84, 553, "Documents, reasons and salts", 23)
text(84, 587, "SQLite metadata + private files", 23)
text(84, 621, "Access checks on each request", 23)
rect(84, 648, 362, 48, "#f7ecd7", "#f7ecd7", 8)
text(265, 679, "SHA-256(salt || exact bytes)", 22, GOLD, True, "middle")

# Modules 2 and 3 sit inside one Solidity enforcement boundary.
card(520, 420, 640, 300, "#eaf1fb", "#8cadd7")
rect(539, 438, 602, 122, "white", "#c5d7ec", 11)
number(559, 454, 2, BLUE)
text(613, 481, "Workflow Management", 26, BLUE, True)
text(559, 516, "Sequential stages · Conditional branch", 23)
text(559, 547, "Parallel ALL-required join · Terminal guards", 23)
rect(539, 578, 602, 122, "white", "#c5d7ec", 11)
number(559, 594, 3, BLUE)
text(613, 621, "Policy and Delegation", 26, BLUE, True)
text(559, 656, "Roles · Duty conflicts · Frozen policy versions", 23)
text(559, 687, "Two-hop grants · Limits · Expiry · Revocation", 23)

card(1210, 420, 410, 300, "#f8f4fd", "#c7b5de")
number(1234, 444, 6, PURPLE)
text(1287, 471, "Provenance and Audit", 26, PURPLE, True)
text(1234, 518, "Audit API + standalone verifier", 23, INK, True)
text(1234, 553, "Replay past authority and policy", 23)
text(1234, 587, "Actor / decision / evidence graph", 23)
text(1234, 621, "Check dependencies and hashes", 23)
rect(1234, 648, 362, 48, "#ede4f7", "#ede4f7", 8)
text(1415, 679, "Valid / mismatched / unavailable", 20, PURPLE, True, "middle")

path([(840,720),(840,806)], BLUE, 3)
label(840, 767, "Atomic state changes + events", BLUE)
card(520, 806, 640, 190, "#f1f5fc", "#8cadd7")
number(544, 826, 4, BLUE)
text(598, 854, "Shared Blockchain Ledger", 27, BLUE, True)
text(544, 890, "Besu QBFT · Four local validator processes", 23)
for i in range(4):
    x = 544 + i*149
    rect(x, 908, 128, 38, "white", "#abc1df", 8)
    text(x+64, 934, "Validator " + str(i+1), 20, BLUE, True, "middle")
    if i < 3:
        path([(x+128,927),(x+149,927)], BLUE, 2, arrow=False)
text(840, 978, "Hardhat: separate development / test chain", 22, MUTED, False, "middle")

# The two audit inputs avoid crossing the signed execution path.
path([(1160,880),(1325,880),(1325,720)], PURPLE)
label(1325, 784, "Ledger events", PURPLE)
path([(265,720),(265,1050),(1505,1050),(1505,720)], GOLD, dashed=True)
label(840, 1056, "Authorized evidence bytes + salts → content verification", GOLD, 23)
rect(60, 1088, 1560, 1, "#dde4ec", "#dde4ec", 0)
text(840, 1117, "An independent audit needs a separately operated ledger reader or a trusted checkpoint.", 22, MUTED, False, "middle")
svg.append('</svg>')
(ROOT/'architecture.svg').write_text('\n'.join(svg),encoding='utf-8')
ET.parse(ROOT/'architecture.svg')
img.save(ROOT/'architecture.png', dpi=(300, 300))
mermaid="""flowchart TB
 U["1. User Portal<br/>React interface and wallet signatures"]
 subgraph OFF["Off-chain application services"]
  E["5. Evidence Management<br/>Authenticated API, private bytes and salts"]
  A["6. Provenance and Audit<br/>Historical replay, typed graph and verification"]
 end
 subgraph SC["Solidity contract: on-chain enforcement"]
  W["2. Workflow Management<br/>Conditional branches and parallel ALL join"]
  P["3. Policy and Delegation<br/>Roles, conflict checks and scoped two-hop grants"]
  P --- W
 end
 L["4. Shared Blockchain Ledger<br/>Four Besu QBFT validators; Hardhat for development"]
 U -->|Private files and signed login| E
 U -->|Actor-signed actions and commitments| SC
 U -->|Inspect and export| A
 SC -->|Atomic state changes and events| L
 L -->|Ordered ledger events| A
 E -.->|Authorized bytes and salts| A
 classDef portal fill:#f0f9f7,stroke:#166c69,color:#17324d
 classDef chain fill:#eaf1fb,stroke:#255ba1,color:#17324d
 classDef evidence fill:#fffbf2,stroke:#986016,color:#17324d
 classDef audit fill:#f8f4fd,stroke:#694a91,color:#17324d
 class U portal
 class W,P,L chain
 class E evidence
 class A audit
"""
(ROOT/'architecture.mmd').write_text(mermaid,encoding='utf-8')
(ROOT/'architecture.md').write_text("""# System architecture

![Layered six-module architecture](architecture.png)

[Editable SVG](architecture.svg) · [High-resolution PNG](architecture.png) · [Print PDF](architecture.pdf) · [Mermaid source](architecture.mmd)

The diagram groups the six modules by where they execute. The portal sends wallet-signed actions directly to the blockchain RPC; private-file and audit requests use the authenticated API. Workflow and policy functions sit inside the same Solidity contract boundary.

```mermaid
"""+mermaid+"""```

| Module | Functionalities |
|---|---|
| 1. User Portal | Request creation, task queue, user signatures, decision history and audit inspection. |
| 2. Workflow Management | Sequential tasks, conditional branches, parallel ALL-required join and terminal outcomes. |
| 3. Policy and Delegation | Membership, roles, actor/principal conflicts, immutable policy versions, scoped two-hop grants, expiry and revocation. |
| 4. Blockchain Ledger | Atomic guarded state changes, ordered signed actions, commitments, sequence and action-hash chain. |
| 5. Evidence Management | Private document/reason bytes and salts, controlled upload/download, version binding and integrity checks. |
| 6. Provenance and Audit | Typed actor/action/evidence graph, historical authority/policy replay, dependency queries, exports and standalone verification. |

Workflow and policy enforcement are Solidity functions executed on the ledger; the diagram separates their logical responsibilities. The graph is a rebuildable projection. The API cannot authorize actions in place of the contract. Hardhat is the development chain; Besu QBFT is the permissioned-network target.

In the demonstration, manager approval activates the amount-dependent branch. High-value requests require both finance and technical approval. Procurement then issues an order, the supplier declares fulfillment, and the buyer accepts or disputes. Each decision records actor, principal, evidence, policy and authority context.

The blue path commits signed decisions. The purple path reconstructs ledger history. The dashed gold path supplies authorized evidence bytes and salts for content verification. Upload responses return commitments to the portal, which includes them in signed actions; file bytes do not enter the ledger. Ordinary responses and read calls are omitted for legibility. Module 6 includes both the server's audit view and the separately runnable verifier; an API audit alone is not independent verification.

The graph uses PROV-inspired agents, activities and entities with project-specific authority links. Document consistency does not establish truth or delivery. A standalone verifier requires independent ledger access or a separately trusted checkpoint. Four validator processes on one host demonstrate configured consensus behavior, not four independently governed organizations.
""",encoding='utf-8')
print('Built layered six-module SVG, PNG, Mermaid and explanation.')
