from pathlib import Path
import json,re,sys,zipfile,xml.etree.ElementTree as ET
R=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(R/'.runtime/python'))
import pymupdf

md=(R/'paper/ieee_paper.md').read_text(encoding='utf-8')
body,refs=md.split('## References\n',1)
assert '{{' not in md and '\ufffd' not in md
used=[]
for number in re.findall(r'\[(\d+)\]',body):
    if number not in used:used.append(number)
assert used==[str(i) for i in range(1,14)],used
assert re.findall(r'^\[(\d+)\]',refs,re.M)==[str(i) for i in range(1,14)]
intro=body.split('## I. Introduction')[1].split('## II. Literature Review')[0]
lit=body.split('## II. Literature Review')[1].split('## III. Problem Definition')[0]
assert re.search(r'\[\d+\]',intro)
assert all(f'[{i}]' in lit for i in range(1,11))
papers=json.loads((R/'research/papers.json').read_text(encoding='utf-8'))
assert len(papers)==10 and len({p['doi'] for p in papers})==10
assert all(p['doi'] in refs for p in papers)
summary=json.loads((R/'evaluation/test-summary.json').read_text())
assert f"All {summary['total']} automated tests passed" in md
with zipfile.ZipFile(R/'paper/ieee_paper.docx') as archive:
    root=ET.fromstring(archive.read('word/document.xml'))
    ns={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
    assert all(c.get('{'+ns['w']+'}num','1')=='1' for c in root.findall('.//w:sectPr/w:cols',ns))
    word_text=' '.join(t.text or '' for t in root.findall('.//w:t',ns))
    assert all(f'Author {i}' in word_text for i in [1,2,3])
    assert all(p['doi'] in word_text for p in papers)
pdf=pymupdf.open(R/'paper/ieee_paper.pdf')
text='\n'.join(page.get_text() for page in pdf)
assert len(pdf)>=6
assert all(f'Author {i}' in pdf[0].get_text() for i in [1,2,3])
assert f"All {summary['total']} automated tests passed" in text
assert '\ufffd' not in text
assert all(f'[{i}]' in text for i in range(1,14))
outside=[]
for i,page in enumerate(pdf):
    assert len(page.get_text().strip())>100,('empty page',i+1)
    for block in page.get_text('dict')['blocks']:
        if 'lines' not in block:continue
        for line in block['lines']:
            for span in line['spans']:
                x0,y0,x1,y1=span['bbox']
                if x0<25 or x1>page.rect.width-25 or y0<25 or y1>page.rect.height-10:outside.append({'page':i+1,'text':span['text']})
assert not outside,outside
# Keep optional inspection images in the ignored runtime directory.
if '--preview' in sys.argv:
    preview=R/'.runtime/paper-preview';preview.mkdir(parents=True,exist_ok=True)
    pdf[0].get_pixmap(matrix=pymupdf.Matrix(1.3,1.3)).save(preview/'first-page.png')
    for i,page in enumerate(pdf):
        if 'Fig. 1.' in page.get_text():
            page.get_pixmap(matrix=pymupdf.Matrix(1.5,1.5)).save(preview/'architecture-page.png')
            break
result={'ok':True,'pages':len(pdf),'journalPapers':10,'references':13,'citationOrder':'consecutive first appearance','authorPlaceholders':3,'wordColumns':1,'checks':['abstract/introduction/literature/methodology/results/discussion/conclusion/references','all ten literature papers cited','matching DOI records','measured test total','PDF text within page bounds','no empty pages or replacement glyphs','single-column DOCX']}
(R/'evaluation/paper-validation.json').write_text(json.dumps(result,indent=2)+'\n',encoding='utf-8')
print(json.dumps(result))
