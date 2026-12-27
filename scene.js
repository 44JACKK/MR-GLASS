// SPDX-License-Identifier: GPL-3.0-or-later
// Optional MR GLASS menu surfaces. Mayhem adds the live icons and labels.
function menuScene(n=0){
 if(!Number.isInteger(n)||n<0||n>6)throw Error('Invalid MR GLASS scene slot');
 const groups=['Receive','Utilities','Settings','Transmit','Transceiver','Games'];
 const data=new Uint8Array(128+groups.length*3*240*288*2),v=new DataView(data.buffer);
 data.set(bytes('MGCARD01'));data[12]=n;
 let offset=128;
 const rgb565=(r,g,b)=>(r>>3)<<11|(g>>2)<<5|b>>3;
 const rgb=c=>c.slice(1).match(/../g).map(x=>parseInt(x,16));
 function pixels(ctx,x,y,w,h){
  const rgba=ctx.getImageData(x,y,w,h).data;
  for(let i=0;i<rgba.length;i+=4){
   v.setUint16(offset,rgb565(rgba[i],rgba[i+1],rgba[i+2]),true);
   offset+=2
  }
 }
 const wall=canvas(240,288),back=wall.getContext('2d');
 const g=canvas(240,288).getContext('2d');
 // A missing badge paints nothing. A unique key cannot address user artwork.

 groups.forEach((name,i)=>{
  const style=screenStyle(S,name);
  // Games and Utilities use the same native grid, with independent colours.
  const grid=name==='Games'?'Utilities':name;
  const [w,h]=dims(style,grid),cols=240/w,count=tiles(style,grid);
  const k=16+16*i;
  data[k]=cols;
  data[k+1]=style.layout==='Sides'&&cols===2?style.sideWidth:0;
  const label=readable(style.ink,style.panel,4.5);
  const icon=readable(style.accent,style.panel,3);
  const selected=readable(dark(style.accent),style.accent,4.5);
  [label,icon,selected,style.accent].forEach((c,j)=>v.setUint16(k+2+2*j,rgb565(...rgb(c)),true));
  background(back,style,288);
  pixels(back,0,0,240,288);
  // Keep enough backing behind native text, which has no drop shadow.
  const panel=emptyPanel(style,grid,count);
  for(let j=0;j<count;j++){
   const x=(j%cols)*w,y=Math.floor(j/cols)*h;
   for(const focus of [false,true]){
    paintTile(g,panel,grid,j,focus,wall);
    pixels(g,x,y,w,h)
   }
  }
 });
 if(offset!==data.length)throw Error('Unexpected menu surface size');
 const id=crc(data.subarray(16));
 v.setUint32(8,id,true);
 return {id,data}
}

// Reuse the export template in the editor when Mayhem supplies the live label.
const blankBadge=Symbol('panel only');
function emptyPanel(style,grid,count){
 return {...style,glass:Math.max(style.glass,66),order:{[grid]:Array(count).fill(' ')},
  icon:{},badges:{' ':blankBadge},alias:{' ':style.family==='comic'?' '.repeat(40):' '}}
}
 function luminance(c){
  const [r,g,b]=c.slice(1).match(/../g).map(x=>parseInt(x,16)).map(v=>v<=10?v/3294.6:((v/255+.055)/1.055)**2.4);
  return .2126*r+.7152*g+.0722*b
 }
 function readable(ink,panel,minimum){
  const a=luminance(ink)+.05,b=luminance(panel)+.05;
  return Math.max(a/b,b/a)>=minimum?ink:b<.229?'#ffffff':'#000000'
 }
