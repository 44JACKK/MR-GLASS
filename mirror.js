// SPDX-License-Identifier: GPL-3.0-or-later
// A mirror frame is a device read. It never forwards keyboard or touch events.
let overlaid=false,layer='Home',lastFrame=null,frameVersion='',frameStatus='',capturing=false,repeatFrame=false,refreshTimer,frameDate;
// A host embedding the editor can supply a read-only frame source so both share one USB owner.
// The source must return {raw,version} with the same 320 lines as the local bridge.
let displaySource=null;
function setMayhemDisplaySource(read){
 if(read!==null&&typeof read!=='function')throw TypeError('Expected a frame reader');
 if(capturing||repeatFrame||card)throw Error('Pause capture and disconnect USB before changing the display source.');
 displaySource=read
}
const pinnedPages=[];
let pinnedIndex=-1,frameSource='USB',pageName='';
async function loadReference(file){
 if(file.type!=='image/png'||file.size>1800000)throw Error('Choose a 240 × 320 PNG screen capture.');
 const header=new DataView(await file.slice(0,24).arrayBuffer());
 if(header.byteLength!==24||header.getUint32(0)!==0x89504e47||header.getUint32(16)!==240||header.getUint32(20)!==320)throw Error('The screen reference must be exactly 240 × 320 pixels.');
 const image=await createImageBitmap(file);
 try{
  if(capturing||repeatFrame||view!=='Console')throw Error('Pause capture and return to Console first.');
  const a=canvas(240,320),g=a.getContext('2d');
  g.fillStyle='#000';g.fillRect(0,0,240,320);g.drawImage(image,0,0);
  lastFrame=a;pinnedIndex=-1;overlaid=false;frameDate=new Date().toLocaleTimeString();
  frameSource='PNG';frameVersion='Local reference';frameStatus='Opened '+file.name;pageName=file.name.replace(/\.png$/i,'').slice(0,32);
  mirrorUI();paintConsole()
 }finally{image.close()}
}
let compareMode='design',divider=120;
function usingReference(){return view==='Menu'&&!!lastFrame&&compareMode!=='design'}
function drawReference(g){
 const frame=pinnedPages[pinnedIndex]?.frame||lastFrame;
 if(compareMode==='split'){
  if(divider>0)g.drawImage(frame,0,0,divider,320,0,0,divider,320);
  if(divider>0&&divider<240){g.fillStyle='#ffffff';g.fillRect(divider,0,1,320)}
 }else{
  g.drawImage(frame,0,0);
  if(compareMode==='overlay')previewOnFrame(g,screenStyle(S,menu))
 }
}
function comparisonUI(){
 const box=$('comparison');
 box.hidden=view!=='Menu'||!lastFrame;
 if(box.hidden)return;
 const page=$('reference');
 page.replaceChildren(new Option(frameSource+' · '+frameDate,'-1'));
 pinnedPages.forEach(({label},i)=>page.add(new Option(label,String(i))));
 page.value=String(pinnedIndex);
 page.onchange=()=>{pinnedIndex=Number(page.value);if(compareMode==='design')compareMode='original';comparisonUI();draw();animatePreview()};
 const mode=$('compareMode'),range=$('divider');
 mode.value=compareMode;range.hidden=compareMode!=='split';
 mode.onchange=()=>{compareMode=mode.value;comparisonUI();draw();animatePreview()};
 range.oninput=()=>{divider=Number(range.value);draw()};
 const source=pinnedPages[pinnedIndex]?.source||frameSource;
 $('spec').textContent={original:source+' snapshot',split:source+'  /  Design',overlay:'Overlay estimate',design:'Design · 240 × 320'}[compareMode];
}
function showDesign(){compareMode='design';comparisonUI();draw();animatePreview()}
function decodeFrame(raw){
 const lines=raw.trim().split(/\r?\n/);
 if(lines.length!==320||lines.some(s=>!/^[a-fA-F0-9]{1440}$/.test(s)))throw Error('Incomplete frame. Try another capture.');
 const a=canvas(240,320),g=a.getContext('2d'),img=g.createImageData(240,320);
 let i=0;
 for(const line of lines)for(let j=0;j<1440;j+=6){
 const rgb=parseInt(line.slice(j,j+6),16);
 img.data[i++]=rgb>>16;img.data[i++]=(rgb>>8)&255;img.data[i++]=rgb&255;img.data[i++]=255
 }
 g.putImageData(img,0,0);return a
}
function paintConsole(){
 const g=$('screen').getContext('2d');
 if(lastFrame){
  g.drawImage(pinnedPages[pinnedIndex]?.frame||lastFrame,0,0);
  if(overlaid)previewOnFrame(g,screenStyle(S,layer));
  return
 }
 g.save();g.fillStyle='#0b1017';g.fillRect(0,0,240,320);g.textAlign='center';
 g.font='bold 15px monospace';g.fillStyle='#83e3d6';g.fillText('PortaPack  /  USB',120,138);
 g.font='12px monospace';g.fillStyle='#c6ccdf';g.fillText(capturing?'Reading display…':'Capture a frame below',120,167);g.restore()
}
async function captureFrame(){
 if(capturing||busy||view!=='Console')return;
 capturing=true;frameStatus='Reading all 320 rows…';mirrorUI();paintConsole();
 try{
 let raw,version;
 if(displaySource){
 const response=await displaySource();
 raw=response.raw;version=String(response.version||'Mayhem').slice(0,60);
 if(typeof raw!=='string'||raw.length>470000)throw Error('Invalid display frame.')
 }else if(card?.port){
 const c=card;version=c.label;
 await c.echo('screenframe');
 // Read complete lines incrementally instead of decoding the growing reply repeatedly.
 const lines=[];
 for(let i=0;i<320;i++)lines.push(await c.until('\r\n'));
 ensure((await c.until('ch> ')).trim()==='ok','Invalid display reply');
 raw=lines.join('\n')
 }else{
 if(location.origin!=='http://127.0.0.1:8462')throw Error('Use Connect USB in Chrome or run serve.py for local capture.');
 const r=await fetch('/api/frame',{method:'POST',headers:{'Content-Type':'application/json','X-MR-Glass':'1'},body:'{}'});
 if(!r.ok)throw Error((await r.json().catch(()=>({}))).error||'Start serve.py or connect using Web Serial.');
 version='Mayhem '+r.headers.get('X-Mayhem-Version');raw=await r.text()
 }
 lastFrame=decodeFrame(raw);pinnedIndex=-1;frameSource=displaySource?'Host':'USB';pageName='';frameVersion=version;frameDate=new Date().toLocaleTimeString();
 frameStatus='Captured at '+frameDate
 }catch(e){repeatFrame=false;frameStatus=e.message+(lastFrame?' Showing last capture.':'');if(card?.failed)await disconnect()}
 finally{capturing=false;
 if(view==='Console'){mirrorUI();paintConsole();if(repeatFrame)refreshTimer=setTimeout(captureFrame,1300)}else if(view==='Menu'){comparisonUI();draw()}}
}
// Preview against the real pixel grid. Keep labels, glyphs, status and footer intact.
// A stock screen uses large, flat grey surfaces. This filter is only a visual aid.
function previewOnFrame(g,s){
 const bg=canvas(240,288).getContext('2d');background(bg,s,288);
 let frame=g.getImageData(0,16,240,288),px=frame.data,wall=bg.getImageData(0,0,240,288).data;
 for(let i=0;i<px.length;i+=4){
  const r=px[i],green=px[i+1],b=px[i+2];
  if(Math.max(r,green,b)-Math.min(r,green,b)>10||r<12||r>208)continue;
  const amount=.93-.48*s.glass/100;
  for(let j=0;j<3;j++)px[i+j]=px[i+j]*(1-amount)+wall[i+j]*amount
 }
 g.putImageData(frame,0,16)
}
function mirrorUI(){
 $('sections').hidden=true;$('sections').style.display='none';
 $('inspector').innerHTML='<div class="heading"><h2>Device display</h2></div><p class="hint">'+esc(frameVersion||'Mayhem over USB')+'</p><p class="hint">'+esc(frameStatus||'Read the full-colour screen from your PortaPack. A frame can take about 12 seconds.')+'</p><p class="hint">Navigate on the physical PortaPack. Auto refresh reads a new frame after each completed capture. It stops when you leave Console.</p><button id="designNow" class="border">Open skin designer →</button>';
 if(lastFrame){
 $('designNow').textContent='Compare in Design →';
 $('inspector').insertAdjacentHTML('beforeend','<div class="row"><label for="overlay">Preview over capture</label><input type="checkbox" id="overlay"></div><div class="row"><label for="layer">Skin from</label><select id="layer">'+labels.map(n=>'<option>'+n+'</option>').join('')+'</select></div><p class="hint">This preview blends artwork into grey areas. Switch it off for the unmodified console pixels.</p>');
 $('overlay').checked=overlaid;$('layer').value=layer;
 $('overlay').onchange=e=>{overlaid=e.target.checked;paintConsole()};
 $('layer').onchange=e=>{layer=e.target.value;overlaid=true;$('overlay').checked=true;paintConsole()}
 }
 if(lastFrame){
  const box=document.createElement('section');box.id='pins';
  box.innerHTML='<div class="minihead">Screen collection</div><div class="pinrow"><input id="pinName" maxlength="32" aria-label="Page name" placeholder="Name this screen"><button id="pin">Keep</button></div><div id="pinlist"></div><p class="hint">Keep exact copies of any page while this tab is open. Captures stay separate from shared packs.</p>';
  $('inspector').append(box);
  $('pinName').value=pageName;
  $('pinName').oninput=e=>pageName=e.target.value;
  $('pin').disabled=capturing||pinnedIndex>=0;
  $('pin').onclick=()=>{
   if(pinnedPages.length>=40)return msg('Remove a saved page to make room.');
   const label=$('pinName').value.trim()||'Screen '+(pinnedPages.length+1);
   pinnedPages.push({label,frame:lastFrame,time:frameDate,source:frameSource});pageName='';mirrorUI()
  };
  pinnedPages.forEach(({label,frame,time},i)=>{
   const row=document.createElement('div'),b=document.createElement('button'),del=document.createElement('button'),thumb=canvas(48,64);
   row.className='pinned';b.className=i===pinnedIndex?'chosen':'';
   thumb.getContext('2d').drawImage(frame,0,0,48,64);
   b.append(thumb,document.createTextNode(label));b.title=time;b.disabled=capturing;
   b.onclick=()=>{clearTimeout(refreshTimer);repeatFrame=false;pinnedIndex=i;overlaid=false;paintConsole();mirrorUI()};
   del.textContent='×';del.setAttribute('aria-label','Remove '+label);
   del.onclick=()=>{pinnedPages.splice(i,1);pinnedIndex=-1;mirrorUI();paintConsole()};
   row.append(b,del);$('pinlist').append(row)
  });
  if(pinnedIndex>=0)$('inspector').querySelectorAll('.hint')[1].textContent='Pinned · '+pinnedPages[pinnedIndex].label+' · '+pinnedPages[pinnedIndex].time;
 }
 const add=document.createElement('button');
 add.className='border';add.textContent='Open screen PNG';add.disabled=capturing||repeatFrame;
 add.onclick=()=>pick('image/png',loadReference);$('inspector').append(add);
 $('designNow').onclick=()=>{compareMode=lastFrame?'split':'design';setView('Menu')};
 $('transport').innerHTML='<button id="refresh" class="cta">Capture screen</button><label><input id="repeat" type="checkbox"> Auto refresh</label>';
 $('refresh').disabled=capturing;$('refresh').onclick=captureFrame;
 $('repeat').checked=repeatFrame;$('repeat').onchange=e=>{repeatFrame=e.target.checked;clearTimeout(refreshTimer);if(repeatFrame)captureFrame()};
 $('spec').textContent='240 × 320 · '+(pinnedIndex>=0?'Saved screen':frameSource+' snapshot');
}
function setView(v){
 if(v!=='Menu')compareMode='design';
 clearTimeout(refreshTimer);repeatFrame=false;stopPlay();if(v==='Console'){overlaid=false;pinnedIndex=-1;layer=menu}view=v;
 section=v==='Boot'?'Startup':'Edition';
 $('sections').hidden=false;$('sections').style.display='';
 $('inspector').scrollTop=0;renderUI()
}
