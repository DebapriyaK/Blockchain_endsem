import fs from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const root = 'D:/College Stuff/Sem 7/Blockchain/Prj';
const work = root + '/presentations/final-review-2026-12-04';
const build = work + '/build';
const runtime = 'C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1201-1055-0_26.1201.1055.0_x64__3k8sg7r9htsxt/dependencies';
const skill = 'C:/Users/debap/.codex/plugins/cache/openai-primary-runtime/presentations/26.1201.11735/skills/presentations';
const {Presentation,PresentationFile} = await import(pathToFileURL(runtime+'/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs').href);
const {defineLayoutSlot,fillLayoutSlot,addSlideNumber} = await import(pathToFileURL(skill+'/container_tools/native_layout_slots.mjs').href);
const {makeNativeBulletParagraphs,makeSpeakerNotesParagraphs} = await import(pathToFileURL(skill+'/container_tools/artifact_tool_utils.mjs').href);
const data = JSON.parse(await fs.readFile(build+'/content.json','utf8'));
const logoBytes=await fs.readFile(build+'/image1.png');
const proposalBytes=await fs.readFile(build+'/proposal-architecture.png');
const p = Presentation.create({slideSize:{width:960,height:720}});
const FONT='Times New Roman', RED='#B30838', INK='#171717', GRAY='#555555';
const hidden={style:'solid',fill:'none',width:0};
const fontPolicy={basis:'design',families:[FONT]};
const master=p.masters.add('Academic body master');
const layout=p.layouts.add('Academic 4 by 3');layout.setParentLayoutId(master.id);
const titleSlot=defineLayoutSlot(layout,{name:'Title',type:'title',index:0,position:{left:70,top:148,width:820,height:49},style:{fontSize:'28pt',typeface:FONT,bold:false,color:INK,insets:0,alignment:'center',autoFit:'none'}});
addSlideNumber(master,{position:{left:867,top:50,width:35,height:27},style:{typeface:FONT,fontSize:'14pt',color:INK,alignment:'right',insets:0}});

function text(slide,value,x,y,w,h,size=18.5,opts={}){
 const sh=slide.shapes.add({name:opts.name||'Body text',geometry:'textbox',position:{left:x,top:y,width:w,height:h},fill:'none',line:hidden});
 sh.text=value;sh.text.style={typeface:FONT,fontSize:`${size}pt`,color:INK,insets:0,autoFit:'none',verticalAlignment:'top',wrap:'square',...opts};return sh;
}
function bullets(slide,items,x,y,w,h,size=18.5,after=11){
 const sh=text(slide,'',x,y,w,h,size);
 sh.text=makeNativeBulletParagraphs(items,{marginLeftPoints:15,hangingPoints:11,spaceAfterPoints:after});
 return sh;
}
function heading(slide,t,x,y,w){return text(slide,t,x,y,w,30,19,{bold:true,color:RED,name:'Panel heading'});}
function footer(slide,t){if(t) text(slide,t,80,625,799,24,10.5,{italic:true,color:GRAY,name:'Source footnote'});}
function base(d,i){
 const s=p.slides.add({layoutId:layout.id});s.background.fill='#FFFFFF';
 const b=s.shapes.add({name:'Red Border',geometry:'roundRect',position:{left:40,top:120,width:888,height:544},fill:'none',line:{style:'solid',fill:RED,width:2.25},adjustmentList:[{name:'adj',formula:'val 16667'}]});
 s.images.add({blob:logoBytes,contentType:'image/png',alt:'Institution Logo',fit:'contain',position:{left:0,top:4,width:116,height:116}});
 if(!['cover','closing'].includes(d.kind))fillLayoutSlot(s,titleSlot,d.title);
 s.speakerNotes.text=makeSpeakerNotesParagraphs({cues:d.cues||[],sources:(d.sources||[]).filter(Boolean)});
 return s;
}
function table(s,d){
 const rows=[d.headers,...d.rows];const height=Math.min(366,55*rows.length+20);
 const tb=s.tables.add({rows:rows.length,columns:d.headers.length,left:78,top:227,width:820,height,columnWidths:d.widths,values:rows});
 tb.borders.assign({style:'solid',fill:'#A0A0A0',width:0.75});
 for(let r=0;r<rows.length;r++)for(let c=0;c<d.headers.length;c++){
  const cell=tb.getCell(r,c);cell.fill=r===0?'#F3E6EA':r%2===0?'#F8F8F8':'#FFFFFF';
  cell.text.style={typeface:FONT,fontSize:r===0?'17.5pt':'17pt',bold:r===0,color:INK,autoFit:'none',verticalAlignment:'middle',insets:{left:9,right:8,top:7,bottom:7}};
 }
 if(d.callout)text(s,d.callout,82,d.calloutY||227+height+20,805,61,17.5,{color:INK});
 footer(s,d.footer);
}
function box(s,t,x,y,w,h,size=16){
 const sh=s.shapes.add({name:t.replace(/\n/g,' '),geometry:'rect',position:{left:x,top:y,width:w,height:h},fill:'#FFFFFF',line:{style:'solid',fill:'#454545',width:1.25}});
 sh.text=t;sh.text.style={typeface:FONT,fontSize:`${size}pt`,color:INK,insets:4,alignment:'center',verticalAlignment:'middle',autoFit:'none'};return sh;
}
function connect(s,a,b,from='right',to='left',dashed=false,kind='straight'){return s.shapes.connect(a,b,{kind,fromSide:from,toSide:to,line:{style:dashed?'dashed':'solid',fill:'#454545',width:1.5},tail:{type:'triangle',width:'sm',length:'sm'}});}
function architecture(s){
 text(s,'Procurement application',80,214,246,30,16,{bold:true,color:RED,name:'Panel heading'});
 text(s,'Permissioned blockchain',404,214,255,30,16,{bold:true,color:RED,name:'Panel heading'});
 text(s,'Audit',720,214,168,30,16,{bold:true,color:RED,name:'Panel heading'});
 const u=box(s,'Procurement portal\nParticipants sign actions',80,260,240,84,15.5);
 const api=box(s,'Express backend\nLogin and private APIs',80,381,240,64,16);
 const store=box(s,'',80,494,240,92,15);store.geometry='can';
 text(s,'Private evidence store\nFiles and salts\nSQLite metadata',90,511,220,65,14.5,{alignment:'center'});
 const con=box(s,'Workflow contract\nApproval and authority\nchecks',405,260,240,84,15.5);
 const decision=box(s,'Action\nallowed?',439,362,172,87,16);decision.geometry='diamond';
 const rejected=box(s,'Reject\naction',620,380,79,48,14.5);rejected.geometry='roundRect';
 const ledger=box(s,'',405,494,240,92,15);ledger.geometry='can';
 text(s,'Shared Besu ledger\n4 QBFT validators\nRecords + commitments',415,511,220,65,14.5,{alignment:'center'});
 const user=box(s,'Authorized\nauditor',720,260,168,68,16);user.geometry='roundRect';
 const audit=box(s,'Audit verifier\nHistorical replay\nEvidence checks',720,502,168,82,15.5);
 connect(s,u,con);text(s,'Signed\naction + hash',321,254,83,44,11,{alignment:'center'});
 connect(s,u,api,'bottom','top');text(s,'Upload / read',82,343,109,24,12.5);
 connect(s,api,store,'bottom','top');text(s,'Private storage',83,463,120,24,12.5);
 connect(s,con,decision,'bottom','top');
 connect(s,decision,rejected);text(s,'No',603,359,33,24,12.5);
 connect(s,decision,ledger,'bottom','top');text(s,'Yes',537,467,43,25,12.5);
 connect(s,user,audit,'bottom','top');text(s,'Verify',818,399,68,24,12.5);
 connect(s,ledger,audit);text(s,'Ledger\nread',647,503,71,44,12.5,{alignment:'center'});
 // Native connector segments preserve the source diagram's lower evidence route.
 for(const [name,x,y,w,h,end] of [['Evidence down',200,584,0,26,'none'],['Evidence across',200,610,604,0,'none'],['Evidence into verifier',804,584,0,26,'head']]){
  s.shapes.add({name,geometry:'connector',kind:'straight',position:{left:x,top:y,width:w,height:h},line:{style:'dashed',fill:'#454545',width:1.5},...(end==='head'?{head:{type:'triangle',width:'sm',length:'sm'}}:{})});
 }
 text(s,'Authorized copies of files and salts',337,584,347,24,13.5,{alignment:'center'});
 footer(s,'Adapted from the proposal architecture. Files remain off-chain; a separate node shares this prototype’s host.');
}
function workflow(s){
 text(s,'Synthetic INR 40,000 purchase under V1, threshold INR 25,000',83,215,805,31,18,{alignment:'center'});
 const sub=box(s,'1  Requester\nSubmit quotation',86,273,210,68,17);
 const man=box(s,'2  Manager\nReview',370,273,210,68,17);
 const fin=box(s,'3  Finance\nReview',666,258,208,62,17);
 const tech=box(s,'4  Technical\nReview',666,370,208,62,17);
 const ord=box(s,'5  Procurement\nIssue order',370,464,210,68,17);
 const sup=box(s,'6  Supplier\nDeclare fulfillment',86,464,210,68,17);
 const buyer=box(s,'7  Buyer\nAccept or dispute',86,568,210,61,17);
 connect(s,sub,man);connect(s,man,fin,'right','left',false,'elbow');connect(s,man,tech,'right','left',false,'elbow');
 // A native join rail with attached branch connectors and a labelled dependency.
 const join=box(s,'ALL required\nreviews approved',667,464,207,68,17);
 for(const [name,x,y,w,h,arrow] of [['Finance join out',874,289,27,0,false],['Finance join rail',901,289,0,209,false],['Finance join in',874,498,27,0,true]]){
  s.shapes.add({name,geometry:'connector',kind:'straight',position:{left:x,top:y,width:w,height:h},line:{style:'solid',fill:'#454545',width:1.5},...(arrow?{head:{type:'triangle',width:'sm',length:'sm'}}:{})});
 }
 connect(s,tech,join,'bottom','top');
 connect(s,join,ord,'left','right');connect(s,ord,sup,'left','right');connect(s,sup,buyer,'bottom','top');
 text(s,'Either review may\ncommit first',365,385,245,48,16,{alignment:'center'});
 text(s,'A review rejection ends the request\nBuyer dispute is a terminal outcome',372,567,495,56,17,{alignment:'center'});
}
for(const [i,d] of data.entries()){
 const s=base(d,i);
 if(d.kind==='cover'){
  text(s,d.title,78,148,812,128,25,{bold:true,alignment:'center',name:'Title'});
  text(s,'Tracework prototype\nAcademic final-review presentation',90,286,788,61,19,{bold:true,alignment:'center',name:'Subtitle'});
  text(s,'Block chain and its applications (23CSE335), VII Semester',82,363,807,25,16.5,{alignment:'center'});
  text(s,'Team ID: [TEAM ID]     Panel: [PANEL NUMBER]     Date: [REVIEW DATE]',82,406,807,25,15.5,{alignment:'center'});
  text(s,'Team members',116,445,736,28,17,{bold:true,alignment:'center',name:'Panel heading'});
  for(let j=1;j<=3;j++)text(s,`[STUDENT NAME ${j}], [REGISTRATION NUMBER ${j}]`,116,478+(j-1)*31,736,27,17,{alignment:'center'});
  text(s,'Project guide: [GUIDE NAME AND DESIGNATION]',100,583,768,25,17,{bold:true,alignment:'center'});
  text(s,'Amrita School of Computing, Bengaluru\nAmrita Vishwa Vidyapeetham',100,607,768,44,14,{alignment:'center'});
 } else if(d.kind==='closing'){
  text(s,d.title,90,296,790,85,44,{alignment:'center',name:'Title'});
  text(s,d.subtitle,90,414,790,50,24,{alignment:'center',name:'Subtitle'});
 } else if(d.kind==='table')table(s,d);
 else if(d.kind==='architecture'){
  s.images.add({blob:proposalBytes,contentType:'image/png',alt:'Original proposal architecture diagram',fit:'contain',crop:{left:0.045,right:0.04,top:0.17,bottom:0.13},position:{left:76,top:236,width:816,height:354}});
  footer(s,'Source: supplied project proposal, architecture diagram. The original image is retained.');
 }
 else if(d.kind==='workflow')workflow(s);
 else if(d.kind==='references'){
  let y=225;const size=d.references.length<=2?17:15.5;
  for(const ref of d.references){let h=d.references.length<=2?148:d.references.length===3?112:86;text(s,ref,80,y,808,h,size);y+=h+17;}
 } else if(d.left){
  let y=d.kind==='literature'?273:226;
  if(d.kind==='literature')text(s,d.subtitle,84,210,801,34,19,{alignment:'center',italic:true,name:'Subtitle'});
  heading(s,d.leftHeading,80,y,385);heading(s,d.rightHeading,507,y,383);
  const sz=d.kind==='literature'?17.5:18.5;
  bullets(s,d.left,80,y+44,383,327,sz,13);
  bullets(s,d.right,507,y+44,383,327,sz,13);
  footer(s,d.footer);
 } else {
  bullets(s,d.items,87,d.kind==='agenda'?260:232,790,350,d.kind==='agenda'?22:20,20);
 }
}
await fs.mkdir(build+'/renders',{recursive:true});
await (await PresentationFile.exportPptx(p)).save(build+'/candidate.pptx');
await fs.writeFile(build+'/font-policy.json',JSON.stringify(fontPolicy));
for(const [i,s] of p.slides.items.entries()){
 const stem=`slide-${String(i+1).padStart(2,'0')}`;
 const b=await p.export({format:'png',slide:s,scale:1.25});
 await fs.writeFile(`${build}/renders/${stem}.png`,new Uint8Array(await b.arrayBuffer()));
 const l=await s.export({format:'layout'});await fs.writeFile(`${build}/renders/${stem}.json`,await l.text());
}
console.log('Built and rendered',p.slides.items.length,'slides');
