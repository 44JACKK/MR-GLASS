// SPDX-License-Identifier: GPL-3.0-or-later
const bytes=s=>new TextEncoder().encode(s);
function bmp(){
 const b=canvas();boot(b.getContext('2d'),S);
 const data=b.getContext('2d').getImageData(0,0,240,304).data;
 const a=new Uint8Array(54+240*304*3),v=new DataView(a.buffer);
 a.set([66,77]);for(let [i,n] of [[2,a.length],[10,54],[14,40],[18,240],[22,304],[34,a.length-54]])v.setUint32(i,n,true);
 a[26]=1;a[28]=24;
 let o=54;for(let y=303;y>=0;y--)for(let x=0;x<240;x++){let i=(y*240+x)*4;a[o++]=data[i+2];a[o++]=data[i+1];a[o++]=data[i]}
 return a
}
// Fixed header, followed by pairs of unfocused / focused RGB565 tiles.
const hardwareText=(s,n)=>s.replace(/[^ -~]/g,'?').slice(0,n);
function skinBin(scene=null){
 const size=labels.reduce((a,m)=>a+dims(S,m).reduce((x,y)=>x*y)*4*S.order[m].length,2048);
 const a=new Uint8Array(size),v=new DataView(a.buffer);a.set(bytes('MRGLS01'));a[8]=S.cols;a[9]=S.enabled?S.stops.length:0;a[10]=S.effect==='Fade'?1:0;v.setUint16(12,S.duration,true);
 S.stops.forEach((c,i)=>a.set(c.slice(1).match(/../g).map(h=>parseInt(h,16)),16+3*i));

 let n=0,o=2048;
 for(let m of labels){
 const style=screenStyle(S,m),wall=canvas(240,288);background(wall.getContext('2d'),style,288);
 const [w,h]=dims(S,m);
 S.order[m].forEach((name,i)=>{
 let k=64+32*n++;a[k]=labels.indexOf(m)+1;a[k+1]=w;a[k+2]=h;a[k+3]=0;v.setUint32(k+4,o,true);a.set(bytes(name),k+8);
 const x=(i%(240/w))*w,y=Math.floor((i%tiles(S,m))/(240/w))*h;
 for(let focus of [false,true]){
 let g=canvas(240,288).getContext('2d');paintTile(g,style,m,i,focus,wall);
 let data=g.getImageData(x,y,w,h).data;
 for(let p=0;p<data.length;p+=4){
 v.setUint16(o,(data[p]>>3)<<11|(data[p+1]>>2)<<5|data[p+2]>>3,true);o+=2}
 }
 })
 }
 a[11]=n;
 if(scene){
  if(n>61)throw Error('No room for menu metadata.');
  // The unused final index entry remains invisible to legacy menu readers.
  a.set(bytes('MGU1'),2016);a[2020]=scene.data[12];
  for(const [i,m] of [...labels,'Games'].entries()){
   const t=screenStyle(S,m);
   if(t.motion==='Rain'&&t.layout==='Sides'&&t.sideWidth<=96&&(m==='Games'||dims(S,m)[0]===120))a[2021]|=1<<i;
  }
  v.setUint32(2024,scene.id,true)
 }
 // v2 reads zero wallpaper and footer offsets as "use native application surfaces".
 a.set(bytes(hardwareText(S.caption,15)),48);
 v.setUint32(40,o,true);return a
}
// A fixed-width metadata record, 80x96 RGB565 thumbnail, menu and boot bitmap.
// The checksum catches transfer damage. Packages carry no paths, code or commands.
function slotData(scene=null){
 const menuBytes=skinBin(scene),bootBytes=bmp(),start=64+80*96*2;
 const a=new Uint8Array(start+menuBytes.length+bootBytes.length),v=new DataView(a.buffer);
 a.set(bytes('MGPACK01'));v.setUint32(8,menuBytes.length,true);
 a[16]=Number(screenStyle(S,'Home').motion==='Rain');
 a.set(bytes(hardwareText(S.name.trim()||'Untitled',22)),20);
 const g=canvas(80,96).getContext('2d');
 g.drawImage(render(S,'Home',0,'Menu'),0,16,240,288,0,0,80,96);
 const pic=g.getImageData(0,0,80,96).data;
 for(let i=0;i<pic.length;i+=4)v.setUint16(64+i/2,(pic[i]>>3)<<11|(pic[i+1]>>2)<<5|pic[i+2]>>3,true);
 a.set(menuBytes,start);a.set(bootBytes,start+menuBytes.length);
 let hash=2166136261;
 for(let byte of a)hash=Math.imul(hash^byte,16777619);
 v.setUint32(12,hash,true);
 return a
}
const slotName=n=>{if(!Number.isInteger(n)||n<1||n>6)throw Error('Select slot 1–6');return 'MRGLASS/0'+n+'.MGS'};
function download(file,payload,type='application/octet-stream'){
 const a=document.createElement('a');a.download=file;a.href=URL.createObjectURL(new Blob([payload],{type}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
function crc(data){let c=-1;for(let n of data){c^=n;for(let j=0;j<8;j++)c=(c>>>1)^((c&1)?0xedb88320:0)}return (~c)>>>0}
function zip(entries){
 let out=[],central=[],offset=0,count=0,sz=0;
 for(let [name,a] of Object.entries(entries)){
 const f=bytes(name),h=new Uint8Array(30+f.length),v=new DataView(h.buffer);
 v.setUint32(0,0x04034b50,true);h[4]=20;h[12]=33;v.setUint32(14,crc(a),true);
 for(let j of [18,22])v.setUint32(j,a.length,true);
 v.setUint16(26,f.length,true);h.set(f,30);out.push(h,a);
 let l=new Uint8Array(46+f.length),u=new DataView(l.buffer);u.setUint32(0,0x02014b50,true);l[4]=20;
 l.set(h.slice(4,30),6);u.setUint32(42,offset,true);l.set(f,46);central.push(l);sz+=l.length;count++;offset+=h.length+a.length
 }
 let e=new Uint8Array(22),d=new DataView(e.buffer);d.setUint32(0,0x06054b50,true);e[8]=count;e[10]=count;d.setUint32(12,sz,true);d.setUint32(16,offset,true);
 return new Blob([...out,...central,e],{type:'application/zip'})
}
function slug(){return S.name.replace(/[^a-z0-9_-]+/gi,'-').slice(0,50)||'MR-Glass'}
function project(){return JSON.stringify(S,null,2)}
const appFile='APPS/mrglass.ppmp';
const sceneName=n=>{if(!Number.isInteger(n)||n<0||n>6)throw Error('Invalid scene slot');return 'MRGLASS/0'+n+'.MGU'};
function slotFiles(n,includeScene=true){
 const scene=includeScene?menuScene(n):null;
 return {...(scene?{[sceneName(n)]:scene.data}:{}),[slotName(n)]:slotData(scene)}
}
function activeFiles(withMenus,withScene){
 if(!withMenus)return {'splash.bmp':bmp()};
 const scene=withScene?menuScene(0):null;
 return {...(scene?{[sceneName(0)]:scene.data}:{}),'MRGLS.BIN':skinBin(scene),'splash.bmp':bmp()}
}
function slotPicker(){
 return '<label class="slot">SD library slot <select id="slot">'+Array.from({length:6},(_,i)=>'<option value="'+(i+1)+'">0'+(i+1)+'</option>').join('')+'</select></label>'
}
// Only the three SD data files go in the direct skin ZIP.
function activeBundle(){return zip(activeFiles(true,true))}
function bundle(n=1,extended=true){
 if(typeof selectorImage!=='function')return zip(slotFiles(n,extended));
 return zip({'skin.mrglass':bytes(project()),[appFile]:selectorImage(extended),...slotFiles(n,extended),
 'README.txt':bytes('MR GLASS (BETA V2) for H4M + Pro R1 or H2 + One R9. Back up the card. Keep skin.mrglass on your computer. Merge APPS and MRGLASS into the SD root. Existing files in this slot will be replaced. Keep the numbered MGS and MGU pair together. Open Utilities > MR.GLASS, choose the slot, Preview and Apply. Enable the splash in Settings and restart. Install only trusted native apps. This kit does not flash firmware.')})
}
function validate(p){
 const ok=t=>{if(!t)throw Error('Invalid or incompatible MR GLASS project')};
 const base=preset(),col=c=>typeof c==='string'&&/^#[a-f0-9]{6}$/i.test(c);
 ok(p&&p.version===1);
 const legacyStyle={tileMotion:'Off',iconScale:100,labelOffset:0,sideWidth:73,labelCase:'Auto',family:'classic',panel:'#060816',trim:'#7cdece',layout:'Grid',cue:'Off',iconSet:'classic'};
 const upgrade=style=>{for(const [key,def] of Object.entries(legacyStyle))if(!Object.hasOwn(style,key))style[key]=def};
 upgrade(p);
 ok(['Off','Float','Slide','Pulse'].includes(p.tileMotion)&&['Auto','Original','Uppercase','Lowercase'].includes(p.labelCase));
 ok(editionFamilies.includes(p.family)&&editionFamilies.includes(p.iconSet)&&editionOptions.includes(p.layout)&&cueProfiles.includes(p.cue)&&col(p.panel)&&col(p.trim));
 // Drafts created before the addition of wallpaper overlays.
 if(!Object.hasOwn(p,'perMenu'))p.perMenu={};
 ok(p.perMenu&&p.perMenu.constructor===Object);
 for(const [menu,style] of Object.entries(p.perMenu)){
 upgrade(style);
 ok(previewMenus.includes(menu)&&styleGroup(menu)===menu&&style&&style.constructor===Object&&Object.keys(style).length===styleKeys.length&&styleKeys.every(k=>Object.hasOwn(style,k)));
 validate({...base,...style})
 }
 if(!Object.hasOwn(p,'motion'))p.motion='Off';
 if(!Object.hasOwn(p,'source'))p.source='';
 ok(['Off','Rain','Radar','Glitter'].includes(p.motion)&&typeof p.source==='string'&&/^[a-z0-9]{0,24}$/.test(p.source));
 for(const k of Object.keys(base))ok(Object.hasOwn(p,k)&&typeof base[k]===typeof p[k]);
 ok(Object.keys(p).length===Object.keys(base).length);
 for(const [k,min,max] of [['iconScale',70,120],['labelOffset',-3,3],['sideWidth',62,110],['theme',0,themes.length-1],['cols',2,3],['size',9,15],['logoX',0,240],['logoY',0,304],['logoSize',12,320],['duration',450,1600],['radius',0,18],['captionY',32,277],['captionSize',14,54],['zoom',100,250],...['grain','shade','glass','logoOpacity','panX','panY'].map(k=>[k,0,100])])ok(Number.isInteger(p[k])&&p[k]>=min&&p[k]<=max);
 ok(['Duotone','Mono','Bold','Compact'].includes(p.mode)&&editionFonts.includes(p.font)&&['Fade','Step'].includes(p.effect));
 ok(col(p.accent)&&col(p.ink)&&Array.isArray(p.stops)&&p.stops.length>=2&&p.stops.length<=8&&p.stops.every(col));
 ok(p.name.length<=45&&p.caption.length<=25&&p.subtitle.length<=35);
 const previousHome=['Receive','Looking Glass','Capture','Recon','Utilities','Settings','Games','Transceiver','Transmit','Replay','HackRF'];
 if(Array.isArray(p.order?.Home)&&p.order.Home.length===previousHome.length&&!p.order.Home.includes('Remote')){
  if(p.order.Home.every((v,i)=>v===previousHome[i]))p.order.Home=[...menus.Home];
  else p.order.Home.splice(6,0,'Remote')
 }
 if(Array.isArray(p.order?.Receive)&&p.order.Receive.length===menus.Receive.length-1&&!p.order.Receive.includes('POCSAG'))p.order.Receive.splice(8,0,'POCSAG');
 for(let m of labels)ok(Array.isArray(p.order[m])&&JSON.stringify([...p.order[m]].sort())===JSON.stringify([...menus[m]].sort()));
 ok(Object.keys(p.order).length===labels.length);
 for(let dict of [p.badges,p.alias,p.icon]){ok(dict&&dict.constructor===Object);for(let [k,v] of Object.entries(dict))ok(appNames.includes(k)&&typeof v==='string')}
 for(let val of Object.values(p.alias))ok(val.length<=18);
 for(let val of Object.values(p.icon))ok(iconNames.includes(val));
 for(let val of [p.wall,p.logo,...Object.values(p.badges)])if(val){
 ok(/^data:image\/png;base64,[a-z0-9+/]+=*$/i.test(val)&&val.length<2000000);
 const head=atob(val.slice(22,54));let v=new DataView(Uint8Array.from(head,c=>c.charCodeAt(0)).buffer);
 ok(v.getUint32(0)===0x89504e47&&v.getUint32(4)===0x0d0a1a0a&&v.getUint32(12)===0x49484452&&v.getUint32(16)<=800&&v.getUint32(20)<=800)
 }
 return p
}
async function loadImages(s){
 for(let src of [s.wall,s.logo,...Object.values(s.badges),...Object.values(s.perMenu).map(v=>v.wall)])if(src&&!images.has(src)){
 const im=new Image();im.src=src;await im.decode();images.set(src,im)
 }}
