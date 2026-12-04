from pathlib import Path
import json,zipfile,hashlib,html,re,xml.etree.ElementTree as E,csv,math
from pypdf import PdfReader
ROOT=Path(__file__).resolve().parents[3]
WORK=Path(__file__).resolve().parent.parent
B=WORK/'build';O=WORK/'output'
deck=O/'Tracework_Final_Review_2026-12-04.pptx'
receipt=json.loads((B/'validation-2026-12-04.json').read_text())
assert hashlib.sha256(deck.read_bytes()).hexdigest()==receipt['finalSha256']
native=json.loads((B/'native-powerpoint-checks.json').read_text(encoding='utf-8-sig'))
assert len(native)==44 and all(r['BorderMovable'] and r['LogoMovable'] for r in native)
content=json.loads((B/'content.json').read_text(encoding='utf-8'))
NS={'p':'http://schemas.openxmlformats.org/presentationml/2006/main','a':'http://schemas.openxmlformats.org/drawingml/2006/main','r':'http://schemas.openxmlformats.org/officeDocument/2006/relationships'}
z=zipfile.ZipFile(deck)
for i in range(1,45):
    root=E.fromstring(z.read(f'ppt/slides/slide{i}.xml'));tree=root.find('p:cSld/p:spTree',NS)
    border=[s for s in tree.findall('p:sp',NS) if s.find('p:nvSpPr/p:cNvPr',NS).get('name')=='Red Border']
    logo=[s for s in tree.findall('p:pic',NS) if s.find('p:nvPicPr/p:cNvPr',NS).get('name')=='Institution Logo']
    assert len(border)==len(logo)==1
    assert border[0].find('p:spPr/a:noFill',NS) is not None
    assert not tree.findall('p:grpSp',NS)
    note=E.fromstring(z.read(f'ppt/notesSlides/notesSlide{i}.xml'))
    text=' '.join(t.text or '' for t in note.findall('.//a:t',NS))
    assert 'Notes' in text and 'Sources' in text and len(text)>200
    assert 'case study' not in text.lower()
    assert not any(term in text for term in ['test test test test','BEGIN PRIVATE KEY','sk-proj-'])
notes=PdfReader(O/'Tracework_Presenter_Notes.pdf')
assert len(notes.pages)==44
for i,p in enumerate(notes.pages,1):
    assert f'Slide {i}.' in p.extract_text(),(i,'notes number')
assert len({s['pid'] for s in content if s.get('pid')})==10
data=[]
for summary,raw in [('hardhat-benchmark.json','hardhat-transactions.csv'),('readiness-2026-11-22-benchmark.json','readiness-2026-11-22-transactions.csv')]:
    j=json.loads((ROOT/'evaluation'/summary).read_text());rows=list(csv.DictReader((ROOT/'evaluation'/raw).open()))
    assert len(rows)==j['operations']==j['successful']==1890
    assert abs(1890/(j['chainDurationMs']/1000)-j['throughputOpsPerSecond'])<1e-10
    data.append((summary,j['date'],f"{j['chainDurationMs']/1000:.5f} s",f"{j['throughputOpsPerSecond']:.5f} ops/s"))
def esc(s):return html.escape(str(s))
def md(s):
    s=s.replace('**','')
    parts=re.split(r'(\[[^\]]+\]\(https?://[^\s)]+\))',s);out=[]
    for part in parts:
        m=re.fullmatch(r'\[([^\]]+)\]\((https?://[^\s)]+)\)',part)
        out.append(f'<a href="{esc(m.group(2))}">{esc(m.group(1))}</a>' if m else esc(part))
    return ''.join(out)
parts=['<!doctype html><html lang="en"><meta charset="utf-8"><title>Tracework final-review verification record</title><style>body{font:17px/1.5 Georgia,serif;color:#171717;max-width:1100px;margin:36px auto;padding:0 22px}h1,h2{color:#8b1336}h1{font-size:29px}h2{font-size:23px;margin-top:32px}table{border-collapse:collapse;width:100%;font:15px/1.4 Arial,sans-serif}th,td{border:1px solid #bbb;padding:10px;vertical-align:top}th{background:#f3e6ea;text-align:left}code{overflow-wrap:anywhere}a{color:#8b1336}li{margin-bottom:7px}@media print{body{font-size:12px}h2{break-after:avoid}tr{break-inside:avoid}}</style>']
parts += ['<h1>Tracework final-review verification record</h1><p>Prepared 4 December 2026. This record accompanies the 44-slide, 4:3 editable PowerPoint and slide-by-slide presenter notes. It documents retained project evidence and exported-file checks. No blockchain services or benchmarks were started for presentation preparation.</p>',
 f'<p><b>Final presentation:</b> {esc(deck.name)}<br><b>SHA-256:</b> <code>{receipt["finalSha256"]}</code><br><b>Canvas:</b> 10 × 7.5 inches (9144000 × 6858000 EMUs)</p>',
 '<h2>Export and editability checks</h2><ul><li>Installed Microsoft PowerPoint opened the exact dated final file and rendered all 44 slides.</li><li>Every slide owns one native no-fill red shape named “Red Border” and one separate original red image named “Institution Logo”. No content groups contain them.</li><li>Each border and logo was moved independently by one point and restored in PowerPoint memory. The read-only file was closed without saving; its SHA-256 remained unchanged.</li><li>Original logo asset bytes are preserved. Text remains native. Ten data/comparison tables are native PowerPoint tables. The procurement workflow uses native editable shapes and connectors.</li><li>Slide 18 uses the supplied proposal architecture image, following the user’s explicit follow-up instruction. Its diagram labels/connectors are intentionally part of that image. The border, logo, slide title and citation remain separate slide objects.</li><li>All 44 native speaker-note bodies survived export with Notes/Sources headings and native bullet paragraphs. The companion PDF has one correctly numbered page per slide, with an editable HTML companion.</li><li>Every slide and every notes page was visually inspected. Changed layouts were rendered and checked again. No clipping or unresolved overlaps remain in the native PowerPoint renders.</li></ul>',
 '<p>Package integrity and required geometry/font/table checks report zero findings. Diagnostic warnings flagged cover text density and a conservative height estimate on slide 27; the academic cover metadata is intentional and the actual native PowerPoint table/footer render fits. Artifact Tool’s optional re-import timed out, so installed PowerPoint supplied the exported-file open/render verification.</p>',
 '<h2>Result provenance and measurement boundaries</h2><table><tr><th>Slide(s)</th><th>Evidence</th><th>Declared result and boundary</th></tr>',
 '<tr><td>28</td><td>evaluation/test-summary.json and evaluation/tests.tap, 3 December 2026</td><td>29/29 isolated automated tests, zero failures. Earlier 24-test summaries are historical. Finite named scenarios do not prove universal security.</td></tr>',
 '<tr><td>29–31</td><td>evaluation/readiness-2026-11-22-benchmark.json, matching transactions/baseline CSVs, scripts/benchmark.mjs</td><td>1,890 successful Hardhat operations, 60.4899381 seconds, 31.24486583 operations/s. Operation timer includes argument preparation, simulation, nonce-gate waiting, signing, RPC broadcast and receipt observation. Phase-level nonce retrieval is outside each operation timer. Global workload interval includes between-batch preparation. No Besu TPS inference.</td></tr>',
 '<tr><td>29</td><td>630 samples per concurrency level (1/5/10), 30 requests × 3 repeats × 7 actions</td><td>Sorted-index p50 = floor(n × 0.5), p95 = ceil(n × 0.95) − 1 (zero-based). Repeats pool within one workload. Latency is milliseconds and is not pure consensus latency.</td></tr>',
 '<tr><td>30</td><td>November receipt gas, 270 successful samples per operation</td><td>Mean gas units rounded to nearest unit. Successful direct high-value path only. No currency conversion.</td></tr>',
 '<tr><td>31</td><td>lib/baseline.mjs and November baseline CSV</td><td>1,890 signed append events, median 11.82 ms, p95 42.06 ms. Signing/verification/per-request replay/in-memory SQLite append. Fixed registry/policy; no durable network database, delegation/revision workload or consensus. Different trust and timing boundary from blockchain path.</td></tr>',
 '<tr><td>32</td><td>evaluation/readiness-2026-11-22-network-results.json; scripts/network-test.mjs</td><td>Besu 26.10.1, four Docker validators on one host. Progress with one offline; zero blocks in the two-offline window. Recovery 83.0697558 s from polling start after Docker start returned to first height advance. One receipt sample per displayed condition. No sustained-load distribution or Byzantine-attack proof.</td></tr>',
 '<tr><td>33</td><td>evaluation/besu-browser-2026-12-03.json; besu-audit-2026-12-03.json; docs/BESU_WEBSITE_VERIFICATION.md</td><td>Seven-event website workflow, seven quotation/reason commitments, four-reader checkpoint/state agreement at block 34,723, valid bundle accepted by validator 2 and four damaged variants rejected. Separate node endpoint shares the host/operator. Audit case file date comes from filename and walkthrough documentation.</td></tr>',
 '<tr><td>42</td><td>evaluation/hardhat-benchmark.json and hardhat-transactions.csv, 29 October 2026</td><td>Separate archived run: 1,890 successful operations / 39.51112 seconds = 47.83463491 operations/s. Kept separate from November and from Besu results.</td></tr>',
 '<tr><td>43</td><td>November graph-benchmark and benchmark JSON; scripts/graph-benchmark.mjs</td><td>Pure in-process replay medians from three repeats at each history size. Hashing uses 100 samples per size. Excludes ledger retrieval from pure replay and upload/disk from hashing. No resource-monitoring results were invented.</td></tr></table>',
 '<h2>Offline arithmetic reproduction</h2><table><tr><th>Summary</th><th>Recorded date (UTC)</th><th>Interval</th><th>Recomputed achieved rate</th></tr>']
for row in data:parts.append('<tr>'+''.join('<td>'+esc(x)+'</td>' for x in row)+'</tr>')
parts += ['</table><p>Both raw transaction CSVs contain 1,890 rows, matching their successful-operation totals. Three concurrency settings × 30 requests × 3 repeats × 7 workflow actions = 1,890 transactions (270 workflows). The deck reports transaction operations/s, not maximum network capacity or workflows/s.</p>',
 '<h2>Ten-paper source verification</h2><p>Slides 5–14 cover all ten selected journal papers; slides 37–40 carry full bibliographic entries. Exact source links, technical detail and section/page locators are in native speaker notes and the companion notes document. Final journal years are preserved, including P1/P5 = 2026 and P10 = 2024.</p>']
for s in content:
    if s.get('pid'):
        parts.append('<h3>'+esc(s['title'])+'</h3>')
        parts.extend('<p>'+md(src)+'</p>' for src in s['sources'])
parts += ['<h2>Interpretation and remaining placeholders</h2><p>ProcessChain remains abstract-only after renewed lawful-access checks. Its detailed platform, privacy protocol and quantitative evaluation are marked unverified. P7’s conflicting timing descriptions are not used as a numerical headline. P9 is a survey; P10 is a non-blockchain provenance implementation. Literature findings motivate design choices and do not establish scientific novelty of the project.</p>',
 '<p>Slide 1 retains placeholders for the three student names/registration numbers, guide/designation, team ID, panel and review date. The course and institution come from the project’s own report. No names or results from the formatting reference were copied.</p>',
 '<p>Commitments check consistency with exact supplied bytes and salts; they do not prove truth, physical delivery or off-chain availability. Policy versions remain bound to submitted requests. Revisions require fresh approvals and do not automatically cancel the older request. Current authority governs future actions while earlier valid actions remain historical.</p>',
 '<p>The original implementation, report and supplied decks were not edited. No secrets, evidence bytes, private salts, private audit bundles or signing keys appear in these deliverables.</p></html>']
(O/'Tracework_Verification_Record.html').write_text('\n'.join(parts),encoding='utf-8')
print('Final checks passed; verification record written.')
print('Presentation:',deck.name)
print('Native notes:',44,'PDF notes pages:',len(notes.pages),'selected papers:',10)
