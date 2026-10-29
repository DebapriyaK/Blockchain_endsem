from pathlib import Path
import csv,json,hashlib
from datetime import datetime,timezone
R=Path(__file__).resolve().parents[1]
def load(name):return json.loads((R/'evaluation'/name).read_text(encoding='utf-8'))
t=load('test-summary.json');browser=load('browser-result.json');audit=load('standalone-audit-tests.json');b=load('hardhat-benchmark.json');p=load('paper-validation.json');n=load('network-final-check.json')
assert t['total']==t['passed']==24 and t['failed']==0 and t['isolated']
assert browser['ok'] and not browser['consoleErrors']
assert len(audit)==5 and all(a['passed'] for a in audit)
assert b['operations']==b['successful']==1890 and b['baseline']['verified']
with (R/'evaluation/hardhat-transactions.csv').open(newline='',encoding='utf-8') as f:rows=list(csv.DictReader(f))
assert len(rows)==1890 and all(r['success']=='true' for r in rows)
assert all(sum(r['operation']==str(i) for r in rows)==270 for i in range(7))
assert p['ok'] and p['pages']>=6 and p['journalPapers']==10 and p['wordColumns']==1
assert n['ok'] and len(n['readerHeights'])==4 and n['ledgerReplay']
artifact=json.loads((R/'artifacts/Workflow.json').read_text())
assert artifact['sourceHash']==hashlib.sha256((R/'contracts/Workflow.sol').read_bytes()).hexdigest()
for name in ['paper/ieee_paper.pdf','paper/ieee_paper.docx','paper/ieee_paper.tex','docs/slides.pdf','evaluation/RESULTS.md','research/references.bib']:
    assert (R/name).stat().st_size>1000,name
result={'ok':True,'date':datetime.now(timezone.utc).isoformat(),'automatedTests':{'passed':24,'total':24},'productionBrowser':True,'browserConsoleErrors':0,'standaloneAuditCases':5,'benchmarkTransactions':1890,'successfulTransactions':1890,'fourValidatorAgreement':True,'paper':{'pages':p['pages'],'columns':1,'reviewedPapers':10,'authorPlaceholders':3},'compiledSourceMatches':True,'scope':'Consistency check of recorded test, browser, benchmark and network evidence plus the current paper and contract source. This timestamp is not a rerun of those experiments; finite verification does not establish universal defect freedom or production certification.'}
(R/'evaluation/final-validation.json').write_text(json.dumps(result,indent=2)+'\n',encoding='utf-8')
print(json.dumps(result))
