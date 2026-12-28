// SPDX-License-Identifier: GPL-3.0-or-later
// Only the selector, six slots, matching menu layers and active files can be changed. Project data never supplies shell commands.
const splash='splash.bmp',pack='MRGLS.BIN',limit=3*1024*1024;
function validPath(p){if(![splash,pack,appFile,...[1,2,3,4,5,6].map(slotName),...[0,1,2,3,4,5,6].map(sceneName)].includes(p))throw Error('Unexpected SD path')}
function ensure(ok,reason='Unexpected reply from Mayhem'){if(!ok)throw Error(reason)}
function equal(a,b){return a===b||!!(a&&b&&a.length===b.length&&a.every((v,i)=>v===b[i]))}
const decoder=new TextDecoder('latin1');
const hasSelector=()=>typeof selectorImage==='function';
const knownSelector=a=>hasSelector()&&(equal(a,selectorImage(false))||equal(a,selectorImage(true)));
function deviceIdentity(info){
 const version=info.match(/^Mayhem Version:[ \t]*([^\r\n]+)/m)?.[1].trim().slice(0,60);
 ensure(version,'Mayhem did not report a version. Return to Home and reconnect.');
 const support=info.match(/^MR GLASS:[ \t]*([23])[ \t]*\r?$/m)?.[1];
 const scenes=support==='3';
 return {label:scenes&&version==='MRGLS.H2.B1'?'MR GLASS (BETA V2) · H2 / One R9':scenes&&version==='MRGLS.V1.BETA'?'MR GLASS (BETA V2) · H4M / Pro R1':(support?'':'Mayhem ')+version,full:!!support,scenes}
}
function checkBoard(info){
 function value(field){
  const matches=info.split(/\r?\n/).filter(line=>line.startsWith(field+':'));
  return matches.length===1?matches[0].slice(field.length+1).trim():'';
 }
 const version=value('Mayhem Version'),board=value('HackRF Board Rev'),device=value('Device');
 const runtime=value('Flash Runtime'),current=value('Flash Current');
 if(version==='MRGLS.V1.BETA'&&board==='HackRF Pro R1'&&device==='HackRF Pro'&&runtime==='4MB'&&current==='3MB')return 'pro';
 if(version==='MRGLS.H2.B1'&&/^(HackRF )?R9$/.test(board)&&device==='HackRF One'&&runtime==='1MB'&&current==='1MB')return 'h2';
 throw Error('Board and firmware do not match a supported MR GLASS build. Check the flash guide for your radio. No files were written.');
}
class SerialCard{
 async connect(){
 this.port=await navigator.serial.requestPort({filters:[{usbVendorId:0x1d50,usbProductId:0x6018}]});
 progress('Reading your PortaPack model and firmware version…');
 await this.port.open({baudRate:115200,bufferSize:65536});
 this.writer=this.port.writable.getWriter();this.reader=this.port.readable.getReader();
 this.buf=new Uint8Array();await this.writer.write(bytes('\r'));await this.until('ch> ');
 const info=await this.command('info');
 Object.assign(this,deviceIdentity(info));
 if(this.scenes)this.model=checkBoard(info);
 const help=await this.command('help');
 ensure(['mkdir','frb','fwb','fseek','ftruncate','filesize','fclose','fopen','unlink'].every(k=>help.split(/\s+/).includes(k)),'This firmware lacks file commands. Use the SD card option.');
 }
 async close(){
 if(this.reader){try{await this.reader.cancel()}catch{}this.reader.releaseLock();this.reader=null}
 if(this.writer){this.writer.releaseLock();this.writer=null}
 if(this.port?.readable)await this.port.close()
 }
 async more(){
 let timeout;
 try{
 const r=await Promise.race([this.reader.read(),new Promise((_,bad)=>timeout=setTimeout(()=>bad(Error('USB timeout. Reconnect before retrying.')),8000))]);
 ensure(!r.done,'USB disconnected');let a=new Uint8Array(this.buf.length+r.value.length);a.set(this.buf);a.set(r.value,this.buf.length);this.buf=a
 }catch(e){this.failed=true;throw e}finally{clearTimeout(timeout)}
 }
 take(n){const v=this.buf.slice(0,n);this.buf=this.buf.slice(n);return v}
 async until(end){
 for(;;){let pos=decoder.decode(this.buf).indexOf(end);
 if(pos>=0)return decoder.decode(this.take(pos+end.length)).slice(0,pos);
 ensure(this.buf.length<65536,'USB response too large');await this.more()}
 }
 async echo(cmd){ensure(!this.failed,'Reconnect the PortaPack.');await this.writer.write(bytes(cmd+'\r'));await this.until(cmd+'\r\n')}
 async command(cmd){await this.echo(cmd);return (await this.until('ch> ')).trim()}
 async ok(cmd){ensure(await this.command(cmd)==='ok','Mayhem could not complete '+cmd.split(' ')[0]+'. Check the card and cable.')}
 async withFile(p,fn){
 validPath(p);await this.ok('fopen /'+p);
 try{await this.ok('fseek 0');return await fn()}finally{if(!this.failed)await this.ok('fclose')}
 }
 async read(p){
 validPath(p);let reply=await this.command('filesize /'+p);
 if(/Error calling delete_file: [45]\b/.test(reply))return null;
 ensure(/^\d+\s+ok$/.test(reply),'Cannot read the SD directory. Check the card.');
 let n=parseInt(reply,10);ensure(n<=limit,'Existing file exceeds the backup limit.');
 let a=new Uint8Array(n);
 return this.withFile(p,async()=>{
 for(let j=0;j<n;j+=4096){
 let count=Math.min(n-j,4096);await this.echo('frb '+count);while(this.buf.length<count)await this.more();a.set(this.take(count),j);
 ensure((await this.until('ch> ')).trim()==='ok')
 }return a})
 }
 async put(p,a){
 validPath(p);
 if(a===null){if(await this.read(p)!==null)await this.ok('unlink /'+p);return}
 if(p.includes('/')){
  const reply=await this.command('mkdir /'+p.split('/')[0]);
  ensure(reply==='ok'||reply==='directory already exists.','Cannot create the MR GLASS directories.')
 }
 // The v4 loader ignores versions above 4. Keep the app disabled until read-back.
 const app=p===appFile;
 const version=app?a.slice(0,4):null;
 if(app){ensure(knownSelector(a),'Use the bundled selector only.');a=a.slice();a.fill(255,0,4)}
 await this.withFile(p,async()=>{
 for(let j=0;j<a.length;j+=512){let chunk=a.slice(j,j+512);
 await this.echo('fwb '+chunk.length);const ready=(await this.until('\r\n')).trim();ensure(ready==='send '+chunk.length+' bytes');
 // Pace writes to the PortaPack’s 64-byte USB endpoint.
 for(let k=0;k<chunk.length;k+=64){
  await this.writer.write(chunk.subarray(k,k+64));
  if(k+64<chunk.length)await new Promise(done=>setTimeout(done,1))
 }
 ensure((await this.until('ch> ')).trim()==='ok','SD card write failed');
 progress('Uploading '+p+' · '+Math.round((j+chunk.length)/a.length*100)+'%')}
 await this.ok('ftruncate')
 })
 if(app){
  ensure(equal(await this.read(p),a),'Incomplete app upload. Remove APPS/mrglass.ppmp and retry.')
  await this.withFile(p,async()=>{
   await this.echo('fwb 4');ensure((await this.until('\r\n')).trim()==='send 4 bytes');
   await this.writer.write(version);ensure((await this.until('ch> ')).trim()==='ok')
  })
 }
 }}
class FolderCard{
 async connect(){
 this.dir=await window.showDirectoryPicker({mode:'readwrite'});
 let found=false;for await(let x of this.dir.values())if(x.kind==='directory'&&['SPLASH','SETTINGS','APPS','FIRMWARE'].includes(x.name.toUpperCase()))found=true;
 ensure(found,'Choose the root of the Mayhem SD card. No standard folders detected.');
 this.label='SD · '+this.dir.name;this.folder=true;this.full=false
 }
 async location(p,create=false){
  validPath(p);
  const parts=p.split('/');
  return parts.length===1?[this.dir,p]:[await this.dir.getDirectoryHandle(parts[0],{create}),parts[1]]
 }
 async read(p){try{const [dir,name]=await this.location(p);let f=await (await dir.getFileHandle(name)).getFile();ensure(f.size<=limit,'Existing file exceeds the backup limit.');return new Uint8Array(await f.arrayBuffer())}catch(e){if(e.name==='NotFoundError')return null;throw e}}
 async put(p,a){validPath(p);if(a===null){if(await this.read(p)!==null){const [dir,name]=await this.location(p);await dir.removeEntry(name)}return}
 const [dir,name]=await this.location(p,true);
 let f=await dir.getFileHandle(name,{create:true}),stream=await f.createWritable();try{await stream.write(a);await stream.close()}catch(e){try{await stream.abort()}catch{}throw e}}
 async close(){this.dir=null}
}
let card=null,busy=false;
function progress(t){if($('progress'))$('progress').textContent=t}
function backupRecord(data){
 return new Promise((resolve,reject)=>{
 let request=indexedDB.open('MR-Glass-backups',1);
 request.onupgradeneeded=()=>request.result.createObjectStore('files');
 request.onerror=()=>reject(request.error);
 request.onsuccess=()=>{
 let db=request.result,tx=db.transaction('files',data?'readwrite':'readonly'),store=tx.objectStore('files'),op=data?store.put(data,'latest'):store.get('latest');
 tx.oncomplete=()=>{db.close();resolve(op.result)};tx.onabort=()=>{db.close();reject(tx.error)}
 }})
}
async function verifiedPut(c,p,a){
 await c.put(p,a);progress('Verifying '+p);
 ensure(equal(await c.read(p),a),'Read-back failed for '+p)
}
async function transfer(c,changes,save){
 let old={},changed=[];
 changes={...changes};
 for(let p of Object.keys(changes)){
  validPath(p);progress('Reading '+p);old[p]=await c.read(p);
  if(p===appFile){
   ensure(changes[p]===null||knownSelector(changes[p]),'Only the built-in selector can be installed.');
   ensure(old[p]===null||knownSelector(old[p]),'A different or incomplete selector is on this card. Back it up and move it off the card first.');
  }
  if(equal(old[p],changes[p])){delete old[p];delete changes[p]}
 }
 if(!Object.keys(changes).length)return;
 if(save)await save({label:c.label,time:Date.now(),old,installed:changes});
 try{for(let [p,a] of Object.entries(changes)){changed.push(p);await verifiedPut(c,p,a)}}
 catch(e){
 let ok=true;for(let p of changed.reverse()){try{await verifiedPut(c,p,old[p])}catch{ok=false}}
 throw Error(e.message+(ok?' Previous files restored.':' Restore incomplete. Reconnect and check the saved backup.'))
 }}
function describe(){
 $('target').disabled=!!card?.model;
 $('apply').textContent=card?'Device options':'Send skin';
 $('connect').textContent=card?'Connected':'Connect USB';$('state').textContent=card?card.label+' · '+(card.full?'Menu support':card.folder?'Mounted card':'Splash support'):'Beta V2 · H4M Pro or H2 One'
}
function failure(e){modal('Connection or file error','<p>'+esc(e.message)+'</p><p>Check the cable and card, and close any other serial tab. An interrupted transfer may require a restart before reconnecting.</p>')}
async function disconnect(){if(busy)return;let c=card;card=null;describe();try{await c?.close()}catch{}}
function lock(t){busy=true;modal(t,'<progress></progress><p id="progress">Please keep the device connected.</p>');$('dialog').querySelector('form').hidden=true}
function unlock(){busy=false;$('dialog').querySelector('form').hidden=false}
$('dialog').oncancel=e=>{if(busy)e.preventDefault()};
async function link(c){
 const usb=c instanceof SerialCard;
 lock(usb?'Choose your PortaPack':'Choose the microSD card');
 progress(usb?'Select the Mayhem serial port in the browser prompt, then choose Connect.':'Select the top folder on the card and allow access.');
 try{await c.connect();if(c.model)selectTarget(c.model);card=c;describe();unlock();review()}
 catch(e){
  try{await c.close()}catch{}
  unlock();
  if(e.name==='NotFoundError'&&usb&&!c.port){
   modal('No port selected','<p>No files changed. Select the PortaPack Mayhem serial port when your browser asks. If no port appears, check your USB data cable, return to Home and disconnect Mayhem Hub. Try desktop Chrome or Edge if the prompt does not appear.</p><button id="retryPort" class="cta">Choose port again</button><button id="sendOptions">Other ways to send a skin</button>');
   $('retryPort').onclick=()=>link(new SerialCard());
   $('sendOptions').onclick=connect
  }else if(e.name==='AbortError')connect();
  else failure(e)
 }
}
function connect(){
 if(capturing)return msg('A console capture is still in progress.');
 repeatFrame=false;clearTimeout(refreshTimer);
 if(card)return review();
 modal('Send a skin',
  '<p>Return to Home and disconnect Mayhem Hub first. Check Home for <strong>MRGLS.V1.BETA</strong> on H4M Pro or <strong>MRGLS.H2.B1</strong> on H2 One. USB detects your radio automatically.</p>'+
  '<button class="cta" id="serial">Connect via USB</button>'+
  (navigator.serial?'<p>Choose the PortaPack Mayhem serial port in the browser prompt. You can review the connection before writing any files.</p>':'<p>USB is unavailable in this browser. Open index.html in desktop Chrome or Edge.</p>')+
  '<button id="folder">Choose microSD folder</button>'+
  '<p>With a card reader, choose the top folder of the microSD card. You can also use Export → Download active skin.</p>'+
  '<button id="setupDevice">Flash guide and return to stock</button>'+
  '<details><summary>More options</summary><button id="localView">Read display in Console</button><button id="last">Last transfer backup</button></details>');
 $('setupDevice').onclick=firmwareGuide;
 $('localView').hidden=location.origin!=='http://127.0.0.1:8462';
 $('localView').onclick=()=>{$('dialog').close();setView('Console');captureFrame()};
 $('serial').disabled=!navigator.serial;$('serial').onclick=()=>link(new SerialCard());
 $('folder').disabled=!window.showDirectoryPicker;$('folder').onclick=()=>link(new FolderCard());
 $('last').onclick=showBackup
}
function review(){
 const menus=card.full||card.folder;
 const library=card.scenes||card.folder;
 modal('Send '+(S.name.trim()||'skin'),
  '<p class="buildName">'+esc(card.label)+'</p>'+
  (card.folder?'<p>Studio cannot check the board from a card reader. Use your backed-up MR GLASS card.</p>':'')+
  (card.full&&!card.scenes?'<p>Older MR GLASS build. Some menu tiles will retain their original style.</p>':'')+
  (menus?'<p>'+(card.folder?'':'Return to Home. ')+'Apply replaces the current menu and boot image. Restart the device to see your design.</p>':
   '<p>Stock Mayhem shows the boot image only. Install MR GLASS firmware for menu skins.</p><button id="setupDevice">Open flash guide</button>')+
  '<button class="cta" id="commit">'+(menus?'Apply skin':'Apply boot image only')+'</button>'+
  (library?'<details><summary>Save to a switcher slot instead</summary>'+slotPicker()+
   '<p>This replaces the chosen slot. Select an inactive slot, then open Utilities → MR.GLASS to use it later.</p>'+
   (hasSelector()?'<label class="slot"><input type="checkbox" id="appCopy" checked> Include the MR.GLASS companion app</label><p>Native apps share firmware privileges. Install only trusted builds.</p>':'<p>Requires the installed MR.GLASS companion app.</p>')+
   '<button id="storeSlot">Save selected slot</button></details>':'')+
  '<p class="hint">Studio keeps one transfer backup in this browser.</p>'+
  '<div class="dialogActions"><button id="last">Backup</button><button id="showConsole">Console</button><button id="unlink">Disconnect</button></div>');
 if($('setupDevice'))$('setupDevice').onclick=firmwareGuide;
 $('commit').onclick=()=>runTransfer(activeFiles(menus,library),false);
 if(library)$('storeSlot').onclick=()=>{
  const changes=slotFiles(+$('slot').value,true);
  if($('appCopy')?.checked)changes[appFile]=selectorImage(true);
  runTransfer(changes,false)
 };
 $('showConsole').hidden=!!card.folder;
 $('showConsole').onclick=()=>{$('dialog').close();setView('Console');captureFrame()};
 $('last').onclick=showBackup;$('unlink').onclick=async()=>{await disconnect();$('dialog').close()}
}
async function checkSlot(c,changes){
 const active=await c.read(pack);
 if(!active||active.length<2048||decoder.decode(active.slice(2016,2020))!=='MGU1')return;
 const n=active[2020];
 if(n>0&&n<=6&&changes[sceneName(n)])
  throw Error('Slot 0'+n+' supplies the active menu. Choose a different slot or apply a skin first.');
}
async function runTransfer(changes,restore){
 const library=Object.keys(changes).some(p=>/0[1-6]\.MGU$/.test(p));
 lock(restore?'Restoring':library?'Saving slot':'Applying skin');
 try{
  if(!restore&&library)await checkSlot(card,changes);
  if(!restore&&library&&!changes[appFile]){
   const installed=await card.read(appFile);
   ensure(installed&&(hasSelector()?equal(installed,selectorImage(true)):true),'Select “Include the MR.GLASS companion app” to install the matching switcher with this slot.')
  }
  await transfer(card,changes,restore?null:backupRecord);
  const next=restore?'Restart to reload the restored files.':library?'Open Utilities → MR.GLASS, choose your slot, then Preview and Apply.':'Restart the PortaPack to load the files. To show the boot image, enable it in Settings → Splash settings.';
  modal(restore?'Backup restored':'Transfer verified','<p>Studio read back every changed file. '+(card.folder?'Safely eject the card. ':'')+next+'</p><button class="cta" id="done">Done</button>');
  $('done').onclick=()=>$('dialog').close()
 }catch(e){failure(e)}finally{unlock();if(card?.failed)await disconnect()}
}
async function showBackup(){
 try{let b=await backupRecord();if(!b)return modal('Backups','<p>No backup stored in this browser yet.</p>');
 modal('Last local backup','<p>'+esc(b.label)+' · '+new Date(b.time).toLocaleString()+'</p><p>'+Object.keys(b.old).map(k=>esc(k)+(b.old[k]?' · restore previous copy':' · remove added file')).join('<br>')+'</p><button id="grab">Download backup ZIP</button>'+(card?'<p>Confirm this is the same card. Restore replaces the listed files, including changes made since the upload.</p><button id="restore" class="cta">Restore these files</button>':'<p>Connect the original card to restore.</p>'));
 $('grab').onclick=()=>download('MR-Glass-backup.zip',zip({...Object.fromEntries(Object.entries(b.old).filter(([k,v])=>v!==null)),'restore.txt':bytes('Files originally absent: '+Object.keys(b.old).filter(k=>!b.old[k]).join(', '))}),'application/zip');
 if(card&&b.old[pack]&&!card.full&&!card.folder)$('restore').disabled=true;
 if(card)$('restore').onclick=()=>runTransfer(b.old,true)
 }catch(e){failure(e)}
}
$('apply').onclick=$('connect').onclick=connect;
navigator.serial?.addEventListener('disconnect',e=>{if(card&&e.target===card.port){card.failed=true;if(!busy)disconnect()}});
window.addEventListener('beforeunload',e=>{if(busy){e.preventDefault();e.returnValue=''}})
