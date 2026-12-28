// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (C) 2026 44JACKK
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {createCanvas,Path2D}=require('@napi-rs/canvas');
const shared=process.argv[2]==='--shared';
const root=shared?'build/shared':'build/skins';
function save(file,data) {
 const output=path.join(root,file);
 fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,data);
}
// APNG keeps a normal PNG first frame for readers without animation support.
// Overlay the exact same four columns as the firmware without changing any SD data.
const {crc32,deflateSync}=require('node:zlib');
const be=v=>{const a=Buffer.alloc(4);a.writeUInt32BE(v);return a};
function chunk(type,...data){
 const c=Buffer.concat([Buffer.from(type),...data]);
 return Buffer.concat([be(c.length-4),c,be(crc32(c))])
}
function exportGallery(sheet,paint){
 const png=sheet.toBuffer('image/png');
 if(png[25]!==6)throw Error('Expected RGBA PNG');
 const frames=128,parts=[png.subarray(0,33),chunk('acTL',be(frames),be(0))];
 let seq=0;
 const control=(w,h,x,y,dispose,blend)=>chunk('fcTL',be(seq++),be(w),be(h),be(x),be(y),Buffer.from([0,1,0,8,dispose,blend]));
 parts.push(control(816,776,0,0,0,0));
 for(let i=33;i<png.length;){
  const end=i+png.readUInt32BE(i)+12;
  if(png.toString('ascii',i+4,i+8)==='IDAT')parts.push(png.subarray(i,end));
  i=end
 }
 const w=573,h=288,c=createCanvas(w,h),g=c.getContext('2d');
 for(let n=1;n<frames;n++){
  g.clearRect(0,0,w,h);
  for(let i=0;i<3;i++){g.save();g.translate(i*272-106,-16);paint(g,n*125);g.restore()}
  const pixels=Buffer.from(g.getImageData(0,0,w,h).data.buffer);
  const raw=Buffer.alloc(h*(4*w+1));
  for(let y=0;y<h;y++)pixels.copy(raw,y*(4*w+1)+1,y*w*4,(y+1)*w*4);
  parts.push(control(w,h,122,32,2,1),chunk('fdAT',be(seq++),deflateSync(raw)))
 }
 parts.push(chunk('IEND'));save('Gallery.png',Buffer.concat(parts))
}
const env={shared,exportGallery,save,atob,TextDecoder,TextEncoder,console,structuredClone,Blob,Path2D,document:{createElement:()=>createCanvas(240,304)}};
vm.createContext(env);
for(const f of ['hacker-art','retro-art','extras-art','motion','art','editions','edition-icons','edition-boot','menu-icons','render','scene','pack','starter-packs'])
 vm.runInContext(fs.readFileSync(f+'.js','utf8'),env,{filename:f});
vm.runInContext(`
const gallery=canvas(816,776),g=gallery.getContext('2d');
g.fillStyle='#0a1017';g.fillRect(0,0,816,776);
for(const [j,s] of starterPacks.entries()){
 S=s;if(shared&&S.subtitle==='PORTAPACK H4M')S.subtitle='PORTAPACK';validate(JSON.parse(project()));
 const n=j+1,place=[1,3,4,5,2,0][j],x=16+place%3*272,y=16+Math.floor(place/3)*388;
 const draw=render(S,'Home',0,'Menu');
 g.drawImage(draw,x,y);g.fillStyle=s.accent;g.fillRect(x,y+337,5,16);
 g.font='bold 17px sans-serif';g.fillStyle='#ffffff';g.fillText(s.name+(place<3?'   /   Rain':''),x+14,y+352);
 for(const [name,data] of Object.entries(slotFiles(n,true)))save(name,data);
 console.log(n,S.name,S.cols,S.motion);
}
if(!shared)exportGallery(gallery,drawDeviceRain);
`,env);
