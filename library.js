// SPDX-License-Identifier: GPL-3.0-or-later
// The personal shelf is optional. Source distributions contain no third-party artwork.
const personal=[];
let shelf='Personal',localStyle=false,automaticInk=true,editorInk='#7cdece',artRequest=0;
const pictures=new Map();
const motionPointer={x:120,y:144,then:-10000};
let motionId=0,lastDraw=0,deviceFx=true,lastBackdrop=null;
const reduceEffects=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let pauseFx=reduceEffects;
const stillSource=s=>s.source&&!['richie','emerald','moon','money','dollar','crypto','matrix','signal'].includes(s.source);
function motionFrame(){
 const s=screenStyle(S,view==='Boot'?'Boot':menu);
 if(pauseFx||view==='Console'||(usingReference()&&compareMode!=='split'))return null;
 if(deviceFx ? (view!=='Menu'||!rainOnDevice(s,menu)) : ((s.motion==='Off'||stillSource(s))&&s.tileMotion==='Off'))return null;
 const time=performance.now();
 return {time,deviceFx,x:motionPointer.x,y:motionPointer.y,pulse:Math.max(0,1-(time-motionPointer.then)/740)}
}
function animatePreview(){
 cancelAnimationFrame(motionId);
 const tick=t=>{
 if(!motionFrame())return;
 if(!document.hidden&&!playing&&t-lastDraw>(deviceFx?120:52)){lastDraw=t;draw()}
 motionId=requestAnimationFrame(tick)
 };
 if(motionFrame())motionId=requestAnimationFrame(tick)
}
function pointer(e){
 const r=$('screen').getBoundingClientRect();
 motionPointer.x=(e.clientX-r.left)*240/r.width;motionPointer.y=(e.clientY-r.top)*320/r.height-16;
 if(e.type==='pointerdown')motionPointer.then=performance.now()
}
$('screen').addEventListener('pointermove',pointer);
$('screen').addEventListener('pointerdown',pointer);
function look(){return screenStyle(S,view==='Boot'?'Boot':menu)}
function editing(){
 if(view!=='Menu'||!localStyle)return S;
 return S.perMenu[styleGroup(menu)]??=Object.fromEntries(styleKeys.map(k=>[k,S[k]]))
}
function updateChrome(){
 let color=automaticInk?look().accent:editorInk;
 const root=document.documentElement.style;
 const s=look();packSummary(s);const id=automaticInk?(s.wall||s.theme):null;
 if(lastBackdrop!==id){
 lastBackdrop=id;
 if(id===null)root.removeProperty('--artwork');
 else root.setProperty('--artwork','url("'+(s.wall||art(s.theme).toDataURL())+'")')
 }
 root.setProperty('--hot',color);root.setProperty('--onhot',dark(color));
 $('tint').value=color;$('match').checked=automaticInk;
 $('scope').value=localStyle&&view==='Menu'?'one':'all';
 $('scope').options[1].textContent=styleGroup(menu)+' only';
 $('scope').disabled=view!=='Menu';
 $('same').hidden=!Object.keys(S.perMenu).length;
 $('scopeInfo').textContent=view==='Console'?'Select a skin to open Design.':view==='Boot'?'Boot uses the shared design.':sharedGrids.includes(menu)?'Shares the Utilities design':S.perMenu[styleGroup(menu)]?'Custom style for '+menu:localStyle?'Changes apply to '+menu+' only':Object.keys(S.perMenu).length?'Custom menus keep their own styles.':'Editing the shared style';
}
function storeChrome(){try{localStorage.setItem('mrglass.tint',JSON.stringify([editorInk,automaticInk]))}catch{}updateChrome()}
try{let [c,a]=JSON.parse(localStorage.getItem('mrglass.tint'));if(/^#[0-9a-f]{6}$/i.test(c)){editorInk=c;automaticInk=!!a}}catch{}
$('tint').oninput=e=>{editorInk=e.target.value;automaticInk=false;storeChrome()};
$('match').onchange=e=>{automaticInk=e.target.checked;storeChrome()};
$('scope').onchange=e=>{localStyle=e.target.value==='one';if(!localStyle&&S.perMenu[styleGroup(menu)])change(()=>delete S.perMenu[styleGroup(menu)]);else renderUI()};
$('same').onclick=()=>change(()=>{const chosen=look();for(const k of styleKeys)S[k]=chosen[k];S.perMenu={};localStyle=false});
function presetLook(s){
 const target=editing();
 for(const key of styleKeys)target[key]=s[key];
 if(menu==='Home'&&localStyle&&view==='Menu')S.cols=s.cols;
 if(!localStyle||view!=='Menu'){
 if(['PORTAPACK H4M','PORTAPACK H2','ONYX'].includes(S.subtitle))S.subtitle=targetModel==='h2'&&s.subtitle==='PORTAPACK H4M'?'PORTAPACK H2':s.subtitle;S.name=s.name;S.stops=s.stops;if(!S.perMenu.Home)S.cols=s.cols;S.effect=s.effect;S.duration=s.duration;stop=0;
 if([202,244,253].includes(S.captionY))S.captionY=s.captionY
 }
}
function applyLook(s){
 artRequest++;
 if(view==='Console')setView('Menu');
 change(()=>{presetLook(s);if(view==='Menu')section='Edition'});
 playCue(s.cue,'select')
}
function privatePicture(item){
 const [file,name,hex,panY]=item;
 const key=file.split('.')[0];
 const p=preset(7);
 Object.assign(p,{source:key,name,accent:'#'+hex,captionY:253,panY,mode:'Mono',glass:43,shade:10,radius:5,stops:['#0d0d17','#27213b','#354867','#'+hex]});
 if(['richie','emerald','moon','money','dollar','crypto','matrix','signal'].includes(key))
 p.motion=['matrix','crypto','signal'].includes(key)?'Rain':'Glitter';
 editionDefaults(p);
 if(pictures.has(key))return Promise.resolve(Object.assign(p,{wall:pictures.get(key)}));
 return new Promise((resolve,reject)=>{
 let im=new Image();im.onload=()=>{
 try{
 let ratio=Math.min(1,640/Math.max(im.width,im.height)),w=Math.round(im.width*ratio),h=Math.round(im.height*ratio);
 if(['pika','money'].includes(key)){w=480;h=608}
 const a=canvas(w,h),g=a.getContext('2d');
 if(key==='pika'||key==='money'){
 const grad=g.createLinearGradient(0,0,w,h);grad.addColorStop(0,key==='pika'?'#ffce34':'#000');grad.addColorStop(1,key==='pika'?'#f74b29':'#000');g.fillStyle=grad;g.fillRect(0,0,w,h);
 g.drawImage(im,0,(h-w)/2,w,w)
 }else g.drawImage(im,0,0,w,h);
 p.wall=a.toDataURL();images.set(p.wall,a);pictures.set(key,p.wall);resolve(p)
 }catch(e){reject(e)}
 };im.onerror=()=>reject(Error('Add an image in Artwork or open a source from Get more wallpapers.'));im.src='skins/private/'+file
 })
}
function personalShelf(){
 for(const item of personal){
 const [file,name,hex,panY]=item,key=file.split('.')[0];
 const b=document.createElement('button'),pic=document.createElement('img'),t=document.createElement('span');
 b.className='skin'+(look().source===key?' active':'');pic.alt='';pic.loading='lazy';pic.style.objectPosition='50% '+panY+'%';
 pic.onerror=()=>{if(file==='richie.jpg'&&shelf==='Personal'){shelf='Hacker';gallery();return}b.remove();if(!$('gallery').childElementCount&&shelf==='Personal')$('gallery').innerHTML='<p class="hint">Add your own art in Artwork or choose a wallpaper source below.</p>'};
 if(key==='pika')pic.style.background='#ffc444';pic.src='skins/private/'+file;t.textContent=name;b.append(pic,t);packLabel(b,editionFor[key],name);
 b.onclick=async()=>{
 const id=++artRequest,where=menu,tab=view;
 try{const p=await privatePicture(item);if(artRequest===id&&menu===where&&view===tab)applyLook(p)}catch(e){msg(e.message)}
 };
 $('gallery').append(b)
 }
}
$('library').onclick=e=>{if(e.target.dataset.shelf){shelf=e.target.dataset.shelf;$('findEdition').value='';gallery()}};
$('sources').onclick=()=>{
 modal('Wallpaper sources','<p>Choose a wallpaper for personal use, then open Artwork to upload it. Keep private wallpapers out of shared packs.</p>'+
 [['Naruto · Official wallpapers','https://naruto-official.com/en/special/wallpaper'],['Scarface · Universal','https://www.universalpicturesathome.com/movies/scarface-1983'],['Pokémon · Pokédex','https://www.pokemon.com/us/pokedex/pikachu'],['Hacker photos · Unsplash','https://unsplash.com/s/photos/hacker']].map(([t,u])=>'<a class="source" rel="noopener noreferrer" target="_blank" href="'+u+'">'+t+' ↗</a>').join('')+'<button id="addImage">Open a local image</button>');
 $('addImage').onclick=()=>{$('dialog').close();addArtwork()}
};
let cuesOn=false;
function packLabel(b,family,name){
 const info=document.createElement('small');info.className='packKind';
 info.textContent=editions[family].label;b.append(info);b.dataset.search=(name+' '+info.textContent).toLowerCase();
 b.hidden=!b.dataset.search.includes($('findEdition').value.trim().toLowerCase())
}
function packSummary(s){
 const label=editions[s.family].label;
 $('editionBanner').innerHTML=view==='Console'?'<strong>PortaPack</strong> <span>USB display</span>':
 '<i></i><strong>'+esc(s.source?personal.find(p=>p[0].split('.')[0]===s.source)?.[1]||S.name:themes[s.theme][0])+'</strong><span>'+esc(label)+' edition</span>';
 $('editionBanner').style.setProperty('--banner',s.accent);
 document.body.dataset.family=s.family
}
$('findEdition').oninput=()=>gallery();
function applyStyleFamily(f){
 const x=editing(),e=editions[f];
 Object.assign(x,{family:f,iconSet:f==='cosmic'?'luxe':f,panel:e.panel,ink:e.ink,accent:e.accent,trim:e.trim,font:e.type,cue:e.cue,layout:e.layout,glass:e.glass,size:e.size,motion:stillSource(x)?'Off':e.motion});
 if(x.source==='richie'&&['comic','onyx'].includes(f)){
  const r=f==='onyx'?{panY:62,zoom:146,panX:0,sideWidth:66,tileMotion:'Off',iconScale:95}:{panY:54,zoom:136,panX:0,sideWidth:73,tileMotion:'Pulse',iconScale:100};
  Object.assign(x,r)
 }
 if(menu==='Home'||(!localStyle&&!S.perMenu.Home))S.cols=x.layout==='Grid'?3:2;
 if(!localStyle){S.effect=e.effect;S.stops=[...e.sequence,e.accent];stop=0}
}
function redrawIconStrip(el,s){
 for(const b of el.querySelectorAll('button[data-icon]')){
  const c=canvas(48,48),g=c.getContext('2d');g.scale(2,2);
  if(editionIcon(g,s.iconSet,b.dataset.icon,12,12,22,'#ffffff',s.accent,false)){c.style.width='24px';b.replaceChildren(c)}
 }
 const strip=$('editionStrip');
 if(!strip)return;
 for(const key of ['Receive','Looking Glass','Capture','Games','Settings']){
 const b=document.createElement('button'),c=canvas(64,64),g=c.getContext('2d');
 g.scale(2,2);stamp(g,key,s,16,16,25,s.ink,false);b.style.background=s.panel;
 b.title='Edit '+key;b.setAttribute('aria-label',b.title);b.append(c);
 b.onclick=()=>{menu='Home';selected=S.order.Home.indexOf(key);section='Apps';renderUI()};strip.append(b)
 }
}
function editionControls(L,{select,range,text,color,row,btn,sub}){
 const choice=(title,id,list,v)=>row(title,'<select data-key="'+id+'" aria-label="'+title+'">'+list.map(f=>'<option value="'+f+'" '+(v===f?'selected':'')+'>'+editions[f].label+'</option>').join('')+'</select>');
 const layout=select('Arrangement','layout',editionOptions);
 return '<div class="appform">'+choice('Edition style','family',editionFamilies,L.family)+
 choice('Icon set','iconSet',editionFamilies.filter(f=>f!=='cosmic'),L.iconSet)+'<div id="editionStrip"></div>'+
 layout+select('Typography','font',editionFonts)+
 '<div class="palette">'+[['Focus','accent'],['Panel','panel'],['Labels','ink'],['Trim','trim']].map(([t,k])=>'<label><input type="color" data-key="'+k+'" aria-label="'+t+'" value="'+L[k]+'">'+t+'</label>').join('')+'</div>'+
 range('Panel opacity','glass')+
 '<div class="minihead">Identity</div>'+text('Home title','caption')+text('Boot tagline','subtitle',S.subtitle,35)+
 '<div id="deviceText" class="hint"></div>'+
 '<div class="minihead">Studio previews only</div>'+select('Tile motion','tileMotion',['Off','Float','Slide','Pulse'])+select('Sound','cue',cueProfiles)+row('Editor audio','<button id="sampleCue" class="listen">Test cue</button><input id="audioOn" aria-label="Editor audio" type="checkbox" '+(cuesOn?'checked':'')+'>')+
 '<p class="hint">For the device preview, choose Artwork → Preview motion → On device. Try Ghost for blue digital rain.</p>'+
 sub(btn('savePack','Save copy'),btn('sharePack','Export pack'))+'</div>'
}
