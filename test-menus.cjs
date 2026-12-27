const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const {createCanvas,Path2D}=require('@napi-rs/canvas');
const {crc32}=require('node:zlib');
const env={assert,atob,TextDecoder,TextEncoder,console,structuredClone,Path2D,crc32,
 document:{getElementById:()=>({}),createElement:()=>createCanvas(240,304)}};
vm.createContext(env);
for(let f of ['hacker-art','retro-art','extras-art','motion','art','editions','edition-icons','edition-boot','menu-icons','render','pack','scene'])vm.runInContext(fs.readFileSync(f+'.js','utf8'),env,{filename:f});
vm.runInContext(`
for(const n of [-1,7,0.5,'1']) assert.throws(()=>menuScene(n));
for(const [k,family] of editionFamilies.entries()){
 S=preset(k);applyEdition(S,family);
 S.perMenu.Utilities={panel:'#000000',ink:'#00ff00',accent:'#ffff00',layout:'Grid'};
 const before=JSON.stringify(S),oldicons=JSON.stringify(icons),oldkeys=images.size;
 const {data,id}=menuScene(k%7),v=new DataView(data.buffer);
 assert.equal(JSON.stringify(S),before);assert.equal(JSON.stringify(icons),oldicons);assert.equal(images.size,oldkeys);
 assert.equal(data.length,2488448);
 assert.equal(new TextDecoder().decode(data.subarray(0,8)),'MGCARD01');
 assert.equal(v.getUint32(8,true),crc32(data.subarray(16)));
 assert.equal(id,v.getUint32(8,true));assert.equal(data[12],k%7);
 let p=128;
 for(let [i,cols] of [3,2,2,3,3,2].entries()){
    const b=16+16*i,w=240/cols;
    assert.equal(data[b],cols);
    assert.equal(data[b+1],cols===2&&i!==1&&S.layout==='Sides'?S.sideWidth:0);
    assert(data.subarray(b+10,b+16).every(v=>!v));
    if(i===1){assert.equal(v.getUint16(b+2,true),0x7e0);assert.equal(v.getUint16(b+8,true),0xffe0)}
    if(i===5)assert.equal(v.getUint16(b+8,true),v.getUint16(16+8,true));
    const wall=canvas(240,288).getContext('2d');
    background(wall,screenStyle(S,['Receive','Utilities','Settings','Transmit','Transceiver','Games'][i]),288);
    const img=wall.getImageData(0,0,240,288).data;
    for(let j=0;j<img.length;j+=4)assert.equal(v.getUint16(p+j/2,true),((img[j]>>3)<<11)|((img[j+1]>>2)<<5)|(img[j+2]>>3));
    p+=240*288*2;
    for(let t=0;t<6*cols;t++){
      const tile=w*48*2;
      assert(data.subarray(p,p+tile).some((c,j)=>c!==data[p+tile+j]));
      p+=2*tile;
    }
 }
 assert.equal(p,data.length);
 if(k===0){
   S.alias={'Receive':'Foo', ' ':'Override'};S.badges={' ':'user badge'};S.icon={' ':'up'};
   const same=menuScene(2);assert.equal(same.id,id);
   S.perMenu.Games={accent:'#112233',layout:'Grid'};
   const diff=menuScene(2);assert.notEqual(diff.id,id);
   assert.deepEqual(diff.data.slice(16,96),data.slice(16,96));
   assert.deepEqual(diff.data.slice(128,128+5*3*240*288*2),data.slice(128,128+5*3*240*288*2));
 }
 console.log(family,id,data.length);
}
`,env);

vm.runInContext(`
 S=preset(8);
 const items=visibleNames(S,'Utilities');
 assert.equal(items.length,22);assert.equal(items[21],'MR.GLASS');
 assert.equal(pageStart(S,'Utilities',21),10);
 menu='Utilities';selected=0;assert.equal(currentPage(),0);
 selected=12;assert.equal(currentPage(),2);
 selected=14;assert.equal(currentPage(),4);
 selected=3;assert.equal(currentPage(),2);
 selected=0;assert.equal(currentPage(),0);advancePage(1);assert.equal(currentPage(),10);
 for(selected=10;selected<=21;selected++)assert.equal(currentPage(),10);
 selected=11;advancePage(-1);assert.equal(currentPage(),0);
 selected=0;advancePage(-1);assert.equal(currentPage(),10);advancePage(1);assert.equal(currentPage(),0);
 const override=Object.fromEntries(styleKeys.map(k=>[k,S[k]]));
 S.perMenu.Utilities={...override,accent:'#ff00ff'};
 S.perMenu.Games={...override,accent:'#abcd43'};
 validate(JSON.parse(project()));
 for(const m of sharedGrids){
   assert.equal(screenStyle(S,m).accent,'#ff00ff');
   assert.equal(dims(S,m)[0],120);
 }
 assert.equal(screenStyle(S,'Games').accent,'#abcd43');
 for(const m of ['Home',...Object.keys(menuExtras)]){
   const names=visibleNames(S,m);
   for(let n=0;n<names.length;n+=tiles(S,m)){
     const img=render(S,m,n,'Menu');assert.equal(img.width,240);
   }
 }
 const files=slotFiles(5);
 const pack=files['MRGLASS/05.MGS'],scene=files['MRGLASS/05.MGU'];
 assert.equal(pack[15424+2020],5);
 assert.equal(new DataView(pack.buffer).getUint32(15424+2024,true),crc32(scene.slice(16)));
 assert.equal(pack[15424+2021]&1,1);
 assert.deepEqual(Object.keys(activeFiles(false,false)),['splash.bmp']);
 assert.equal(activeFiles(true,false)['MRGLS.BIN'][2016],0);
 console.log('All reference pages and the SD slot pairing passed.');
`,env)
