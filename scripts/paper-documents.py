"""Create editable Word and one-column IEEEtran sources from the canonical tokens."""
from pathlib import Path
import json,re
from docx import Document
from docx.shared import Inches,Pt
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

R=Path(__file__).resolve().parents[1]
data=json.loads((R/'paper/document.json').read_text(encoding='utf-8'))
doc=Document();sec=doc.sections[0]
sec.page_width=Inches(8.5);sec.page_height=Inches(11)
sec.top_margin=sec.bottom_margin=Inches(.75)
sec.left_margin=sec.right_margin=Inches(.71)
sec._sectPr.find(qn('w:cols')).set(qn('w:num'),'1')
normal=doc.styles['Normal'];normal.font.name='Times New Roman';normal.font.size=Pt(10.5)
normal.paragraph_format.line_spacing=1.0;normal.paragraph_format.space_after=Pt(6)
normal.paragraph_format.first_line_indent=Inches(.15)
normal.paragraph_format.widow_control=True
for label in ['Heading 1','Heading 2']:
    style=doc.styles[label];style.font.name='Times New Roman';style.font.size=Pt(10.5)
    style.font.bold=False;style.font.color.rgb=None
    style.paragraph_format.keep_with_next=True;style.paragraph_format.first_line_indent=Inches(0)
    style.paragraph_format.space_before=Pt(14);style.paragraph_format.space_after=Pt(7)
doc.styles['Heading 1'].paragraph_format.alignment=WD_ALIGN_PARAGRAPH.CENTER
doc.styles['Heading 1'].font.small_caps=True
doc.styles['Heading 2'].font.italic=True

def inline(paragraph,tokens,bold=False,italic=False):
    for token in tokens:
        kind=token['type']
        if kind in ['strong','em']:
            inline(paragraph,token.get('tokens',[]),bold or kind=='strong',italic or kind=='em')
        elif kind=='link':
            run=paragraph.add_run(token.get('text',''));run.bold=bold;run.italic=italic
        elif kind=='image':pass
        else:
            text=token.get('text',token.get('raw',''))
            run=paragraph.add_run(text);run.bold=bold;run.italic=italic
            if kind=='codespan':run.font.name='Consolas';run.font.size=Pt(9)

p=doc.add_paragraph();p.alignment=WD_ALIGN_PARAGRAPH.CENTER;p.paragraph_format.first_line_indent=Inches(0)
run=p.add_run(data['title']);run.font.size=Pt(24);p.paragraph_format.space_after=Pt(18)
authors=doc.add_table(rows=1,cols=3);authors.autofit=False
for cell,author in zip(authors.rows[0].cells,data['authors']):
    cell.width=Inches(2.36)
    p=cell.paragraphs[0];p.alignment=WD_ALIGN_PARAGRAPH.CENTER;p.paragraph_format.first_line_indent=Inches(0)
    p.paragraph_format.space_after=Pt(0)
    run=p.add_run(author['name']);run.font.size=Pt(11)
    for field in ['department','institution','location','email']:
        p=cell.add_paragraph();p.alignment=WD_ALIGN_PARAGRAPH.CENTER;p.paragraph_format.first_line_indent=Inches(0);p.paragraph_format.space_after=Pt(0)
        run=p.add_run(author[field]);run.italic=field!='email';run.font.size=Pt(10)
doc.add_paragraph().paragraph_format.space_after=Pt(4)
in_references=False
for token in data['tokens']:
    kind=token['type'];text=token.get('text','')
    if kind=='space':continue
    if kind=='heading':
        if text=='References':in_references=True
        doc.add_paragraph(text,style='Heading 1' if token['depth']==2 else 'Heading 2')
    elif kind=='table':
        table=doc.add_table(rows=1,cols=len(token['header']));table.style='Table Grid';table.autofit=False
        for cell,header in zip(table.rows[0].cells,token['header']):
            inline(cell.paragraphs[0],header.get('tokens',[]),bold=True)
        repeat=OxmlElement('w:tblHeader');table.rows[0]._tr.get_or_add_trPr().append(repeat)
        for row in token['rows']:
            cells=table.add_row().cells
            for cell,value in zip(cells,row):inline(cell.paragraphs[0],value.get('tokens',[]))
        for row in table.rows:
            no_split=OxmlElement('w:cantSplit');row._tr.get_or_add_trPr().append(no_split)
            for cell in row.cells:
                for p in cell.paragraphs:
                    p.paragraph_format.first_line_indent=Inches(0);p.paragraph_format.space_after=Pt(3)
                    for run in p.runs:run.font.size=Pt(9)
    elif kind=='paragraph':
        images=[t for t in token.get('tokens',[]) if t['type']=='image']
        if images:
            for image in images:
                p=doc.add_paragraph();p.alignment=WD_ALIGN_PARAGRAPH.CENTER;p.paragraph_format.first_line_indent=Inches(0)
                p.add_run().add_picture(str((R/'paper'/image['href']).resolve()),width=Inches(7.02))
                p.paragraph_format.keep_with_next=True
        else:
            p=doc.add_paragraph();p.alignment=WD_ALIGN_PARAGRAPH.JUSTIFY
            inline(p,token.get('tokens',[]))
            if text.startswith('**Abstract') or text.startswith('**Index Terms'):
                p.paragraph_format.first_line_indent=Inches(0)
            if text.startswith('**TABLE') or text.startswith('**Fig.'):
                p.alignment=WD_ALIGN_PARAGRAPH.CENTER;p.paragraph_format.first_line_indent=Inches(0)
                p.paragraph_format.keep_with_next=text.startswith('**TABLE')
                for run in p.runs:run.font.size=Pt(9);run.bold=False
            if in_references:
                p.paragraph_format.left_indent=Inches(.2);p.paragraph_format.first_line_indent=Inches(-.2)
                for run in p.runs:run.font.size=Pt(9)
    elif kind=='list':
        for item in token['items']:
            p=doc.add_paragraph(style='List Bullet');inline(p,item.get('tokens',[]))
footer=sec.footer.paragraphs[0];footer.alignment=WD_ALIGN_PARAGRAPH.CENTER
field=OxmlElement('w:fldSimple');field.set(qn('w:instr'),'PAGE');footer._p.append(field)
doc.core_properties.title=data['title'];doc.core_properties.subject='Single-column IEEE-style academic project report'
doc.core_properties.author='Author 1; Author 2; Author 3'
doc.save(R/'paper/ieee_paper.docx')

def tex_escape(value):
    replacements={'\\':r'\textbackslash{}','&':r'\&','%':r'\%','$':r'\$','#':r'\#','_':r'\_','{':r'\{','}':r'\}','~':r'\textasciitilde{}','^':r'\textasciicircum{}','′':r'\ensuremath{^{\prime}}','ᵢ':r'\ensuremath{_i}','₋':r'\ensuremath{_-}','₁':r'\ensuremath{_1}','∥':r'\ensuremath{\parallel}','×':r'\ensuremath{\times}','→':r'\ensuremath{\rightarrow}','≠':r'\ensuremath{\neq}'}
    return ''.join(replacements.get(c,c) for c in value)
def tex_inline(tokens):
    result=''
    for t in tokens:
        kind=t['type']
        if kind=='strong':result+=r'\textbf{'+tex_inline(t.get('tokens',[]))+'}'
        elif kind=='em':result+=r'\emph{'+tex_inline(t.get('tokens',[]))+'}'
        elif kind=='link':result+=r'\href{'+tex_escape(t['href'])+'}{'+tex_escape(t.get('text',''))+'}'
        elif kind=='image':continue
        else:result+=tex_escape(t.get('text',t.get('raw','')))
    return result
lines=[r'% Compile with XeLaTeX. Original project manuscript; IEEEtran one-column journal option.',r'\documentclass[journal,onecolumn]{IEEEtran}',r'\usepackage{fontspec}',r'\setmainfont{TeX Gyre Termes}',r'\usepackage{graphicx,tabularx,array,amsmath,url}',r'\usepackage[hidelinks]{hyperref}',r'\begin{document}',r'\title{'+tex_escape(data['title'])+'}',r'\author{Author 1, Author 2, and Author 3\\Department Name, Institution Name\\City, Country\\author1@example.com; author2@example.com; author3@example.com}',r'\maketitle']
in_refs=False
for token in data['tokens']:
    kind=token['type'];text=token.get('text','')
    if kind=='heading':
        if text=='References':lines.append(r'\begin{thebibliography}{13}');in_refs=True
        elif token['depth']==2:
            title=re.sub(r'^[IVX]+\.\s*','',text)
            lines.append((r'\section*{' if text in ['Acknowledgment','Data and Code Availability'] else r'\section{')+tex_escape(title)+'}')
        else:lines.append(r'\subsection{'+tex_escape(re.sub(r'^[A-Z]\.\s*','',text))+'}')
    elif kind=='table':
        cols=len(token['header']);lines += [r'\begin{center}\small',r'\begin{tabularx}{\linewidth}{'+''.join('>{\raggedright\arraybackslash}X' for _ in range(cols))+'}',r'\hline']
        lines.append(' & '.join(r'\textbf{'+tex_inline(h.get('tokens',[]))+'}' for h in token['header'])+r'\\\hline')
        for row in token['rows']:lines.append(' & '.join(tex_inline(c.get('tokens',[])) for c in row)+r'\\\hline')
        lines += [r'\end{tabularx}',r'\end{center}']
    elif kind=='paragraph':
        if in_refs:
            number=re.match(r'^\[(\d+)\]',text).group(1)
            rendered=tex_inline(token.get('tokens',[]));rendered=re.sub(r'^\[\d+\]\s*','',rendered)
            lines.append(r'\bibitem{ref'+number+'} '+rendered)
        elif text.startswith('**Abstract'):
            rendered=tex_inline(token['tokens']);rendered=re.sub(r'^\\textbf\{Abstract—\}\s*','',rendered)
            lines.extend([r'\begin{abstract}',rendered,r'\end{abstract}'])
        elif text.startswith('**Index Terms'):
            rendered=tex_inline(token['tokens']);rendered=re.sub(r'^\\textbf\{Index Terms—\}\s*','',rendered)
            lines.extend([r'\begin{IEEEkeywords}',rendered,r'\end{IEEEkeywords}'])
        elif any(t['type']=='image' for t in token.get('tokens',[])):
            image=next(t for t in token['tokens'] if t['type']=='image')
            lines.extend([r'\begin{center}',r'\includegraphics[width=.98\linewidth,height=.52\textheight,keepaspectratio]{'+image['href']+'}',r'\end{center}'])
        elif text.startswith('**TABLE') or text.startswith('**Fig.'):
            lines.append(r'\begin{center}\small '+tex_inline(token['tokens'])+r'\end{center}')
        else:
            rendered=tex_inline(token.get('tokens',[]));rendered=re.sub(r'\[(\d+)\]',lambda m:r'\cite{ref'+m.group(1)+'}',rendered)
            lines.append(rendered+'\n')
if in_refs:lines.append(r'\end{thebibliography}')
lines.append(r'\end{document}')
(R/'paper/ieee_paper.tex').write_text('\n'.join(lines)+'\n',encoding='utf-8',newline='\n')
print('Created single-column DOCX and IEEEtran LaTeX source with three author placeholders.')
