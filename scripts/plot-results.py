from pathlib import Path
import json
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
R=Path(__file__).resolve().parents[1]
b=json.loads((R/'evaluation/hardhat-benchmark.json').read_text());g=json.loads((R/'evaluation/graph-benchmark.json').read_text())
plt.rcParams.update({'font.size':10,'axes.spines.top':False,'axes.spines.right':False,'font.family':'DejaVu Sans'})
fig,ax=plt.subplots(1,2,figsize=(11,4.2),layout='constrained')
x=[r['concurrency'] for r in b['groups']]
ax[0].plot(x,[r['medianMs'] for r in b['groups']],marker='o',color='#246858',label='Empirical p50')
ax[0].plot(x,[r['p95Ms'] for r in b['groups']],marker='s',color='#b78045',label='p95')
ax[0].set(xlabel='Offered concurrency',ylabel='Observed operation latency (ms)',title='Local Hardhat workload (630 samples per setting)',xticks=x);ax[0].legend(frameon=False);ax[0].grid(axis='y',alpha=.2)
ax[1].plot([r['requests'] for r in g['rows']],[sum(r['replayMs'])/3 for r in g['rows']],marker='o',color='#246858')
ax[1].set(xlabel='Requests in replay corpus',ylabel='Mean pure replay time (ms)',title='Event interpreter (3 repeats per corpus)');ax[1].grid(axis='y',alpha=.2)
fig.savefig(R/'evaluation/performance.png',dpi=180);fig.savefig(R/'evaluation/performance.svg');plt.close(fig)
print('Exported performance plots.')
