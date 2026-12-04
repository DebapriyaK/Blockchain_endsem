import json, pathlib, re, html
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate,Paragraph,Spacer,PageBreak
from reportlab.lib.pagesizes import A4
import pypdfium2 as pdfium
ROOT=pathlib.Path(__file__).resolve().parent.parent
BUILD=ROOT/'build';OUT=ROOT/'output';OUT.mkdir(exist_ok=True)
data=json.loads((BUILD/'content.json').read_text(encoding='utf-8'))
for name,file in [('TNR','times.ttf'),('TNR-Bold','timesbd.ttf'),('TNR-Italic','timesi.ttf')]:
    pdfmetrics.registerFont(TTFont(name,'C:/Windows/Fonts/'+file))
pdfmetrics.registerFontFamily('TNR',normal='TNR',bold='TNR-Bold',italic='TNR-Italic',boldItalic='TNR-Bold')
body=ParagraphStyle('Body',fontName='TNR',fontSize=10.5,leading=13,spaceAfter=7)
source=ParagraphStyle('Source',parent=body,fontSize=9,leading=11.5,textColor=colors.HexColor('#444444'),splitLongWords=True)
h1=ParagraphStyle('SlideTitle',fontName='TNR-Bold',fontSize=16,leading=19,spaceAfter=13,keepWithNext=True)
h2=ParagraphStyle('Subheading',fontName='TNR-Bold',fontSize=11,leading=14,spaceBefore=8,spaceAfter=5,keepWithNext=True)
def markup(s):
    s=s.replace('**','').replace('`','')
    s=re.sub(r'\*([A-Za-z][^*\n]*[A-Za-z])\*',r'\1',s)
    s=re.sub(r'^\s*-\s+','',s)
    s=s.replace('—','-').replace('–','-').replace('×','x').replace('→',' to ').replace('≈','approximately ')
    # Keep actual exact source URLs live, while preserving human-readable labels.
    parts=re.split(r'(\[[^\]]+\]\(https?://[^\s)]+\))',s)
    res=''
    for part in parts:
        m=re.fullmatch(r'\[([^\]]+)\]\((https?://[^\s)]+)\)',part)
        if m:res+=f'<link href="{html.escape(m.group(2),quote=True)}" color="#8B1336">{html.escape(m.group(1))}</link>'
        else:res+=html.escape(part)
    return res
story=[];htmlparts=['<!doctype html><meta charset="utf-8"><title>Tracework presenter notes</title><style>body{max-width:850px;margin:40px auto;font:18px/1.5 Georgia,serif;color:#171717}section{break-before:page;margin-bottom:70px}h1{font-size:26px;color:#8b1336}h2{font-size:20px}.sources{font-size:15px;overflow-wrap:anywhere}@media print{section{page-break-before:always}}</style>']
for i,s in enumerate(data,1):
    if i>1:story.append(PageBreak())
    title=f'Slide {i}. {s["title"]}'
    story.append(Paragraph(markup(title),h1));story.append(Paragraph('Presenter notes',h2))
    htmlparts.append('<section><h1>'+html.escape(title)+'</h1><h2>Presenter notes</h2>')
    for cue in s['cues']:
        story.append(Paragraph(markup(cue),body));htmlparts.append('<p>'+markup(cue)+'</p>')
    story.append(Spacer(1,9));story.append(Paragraph('Sources and verification locators',h2));htmlparts.append('<h2>Sources and verification locators</h2><div class="sources">')
    for src in s['sources']:
        if src:
            story.append(Paragraph(markup(src),source));htmlparts.append('<p>'+markup(src)+'</p>')
    htmlparts.append('</div></section>')
def page_footer(c,d):
    c.saveState();c.setFont('TNR',9);c.setFillColor(colors.HexColor('#666666'))
    c.drawString(42,25,'Tracework - final-review presenter notes')
    c.drawRightString(A4[0]-42,25,str(d.page));c.restoreState()
pdfpath=OUT/'Tracework_Presenter_Notes.pdf'
doc=SimpleDocTemplate(str(pdfpath),pagesize=A4,rightMargin=42,leftMargin=42,topMargin=38,bottomMargin=43,title='Tracework final-review presenter notes',author='Tracework project team')
doc.build(story,onFirstPage=page_footer,onLaterPages=page_footer)
(OUT/'Tracework_Presenter_Notes.html').write_text('\n'.join(htmlparts),encoding='utf-8')
render=BUILD/'notes-renders';render.mkdir(exist_ok=True)
pdf=pdfium.PdfDocument(str(pdfpath))
for i in range(len(pdf)):
    pdf[i].render(scale=1.2).to_pil().save(render/f'page-{i+1:02}.png')
print('Presenter notes:',len(pdf),'pages for',len(data),'slides')
