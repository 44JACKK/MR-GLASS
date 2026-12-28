// SPDX-License-Identifier: GPL-3.0-or-later
const menus={
 Home:['Receive','Transmit','Transceiver','Recon','Capture','Replay','Remote','Looking Glass','Utilities','Games','Settings','HackRF'],
 Receive:['Audio','ADS-B','APRS','AIS','Drone RID','Analog TV','ProtoView','BLE Rx','POCSAG','Radiosnde','Search','SubGhzD','Weather'],
 Utilities:['File Manager','Freq. Manager','IQ Trim','Notepad','Debug','Flash Utility'],
 Settings:['App Settings','Audio','Calibration','TouchThreshold','Config Mode','Converter','Date/Time','Encoder Dial','Buttons','Freq. Correct','P.Memory Mgmt','Radio','TX Limit','SD Card','User Interface','Display','Menu Color','Theme','Splash settings','Battery'],
 Transmit:['BLE Tx','OOK','RDS','TouchTune','FlipperTx'],Transceiver:['Mic']
};
const icons={
 antenna:'M12 12v9M8 21h8M11 11h2v2h-2ZM8 7a6 6 0 0 0 0 9M16 7a6 6 0 0 1 0 9M5 4a10 10 0 0 0 0 15M19 4a10 10 0 0 1 0 15',
 scope:'M2 13h4l2-8 3 14 3-16 3 13 2-7 3 4',
 capture:'M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5M12 7a5 5 0 1 0 .01 0',
 radar:'M12 12l9-9M21.7 10A10 10 0 1 1 14 2.3M17 11a5 5 0 1 1-4-4M11 12h1',
 tools:'M3 18l9-9a6 6 0 0 1 7-7l-4 4 3 3 4-4a6 6 0 0 1-7 7L6 21 3 18Z',
 settings:'M10 2h4l1 3 3-1 3 4-2 2v4l2 2-3 4-3-1-1 3h-4l-1-3-3 1-3-4 2-2v-4L3 8l3-4 3 1ZM12 8a4 4 0 1 1-.01 0Z',
 game:'M7 6h10q4 0 5 12l-3 1-4-4H9l-4 4-3-1Q3 6 7 6M6 11h4M8 9v4M15 11h.5M18 9h.5',
 arrows:'M2 8h19l-5-5M22 16H3l5 5',up:'M12 20V3M5 10l7-7 7 7M3 20h4m10 0h4',
 replay:'M3 9a9 9 0 1 1 0 6M3 3v6h6M10 8l6 4-6 4Z',
 chip:'M6 6h12v12H6ZM9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3M10 10h4v4h-4Z',
 folder:'M2 6V4h8l3 3h9v13H2ZM2 10h20',tune:'M2 6h9m4 0h7M2 12h4m4 0h12M2 18h12m4 0h4M11 4h4v4h-4ZM6 10h4v4H6ZM14 16h4v4h-4Z',
 sound:'M2 9h4l6-5v16l-6-5H2ZM16 8q4 4 0 8M19 5q6 7 0 14',
 weather:'M7 19a4 4 0 0 1 0-8a6 6 0 0 1 12 1a3.5 3.5 0 0 1 0 7ZM3 4l2 2m5-4v2',
 search:'M10 3a7 7 0 1 1-.01 0M15 15l6 6',
 clock:'M12 2a10 10 0 1 0 .1 0M12 6v6l4 2',
 monitor:'M2 3h20v14H2ZM12 17v4M7 21h10',
 bolt:'M14 2 4 14h7l-1 8 10-12h-7Z',heart:'M12 21 3 12C-3 4 8 0 12 7c4-7 15-3 9 5Z',
 robot:'M3 8h18v12H3ZM12 8V3M9 3h6M8 13v2m8-2v2M1 12v4m22-4v4',
 star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z',
 wave:'M3 9v6m4-9v12m5-16v20m5-16v12m4-9v6',plane:'M10 4q2-4 4 0v5l8 5v2l-8-2v5l3 2H7l3-2v-5l-8 2v-2l8-5Z',
 note:'M4 3h16v18H4ZM8 8h8m-8 4h8m-8 4h4',camera:'M2 8h5l2-3h6l2 3h5v12H2ZM12 10a4 4 0 1 0 .01 0',eye:'M1 12Q12-3 23 12Q12 27 1 12ZM12 8a4 4 0 1 1-.01 0'
};
icons.remote='M8 5h8v16H8ZM10 8h4M10 12h4M10 16h4M12 5V2M5 4Q3 8 5 11M19 4Q21 8 19 11';
Object.assign(icons,{
 pin:'M12 22Q-4 5 12 2Q28 5 12 22M12 7a3 3 0 1 1-.01 0',
 ship:'M2 14l10-4 10 4-4 6H6ZM6 12V6h12v6M12 6V2m0 9v8',
 drone:'M5 5l14 14M5 19 19 5M5 2a3 3 0 1 0 .1 0M19 2a3 3 0 1 0 .1 0M5 16a3 3 0 1 0 .1 0M19 16a3 3 0 1 0 .1 0',
 tv:'M2 7h20v14H2ZM7 2l5 5 5-5M16 7v14m3-10v1m0 4v1',
 blueIn:'M3 6l12 12-5 4V2l5 4-12 12M20 7v10l-3-3m3 3 2-3',
 pager:'M2 6h20v13H2ZM5 9h14v4H5ZM6 16h2m4 0h1m4 0h1',
 balloon:'M12 2C0 2 6 13 10 16h4C18 13 24 2 12 2M10 19h4v3h-4ZM12 3q-4 5 0 12',
 decode:'M3 5v14m4-14v9m5-9v6m5-6v6m4-6v6m-11 6 4 4 8-8',
 book:'M4 3h16v18H4ZM8 3v18m3-8 2-5 2 8 2-5',
 trim:'M4 2v19h3M20 2v19h-3M7 12h2l2-6 3 12 2-6h1',
 bug:'M7 7h10v10q-5 8-10 0ZM9 7V4l-2-2m8 5V4l2-2M3 7l4 4m10 0 4-4M2 14h5m10 0h5M3 21l4-4m10 0 4 4M12 12v7',
 headset:'M3 16v-4a9 9 0 1 1 18 0v4M3 13h5v7H3ZM16 13h5v7h-5Z',
 cross:'M12 5a7 7 0 1 0 .1 0M12 2v6m0 8v6M2 12h6m8 0h6',
 hand:'M6 9a6 6 0 1 1 12 0M9 15V8q2-4 4 0v4l7 2-2 8h-8l-6-8q1-2 5 1',
 toggle:'M8 6h8a6 6 0 1 1 0 12H8A6 6 0 1 1 8 6M15 9a3 3 0 1 0 .1 0',
 units:'M2 4h8v8H2ZM15 14a4 4 0 1 1-.01 0M13 6h6v4m-9 9H5v-4',
 dial:'M12 2a10 10 0 1 0 .1 0M12 12l5-5M5 12h1m6-7v1m6 6h1M9 18h6',
 buttons:'M3 3h7v7H3Zm11 0h7v7h-7ZM3 14h7v7H3Zm11 0h7v7h-7Z',
 adjust:'M2 14q5-14 10 0t10 0M3 3v5M1 5h5m10 0h6',
 memory:'M2 5h20v12H2ZM5 9h5v4H5Zm9 0h5v4h-5ZM5 17v3m4-3v3m6-3v3m4-3v3',
 radio:'M2 8h20v13H2ZM4 8l15-6M9 11a3.5 3.5 0 1 1-.1 0M15 12h4m-4 4h4',
 limit:'M3 5h18M6 21V15m6 6V9m6 12V12',
 sd:'M5 8l6-6h8v20H5ZM9 8v2m3-5v5m4-5v5M8 15h8v4H8Z',
 ui:'M2 4h20v16H2ZM2 9h20m-14 0v11m4-7h6m-6 3h3',
 palette:'M12 22a10 10 0 1 1 10-10q0 4-6 3t-4 7ZM6 11h1m2-4h1m4-1h1m2 4h1',
 power:'M12 2v10M7 5a9 9 0 1 0 10 0',
 battery:'M2 7h17v10H2Zm20 3v4M6 10v4m4-4v4m4-4v4',
 blueOut:'M3 6l12 12-5 4V2l5 4-12 12M20 17V7l-3 3m3-3 2 3',
 pulses:'M2 18h3V6h5v12h4V6h6v12h2',
 text:'M2 5h20v12H10l-5 4v-4H2ZM6 9h12m-12 4h6',
 music:'M9 17V5l11-3v13M9 9l11-3M9 17a3 3 0 1 1-1-2M20 15a3 3 0 1 1-1-2',
 dolphin:'M2 16Q4 6 12 8l4-5 1 7 5 2-5 3-5-1-4 5-1-4ZM14 11h1',
 mic:'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0ZM5 10a7 7 0 1 0 14 0M12 17v5M8 22h8'
});
const iconNames=Object.keys(icons);
const defaults={Receive:'antenna',Transmit:'up',Transceiver:'arrows',Recon:'radar',Capture:'capture',Replay:'replay',Remote:'remote','Looking Glass':'scope',Utilities:'tools',Games:'game',Settings:'settings',HackRF:'chip'};
Object.assign(defaults,{
 Audio:'headset','ADS-B':'plane',APRS:'pin',AIS:'ship','Drone RID':'drone','Analog TV':'tv',ProtoView:'eye','BLE Rx':'blueIn',POCSAG:'pager',Radiosnde:'balloon',Search:'search',SubGhzD:'decode',Weather:'weather',
 'File Manager':'folder','Freq. Manager':'book','IQ Trim':'trim',Notepad:'note',Debug:'bug','Flash Utility':'bolt',
 'App Settings':'tune',Calibration:'cross',TouchThreshold:'hand','Config Mode':'toggle',Converter:'units','Date/Time':'clock','Encoder Dial':'dial',Buttons:'buttons','Freq. Correct':'adjust','P.Memory Mgmt':'memory',Radio:'radio','TX Limit':'limit','SD Card':'sd','User Interface':'ui',Display:'monitor','Menu Color':'palette',Theme:'heart','Splash settings':'power',Battery:'battery',
 'BLE Tx':'blueOut',OOK:'pulses',RDS:'text',TouchTune:'music',FlipperTx:'dolphin',Mic:'mic'
});
const defaultSymbol=(m,key)=>key==='Audio'&&m==='Settings'?'sound':defaults[key];
const appNames=[...new Set(Object.values(menus).flat())],images=new Map(),labels=Object.keys(menus);
let targetModel='pro';
// R9 reference lacks the Pro FPGA and the optional battery gauge. Extra SD
// apps and the codec name depend on the card and hardware on the unit.
const h2Peripherals={MAX2839:'MAX2831',Si5351A:'Si5351C'};
function referenceName(m,key){
 return targetModel==='h2'&&m==='Peripherals'&&Object.hasOwn(h2Peripherals,key)?h2Peripherals[key]:key
}
const targetMenus=()=>targetModel==='h2'?previewMenus.filter(m=>m!=='Pro Debug'):previewMenus;
const sharedGrids=['Debug','Pro Debug','Peripherals'];
const styleGroup=m=>sharedGrids.includes(m)?'Utilities':m;
const previewMenus=typeof menuExtras==='undefined'?labels:[...labels,'Games',...sharedGrids];
function visibleNames(s,m){
 // The firmware reorders recognised entries in place. Other apps retain
 // their original positions, including on the One's different SD app tier.
 if(targetModel==='h2'&&typeof h2Reference!=='undefined'&&h2Reference[m]){
  const slots=h2Reference[m],keys=(s.order[m]||[]).filter(k=>slots.includes(k));
  let i=0;
  return slots.map(k=>keys.includes(k)?keys[i++]:k)
 }
 const result=[...(s.order[m]||[])];
 if(typeof menuExtras!=='undefined')for(const [key,[,pos]] of Object.entries(menuExtras[m]||{})){
  if(!result.includes(key))result.splice(pos<0?result.length:pos,0,key)
 }
 return result
}
function pageStart(s,m,index){
 const count=tiles(s,m);
 return Math.min(Math.floor(index/count)*count,Math.max(0,visibleNames(s,m).length-count))
}
// The last two full pages can overlap. Preserve the current viewport
// while a pointer or the encoder selects a tile that is visible on both.
let viewport={menu:'Home',start:0};
function currentPage(){
 const count=tiles(S,menu),limit=Math.max(0,visibleNames(S,menu).length-count);
 const cols=240/dims(S,menu)[0];
 if(viewport.menu!==menu||viewport.start>limit)viewport={menu,start:0};
 // Encoder navigation scrolls a row. The page arrows move a full screen.
 if(selected<viewport.start)viewport.start=Math.floor(selected/cols)*cols;
 if(selected>=viewport.start+count)viewport.start=Math.min(limit,Math.floor((selected-count+cols)/cols)*cols);
 return viewport.start
}
function advancePage(direction){
 const n=tiles(S,menu),last=Math.max(0,visibleNames(S,menu).length-n),start=currentPage();
 const next=Math.max(0,Math.min(last,start+direction*n));
 if(next===start){selected=direction<0?0:visibleNames(S,menu).length-1;return}
 viewport={menu,start:next};
 if(selected<next||selected>=next+n)selected=direction<0?Math.min(next+n-1,last+n-1):next
}
function nativeText(g,str,x,y,width,color){
 const font=nativeFonts[width],stride=width===5?5:16;
 g.fillStyle=color;
 for(let c of str){
  const n=c.charCodeAt(0);
  const start=2*stride*((n>=32&&n<127?n:63)-32);
  for(let byte=0;byte<stride;byte++){
   const i=start+byte*2,b=parseInt(font.slice(i,i+2),16);
   for(let j=0;j<8;j++)if(b&(1<<j)){
    const k=8*byte+j;g.fillRect(x+k%width,y+Math.floor(k/width),1,1)
   }
  }
  x+=width
 }
}
function needsNativeTile(s,m,key,index,count){
 if(typeof menuExtras==='undefined'||!key)return false;
 if(menuExtras[m]?.[referenceName(m,key)]||(targetModel==='h2'&&Object.hasOwn(h2Icons,key)))return true;
 // The H4M stores full artwork per grid position. When the encoder shifts a
 // row, Mayhem uses the matching skin panel and its live glyph at the new spot.
 return typeof nativeGridIcons!=='undefined'&&!!nativeGridIcons[m]?.[key]&&s.order[m].indexOf(key)%count!==index
}
function nativeTile(g,s,m,index,key,focus,wall){
 const [w,h]=dims(s,m),cols=240/w;
 paintTile(g,emptyPanel(s,m,tiles(s,m)),m,index,focus,wall);
 const side=s.layout==='Sides'&&cols===2?s.sideWidth:0,span=side||w;
 const x=index%cols*w+(side?(index%cols?w-span-3:3):0),y=Math.floor(index/cols)*h;
 const available=span-(side?2:4),width=key.length*8>available?5:8,height=width===5?8:16;
 const title=key.slice(0,Math.floor(available/width));
 const sel=readable(dark(s.accent),s.accent,4.5);
 const glyph=nativeBadge(key,m,focus?sel:readable(s.accent,s.panel,3));
 const top=y+Math.floor((h-20-height)/2);
 if(glyph)g.drawImage(images.get(glyph),x+Math.floor((span-16)/2),top);
 nativeText(g,title,x+Math.floor((span-title.length*width)/2),top+20,width,focus?sel:readable(s.ink,s.panel,4.5))
}
function nativeBadge(name,m,ink){
 const data=(targetModel==='h2'&&Object.hasOwn(h2Icons,name)?h2Icons[name]:null)??menuExtras[m]?.[referenceName(m,name)]?.[0]??(typeof nativeGridIcons!=='undefined'&&nativeGridIcons[m]?.[name]);return nativeMask(data,ink)
}
function nativeMask(data,ink){
 if(!data)return '';
 const id='native/'+data+ink;
 if(!images.has(id)){
  const c=canvas(16,16),g=c.getContext('2d');g.fillStyle=ink;
  for(let z=0;z<32;z++){
   const b=parseInt(data.slice(2*z,2*z+2),16);
   for(let j=0;j<8;j++)if(b&(1<<j))g.fillRect((z%2)*8+j,z>>1,1,1);
  }
  images.set(id,c)
 }
 return id
}
const styleKeys=['tileMotion','iconScale','labelOffset','sideWidth','labelCase','family','panel','trim','layout','cue','iconSet','theme','wall','source','motion','panX','panY','zoom','glass','shade','grain','radius','accent','ink','mode','font','size'];
function screenStyle(s,m){m=styleGroup(m);return s.perMenu?.[m]?{...s,...s.perMenu[m]}:s}
function preset(i=0){const c=colors(i);return editionDefaults({version:1,tileMotion:'Off',iconScale:100,labelOffset:0,sideWidth:73,labelCase:'Auto',name:themes[i][0],theme:i,order:structuredClone(menus),alias:{},icon:{},badges:{},wall:'',logo:'',zoom:100,panX:50,panY:50,logoSize:106,logoX:120,logoY:144,logoOpacity:65,shade:14,glass:37,grain:0,radius:7,accent:c[6],ink:'#ffffff',mode:'Duotone',cols:3,font:'Sans',size:12,caption:'MR GLASS',subtitle:'PORTAPACK H4M',captionY:202,captionSize:36,stops:[c[0],c[1],c[2],c[6]],duration:550,enabled:true,effect:'Fade',showLogo:true,perMenu:{},source:'',motion:'Off',
 ...(themes[i][3]?{shade:4,glass:40,grain:5,radius:3,mode:'Mono',font:'Mono',captionY:253,captionSize:33,motion:themes[i][3]}:{})})}
let section='Edition';
let S=preset(),view='Menu',menu='Home',selected=0,stop=0,bootTime=null;
const round=(g,x,y,w,h,r,f)=>{g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=f;g.fill()};
function picture(g,key,x,y,width,height){let img=images.get(key);if(!img)return;let k=Math.min(width/img.width,height/img.height);g.drawImage(img,x-img.width*k/2,y-img.height*k/2,img.width*k,img.height*k)}
function background(g,s,h,fx=null){
 let img=images.get(s.wall)||art(s.theme),scale=Math.max(240/img.width,h/img.height)*s.zoom/100,w=img.width*scale,a=img.height*scale;
 g.fillStyle='#090a11';g.fillRect(0,0,240,h);const dx=(240-w)*s.panX/100,dy=(h-a)*s.panY/100;
 const onyx=s.family==='onyx',portrait=onyx&&s.source==='richie';
 const shift=portrait?(h===304?39:55):s.layout==='Sides'&&h===288?(s.source==='richie'?36:s.source==='pika'?57:0):0;
 if(shift){g.fillStyle=onyx?s.panel:s.source==='richie'?'#173b7a':'#ef9828';g.fillRect(0,0,240,h)}
 g.drawImage(img,dx+shift,dy,w,a);
 if(onyx){
  const shade=g.createLinearGradient(0,0,0,h);
  shade.addColorStop(0,s.panel+'96');shade.addColorStop(.44,s.panel+'00');
  shade.addColorStop(.68,s.panel+'0a');shade.addColorStop(1,s.panel+(h===304?'ff':'ad'));
  g.fillStyle=shade;g.fillRect(0,0,240,h);
  const fade=g.createLinearGradient(0,0,240,0);
  const edge=(s.layout==='Sides'&&h===288)?Math.min(.425,s.sideWidth/240):portrait?.225:.09;
  const alpha=Math.round(255*s.glass/100).toString(16).padStart(2,'0');
  for(const [pct,trans] of [[0,'ff'],[edge*.75,alpha],[edge,'b2'],[edge+.07,'00'],[1-edge-.07,'00'],[1-edge,'b2'],[1-edge*.75,alpha],[1,'ff']]){
   fade.addColorStop(pct,s.panel+trans)
  }
  g.fillStyle=fade;g.fillRect(0,0,240,h);
 }
 if(fx&&!fx.deviceFx&&s.motion!=='Off')drawMotion(g,s.motion,fx.time,s.accent,fx.x,fx.y,fx.pulse);
 if(s.showLogo&&s.logo){g.globalAlpha=s.logoOpacity/100;picture(g,s.logo,s.logoX,s.logoY,s.logoSize,s.logoSize);g.globalAlpha=1}
 g.fillStyle='rgba(3,5,12,'+s.shade/100+')';g.fillRect(0,0,240,h);
 if(s.grain){g.fillStyle='rgba(0,0,0,'+s.grain/100+')';for(let y=0;y<h;y+=2)g.fillRect(0,y,240,1)}
}
function icon(g,name,x,y,r,color,weight=1.9){g.save();g.translate(x-r/2,y-r/2);g.scale(r/24,r/24);g.lineWidth=weight;g.lineCap=g.lineJoin='round';g.strokeStyle=color;g.stroke(new Path2D(icons[name]||icons.tune));g.restore()}
const dims=(s,m)=>m==='Home'?[240/s.cols,s.cols===3?72:48]:['Settings','Utilities','Games'].includes(styleGroup(m))?[120,48]:[80,48];
const tiles=(s,m)=>{let [w,h]=dims(s,m);return 288/h*(240/w)};
function dark(c){return .3*parseInt(c.slice(1,3),16)+.59*parseInt(c.slice(3,5),16)+.11*parseInt(c.slice(5,7),16)>139?'#120e1b':'#ffffff'}
function paintTile(g,s,m,j,focus,wall,fx=null){
 let [w,h]=dims(s,m),cols=240/w,n=j%tiles(s,m),x=n%cols*w,y=Math.floor(n/cols)*h,k=s.order[m][j];
 g.save();g.translate(x,y);g.drawImage(wall,x,y,w,h,0,0,w,h);
 if(k&&fx&&!fx.deviceFx&&s.tileMotion!=='Off'){
 const v=Math.sin(fx.time*.0032+j*.65);
 g.beginPath();g.rect(0,0,w,h);g.clip();
 if(s.tileMotion==='Float')g.translate(0,1.9*v);
 else if(s.tileMotion==='Slide')g.translate(2.5*v,0);
 else if(focus){const f=1+.04*v;g.translate(w/2,h/2);g.scale(f,f);g.translate(-w/2,-h/2)}
 }
 if(k&&s.family!=='classic'){editionTile(g,s,m,j,focus,w,h,k);g.restore();return}
 if(k){
 let color=focus?dark(s.accent):s.ink,tall=h>48,flat=w===120&&(s.mode==='Compact'||s.layout==='List'),cx=flat?20:w/2,cy=flat?24:tall?26:15;
 round(g,2,2,w-4,h-4,s.radius,focus?s.accent:s.panel+Math.round(255*s.glass/100).toString(16).padStart(2,'0'));
 if(!focus){g.strokeStyle=s.accent+'67';g.lineWidth=.9;g.stroke();
 g.fillStyle=s.accent+'12';g.fill()}
 let sz=(tall?28:20)*s.iconScale/100,ink=s.mode==='Duotone'&&!focus?['#ffe0b6','#9df0fa','#f9aecd','#bdcaff','#acebc3','#ffce96'][j%6]:color;
 if(!focus){g.shadowColor='#000c';g.shadowBlur=2;g.shadowOffsetY=1}
 if(s.badges[k])picture(g,s.badges[k],cx,cy,sz+4,sz+4);
 else stamp(g,k,s,cx,cy,sz,ink,focus,m);
 let text=editionCase(s,s.alias[k]||k,false),szText=s.size;
 g.textAlign='center';g.textBaseline='middle';
 g.font=editionFont(s.font,szText);
 g.fillStyle=color;g.fillText(text,flat?76:w/2,(flat?25:tall?54:35)+s.labelOffset,flat?75:w-10);
 }g.restore()
}
function boot(g,s,t=null,fx=null){
 background(g,s,304,fx);
 if(s.family!=='classic')drawEditionBoot(g,s,s.family);else{
 if(s.source&&(s.caption||s.subtitle)){
 const fade=g.createLinearGradient(0,s.captionY-s.captionSize-26,0,s.captionY+42);
 fade.addColorStop(0,'#04040b00');fade.addColorStop(.64,'#03030bba');fade.addColorStop(1,'#04040b00');
 g.fillStyle=fade;g.fillRect(0,0,240,304)
 }
 g.textAlign='center';g.shadowColor='#0d0618';g.shadowBlur=5;g.shadowOffsetY=2;
 g.fillStyle=s.ink;g.font='italic 900 '+s.captionSize+'px Arial';g.fillText(s.caption,120,s.captionY,222);
 g.fillStyle=s.accent;g.font='bold 12px monospace';g.fillText([...s.subtitle].join(' '),120,s.captionY+21,212);
 g.shadowBlur=0;g.shadowOffsetY=0;}
 if(t!==null&&s.enabled&&t<s.stops.length*s.duration){
 let f=t/s.duration,i=Math.floor(f);g.fillStyle=s.stops[i];g.save();
 if(s.effect==='Fade'){g.globalAlpha=1;g.fillRect(0,0,240,304);g.globalAlpha=f-i;if(i+1<s.stops.length){g.fillStyle=s.stops[i+1];g.fillRect(0,0,240,304)}}
 else g.fillRect(0,0,240,304);g.restore()
 }}
function render(s=S,m=menu,sel=selected,which=view,fx=null,offset=null){
 if(which==='Menu')s=screenStyle(s,m);
 let a=canvas(240,320),g=a.getContext('2d'),wall=canvas(240,288),b=canvas(),z=b.getContext('2d');
 g.fillStyle=s.family==='classic'?'#0b0c13':s.panel;g.fillRect(0,0,240,320);g.fillStyle=s.accent+'16';g.fillRect(0,0,240,320);
 if(which==='Boot'){boot(z,s,bootTime,fx);g.drawImage(b,0,16)}
 else{background(wall.getContext('2d'),s,288,fx);z.drawImage(wall,0,0);
 const names=visibleNames(s,m),start=offset??pageStart(s,m,sel),count=tiles(s,m),page=names.slice(start,start+count);
 const pageStyle={...s,order:{...s.order,[m]:page}};
 for(let i=0;i<count;i++){
  const k=page[i],focus=start+i===sel;
  if(needsNativeTile(s,m,k,i,count))nativeTile(z,s,m,i,k,focus,wall);
  else paintTile(z,pageStyle,m,i,focus,wall,fx)
 }
 g.drawImage(b,0,0,240,288,0,16,240,288);g.fillStyle=s.ink;g.font=editionFont(s.font,10);g.fillText(m==='Home'?s.subtitle:'‹ BACK',6,315,178);g.textAlign='right';g.fillText((sel+1)+' / '+names.length,234,315)}
 g.textAlign='left';g.font=editionFont(s.font,10);g.fillStyle=s.trim;g.fillText('///',4,12,14);g.fillStyle=s.ink;g.fillText(m==='Home'||which==='Boot'?s.caption:m,20,12,124);g.font='10px monospace';g.fillText('SD   14:32',150,12);if(targetModel==='pro'){g.strokeStyle=s.ink;g.strokeRect(218.5,4.5,15,7);g.fillRect(220,6,10,4);g.fillRect(235,6,1,4)}
 if(which==='Menu'&&typeof nativeFonts!=='undefined'){
  // Time and radio indicators are examples. Console supplies the live status strip.
  g.fillStyle='#000';g.fillRect(0,0,240,16);
  // Match the H4M's RGB565 accent lifted towards white.
  const accent='rgb('+s.accent.slice(1).match(/../g).map((c,i)=>128+((parseInt(c,16)>>1)&(i===1?124:120))).join(',')+')';
  nativeText(g,m==='Home'?(s.caption||'MR GLASS').slice(0,15):'< '+m,2,0,8,accent);
  nativeText(g,'SD   14:32',155,4,5,'#eee');
  if(targetModel==='pro'){g.strokeStyle='#fff';g.strokeRect(218.5,4.5,15,7);g.fillStyle='#fff';g.fillRect(220,6,10,4);g.fillRect(235,6,1,4)}
  if(m==='Home'){
   g.fillStyle='#000';g.fillRect(0,304,240,16);
   g.drawImage(images.get(nativeMask(searchMask,'#fff')),0,304);
   nativeText(g,targetModel==='h2'?'MRGLS.H2.B1':'MRGLS.V1.BETA',18,308,5,accent);nativeText(g,'14:32:00',176,304,8,'#fff')
  }else{
   g.fillStyle='#080810';g.fillRect(0,304,240,16);
   const pageButton=(x,label)=>{nativeText(g,label,x+45,308,5,accent);g.fillRect(x+4,304,112,1)};
   if(sel>0)pageButton(0,'< PREV');
   if(sel+1<visibleNames(s,m).length)pageButton(120,'NEXT >')
  }
 }
 if(which==='Menu'&&fx?.deviceFx&&rainOnDevice(s,m))drawDeviceRain(g,fx.time);
 return a
}
function draw(){if(view==='Console')return paintConsole();let g=$('screen').getContext('2d');g.drawImage(render(S,menu,selected,view,motionFrame(),currentPage()),0,0);let d=g.getImageData(0,0,240,320);for(let i=0;i<d.data.length;i+=4){d.data[i]&=248;d.data[i+1]&=252;d.data[i+2]&=248}g.putImageData(d,0,0);if(usingReference())drawReference(g)}
