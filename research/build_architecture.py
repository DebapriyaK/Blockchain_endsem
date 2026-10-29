"""Draw the code-native architecture as SVG and PNG and assemble its explanation."""
from pathlib import Path
from html import escape
import math
import xml.etree.ElementTree as ET
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent
W, H, SCALE = 1700, 1080, 2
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


text(60, 65, "Tracework: System Architecture", 36, "#162b48", True)
text(60, 104, "Six functional modules · Policy-driven workflow accountability and decision provenance", 21, "#586b83")
box(60, 180, 480, 190, "1. User Portal", ["Create requests and review tasks", "Sign decisions and delegations", "Inspect history and audit results"], "app")
box(610, 180, 480, 190, "2. Workflow Management", ["Sequential and conditional stages", "Parallel approvals: both required", "Guarded transitions and outcomes"], "app")
box(1160, 180, 480, 190, "3. Policy and Delegation", ["Roles and separation of duties", "Versioned rules and scoped grants", "Two-hop limits, expiry and revocation"], "app")
box(60, 620, 480, 190, "5. Evidence Management", ["Private quotations, reasons and receipts", "Retained exact bytes and random salts", "Controlled access and content hashes"], "storage")
box(610, 620, 480, 190, "4. Blockchain Ledger", ["Signed actions and ordered history", "Shared state and hash commitments", "Hardhat / four-validator Besu QBFT"], "chain")
box(1160, 620, 480, 190, "6. Provenance and Audit", ["Actor, decision and evidence links", "Historical authority and policy replay", "Verified / mismatched / unavailable"], "audit")
path([(540,275),(610,275)])
path([(1160,275),(1090,275)])
path([(300,370),(300,620)])
path([(850,370),(850,620)])
path([(1090,715),(1160,715)])
path([(300,810),(300,925),(1400,925),(1400,810)])
text(318, 520, "Private documents", 18, "#70551b")
text(868, 520, "Enforced actions", 18, "#234d86")
text(850, 980, "Workflow and policy enforcement execute in Solidity on the blockchain.", 21, "#26364d", True, "middle")
text(850, 1015, "Arrows show functional information flow. Evidence bytes stay off-chain; their commitments enter signed actions.", 17, "#586b83", False, "middle")
svg.append('</svg>')
(ROOT/'architecture.svg').write_text('\n'.join(svg),encoding='utf-8')
ET.parse(ROOT/'architecture.svg')
img.save(ROOT/'architecture.png')
mermaid="""flowchart LR
 U[1. User Portal] --> W[2. Workflow Management]
 P[3. Policy and Delegation] --> W
 W --> L[4. Blockchain Ledger]
 U --> E[5. Evidence Management]
 L --> A[6. Provenance and Audit]
 E --> A
"""
(ROOT/'architecture.mmd').write_text(mermaid,encoding='utf-8')
(ROOT/'architecture.md').write_text("""# Simplified system architecture

![Six functional system modules](architecture.png)

[Download SVG](architecture.svg) · [Download PNG](architecture.png) · [Mermaid source](architecture.mmd)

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

The graph uses PROV-inspired agents, activities and entities with project-specific authority links. Document consistency does not establish truth or delivery. A standalone verifier requires independent ledger access or a separately trusted checkpoint. The prior detailed diagram is retained in archive/before_paper_revision/.
""",encoding='utf-8')
print('Built simplified six-module SVG, PNG, Mermaid and explanation.')
