from pathlib import Path
import zipfile,xml.etree.ElementTree as E,json,hashlib,posixpath,re
B=Path(__file__).resolve().parent
ns={'p':'http://schemas.openxmlformats.org/presentationml/2006/main','a':'http://schemas.openxmlformats.org/drawingml/2006/main','r':'http://schemas.openxmlformats.org/officeDocument/2006/relationships'}
z=zipfile.ZipFile(B/'candidate.pptx');names=z.namelist();revised={};report=[]
for i in range(1,45):
    key=f'ppt/slides/slide{i}.xml';r=E.fromstring(z.read(key));tree=r.find('p:cSld/p:spTree',ns)
    border=[s for s in tree.findall('p:sp',ns) if s.find('p:nvSpPr/p:cNvPr',ns).get('name')=='Red Border']
    assert len(border)==1,(i,'border')
    assert border[0].find('p:spPr/a:noFill',ns) is not None,(i,'border fill')
    assert border[0].find('p:spPr/a:ln/a:solidFill/a:srgbClr',ns).get('val')=='B30838'
    pics=tree.findall('p:pic',ns);assert len(pics)==(2 if i==18 else 1),(i,'picture count')
    nv=pics[0].find('p:nvPicPr/p:cNvPr',ns);nv.set('name','Institution Logo');nv.set('descr','Original red institution logo from supplied formatting reference')
    locks=pics[0].find('p:nvPicPr/p:cNvPicPr/a:picLocks',ns)
    if locks is not None:
        for attr in ['noMove','noSelect','noResize','noGrp']:locks.attrib.pop(attr,None)
    rels=E.fromstring(z.read(f'ppt/slides/_rels/slide{i}.xml.rels'))
    rid=pics[0].find('p:blipFill/a:blip',ns).get('{'+ns['r']+'}embed')
    target=next(x.get('Target') for x in rels if x.get('Id')==rid)
    media=target.lstrip('/') if target.lstrip('/').startswith('ppt/') else posixpath.normpath('ppt/slides/'+target)
    assert z.read(media)==(B/'image1.png').read_bytes(),(i,'original logo bytes')
    assert len(tree.findall('p:grpSp',ns))==0,(i,'group')
    note=E.fromstring(z.read(f'ppt/notesSlides/notesSlide{i}.xml'))
    nt=' '.join(x.text or '' for x in note.findall('.//a:t',ns))
    assert 'Notes' in nt and 'Sources' in nt,(i,'notes sections')
    assert len(nt)>200,(i,'notes missing')
    texts=' '.join(t.text or '' for t in r.findall('.//a:t',ns))
    assert 'case study' not in texts.lower(),(i,'forbidden wording')
    report.append({'slide':i,'border':True,'logo':True,'originalLogoBytes':True,'nativeNotesCharacters':len(nt),'tables':len(tree.findall('p:graphicFrame',ns)),'nativeConnectors':len(tree.findall('p:cxnSp',ns))})
    original=z.read(key).decode('utf-8-sig')
    image_id=nv.get('id')
    pattern=r'(<(?:\w+:)?cNvPr\b(?=[^>]*\bid="'+re.escape(image_id)+r'")[^>]*\bname=")[^"]*(")'
    renamed,count=re.subn(pattern,lambda m:m.group(1)+'Institution Logo'+m.group(2),original)
    assert count==1,(i,'logo name update')
    revised[key]=renamed.encode('utf-8')
with zipfile.ZipFile(B/'candidate-named.pptx','w',zipfile.ZIP_DEFLATED) as out:
    for name in names:out.writestr(name,revised.get(name,z.read(name)))
size=E.fromstring(z.read('ppt/presentation.xml')).find('p:sldSz',ns).attrib
assert size['cx']=='9144000' and size['cy']=='6858000'
(B/'object-audit.json').write_text(json.dumps({'canvas':size,'slides':report},indent=2),encoding='utf-8')
print('Named and checked: 44 separate original logos, 44 native no-fill red borders, 44 native notes bodies, 4:3 canvas')
