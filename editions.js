// SPDX-License-Identifier: GPL-3.0-or-later
// A Personal Pack contains the look of every screen. The firmware consumes rasterized tiles.
const editions={
 onyx:{label:'Onyx',type:'Modern',panel:'#07131e',ink:'#f6f8ff',accent:'#ffda80',trim:'#92eadf',cue:'Glass',motion:'Off',layout:'Sides',glass:91,effect:'Fade',size:10,sequence:['#01050a','#0e2132','#1c555d']},
 comic:  {label:'Comic',type:'Headline',panel:'#fff2c5',ink:'#171327',accent:'#ffdb36',trim:'#ed3536',cue:'Coin',motion:'Glitter',layout:'Sides',glass:84,effect:'Step',size:12,sequence:['#211731','#dc2f34','#ffc620']},
 shinobi:{label:'Shinobi',type:'Brush',panel:'#17151f',ink:'#fff2d7',accent:'#ff9031',trim:'#fa4637',cue:'Brush',motion:'Off',layout:'Sides',glass:80,effect:'Step',size:12,sequence:['#130e15','#932a23','#ee471b']},
 arcade: {label:'Arcade',type:'Pixel',panel:'#151133',ink:'#f5f7ff',accent:'#80efef',trim:'#fa4d89',cue:'Pixel',motion:'Glitter',layout:'Grid',glass:74,effect:'Step',size:11,sequence:['#121136','#4c2f92','#fa4d89']},
 matrix: {label:'Terminal',type:'Mono',panel:'#03120e',ink:'#ceffe0',accent:'#77ff97',trim:'#33926c',cue:'Data',motion:'Rain',layout:'List',glass:64,effect:'Step',size:11,sequence:['#020906','#08281e','#007a40']},
 luxe:   {label:'Cinema',type:'Roman',panel:'#16141a',ink:'#fff7df',accent:'#ffd483',trim:'#bf994d',cue:'Glass',motion:'Off',layout:'Sides',glass:66,effect:'Fade',size:11,sequence:['#0e0d10','#4e3731','#946d45']},
 cosmic: {label:'Celestial',type:'Storybook',panel:'#2a1846',ink:'#fff0fd',accent:'#e6c1ff',trim:'#f7dc99',cue:'Star',motion:'Glitter',layout:'Sides',glass:60,effect:'Fade',size:12,sequence:['#1c143c','#563074','#996097']},
 classic:{label:'Classic',type:'Sans',panel:'#060816',ink:'#ffffff',accent:'#7cdece',trim:'#91e2f5',cue:'Off',motion:'Off',layout:'Grid',glass:37,effect:'Fade',size:12,sequence:['#150e22','#522344','#985e60']}
};
const editionFamilies=Object.keys(editions),editionFonts=['Modern','Sans','Mono','Headline','Brush','Pixel','Roman','Storybook'];
const cueProfiles=['Off','Coin','Brush','Pixel','Data','Glass','Star'];
const editionOptions=['Grid','Sides','List'];
const editionFor={
 richie:'comic',dollar:'comic',money:'comic',emerald:'luxe',moon:'cosmic',crypto:'matrix',
 naruto:'shinobi',duo:'shinobi',team7:'shinobi',itachi:'shinobi',pika:'arcade',scarface:'luxe',montana:'luxe',matrix:'matrix',signal:'matrix',
 cipher:'matrix',ghost:'matrix',katana:'shinobi',vault:'luxe',cyber:'matrix',windows:'arcade',cube:'arcade',n64:'arcade',ps2:'matrix',ps1:'arcade',gbc:'arcade',
 turbo:'comic',country:'luxe',steel:'comic',monster:'arcade',horizon:'luxe',aurora:'cosmic',bloom:'cosmic',grid:'arcade',peaks:'luxe',orbit:'luxe',lines:'matrix',mesh:'matrix'
};
function applyEdition(p,family,accent){
 const e=editions[family],key=p.source||themes[p.theme][1];
 Object.assign(p,{family,iconSet:family==='cosmic'?'luxe':family,layout:e.layout,panel:e.panel,trim:e.trim,cue:e.cue,
  font:e.type,mode:'Mono',ink:e.ink,glass:e.glass,accent:accent||e.accent,size:e.size,motion:e.motion,shade:4,grain:0});
 if(['naruto','itachi','duo','team7','pika','scarface','montana'].includes(p.source))p.motion='Off';
 if(p.order){
  p.cols=e.layout==='Grid'?3:2;p.effect=e.effect;p.stops=[...e.sequence,p.accent];p.duration=e.effect==='Step'?450:620;
  p.captionY=244;p.captionSize=33
 }
 switch(key){
 case 'richie':
  if(family==='onyx')Object.assign(p,{tileMotion:'Off',accent:e.accent,panY:62,zoom:146,panX:0,sideWidth:66,subtitle:'ONYX',captionY:254,captionSize:29,iconScale:95,shade:5,stops:['#030b14','#193544','#d2aa62','#08111c']});
  else Object.assign(p,{tileMotion:'Pulse',accent:'#ffdb32',panY:54,zoom:136,panX:0});
  break;
 case 'emerald':p.tileMotion='Pulse';p.accent='#b8ff79';p.trim='#90cc54';p.panel='#061607';p.motion='Glitter';break;
 case 'moon':p.tileMotion='Float';p.panY=41;break;
 case 'naruto':p.accent='#ff962d';p.panY=46;p.zoom=121;break;
 case 'itachi':p.trim='#e02b35';p.panel='#170f19';break;
 case 'scarface':p.layout='Sides';p.cols=2;p.panY=8;p.panX=94;p.zoom=155;break;
 case 'pika':p.layout='Sides';p.cols=2;p.panel='#12235e';break;
 case 'gbc':p.tileMotion='Slide';p.panel='#281143';p.trim='#89f3a3';break;
 case 'n64':p.panel='#072047';p.trim='#ff5c25';break;
 case 'windows':p.panel='#123d83';p.trim='#71c756';p.motion='Off';break;
 case 'turbo':p.layout='Grid';p.cols=3;break;
 case 'crypto':case 'cipher':case 'ghost':case 'cyber':case 'ps2':p.layout='Sides';p.cols=2;break
 }
 if(p.stops&&family!=='onyx')p.stops[3]=p.accent;
 return p
}
function editionDefaults(p){
 const key=p.source||themes[p.theme][1],family=editionFor[key]||'classic';
 return applyEdition(p,family,p.accent)
}
function editionFont(font,size){
 const sans='"DejaVu Sans","Liberation Sans",sans-serif',serif='"DejaVu Serif",serif',mono='"DejaVu Sans Mono",monospace';
 switch(font){
 case 'Modern':return '600 '+size+'px "Inter","Liberation Sans","DejaVu Sans",sans-serif';
 case 'Headline':return 'italic 900 '+size+'px '+sans;
 case 'Brush':return 'italic bold '+size+'px '+serif;
 case 'Pixel':return 'bold '+size+'px '+mono;
 case 'Roman':return 'bold '+size+'px '+serif;
 case 'Storybook':return 'italic bold '+size+'px '+serif;
 case 'Mono':return 'bold '+size+'px '+mono;
 default:return 'bold '+size+'px '+sans
 }
}
function stamp(g,key,s,x,y,size,color,focus,m=menu){
 const symbol=s.icon[key]||defaultSymbol(m,key);
 if(s.badges[key])picture(g,s.badges[key],x,y,size+2,size+2);
 else if(!editionIcon(g,s.iconSet,symbol,x,y,size,color,s.accent,focus))
  icon(g,symbol,x,y,size,color,s.mode==='Bold'?2.8:1.85)
}
// Native hitboxes stay aligned with Mayhem. Side layouts narrow only the painted panels.
function editionCase(s,text,auto){return s.labelCase==='Uppercase'||(auto&&s.labelCase==='Auto')?text.toUpperCase():s.labelCase==='Lowercase'?text.toLowerCase():text}
function editionTile(g,s,m,j,focus,w,h,key){
 const tall=h===72,list=w===120&&s.layout==='List',sides=w===120&&s.layout==='Sides';
 const right=j%2===1,pw=sides?s.sideWidth:w-6,ph=tall?58:h-6;
 const x=sides?(right?w-pw-3:3):3,y=tall?10:3;
 const a=s.accent,d=s.trim,pen='#130f1c';
 const fill=focus?a:s.panel+Math.round(255*s.glass/100).toString(16).padStart(2,'0');
 const ink=focus?dark(a):s.ink,f=s.family;
 g.save();g.beginPath();g.rect(0,0,w,h);g.clip();g.translate(x,y);
 const box=(xx,yy,ww,hh,c)=>{g.fillStyle=c;g.fillRect(xx,yy,ww,hh)};
 const poly=(pts,c,edge,l=1)=>{
  g.beginPath();for(const [u,v] of pts)g.lineTo(u,v);g.closePath();g.fillStyle=c;g.fill();
  if(edge){g.lineWidth=l;g.strokeStyle=edge;g.stroke()}
 };
 const rect=(xx,yy,ww,hh,c)=>{g.strokeStyle=c;g.lineWidth=1;g.strokeRect(xx+.5,yy+.5,ww-1,hh-1)};
 const line=(u,v,to,z,c,l=1)=>{g.beginPath();g.moveTo(u,v);g.lineTo(to,z);g.lineWidth=l;g.strokeStyle=c;g.stroke()};
 const diamond=(u,v,r,c)=>poly([[u,v-r],[u+r*.68,v],[u,v+r],[u-r*.68,v]],c);
 const center=pw/2;
 if(f==='onyx'){
  // Leave the middle of a two-column display open for the cover art.
  const px=sides?(right?-3:3):0;
  const mid=center+px,cy=ph/2,fw=pw-2;
  if(sides){
   const left=right?w-pw:0;
   const tint=g.createLinearGradient(0,0,pw,0);
   tint.addColorStop(0,right?'#07131e08':'#04101ed9');
   tint.addColorStop(1,right?'#04101ed9':'#07131e08');
   box(left-x,-y,pw,h,tint);
   if(j>=2)box(mid-15,-y,30,1,ink+'20');
  }else{
   round(g,0,0,pw,ph,9,fill);
   if(!focus){g.lineWidth=1;g.strokeStyle=d+'38';g.stroke()}
  }
  if(focus){
   const surface=g.createLinearGradient(0,0,pw,ph);
   surface.addColorStop(0,'#fff6db');surface.addColorStop(.32,a);surface.addColorStop(1,a+'e6');
   g.shadowColor=a+'48';g.shadowBlur=7;
   round(g,mid-fw/2,0,fw,ph,10,surface);
   g.shadowBlur=0;g.lineWidth=.8;g.strokeStyle='#ffffffcc';g.stroke();
   box(right?mid+fw/2-3:mid-fw/2+2,cy-4,1,8,ink+'88')
  }
  const sym=list?18:mid;
  const sz=(tall?25:20)*s.iconScale/100;
  stamp(g,key,s,sym,list?cy:tall?20:12.8,sz,focus?ink:(s.iconSet==='onyx'?a:ink),focus,m);
  const title=editionCase(s,s.alias[key]||key,false);
  g.textAlign='center';g.textBaseline='middle';g.fillStyle=ink;
  g.font=editionFont(s.font,s.size);
  if(!focus){g.shadowColor='#01060b';g.shadowBlur=3;g.shadowOffsetY=1}
  g.fillText(title,list?pw*.63:mid,(list?cy+1:tall?45:32)+s.labelOffset,list?pw-40:fw-6);
  g.restore();return
 }else if(f==='comic'){
  const bend=(j%2?1:-1)*1.2;
  g.translate(center,ph/2);g.rotate(bend*Math.PI/180);g.translate(-center,-ph/2);
  const shape=[[0,2],[pw-2,0],[pw,ph-2],[2,ph]];
  poly(shape.map(([u,v])=>[u+1.8,v+2]),pen);
  poly(shape,fill,pen,1.8);
  for(let v=5;v<ph-4;v+=4)for(let u=3;u<=13;u+=4){const i=right?pw-u:u;box(i+(v%8>4?1:0),v,1.6,1.6,focus?'#ab4e2466':'#7b413338')}
  poly([[pw-16,1],[pw-2,0],[pw-2,14]],d,pen,1.3);
  if(focus){poly([[1,0],[6,3],[9,-3],[12,5],[20,4],[13,11],[3,14]],d,pen,1.3);box(5,5,3,4,'#ffffff')}
 }else if(f==='shinobi'){
  const edge=[[1,4],[pw*.34,1],[pw,2],[pw-6,7],[pw-2,7],[pw-4,ph-7],[pw,ph-5],[pw-16,ph-2],[2,ph],[6,ph-6],[1,ph-5],[4,8]];
  poly(edge,fill);
  line(6,ph-1,pw-3,ph-4,focus?pen:a,1.6);
  line(9,ph,pw*.55,ph-1,focus?d:a,.7);
  line(4,4,pw-12,1,focus?d:'#fff4ce75');
  for(let i=0;i<3;i++)line(2+i*3,10,7+i*3,3,i===1?d:focus?pen:a,1.3);
  if(focus){poly([[pw-11,2],[pw,0],[pw,12],[pw-10,13]],d);line(pw-8,6,pw-3,5,'#fff');line(pw-5,3,pw-6,10,'#fff')}
 }else if(f==='matrix'){
  poly([[0,0],[pw-7,0],[pw,7],[pw,ph],[7,ph],[0,ph-7]],fill,focus?a:a+'72');
  const stroke=focus?ink:a;
  box(0,0,11,2,stroke);box(0,0,2,9,stroke);box(pw-10,ph-2,10,2,stroke);box(pw-2,ph-10,2,10,stroke);
  if(focus){box(4,6,3,9,stroke);box(8,8,2,5,stroke)}
  else{for(let i=0;i<3;i++)box(pw-6-3*i,9,1,i+2,stroke)}
 }else if(f==='arcade'){
  const points=[[0,4],[4,4],[4,0],[pw-4,0],[pw-4,4],[pw,4],[pw,ph-4],[pw-4,ph-4],[pw-4,ph],[4,ph],[4,ph-4],[0,ph-4]];
  poly(points.map(([u,v])=>[u,v+2]),pen);
  poly(points,fill,focus?'#ffffff':a+'ab',1.6);
  box(4,ph-3,pw-8,2,focus?d:a+'55');box(4,1,pw-8,1,'#ffffff99');
  if(focus){for(let i=0;i<4;i++)box(5+i*2,6+i*2,2,14-i*4,ink)}
  else {box(pw-11,5,3,3,d);box(pw-6,10,2,2,a)}
 }else if(f==='luxe'){
  const c=focus?ink:a;
  box(0,0,pw,ph,fill);rect(0,0,pw,ph,focus?'#fff5d5':d);
  for(let side of [0,1]){let u=side?pw-4:3,v=side?-1:1;line(u,3,u+v*9,3,c);line(u,3,u,10,c);line(u,ph-4,u+v*9,ph-4,c);line(u,ph-4,u,ph-11,c)}
  if(focus){diamond(8,ph*.5,4,c);diamond(pw-8,ph*.5,4,c)}
 }else if(f==='cosmic'){
  round(g,0,0,pw,ph,Math.min(19,9+s.radius),fill);g.strokeStyle=focus?'#fff8df':a+'bd';g.stroke();
  diamond(10,10,4,focus?ink:d);if(key!==' ')diamond(pw-9,ph-10,3,focus?ink:d);
  g.beginPath();g.arc(pw-10,10,1,0,7);g.fillStyle=d;g.fill()
 }
 const size=(tall?26:20)*s.iconScale/100;
 const iconX=list?18:center,iconY=list?ph/2:tall?20:13.5;
 let glyphColor=s.mode==='Duotone'&&!focus?a:ink;
 stamp(g,key,s,iconX,iconY,size,glyphColor,focus,m);
 const raw=s.alias[key]||key,upper=['Headline','Pixel','Roman','Mono'].includes(s.font);
 const txt=editionCase(s,raw,upper);
 let labelX=list?pw*.64:center,labelY=(list?ph/2+1:tall?44:31)+s.labelOffset;
 const limit=list?pw-40:pw-9;
 g.textAlign='center';g.textBaseline='middle';
 g.font=editionFont(s.font,s.size);
 if(!focus){g.shadowColor=dark(ink)==='#ffffff'?'#fff9':'#000c';g.shadowBlur=2}
 if(f==='comic'&&!list){
  const z=Math.min(limit+1,g.measureText(txt).width+8);
  box(labelX-z/2,labelY-7,z,14,focus?'#fff4b6e6':'#fff8dbcc')
 }
 g.fillStyle=ink;g.fillText(txt,labelX,labelY+.5,limit);
 g.restore()
}
