// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (C) 2026 44JACKK
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {createCanvas,Path2D}=require('@napi-rs/canvas');
const root='build/skins';
function save(file,data) {
 const output=path.join(root,file);
 fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,data);
}
const env={save,atob,TextDecoder,TextEncoder,console,structuredClone,Blob,Path2D,document:{createElement:()=>createCanvas(240,304)}};
vm.createContext(env);
for(const f of ['hacker-art','retro-art','extras-art','motion','art','editions','edition-icons','edition-boot','menu-icons','render','scene','pack','starter-packs'])
 vm.runInContext(fs.readFileSync(f+'.js','utf8'),env,{filename:f});
vm.runInContext(`
const gallery=canvas(816,776),g=gallery.getContext('2d');
g.fillStyle='#0a1017';g.fillRect(0,0,816,776);
for(const [j,s] of starterPacks.entries()){
 S=s;validate(JSON.parse(project()));
 const n=j+1,x=16+j%3*272,y=16+Math.floor(j/3)*388;
 const draw=render(S,'Home',0,'Menu');
 g.drawImage(draw,x,y);g.fillStyle=s.accent;g.fillRect(x,y+337,5,16);
 g.font='bold 17px sans-serif';g.fillStyle='#ffffff';g.fillText(s.name,x+14,y+352);
 for(const [name,data] of Object.entries(slotFiles(n,true)))save(name,data);
 console.log(n,S.name,S.cols,S.motion);
}
save('Gallery.png',gallery.toBuffer('image/png'));
`,env);
