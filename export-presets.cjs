// SPDX-License-Identifier: GPL-3.0-or-later
// Run from the editor folder with a scratch output directory on the command line.
// Only procedural presets are packaged. Personal wallpaper files never enter this archive.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const {createCanvas,Path2D}=require('@napi-rs/canvas');
const out=process.argv[2];
if(!out)throw Error('Specify a collection output folder.');
function save(name,data){
 const dest=path.join(out,name);
 fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,data)
}
const env={save,TextDecoder,TextEncoder,console,structuredClone,Blob,Path2D,document:{createElement:()=>createCanvas(240,304)}};
vm.createContext(env);
for(let f of ['art','hacker-art','extras-art','retro-art','motion','editions','edition-icons','edition-boot','menu-icons','render','scene','pack'])vm.runInContext(fs.readFileSync(f+'.js','utf8'),env);
vm.runInContext(`
const sheet=canvas(1120,1228),ctx=sheet.getContext('2d');
ctx.fillStyle='#101419';ctx.fillRect(0,0,sheet.width,sheet.height);
ctx.fillStyle='#84ecd2';ctx.font='bold 29px sans-serif';ctx.fillText('MR GLASS',30,51);
ctx.fillStyle='#d6dfe4';ctx.font='17px sans-serif';ctx.fillText('H4M    /    MENU SKINS',870,49);
const showcase=[8,9,10,11,12,13,14,15,16,17,18,19];
for(let i=0;i<themes.length;i++){
 S=preset(i);validate(JSON.parse(project()));
 const dir=slug()+'/',prev=render(S,'Home',0,'Menu');
 save(dir+'01.MGS',slotData());save(dir+'MRGLS.BIN',skinBin());save(dir+'splash.bmp',bmp());save(dir+'Boot.png',render(S,'Home',0,'Boot').toBuffer('image/png'));save(dir+'Skin.mrglass',project());save(dir+'Home.png',prev.toBuffer('image/png'));
 const j=showcase.indexOf(i);if(j<0)continue;
 const x=32+(j%4)*272,y=82+Math.floor(j/4)*380;
 ctx.drawImage(prev,x,y);ctx.fillStyle=S.accent;ctx.fillRect(x,y+340,6,15);ctx.fillStyle='#f8f8fc';ctx.font='bold 17px sans-serif';ctx.fillText(S.name,x+16,y+353)
}
save('Collection.png',sheet.toBuffer('image/png'));
save('README.txt','MR GLASS   /   MENU SKINS\\n\\nOpen a Skin.mrglass file in MR GLASS to edit it. Each Home.png is a design preview. With the MR GLASS app, rename 01.MGS to a free slot 01–06 and copy it to MRGLASS on SD.\\nMRGLS.BIN needs experimental MR GLASS v2 firmware. Stock Mayhem ignores this file.\\nBack up existing files first. Only one MRGLS.BIN goes at the root of the microSD card.\\nThe separate splash.bmp is optional. These files do not flash firmware. Editor-only effects and sounds stay in Skin.mrglass.\\n');
`,env)
