// SPDX-License-Identifier: GPL-3.0-or-later
// Artwork lives in the wallpaper. These static treatments keep both labels editable.
function drawEditionBoot(g,s,family){
  const title=s.caption,tag=s.subtitle,ink=s.ink,a=s.accent;
  if(!title&&!tag)return;
  const black='#0c0812',cream='#fff2cd',sans='"DejaVu Sans","Liberation Sans",sans-serif',
    serif='"DejaVu Serif",serif',mono='"DejaVu Sans Mono",monospace';
  const size=s.captionSize,h=title?Math.round(size*.75):0;
  g.save();
  g.translate(120,Math.max(h+12,s.captionY));
  g.textBaseline='alphabetic';g.textAlign='center';g.lineJoin='round';
  const box=(x,y,w,b,c)=>{g.fillStyle=c;g.fillRect(x,y,w,b)};
  const path=(d,c,b,t=1)=>{
    const p=new Path2D(d);
    if(c){g.fillStyle=c;g.fill(p)}
    if(b){g.strokeStyle=b;g.lineWidth=t;g.stroke(p)}
  };
  const disk=(x,y,r,c,b,t=1)=>{
    g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=c;g.fill();
    if(b){g.strokeStyle=b;g.lineWidth=t;g.stroke()}
  };
  function shine(x,y,r,c){
    g.save();g.translate(x,y);g.scale(r,r);
    path('M0 -1Q.07 -.13 .72 0Q.07 .09 0 1Q-.1 .1 -.72 0Q-.07 -.13 0 -1Z',c);g.restore()
  }
  const grad=(y,z,...cs)=>{
    const p=g.createLinearGradient(0,y,0,z);cs.forEach((c,i)=>p.addColorStop(i/(cs.length-1),c));return p
  };
  const contrast=c=>(parseInt(c.slice(1,3),16)*.3+parseInt(c.slice(3,5),16)*.59+parseInt(c.slice(5),16)*.11)>108?black:cream;
  function text(str,font,width,y,fill,edge,weight=1,x=0){
    if(!str)return;
    g.save();g.font=font;g.translate(x,y);
    const scale=Math.min(1,width/Math.max(1,g.measureText(str).width));
    g.scale(scale,Math.max(.67,Math.sqrt(scale)));
    if(edge){g.strokeStyle=edge;g.lineWidth=weight;g.strokeText(str,0,0)}
    if(fill){g.fillStyle=fill;g.fillText(str,0,0)}
    g.restore()
  }
  const spaced=(str,n=15)=>[...str].join(str.length<=n?'\u2009':'');
  const sub=(y,c=a,w=186,font=mono)=>text(spaced(tag),'bold 11px '+font,w,y,c,contrast(c),1.4);
  const heading=(font,width,fill,edge,w=2)=>text(title,font,width,0,fill,edge,w);
  const bottom=tag?31:14;
  const shade=grad(-h-30,bottom+15,'#04031900','#040315cc','#070414d8','#04031500');
  box(-120,-h-30,240,bottom+h+45,shade);
  if(family==='onyx'){
    const base=grad(-h-48,44,'#030c1700','#030c17e8','#030c17');
    box(-120,-h-48,240,Math.max(155,308-s.captionY+h+48),base);
    box(-14,-h-14,28,2,a);
    text(title,editionFont('Modern',size),208,0,ink);
    text(spaced(tag,20),editionFont('Modern',11),204,21,a);
  }else if(family==='comic'){
    if(title){
      g.save();g.rotate(-.055);
      const t=-h-6;
      path('M-116 10L-103 -5L-120 '+t+'L-78 '+(t+3)+'L-75 '+(t-7)+'L-27 '+t+'L48 '+(t-4)+'L50 '+t+'L116 '+(t-2)+'L106 -7L119 8L51 5L36 10L4 6Z','#ff3330',black,3);
      for(let j=0;j<Math.ceil(h/5);j++)for(let i=0;i<42;i++)disk(i*5-103+j%2*2,-j*5-3,1.1,'#961327');
      const font='italic 900 '+size+'px '+sans;
      text(title,font,192,4,black,black,7,1);
      text(title,font,192,2,'#ff9920',black,5);
      heading(font,192,grad(-h,0,ink,'#fff142','#ffb811'),black,3.8);
      for(let k of [-1,1]){
        const x=k*104,y=k>0?-h+2:-1;
        disk(x,y,10,'#ffbb13',black,2);disk(x,y-1,7,'#ffec50','#bc7408',1.5);
        shine(x-3,y-3,6,'#ffffff')
      }
      g.restore()
    }
    if(tag){
      path('M-105 9L107 9L102 26H-108Z',black,'#ffdf2c',1.2);
      sub(22,a,196,sans);
    }
  }else if(family==='shinobi'){
    if(title){
      g.save();g.rotate(-.036);
      const t=-h-6;
      path('M-113 5L-95 -1L-120 -4L-102 '+(t+8)+'L-119 '+t+'L85 '+(t-2)+'L119 '+t+'L94 '+(t+4)+'L119 -9L100 -4L111 2L-32 4Z','#f1d79f');
      for(let j=0;j<h+7;j++){
        const x=4*Math.sin(27*j);
        box(-103+x*2,1-j,201+x,1.5,j%6?'#15131b':'#291729');
        box(-107-2*x,1-j,4+x,1,'#291729')
      }
      const font='italic 900 '+size+'px '+sans;
      g.transform(1,0,-.13,1,-h*.07,0);
      text(title,font,184,2,'#ff6000',black,3,-1);
      heading(font,184,grad(-h,0,ink,'#ffb329','#ff7722'),black,1.5);
      path('M-102 2L-63 -4L-78 0L-38 -2L-84 2Z','#ff7823');
      path('M-99 -5L-70 -8L-89 -7L-55 -8L-79 -6Z',black);
      g.restore();
      path('M-118 13Q-45 -1 96 4L58 7L103 8Q-8 7 -118 13Z',a);
      g.save();g.translate(101,-h-3);g.rotate(.19);
      box(-10,-10,20,20,cream);box(-9,-9,18,18,'#bc291f');
      path('M-6 -6H6V6H-6ZM-3 -4V4M0 -5V5M3 -4V4M-6 0H6',null,cream,1.2);g.restore()
    }
    sub(22,a,200,sans)
  }else if(family==='arcade'){
    if(title){
      const top=-h-8;
      box(-112,top+4,224,h+10,black);box(-108,top,216,h+16,black);
      box(-107,top+2,214,2,a);box(-107,5,214,2,'#7241d1');
      for(let k of [-1,1])for(let j=0;j<3;j++)box(k*105-2,-h/2-7+j*6,4,4,['#ff4764','#ffdc4c',a][j]);
      // Seven-row type cut from a 5×7 grid. Arbitrary text remains editable.
      const letters='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 -.!?';
      const bits=['ehhvhhh','uhhuhhu','fgggggf','uhhhhhu','vgguggv','vgguggg','fggnhhf','hhhvhhh','e44444e','72222ic','hikokih','ggggggv','hrrlhhh','hppljjh','ehhhhhe','uhhuggg','ehhhlie','uhhukih','fgge11u','v444444','hhhhhhe','hhhhha4','hhhlrrh','hha4ahh','hha4444','v1248gv','ehjlphe','4c4444e','eh1248v','u11e11u','26aiv22','vggu11u','egguhhe','v124888','ehhehhe','ehhf11e','0000000','000v000','0000066','4444404','eh12404'];
      const glyphs=[...title].map(c=>bits[letters.indexOf(c)]);
      if(glyphs.every(Boolean)){
        const width=6*glyphs.length-1,unit=Math.min(h/7,190/width);
        const row=Math.min(h/7,unit*1.5);
        for(const [dy,c] of [[3,'#5639b5'],[1,a],[0,ink]]){
          glyphs.forEach((glyph,i)=>[...glyph].forEach((v,y)=>{
            for(let x=0;x<5;x++)if(parseInt(v,32)&(16>>x)){
              const l=(i*6+x-width/2)*unit,b=(y-7)*row;
              box(Math.round(l),Math.round(b)+dy,Math.round(l+unit)-Math.round(l),Math.round(b+row)-Math.round(b),c)
            }
          }))
        }
      }else heading('bold '+size+'px '+mono,190,ink,a,2)
    }
    if(tag){box(-99,10,198,15,black);sub(22,a,188)}
  }else if(family==='matrix'){
    if(title){
      box(-112,-h-9,224,h+17,'#021710ec');
      for(let j=-h-7;j<8;j+=3)box(-111,j,222,1,a+'25');
      for(const x of [-112,112])for(const y of [-h-9,6]){
        box(x,y,x<0?13:-13,2,a);box(x,y,2,y<0?7:-5,a)
      }
      const font='bold '+size+'px '+mono;
      text(title,font,183,1,a,black,2,1);
      heading(font,183,ink,contrast(ink),1);
      path('M-106 -17L-100 -12L-106 -7',null,a,2);box(96,-4,9,4,a)
    }
    if(tag){box(-110,11,220,15,'#011c17');for(let i=0;i<3;i++)box(-107+i*4,14,2,9,a);sub(22,a,184)}
  }else if(family==='cosmic'){
    if(title){
      const y=-h-7;
      g.save();g.translate(0,-h/2);
      g.beginPath();g.ellipse(0,0,112,h/2+9,-.065,0,2*Math.PI);g.strokeStyle='#ffebb196';g.stroke();g.restore();
      path('M-9 '+y+'q7 7 17 0q-7 14 -17 0',cream);
      const font='italic bold '+size+'px '+serif;
      text(title,font,191,2,'#9b3a97','#391951',4);
      heading(font,191,grad(-h,0,ink,'#fff2fa',a),'#752272',1.8);
      for(let k of [-1,1]){
        shine(104*k,-h/2,11,cream);shine(92*k,-h-4,5,a);shine(109*k,3,4,ink)
      }
    }
    if(tag){sub(22,a,183,serif);shine(-100,17,5,cream);shine(100,17,5,cream)}
  }else{
    if(title){
      const y=-h-8;
      for(const k of [-1,1]){
        box(k*13,y,k*85,1,a);box(k*18,y-3,k*55,1,'#f4cf8680')
      }
      g.save();g.translate(0,y);g.rotate(Math.PI/4);box(-4,-4,8,8,a);box(-2,-2,4,4,black);g.restore();
      const font='bold '+size+'px '+serif;
      text(title,font,213,2,'#bc792e',black,3);
      heading(font,213,grad(-h,0,ink,'#f7ddb1',a,'#ffe7aa'),black,1.4);
      box(-103,6,206,1,a)
    }
    sub(21,a,194,serif)
  }
  g.restore()
}
