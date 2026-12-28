// Run with Node 22+ and @napi-rs/canvas in the test environment.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const {createCanvas,Path2D}=require('@napi-rs/canvas');
const env={assert,atob,selectorBytes:fs.readFileSync("mrglass.ppmp"),extendedBytes:fs.readFileSync("build/extended.ppmp"),legacyBytes:fs.readFileSync("build/legacy.ppmp"),TextDecoder,TextEncoder,console,structuredClone,Blob,setTimeout:(f,t)=>t===1?queueMicrotask(f):setTimeout(f,t),clearTimeout,Path2D,window:{addEventListener(){}},navigator:{},document:{getElementById:()=>({}),createElement:()=>createCanvas(240,304)},output:(name,data)=>{if(process.argv[2])fs.writeFileSync(process.argv[2]+'/'+name,data)}};
vm.createContext(env);
for(let f of ['hacker-art','retro-art','extras-art','motion','art','editions','edition-icons','edition-boot','menu-icons','render','scene','selector','pack','device','mirror'])vm.runInContext(fs.readFileSync(f+'.js','utf8'),env,{filename:f});
vm.runInContext(`(async()=>{
for(let i=0;i<themes.length;i++){
 S=preset(i);S.cols=i%2?2:3;validate(JSON.parse(project()));
 for(let m of labels)render(S,m,S.order[m].length-1);
 const a=skinBin(),v=new DataView(a.buffer);
 assert.equal(v.getUint32(40,true),a.length);
 let offset=2048;
 for(let j=0;j<a[11];j++){let k=64+32*j;assert.equal(v.getUint32(k+4,true),offset);offset+=4*a[k+1]*a[k+2]}
 assert.equal(v.getUint32(44,true),0);assert.equal(a.length,offset);assert.equal(v.getUint16(14,true),0);
 const glyphs=labels.flatMap(m=>menus[m].map(k=>icons[defaultSymbol(m,k)]));
 assert.equal(glyphs.length,a[11]);assert.equal(new Set(glyphs).size,a[11]);assert(glyphs.every(Boolean));
 for(let j=0;j<a[11];j++)assert.equal(a[67+32*j],0);
 assert.equal(bmp().length,218934);
}
S=preset();const original=skinBin();const local=preset(10);
 S.perMenu.Settings=Object.fromEntries(styleKeys.map(k=>[k,local[k]]));validate(JSON.parse(project()));
 const switched=skinBin();assert(!equal(original,switched));assert(equal(original.slice(0,4096),switched.slice(0,4096)));
 assert.equal(screenStyle(S,'Settings').theme,10);assert.equal(screenStyle(S,'Receive').theme,0);
 S.perMenu.Settings.zoom=-1;assert.throws(()=>validate(JSON.parse(project())));
 S=preset();const legacy=JSON.parse(project());delete legacy.perMenu;delete legacy.motion;delete legacy.source;validate(legacy);
 const full=decodeFrame(Array(320).fill('ff0011'.repeat(240)).join(String.fromCharCode(10)));
 assert.equal(full.getContext('2d').getImageData(0,0,1,1).data[2],17);assert.throws(()=>decodeFrame('bad'));
 const screen=canvas(240,320).getContext('2d');
 lastFrame=full;
 const same=(a,b)=>assert.deepEqual(a.getImageData(0,0,240,320).data,b.getImageData(0,0,240,320).data);
 compareMode='original';drawReference(screen);same(screen,full.getContext('2d'));
 compareMode='split';divider=240;drawReference(screen);same(screen,full.getContext('2d'));
 divider=120;screen.clearRect(0,0,240,320);drawReference(screen);
 assert.equal(screen.getImageData(10,30,1,1).data[2],17);assert.equal(screen.getImageData(190,30,1,1).data[3],0);
 const pin=canvas(240,320),pinCtx=pin.getContext('2d');
 pinCtx.fillStyle='#606060';pinCtx.fillRect(0,0,240,320);
 pinnedPages.push({frame:pin});pinnedIndex=0;compareMode='original';drawReference(screen);same(screen,pinCtx);
 compareMode='overlay';drawReference(screen);
 assert.notDeepEqual(screen.getImageData(0,0,240,320).data,pinCtx.getImageData(0,0,240,320).data);
 assert.equal(screen.getImageData(0,0,1,1).data[0],96);assert.equal(screen.getImageData(0,319,1,1).data[0],96);
 lastFrame=null;pinnedIndex=-1;compareMode='design';
 assert.equal(hardwareText('PORTAPACK H4M',8),'PORTAPAC');
 assert.equal(hardwareText('H4M ★',15),'H4M ?');
 const migrated=JSON.parse(project());
 migrated.order.Home=['Receive','Looking Glass','Capture','Recon','Utilities','Settings','Games','Transceiver','Transmit','Replay','HackRF'];
 validate(migrated);assert.equal(migrated.order.Home.length,12);assert.equal(migrated.order.Home[6],'Remote');
 assert.equal(migrated.order.Home[1],'Transmit');assert.equal(defaults['Looking Glass'],'scope');
 const custom=JSON.parse(project());custom.order.Home=custom.order.Home.filter(x=>x!=='Remote').reverse();
 validate(custom);assert.equal(custom.order.Home[0],'HackRF');
 for(const f of ['comic','arcade','matrix','luxe','shinobi']){
  const g=canvas(24,24).getContext('2d');
  for(const item of menus.Home){
   g.clearRect(0,0,24,24);
   assert(editionIcon(g,f,defaults[item],12,12,24,'#ffffee','#00ffee',false));
   assert(g.getImageData(0,0,24,24).data.some(x=>x>0));
  }
 }
 for(const f of editionFamilies){
  S=preset(8);S.family=f;S.iconSet=f==='cosmic'?'luxe':f;
  for(const motion of ['Float','Slide','Pulse']){
    S.tileMotion=motion;validate(JSON.parse(project()));
    const preview=render(S,'Home',0,'Menu',{x:80,y:80,time:580,pulse:1});
    assert.equal(preview.height,320)
  }
 }
 S=preset(9);const base=JSON.parse(project());
 for(const key of ['tileMotion','iconScale','labelOffset','sideWidth','labelCase','family','panel','trim','layout','cue','iconSet'])delete base[key];
 assert.equal(validate(base).family,'classic');
 const bad=preset();bad.order.Home[1]='extra';assert.throws(()=>validate(bad));
let splashData=bmp(),menuData=skinBin();
output("01.MGS",slotData());
output("extended.zip",new Uint8Array(await bundle(1,true).arrayBuffer()));
const six=slotFiles(6);
output("06.MGS",six[slotName(6)]);output("06.MGU",six[sceneName(6)]);
const direct=new Uint8Array(await activeBundle().arrayBuffer());
const directory=new TextDecoder('latin1').decode(direct);
for(const file of ['MRGLASS/00.MGU','MRGLS.BIN','splash.bmp'])assert(directory.includes(file));
for(const file of ['.ppfw.tar','APPS/mrglass.ppmp','skin.mrglass'])assert(!directory.includes(file));
output("active.zip",direct);
const v1=deviceIdentity('Mayhem Version:    MRGLS.V1.BETA\\r\\nMR GLASS:    3\\r\\n');
assert(v1.full&&v1.scenes&&v1.label==='MR GLASS (BETA V2) · H4M / Pro R1');
const proInfo='Mayhem Version:   MRGLS.V1.BETA\\r\\nHackRF Board Rev: HackRF Pro R1\\r\\nDevice: HackRF Pro\\r\\nFlash Runtime:    4MB\\r\\nFlash Current: 3MB\\r\\n';
const oneInfo='Mayhem Version: MRGLS.H2.B1\\r\\nHackRF Board Rev: HackRF R9\\r\\nDevice: HackRF One\\r\\nFlash Runtime: 1MB\\r\\nFlash Current: 1MB\\r\\nMR GLASS: 3\\r\\n';
assert.equal(checkBoard(proInfo),'pro');
assert.equal(checkBoard(oneInfo),'h2');
assert(deviceIdentity(oneInfo).label.includes('One R9'));
for(const bad of ['R9','HackRF One','1MB','H2.B1','Current'])assert.throws(()=>checkBoard(oneInfo.replace(bad,'other')));
assert.throws(()=>checkBoard(oneInfo+proInfo));
assert.throws(()=>checkBoard(oneInfo.replace('MRGLS.H2.B1','MRGLS.V1.BETA')));
targetModel='h2';
assert(!targetMenus().includes('Pro Debug'));
assert(!visibleNames(S,'Debug').includes('Pro Debug'));
assert(!visibleNames(S,'Settings').includes('Battery'));
assert(!visibleNames(S,'Peripherals').includes('FPGA'));
for(const key of ['MAX2839','Si5351A']){
 assert(visibleNames(S,'Peripherals').includes(key));
 assert(needsNativeTile(S,'Peripherals',key,1,12));
}
let referenceCount=0;
for(const m of targetMenus()){
 const names=visibleNames(S,m);
 if(m!=='Home'){
  referenceCount+=names.length;
  assert.deepEqual(names,h2Reference[m]);
 }
 for(let i=0;i<names.length;i+=tiles(S,m))render(S,m,i,'Menu');
 render(S,m,names.length-1,'Menu');
}
assert.equal(referenceCount,173);
assert.equal(visibleNames(S,'Utilities').at(-1),'MR.GLASS');
assert.equal(visibleNames(S,'Receive')[13],'AIS Boats');
const flipped=structuredClone(S);
flipped.order.Receive.reverse();
const reordered=visibleNames(flipped,'Receive');
assert.equal(reordered[0],'Weather');
assert.equal(reordered[13],'AIS Boats');
assert.equal(new Set(reordered).size,56);
console.log('H2 menu preview passed all eight reference lists, scrolling and reordered core entries.');
targetModel='pro';
checkBoard(proInfo);
for(const bad of ['Pro R1','4MB','V1.BETA'])assert.throws(()=>checkBoard(proInfo.replace(bad,'other')));
assert(!deviceIdentity('Mayhem Version: v3.0.0').full);
assert(!deviceIdentity('Mayhem Version: v3.0.0\\nMR GLASS: 30').full);
assert.throws(()=>deviceIdentity('MR GLASS: 3'));
output('kit.zip',new Uint8Array(await bundle().arrayBuffer()));output('splash.bmp',splashData);output('MRGLS.BIN',menuData);
output('Solar-Drift.mrglass',project());
// Exercise the browser-facing connection path with a stub port and the real serial parser.
// Chrome's native picker and permission dialog still need a manual check.
{
 let rx=[],opened=false,released=0,closed=false;
 const tx=[];let infoReply=proInfo+'MR GLASS:    3\\r\\n';
 const mock={
  async open(opts){assert.equal(opts.baudRate,115200);opened=true},
  writable:{getWriter:()=>({write:async data=>{
    const cmd=decoder.decode(data).trim();
    tx.push(cmd);
    const answers={'':'',info:infoReply,help:'mkdir frb fwb fseek ftruncate filesize fclose fopen unlink\\r\\n'};
    assert(Object.hasOwn(answers,cmd));
    rx.push(bytes(cmd+'\\r\\n'+answers[cmd]+'ch> '));
  },releaseLock:()=>released++})},
  readable:{getReader:()=>({read:async()=>({value:rx.shift(),done:false}),cancel:async()=>{},releaseLock:()=>released++})},
  async close(){closed=true}
 };
 navigator.serial={requestPort:async opts=>{assert.deepEqual(opts.filters,[{usbVendorId:0x1d50,usbProductId:0x6018}]);return mock}};
 const usb=new SerialCard();
 await usb.connect();assert(opened&&usb.scenes&&usb.label==='MR GLASS (BETA V2) · H4M / Pro R1');
 assert.deepEqual(tx,['','info','help']);
 await usb.close();assert(closed&&released===2&&usb.model==='pro');
 infoReply=oneInfo;closed=false;
 const one=new SerialCard();await one.connect();
 assert.equal(one.model,'h2');assert(one.scenes&&one.full);
 await one.close();assert(closed&&released===4);
 infoReply=oneInfo.replace('HackRF R9','HackRF R10');
 const wrong=new SerialCard();
 await assert.rejects(()=>wrong.connect(),/Board and firmware/);await wrong.close();
 assert.deepEqual(tx.slice(-2),['','info']);
 navigator.serial.requestPort=async()=>{throw Object.assign(Error('No port selected'),{name:'NotFoundError'})};
 const none=new SerialCard();
 await assert.rejects(()=>none.connect(),/No port selected/);await none.close();
 assert.deepEqual(tx,['','info','help','','info','help','','info']);
 console.log('Web Serial stub passed selection, handshake, capability detection, cancellation and port release.');
}
let serial=new SerialCard(),store={},name='',pos=0,pending=0,replies=new Uint8Array();
const answer=(...chunks)=>{let a=[replies,...chunks.map(s=>typeof s==='string'?bytes(s):s)],b=new Uint8Array(a.reduce((n,v)=>n+v.length,0));let i=0;for(let v of a){b.set(v,i);i+=v.length}replies=b};
serial.buf=new Uint8Array();serial.reader={read:async()=>{assert(replies.length);let value=replies.slice(0,877);replies=replies.slice(877);return {value}}};
serial.writer={write:async data=>{
 if(pending){assert(data.length<=64 && data.length<=pending);let a=new Uint8Array(Math.max(store[name].length,pos+pending));a.set(store[name]);a.set(data,pos);pos+=data.length;store[name]=a;pending-=data.length;if(!pending)answer('ok\\r\\nch> ');return}
 let line=decoder.decode(data).trim(),[cmd,arg]=line.split(' ');answer(line+'\\r\\n');
 if(cmd==='filesize'&&!store[arg]){answer('Error calling delete_file: 4 Missing\\r\\nch> ');return}
 switch(cmd){
 case 'filesize':answer(store[arg].length+'\\r\\n');break;
 case 'fopen':name=arg;store[name]??=new Uint8Array();pos=store[name].length;break;
 case 'fseek':pos=+arg;break;
 case 'fwb':pending=+arg;answer('send '+arg+' bytes\\r\\n');return;
 case 'frb':answer(store[name].slice(pos,pos+(+arg)),'\\r\\n');pos+=+arg;break;
 case 'ftruncate':store[name]=store[name].slice(0,pos);break;
 case 'unlink':delete store[arg];break;
 case 'mkdir':break;
 case 'fclose':name='';break;
 default:throw Error(cmd)
 }
 answer('ok\\r\\nch> ')
}};
const activeSlot=slotFiles(2,true)[slotName(2)].slice(15424,-218934);
 const sampleCard={read:async()=>activeSlot};
 await assert.rejects(()=>checkSlot(sampleCard,{[sceneName(2)]:true}),/active menu/);
 await checkSlot(sampleCard,{[sceneName(1)]:true});
 const image=selectorImage(),pkg=slotData();
assert(equal(selectorImage(true),extendedBytes));assert(equal(image,extendedBytes));assert(equal(selectorImage(false),legacyBytes));assert(!equal(image,legacyBytes));assert(equal(image,selectorBytes));assert(image.length<65536);assert.equal(image.length%4,0);
const imageView=new DataView(image.buffer);
assert.equal(imageView.getUint32(0,true),4);assert.equal(imageView.getUint32(56,true),0);
for(let i=60;i<96;i+=4){
 const off=imageView.getUint32(i,true)-0xadb10000;
 assert(off>95&&off<image.length&&off%2===1)
}
assert.equal(pkg.length,1403766);assert(equal(pkg.slice(15424,-218934),menuData));assert(equal(pkg.slice(-218934),splashData));
assert.throws(()=>slotName(0));assert.throws(()=>slotName(7));assert.throws(()=>validPath('APPS/foo.ppmp'));
assert.throws(()=>validPath('MRGLASS/../01.MGS'));assert.throws(()=>validPath('MRGLASS/01.MGS'+String.fromCharCode(13)));
const files={[slotName(3)]:pkg,[appFile]:image};let before;
await transfer(serial,files,async b=>before=b);
assert(equal(store['/'+appFile],image));assert(equal(store['/'+slotName(3)],pkg));
await assert.rejects(()=>transfer(serial,{[appFile]:bytes('untrusted')}),/built-in/);
await transfer(serial,{[appFile]:selectorImage(false)});
assert(equal(store['/'+appFile],legacyBytes));
await transfer(serial,{[appFile]:image});
assert(equal(store['/'+appFile],image));
await transfer(serial,before.old);
assert(!store['/'+slotName(3)]&&!store['/'+appFile]);
const folder=new FolderCard();
const folders=new Map();
folder.dir={getDirectoryHandle:async(n,{create})=>{
 if(!folders.has(n)&&!create)throw {name:'NotFoundError'};
 if(!folders.has(n)){
  const data=new Map();
  folders.set(n,{removeEntry:async k=>data.delete(k),getFileHandle:async(k,options)=>{
   if(!data.has(k)&&!options?.create)throw {name:'NotFoundError'};
   return {getFile:async()=>new Blob([data.get(k)]),createWritable:async()=>({write:async a=>data.set(k,a),close:async()=>{}})}
  }})
 }
 return folders.get(n)
}};
await transfer(folder,files,async b=>before=b);
assert(equal(await folder.read(appFile),image));
assert(equal(await folder.read(slotName(3)),pkg));
await transfer(folder,before.old);assert.equal(await folder.read(slotName(3)),null);
let old=bytes('ch> Existing splash'),record;
store['/'+splash]=old;
await transfer(serial,{[pack]:menuData,[splash]:splashData},async b=>record=b);
assert(equal(store['/'+pack],menuData));assert(equal(store['/'+splash],splashData));
await transfer(serial,record.old);assert(equal(store['/'+splash],old));assert(!store['/'+pack]);
let corrupt=true;
const faulty={read:p=>serial.read(p),put:async(p,a)=>{await serial.put(p,a);if(corrupt){store['/'+p][0]^=1;corrupt=false}}};
await assert.rejects(()=>transfer(faulty,{[splash]:splashData}),/Previous files restored/);
assert(equal(store['/'+splash],old));
console.log(themes.length+' themes, 6 menus, 2 grid densities, 57 unique icons, native screen comparison, BMP, import, binary offsets, mock USB + mounted SD + app slots, restore and failed write rollback passed.');
})()`,env).catch(e=>{console.error(e);process.exitCode=1});
