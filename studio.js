// SPDX-License-Identifier: GPL-3.0-or-later
'use strict';
let past=[],future=[],saved=[],timer,playing=false,frame,openPanels=new Set(['Application','Layout','Boot artwork','Colour sequence','Wallpaper','Logo overlay']),seed=0;
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function msg(t){$('notice').textContent=t;$('notice').style.display='block';clearTimeout(timer);timer=setTimeout(()=>$('notice').style.display='none',3800)}
function modal(title,html){$('content').innerHTML='<h2>'+esc(title)+'</h2>'+html;if(!$('dialog').open)$('dialog').showModal()}
function persist(){try{localStorage.setItem('mrglass.draft',JSON.stringify(S));$('status').textContent='Saved locally'}catch{$('status').textContent='Export to save'}}
function push(){past.push(structuredClone(S));if(past.length>24)past.shift();future.length=0}
function updateDeviceText(){
 const info=$('deviceText');
 if(info)info.textContent='H4M text · '+(hardwareText(S.caption,15)||'Mayhem')+'. Status icons may shorten the title. Boot keeps the full text.';
}
function sync(){
 updateDeviceText();updateChrome();draw();persist();$('undo').disabled=!past.length;$('redo').disabled=!future.length}
function change(fn){stopPlay();push();fn();renderUI()}
async function restore(p){try{validate(p);await loadImages(p);change(()=>{compareMode='design';S=structuredClone(p);localStyle=false;selected=stop=0;menu='Home'})}catch(e){msg(e.message)}}
function historyStep(a,b){if(!a.length)return;stopPlay();b.push(S);S=a.pop();selected=stop=0;renderUI()}
function pick(accept,cb){const a=$('file');a.value='';a.accept=accept;a.onchange=async()=>{if(!a.files[0])return;try{await cb(a.files[0])}catch(e){msg(e.message)}};a.click()}
function upload(k){
 let key=visibleNames(S,menu)[selected];
 pick('image/png,image/jpeg,image/webp,image/bmp',async file=>{
 if(file.size>12000000||!/^image\/(png|jpeg|webp|bmp)$/.test(file.type))throw Error('Choose a PNG, JPEG, WebP or BMP under 12 MB.');
 let im=await createImageBitmap(file),scale=Math.min(1,(k==='badge'?104:640)/Math.max(im.width,im.height));
 let a=canvas(Math.max(1,Math.round(im.width*scale)),Math.max(1,Math.round(im.height*scale)));a.getContext('2d').drawImage(im,0,0,a.width,a.height);im.close();
 let src=a.toDataURL();images.set(src,a);
 change(()=>{if(k==='badge')S.badges[key]=src;else if(k==='logo'){S.logo=src;S.showLogo=true}else Object.assign(editing(),{wall:src,source:'',zoom:100,panX:50,panY:50})})
 })}
function gallery(){
 $('gallery').replaceChildren();$('mine').replaceChildren();
 function tile(s,parent,idx){
 let b=document.createElement('button');b.className='skin'+(idx===look().theme&&!look().wall?' active':'');
 let a=canvas(200,parent==='mine'?156:200),g=a.getContext('2d');
 if(parent==='mine'){g.drawImage(render(s,'Home',0,'Menu'),0,16,240,188,0,0,200,156)}
 else g.drawImage(art(idx),0,32,240,240,0,0,200,200);
 b.append(a);let t=document.createElement('span');t.textContent=s.name||'Untitled';b.append(t);if(parent==='gallery')packLabel(b,s.family,s.name);
 b.onclick=()=>{if(parent==='mine'){if(view==='Console')setView('Menu');restore(s)}else applyLook(s)};$(parent).append(b)
 }
 $('library').querySelectorAll('button').forEach(b=>b.classList.toggle('active',b.dataset.shelf===shelf));
 const searching=$('findEdition').value.trim();
 if(shelf==='Starter'||searching){
  for(const [i,s] of starterPacks.entries()){
   if(searching&&i>1)continue;
   const b=document.createElement('button'),a=canvas(200,156),t=document.createElement('span');
   b.className='skin'+(look().source===s.source&&look().theme===s.theme?' active':'');
   const g=a.getContext('2d');
   g.drawImage(render(s,'Home',0,'Menu'),0,16,240,188,0,0,200,156);
   t.textContent=s.name;b.append(a,t);packLabel(b,s.family,s.name);
   b.onclick=()=>applyLook(structuredClone(s));$('gallery').append(b)
  }
 }
 if(searching||shelf==='Personal')personalShelf();
 themes.forEach((t,i)=>{if(searching||shelf===(t[4]||(t[3]?'Hacker':'Classic')))tile(preset(i),'gallery',i)});
 if(searching&&!$('gallery').querySelector('.skin:not([hidden])'))$('gallery').innerHTML='<p class="hint">No matching editions</p>';
 saved.forEach(s=>tile(s,'mine',-1));
 if(!saved.length)$('mine').innerHTML='<p>Save a favourite here to remix later.</p>';
 else{let b=document.createElement('button');b.textContent='Manage';b.onclick=manage;$('mine').append(b)}
}
function manage(){modal('Saved skins',saved.map((v,i)=>'<button data-remove="'+i+'">Remove '+esc(v.name)+'</button>').join(''));$('content').querySelectorAll('button').forEach(b=>b.onclick=()=>{saved.splice(+b.dataset.remove,1);localStorage.setItem('mrglass.mine',JSON.stringify(saved));gallery();$('dialog').close()})}
function inspector(){
 if(view==='Console')return mirrorUI();
 const L=look();
 const k=visibleNames(S,menu)[selected],native=!S.order[menu]?.includes(k),ix=S.icon[k]||defaultSymbol(menu,k),el=$('inspector'),scroll=el.scrollTop;
 const options=(xs,v)=>xs.map(t=>'<option '+(v===t?'selected':'')+'>'+esc(t)+'</option>').join('');
 const panel=(t,h)=>'<details '+(openPanels.has(t)?'open':'')+'><summary>'+t+'</summary>'+h+'</details>';
 const row=(t,h)=>'<div class="row"><label>'+esc(t)+'</label>'+h+'</div>';
 const range=(t,key,a=0,b=100,unit='%')=>row(t,'<input aria-label="'+t+'" type="range" data-key="'+key+'" min="'+a+'" max="'+b+'" value="'+L[key]+'"><output data-unit="'+unit+'">'+L[key]+unit+'</output>');
 const text=(t,key,v=S[key],n=25)=>row(t,'<input aria-label="'+t+'" type="text" data-key="'+key+'" maxlength="'+n+'" value="'+esc(v)+'">');
 const color=(t,key,v=L[key])=>row(t,'<span class="swatch"><span>'+v+'</span><input aria-label="'+t+'" type="color" data-key="'+key+'" value="'+v+'"></span>');
 const select=(t,key,xs,v=L[key])=>row(t,'<select aria-label="'+t+'" data-key="'+key+'">'+options(xs,v)+'</select>');
 const btn=(id,t)=>'<button id="'+id+'">'+t+'</button>';
 const sub=(...bs)=>'<div class="sub">'+bs.join('')+'</div>';
 $('sections').innerHTML=(view==='Boot'?['Startup','Artwork']:['Edition','Apps','Layout','Artwork']).map(v=>'<button data-section="'+v+'" class="'+(v===section?'active':'')+'">'+v+'</button>').join('');
 let controls='<div class="heading"><h2>'+({Edition:'Personal Pack',Apps:'Application',Layout:'Layout',Artwork:'Artwork',Startup:'Startup'})[section]+'</h2>'+btn('reset','Reset')+'</div>';
 if(view==='Menu'){
 if(section==='Edition')controls+=editionControls(L,{select,range,text,color,row,btn,sub});
 if(section==='Apps'&&native)controls+='<div class="appform">'+select('Original','jump',visibleNames(S,menu),k)+'<p class="hint">This entry keeps its native name, icon and action. Use Edition and Artwork for the surrounding menu. This preview uses a reference inventory. Installed apps can differ. The extended menu design needs renderer v3.</p></div>';
 if(section==='Apps'&&!native)controls+='<div class="appform">'+select('Original','jump',visibleNames(S,menu),k)+text('Display name','alias',S.alias[k]??k,18)+select('Icon','symbol',iconNames,ix)+sub(btn('badge','Upload icon'),btn('defaultIcon','Restore icon'))+sub(btn('allIcons','Restore all default icons'))+sub(btn('earlier','← Earlier'),btn('later','Later →'))+'</div><div class="iconlist">'+iconNames.map(v=>'<button data-icon="'+v+'" title="'+v+'" aria-label="Use '+v+' icon" class="'+(ix===v&&!S.badges[k]?'active':'')+'"><svg width="22" height="22" viewBox="0 0 24 24"><path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.85" fill="none" d="'+icons[v]+'"/></svg></button>').join('')+'</div><p class="hint">Select an app on the screen. Drag to reorder, or double-click a menu to open it. Display names keep the original app shortcuts.</p>';
 if(section==='Layout')controls+='<div class="appform">'+text('Home title','caption')+text('Tagline','subtitle',S.subtitle,35)+row('Home grid','<select aria-label="Home grid" data-key="cols"><option value="3" '+(S.cols===3?'selected':'')+'>3 × 4</option><option value="2" '+(S.cols===2?'selected':'')+'>2 × 6</option></select>')+select('Arrangement','layout',editionOptions)+
 range('Side width','sideWidth',62,110,'px')+range('Icon size','iconScale',70,120)+select('Letter case','labelCase',['Auto','Original','Uppercase','Lowercase'])+range('Label position','labelOffset',-3,3,'px')+color('Focus','accent')+color('Labels','ink')+range('Tile tint','glass')+(['classic','cosmic'].includes(L.family)?range('Corners','radius',0,18,'px'):'')+range('Type size','size',9,15,'px')+select('Typeface','font',editionFonts)+'</div><p class="hint">Home text is shared with Boot. The v2 menu fits 15 ASCII title characters. The full title and tagline appear on the boot design. Side width controls Sides layouts. List puts icons beside labels on wide tiles.</p>';
 }else if(section==='Startup'){
 controls+=panel('Boot artwork',text('Title','caption')+text('Tagline','subtitle',S.subtitle,35)+range('Title size','captionSize',14,54,'px')+range('Position','captionY',32,277,'')+color('Title ink','ink')+color('Tagline ink','accent'));
 controls+=panel('Colour sequence',row('Enable','<input type="checkbox" aria-label="Enable sequence" data-key="enabled" '+(S.enabled?'checked':'')+'>')+'<div class="stops">'+S.stops.map((c,i)=>'<button aria-label="Colour '+(i+1)+'" style="background:'+c+'" data-stop="'+i+'" class="'+(i===stop?'active':'')+'"></button>').join('')+'</div>'+color('Step '+(stop+1),'stop',S.stops[stop])+sub(btn('addStop','+ Colour'),btn('delStop','− Colour'))+range('Per step','duration',450,1600,'ms')+select('Transition','effect',['Fade','Step'])+'<p class="hint">The separate boot image works on stock Mayhem. The menu skin and colour sequence need MR GLASS firmware.</p>')
 }
 if(section==='Artwork')controls+=panel('Wallpaper',
 (stillSource(L)?'<p class="hint">Static personal wallpaper</p>':select('Motion','motion',['Off','Rain','Radar','Glitter'])+(view==='Menu'?row('Show static menu','<input id="deviceFx" aria-label="Show static menu" type="checkbox" '+(deviceFx?'checked':'')+'>'):'')+'<p class="hint">Move or click the screen to interact. Full effects run in the editor. Menus on the H4M use still tiles. Rain moves in the MR GLASS selector.</p>')+sub(btn('wall','Upload image'),btn('clearwall','Use preset'))+range('Zoom','zoom',100,250)+range('Horizontal','panX')+range('Vertical','panY')+range('Darken','shade')+range('Scanlines','grain',0,70));
 if(section==='Artwork')controls+=panel('Logo overlay',sub(btn('logo','Upload logo'),btn('clearlogo','Remove'))+(S.logo?row('Visible','<input aria-label="Visible" type="checkbox" data-key="showLogo" '+(S.showLogo?'checked':'')+'>')+range('Opacity','logoOpacity')+range('Width','logoSize',12,320,'px')+range('X','logoX',0,240,'')+range('Y','logoY',0,304,''):'<p class="hint">Transparent PNGs work well. Your logo sits behind the menu icons and on the boot artwork.</p>'));
 el.innerHTML=controls;el.scrollTop=scroll;
 updateDeviceText();redrawIconStrip(el,L);
 if($('audioOn')){
 $('audioOn').onchange=e=>{cuesOn=e.target.checked;enableCues(cuesOn);if(cuesOn)playCue(look().cue,'select')};
 $('sampleCue').onclick=()=>{if(look().cue==='Off')return msg('Choose a sound first.');cuesOn=true;enableCues(true);$('audioOn').checked=true;playCue(look().cue,'select')};
 $('savePack').onclick=()=>$('save').click();$('sharePack').onclick=()=>$('export').click()
 }
 if($('deviceFx'))$('deviceFx').onchange=e=>{deviceFx=e.target.checked;draw();animatePreview()};
 el.querySelectorAll('details').forEach(d=>d.ontoggle=()=>{if(d.isConnected)d.open?openPanels.add(d.firstChild.textContent):openPanels.delete(d.firstChild.textContent)});
 el.querySelectorAll('[data-key]').forEach(f=>{
 if(f.dataset.key==='jump'){f.oninput=()=>{selected=visibleNames(S,menu).indexOf(f.value);renderUI()};return}
 let started=false;f.oninput=()=>{
 if(!started){push();started=true}stopPlay();
 let key=f.dataset.key,v=f.type==='checkbox'?f.checked:f.type==='range'||key==='cols'?+f.value:f.value;
 if(key==='family'){applyStyleFamily(v);renderUI();playCue(look().cue,'select');return}
 if(key==='layout'){
 editing().layout=v;
 if(menu==='Home'||(!localStyle&&!S.perMenu.Home))S.cols=v==='Grid'?3:2;
 renderUI();return
 }
 if(key==='cols'){S.cols=v;editing().layout=v===3?'Grid':'Sides';renderUI();return}
 if(key==='alias'){if(v.trim()&&v!==k)S.alias[k]=v;else delete S.alias[k]}
 else if(key==='symbol'){S.icon[k]=v;delete S.badges[k]}
 else if(key==='stop'){S.stops[stop]=v;el.querySelector('.stops .active').style.background=v}
 else if(styleKeys.includes(key))editing()[key]=v;
 else S[key]=v;
 if(key==='iconSet'){renderUI();return}
 if(key==='cue')playCue(v,'select');
 if(key==='motion'||key==='tileMotion')animatePreview();
 if(f.type==='range')f.nextElementSibling.textContent=v+f.nextElementSibling.dataset.unit;
 if(f.type==='color'&&f.previousElementSibling)f.previousElementSibling.textContent=v;
 sync();if(view==='Boot')transport()
 };f.onchange=()=>{started=false;if(f.dataset.key==='cols')transport()}
 });
 $('reset').onclick=()=>{
   if(view==='Menu'&&localStyle)return change(()=>{delete S.perMenu[styleGroup(menu)];localStyle=false});
   const item=personal.find(p=>p[0].split('.')[0]===S.source);
   const resetTo=s=>change(()=>{S=s;stop=0;menu='Home';selected=0;localStyle=false});
   if(item)privatePicture(item).then(resetTo).catch(e=>msg(e.message));else resetTo(preset(S.theme))
 };
 for(let key of ['wall','logo','badge'])if($(key))$(key).onclick=()=>upload(key);
 if($('clearwall'))$('clearwall').onclick=()=>change(()=>{Object.assign(editing(),{wall:'',source:'',zoom:100})});if($('clearlogo'))$('clearlogo').onclick=()=>change(()=>S.logo='');
 if(section==='Apps'&&!native){
 el.querySelectorAll('[data-icon]').forEach(b=>b.onclick=()=>change(()=>{S.icon[k]=b.dataset.icon;delete S.badges[k]}));
 $('allIcons').onclick=()=>change(()=>{S.icon={};S.badges={}});
 $('defaultIcon').onclick=()=>change(()=>{delete S.badges[k];delete S.icon[k]});
 $('earlier').disabled=selected===0;$('later').disabled=selected===visibleNames(S,menu).length-1;
 $('earlier').onclick=()=>reorder(selected-1);$('later').onclick=()=>reorder(selected+1);
 }else if(section==='Startup'){
 el.querySelectorAll('[data-stop]').forEach(b=>b.onclick=()=>{stop=+b.dataset.stop;inspector()});
 $('delStop').disabled=S.stops.length<=2;$('addStop').disabled=S.stops.length>=8;
 $('delStop').onclick=()=>change(()=>{S.stops.splice(stop,1);stop=Math.max(0,stop-1)});
 $('addStop').onclick=()=>change(()=>{S.stops.splice(++stop,0,S.accent)})
 }
}
function reorder(to){
 const names=visibleNames(S,menu),a=S.order[menu],i=a?.indexOf(names[selected]),j=a?.indexOf(names[to]);
 if(!(i>=0&&j>=0)||i===j)return;
 change(()=>{a.splice(j,0,a.splice(i,1)[0]);selected=to})
}
function stopPlay(){cancelAnimationFrame(frame);playing=false;bootTime=null}
function play(){
 if(playing){stopPlay();draw();transport();return}
 if(!S.enabled){msg('Enable the colour sequence in Startup first.');return}
 playCue(S.cue,'boot');let start=performance.now();playing=true;$('play').textContent='Stop';
 function tick(t){bootTime=Math.max(0,t-start);if(bootTime>=S.duration*S.stops.length){stopPlay();transport()}else{$('scrub').value=bootTime;frame=requestAnimationFrame(tick)}draw()}
 frame=requestAnimationFrame(tick)
}
function transport(){
 if(view==='Console')return;
 const t=$('transport');
 if(view==='Menu'){
 t.innerHTML='<button id="minus" aria-label="Previous app">‹</button><select aria-label="Preview menu" id="menu">'+previewMenus.map(m=>'<option '+(m===menu?'selected':'')+'>'+m+'</option>').join('')+'</select><button id="plus" aria-label="Next app">›</button><button id="enter">Open ↵</button>';
 $('menu').onchange=e=>{menu=e.target.value;selected=0;renderUI();playCue(look().cue,'open')};
 $('minus').onclick=()=>move(-1);$('plus').onclick=()=>move(1);$('enter').onclick=enter;
 const total=visibleNames(S,menu).length;
 $('spec').textContent=menu==='Home'?'Design · 240 × 320':total+' entries · v3 preview';
 if(total>tiles(S,menu)){
  const b=document.createElement('button');b.textContent='Next page';b.id='pageNext';
  const prev=document.createElement('button');prev.textContent='‹';prev.setAttribute('aria-label','Previous page');
  prev.onclick=()=>{advancePage(-1);draw();inspector()};
  b.onclick=()=>{advancePage(1);draw();inspector()};t.append(prev,b)
 }
 }else{
 t.innerHTML='<button id="play">▶ Play</button><input aria-label="Boot timeline" type="range" min="0" max="'+S.duration*S.stops.length+'" id="scrub" value="'+(bootTime??S.duration*S.stops.length)+'"><small>'+(S.duration*S.stops.length/1000).toFixed(2)+' s</small>';
 $('play').onclick=play;$('scrub').oninput=e=>{stopPlay();$('play').textContent='▶ Play';bootTime=+e.target.value;draw()};
 $('spec').textContent='240 × 304 · Splash BMP'
 }}
function renderUI(){
 $('name').value=S.name;document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===view));
 if(view==='Menu'&&S.perMenu[styleGroup(menu)])localStyle=true;
 gallery();inspector();transport();comparisonUI();sync();animatePreview()
}
function move(n){playCue(look().cue,'move');let l=visibleNames(S,menu).length;selected=(selected+n+l)%l;draw();inspector()}
function enter(){playCue(look().cue,'open');const k=visibleNames(S,menu)[selected];if(previewMenus.includes(k)){menu=k;selected=0;renderUI()}else msg(k+' · This is a layout preview. No app was launched.')}
function hit(e){let r=$('screen').getBoundingClientRect(),[w,h]=dims(S,menu),x=(e.clientX-r.left)*240/r.width,y=(e.clientY-r.top)*320/r.height-16;if(x<0||x>=240||y<0||y>=288)return -1;
 let count=tiles(S,menu),n=currentPage()+Math.floor(y/h)*(240/w)+Math.floor(x/w);return n<visibleNames(S,menu).length?n:-1}
let drag=-1;
$('screen').onpointerdown=e=>{
 if(view!=='Menu')return;
 if(usingReference()&&(compareMode!=='split'||e.offsetX*240/e.currentTarget.clientWidth<divider)){
  msg('Captured pixels are read-only. Use Pack design to edit tiles.');return
 }
 const rect=$('screen').getBoundingClientRect(),y=(e.clientY-rect.top)*320/rect.height;
 if(menu!=='Home'&&y<16){
  if(e.clientX-rect.left<rect.width/2){
   menu=menu==='Debug'?'Utilities':sharedGrids.includes(menu)?'Debug':'Home';selected=0;renderUI()
  }
  return
 }
 if(menu!=='Home'&&y>=304){
  const dir=e.clientX-rect.left<rect.width/2?-1:1;
  const size=tiles(S,menu),count=visibleNames(S,menu).length,start=currentPage();
  if(dir<0&&start===0)selected=0;
  else if(dir>0&&start+size>=count)selected=count-1;
  else advancePage(dir);
  draw();inspector();return
 }
 if(menu==='Home'&&(y<16||y>=304)){
  section='Edition';inspector();const field=$('inspector').querySelector(y<16?'[data-key="caption"]':'[data-key="subtitle"]');
  field.focus();field.select();return
 }
 drag=hit(e);if(drag>=0){playCue(look().cue,'select');if(section!=='Artwork')section='Apps';selected=drag;draw();inspector();$('screen').setPointerCapture(e.pointerId)}};
$('screen').onpointerup=e=>{if(drag>=0){let to=hit(e);drag=-1;if(to>=0)reorder(to)}};
$('screen').onpointercancel=()=>drag=-1;
$('screen').ondblclick=e=>{if(view==='Menu'&&!usingReference()&&hit(e)>=0)enter()};
$('screen').onwheel=e=>{if(view==='Menu'){e.preventDefault();move(Math.sign(e.deltaY))}};
window.onkeydown=e=>{if($('dialog').open||['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName))return;
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();(e.shiftKey?$('redo'):$('undo')).click();return}
 if(view!=='Menu')return;
 const n={ArrowLeft:-1,ArrowRight:1,ArrowDown:240/dims(S,menu)[0],ArrowUp:-240/dims(S,menu)[0]}[e.key];
 if(n){e.preventDefault();if(e.shiftKey)reorder(selected+n);else move(n)}
 if(e.key==='Escape'){menu='Home';selected=0;renderUI()}
 if(e.key==='Enter'&&e.target.tagName!=='BUTTON')enter()
};
$('tabs').onclick=e=>{if(e.target.dataset.view)setView(e.target.dataset.view)};
$('sections').onclick=e=>{if(e.target.dataset.section){
 section=e.target.dataset.section;
 if(section==='Apps'&&usingReference())showDesign();
 $('inspector').scrollTop=0;inspector()
 }};
$('zoom').onclick=()=>{$('zoom').textContent=document.querySelector('.stage').classList.toggle('actual')?'Fit':'1×'};
$('name').onfocus=push;$('name').oninput=e=>{S.name=e.target.value;sync()};
$('undo').onclick=()=>historyStep(past,future);$('redo').onclick=()=>historyStep(future,past);
$('shuffle').onclick=()=>{
 const rand=n=>Math.floor(Math.random()*n),id=(look().theme+1+rand(themes.length-1))%themes.length;
 const s=preset(id);s.glass=30+rand(25);s.radius=rand(14);s.name+=' Remix';
 shelf=themes[id][4]||(themes[id][3]?'Hacker':'Classic');applyLook(s)
};
$('save').onclick=()=>{try{localStorage.setItem('mrglass.mine',JSON.stringify([S,...saved]));saved.unshift(structuredClone(S));gallery();msg('Saved to My packs on this browser.')}catch{msg('Browser storage is full. Export a skin file instead.')}};
$('import').onclick=$('open2').onclick=()=>pick('.mrglass,.json',async f=>{if(f.size>16000000)throw Error('File is too large');let p=JSON.parse(await f.text());if(view==='Console')setView('Menu');await restore(p)});
$('export').onclick=()=>{
 modal('Export Personal Pack','<p>Keep the editable project on your computer. To switch designs offline, copy the SD kit to your card and open Utilities → MR GLASS.</p>'+slotPicker()+
 '<label class="slot"><input type="checkbox" id="extendedKit"> Add experimental menu layers · renderer v3 only</label><button id="bundle" class="cta">Download SD kit · ZIP</button><button id="slotFile">Pack only · MGS</button><button id="project">Save editable project</button>'+
 '<p>The kit includes the native selector and your chosen slot. Only install trusted apps. Share the MGS alone to share artwork. A slot with the same number will be replaced.</p>'+
 '<button id="bmp">Boot image · splash.bmp</button><button id="binary">v2 menu only · MRGLS.BIN</button><button id="png">Save preview · PNG</button>'+
 '<p>Stock Mayhem displays the splash. v2 supports built-in tiles. Optional MGU layers require the new selector and a compatible Mayhem renderer. Stock firmware keeps its own menus. Share only artwork you can redistribute.</p>');
 $('slotFile').onclick=()=>download(slotName(+$('slot').value).split('/')[1],slotData());
  $('project').onclick=()=>download(slug()+'.mrglass',project(),'application/json');
 $('binary').onclick=()=>download('MRGLS.BIN',skinBin());
 $('bundle').onclick=()=>download(slug()+'.zip',bundle(+$('slot').value,$('extendedKit').checked),'application/zip');$('bmp').onclick=()=>download('splash.bmp',bmp(),'image/bmp');$('png').onclick=()=>$('screen').toBlob(b=>download(slug()+'.png',b,'image/png'))
};
$('help').onclick=()=>modal('Using MR GLASS','<p>Console reads the page currently open on your device. Compare in Design lets you slide between its exact pixels and your custom menu. Skin overlay estimates a background on the native page. These comparisons never change the radio or go into the skin file.</p><p>Click the Home title or footer to edit it. Click an app to edit it. Drag to move it, or hold Shift and use the arrow keys. Double-click a menu to open it. Escape returns home.</p><p>Stock Mayhem uses a static 240 × 304 splash. Enable splash in Settings. Back up existing files before copying manually.</p><p>v2 supports built-in menu tiles. The proposed extended renderer adds SD app panels and Games. The reference list can differ from your card. Use All screens for shared styling and select a menu below the screen for individual overrides. Unify all clears overrides. App controls keep their native appearance. Rain also moves inside the selector.</p><p>Connect with desktop Chrome or Edge. Close Mayhem Hub’s connection first, or choose the SD card in SD over USB mode. No firmware is flashed.</p>');
(async()=>{
 shelf='Starter';
 try{for(const item of starterPacks){validate(item);await loadImages(item)}}
 catch{msg('A starter image could not be loaded.');shelf='Hacker'}
 try{saved=JSON.parse(localStorage.getItem('mrglass.mine')||'[]').map(validate);for(let q of saved)await loadImages(q);let draft=localStorage.getItem('mrglass.draft');if(draft){let q=validate(JSON.parse(draft));await loadImages(q);S=q}else S=preset(8)}catch{saved=[];msg('Could not reopen the local draft. Opening a preset.')}renderUI()})();
