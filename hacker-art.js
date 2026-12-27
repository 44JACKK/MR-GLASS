// SPDX-License-Identifier: GPL-3.0-or-later
// Each illustration is drawn once at the dimensions of the Mayhem splash.
function drawHacker(g,type){
  g.save();
  let seed=21115;
  const rnd=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const pi=Math.PI,tau=2*pi;
  const block=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const line=(a,b,u,v,c,w=1)=>{
    g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(a,b);g.lineTo(u,v);g.stroke()
  };
  const shape=(d,c,stroke,w=1)=>{
    const p=new Path2D(d);
    if(c){g.fillStyle=c;g.fill(p)}
    if(stroke){g.lineWidth=w;g.strokeStyle=stroke;g.stroke(p)}
  };
  const fill=(x,y,r,c)=>{
    g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle=c;g.fill()
  };
  const halo=(x,y,r,c)=>{
    const grad=g.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,c);grad.addColorStop(1,c.slice(0,7)+'00');
    fill(x,y,r,grad)
  };
  const vertical=(y,v,...cs)=>{
    const grad=g.createLinearGradient(0,y,0,v);
    cs.forEach((c,i)=>grad.addColorStop(i/(cs.length-1),c));
    return grad
  };
  const arc=(x,y,r,c,w=1,a=0,b=tau)=>{
    g.beginPath();g.strokeStyle=c;g.lineWidth=w;g.arc(x,y,r,a,b);g.stroke()
  };
  const sides=fn=>{
    g.save();g.translate(120,0);fn();g.scale(-1,1);fn();g.restore()
  };
  const ticks=(x,y,r,n,long,short,c,w)=>{
    g.save();g.translate(x,y);
    for(let i=0;i<n;i++){line(0,-r,0,-r+(i%5?short:long),c,w);g.rotate(tau/n)}
    g.restore()
  };
  g.lineJoin='round';g.lineCap='butt';
  const neon={cipher:'#a1ff43',ghost:'#5feeff',katana:'#ff333a',vault:'#ffa648'}[type];
  block(0,0,240,304,'#05070b');
  if(type==='cipher'){
    // Custom 3×5 glyphs keep the rain crisp even without system fonts.
    const glyphs=[31599,11111,23122,4227,29274,13375,31727,24237,12496,21605,22863,11474,8581,14030,15398];
    block(0,0,240,304,'#021109');halo(120,136,126,'#0da34599');
    for(let x=1;x<240;x+=7){
      const len=36+rnd()*184,y0=rnd()*80;
      for(let y=Math.floor(y0-96);y<304;y+=8){
        let lum=((y+300-y0)%len)/len;
        const mask=glyphs[Math.floor(rnd()*glyphs.length)];
        g.globalAlpha=.09+Math.pow(lum,3)*(.6+rnd()*.25);
        for(let b=0;b<15;b++)if(mask&(1<<b))block(x+b%3,y+Math.floor(b/3),1,1,lum>.94?'#cdff85':'#39f672')
      }
    }
    g.globalAlpha=1;
    halo(120,136,110,'#021007ee');
    sides(()=>{
      shape('M-1 53 26 55 51 68 63 90 63 122 54 133 61 151 55 160 40 165 36 189 21 201 21 178 13 186 13 201 -1 206Z', '#152e11', '#021106',6);
      shape('M-1 53 26 55 51 68 63 90 63 122 54 133 61 151 55 160 40 165 36 189 28 196 28 171 22 168 22 199 14 203 14 175 8 175 8 205 -1 205',vertical(52,204,'#e2ff9e','#8afa33','#41cd43'));
      shape('M21 58 48 71 60 93 60 116 45 103 44 83Z','#52c736');
      shape('M40 167 33 181 33 166 53 154 47 143 58 151 55 159Z','#117337');
      shape('M3 126 18 131 55 110 55 124 47 143 29 151 15 148Z','#01170a');
      shape('M13 136 45 123 37 133 20 139Z','#40e15b');
      shape('M2 146 12 164 4 164 0 160Z','#072112');
      shape('M0 90 13 103 11 114 28 124 13 119 6 109Z','#4bb42d');
      shape('M17 60 37 78 37 91 48 98',null,'#257139',1.3);
      fill(48,98,2,'#257139');line(5,70,26,91,'#f2ffbf',1.3);
      for(let j=0;j<8;j++){const x=39+j*2;line(x,160,x,160+Math.floor(rnd()*32),'#95ff48',.7)}
      for(let j=0;j<6;j++)line(77+j*3,78,81+j*3,70,'#a1ff4399',1.3);
    });
    for(let j=0;j<90;j++){
      const x=37+rnd()*156,y=Math.floor(51+rnd()*162);
      block(x,y,2+rnd()*20,1,rnd()<.6?'#08170285':'#d1ff8955')
    }
    // Thin displaced fragments, without reading back any user artwork.
    for(const [y,h,shift] of [[82,3,8],[100,5,-13],[103,2,-4],[124,2,5],[152,4,11],[179,3,-7],[185,2,3]]){
      g.drawImage(g.canvas,20,y,200,h,20+shift,y,200,h);
      block(27+rnd()*55,y,9+rnd()*18,1,'#caff81')
    }
    for(let y=0;y<304;y+=3)block(0,y,240,1,'#00190730');
  }else if(type==='ghost'){
    block(0,0,240,304,vertical(0,300,'#020821','#032849','#000719'));
    halo(120,125,139,'#0079ffac');
    for(let i=0;i<500;i++)block(Math.floor(rnd()*240),Math.floor(rnd()*260),1,1,rnd()<.3?'#8aeeff':'#42b5ff44');
    for(let i=0;i<6;i++)arc(120,114,89+i*3,'#57f5ff4d',1,.16,4.47+i*.14);
    ticks(120,114,99,150,5,2,'#5ce5ff9e',1);
    for(let i=0;i<13;i++)line(i*20,0,i*20,222,'#1e9eda35',.7);
    for(let i=0;i<15;i++)line(0,i*18,240,i*18,'#1e9eda35',.7);
    sides(()=>{
      shape('M-1 38Q23 38 44 67L70 124 64 154 52 171 92 195 120 222V270H-1',vertical(38,260,'#1558aa','#041058','#010b26'));
      shape('M0 38Q23 38 44 67L70 124 64 154 52 171 92 195 120 222',null,'#45f5ff',2);
      shape('M0 48Q28 49 43 80L60 136 48 174 22 201 58 193 0 245', '#041739', '#2876ff',1);
      for(let i=0;i<10;i++)shape('M'+(i*3)+' '+(40+i*3)+' Q'+(29+i*2)+' '+(48+i*4)+' '+(47+i*2.3)+' '+(101+i*4)+' L'+(38+i*1.9)+' 163',null,'#34baff9c',.9);
      for(let i=0;i<12;i++)shape('M0 '+(46+i*8)+' Q33 '+(39+i*9)+' '+(24+4*i)+' '+(53+i*9),null,'#4bddffa4',.9);
      for(let i=0;i<11;i++)shape('M'+(48+i*5)+' '+(172+i*3.5)+'L'+(12+i*6)+' '+(203+i*4)+' 14 251',null,'#2fa7ff',.9);
      for(let i=0;i<9;i++)shape('M'+(9*i)+' 247L'+(12+i*11)+' 221 '+(43+i*8)+' '+(179+i*6),null,'#249cfe',.8);
      shape('M-1 65Q22 65 41 97L52 124 41 160 15 189 -1 193', '#02091e', '#5fffff',2);
      shape('M1 72Q23 71 39 102L47 125 37 157 14 184',null,'#0d55ee',3);
      shape('M2 166 11 167 29 152 32 137 14 146 2 146', '#07295d','#1365c6',1);
      for(let i=0;i<5;i++)line(4+i*4,151-i,4+i*4,163-i*2,'#39aeff',1.4);
      halo(24,123,29,'#00bdfade');
      shape('M6 126 39 113 28 126 12 130Z','#beffff');
      shape('M6 121 33 110 39 110',null,'#15d8ff',1);
      shape('M7 202 65 158 55 195 36 218 22 213 0 230',vertical(162,221,'#073ecc','#011123'),'#39eeff',1.6);
      for(let j=0;j<3;j++)shape('M'+(35+j*5)+' '+(197-j*4)+'l6 -5 -2 7 -6 5Z','#4df7ff');
      line(24,211,39,251,'#5aebff',1.2)
    });
    for(let y=0;y<255;y+=3)block(0,y,240,1,'#00122b40');
  }else if(type==='katana'){
    block(0,0,240,304,'#100a12');
    g.save();g.translate(120,130);g.rotate(-.24);
    for(let i=0;i<48;i++){let x=rnd()*300-150;line(x,-190,x-70,160,i%5?'#43212d':'#7a242d',rnd()*3)}
    g.restore();
    fill(120,121,88,'#a0061f');fill(120,121,84,vertical(37,197,'#ff5951','#c20b28','#630420'));
    for(let j=0;j<240;j++){let x=rnd()*218-109,y=rnd()*192-96;if(x*x+y*y<7750)block(120+x,121+y,1+rnd()*18,1,'#180b194d')}
    for(let j=0;j<120;j++)block(rnd()*240,rnd()*235,1+rnd()*2,1+rnd()*2,'#fd5357');
    sides(()=>{
      shape('M-1 80 27 83 72 37 68 109 58 126 64 145 35 176 26 192 0 208', '#150e19', '#100912',6);
      shape('M-1 80 26 84 71 40 66 103 55 122 58 145 27 171 23 186 0 202',vertical(70,198,'#fffcdd','#ffede1','#ac969f'));
      shape('M0 81 15 100 5 125 0 114Z','#de102c');
      shape('M31 84 65 51 57 100 49 109 51 94Z','#2c1428');
      shape('M37 85 60 61 53 92 52 78 44 91Z','#e31c33');
      shape('M19 93 46 107 17 101 8 116Z','#221522');
      shape('M13 135 21 119 41 115 58 100 53 122 37 141 27 144 21 154 20 142 37 135 42 126 31 132Z','#d3152b');
      shape('M9 138 21 125 39 121 51 111 44 128 27 137Z','#1c1020');
      shape('M17 133 38 124 32 130Z','#ffc05b');
      shape('M56 131 45 146 30 151 20 168 42 153 58 145Z','#c61430');
      shape('M0 151 11 134 12 158 30 171 20 186 11 169 0 176Z','#fdf4e2');
      shape('M0 165 11 164 6 174 0 178Z','#231323');
      shape('M0 193 12 182 19 183 10 179 0 182Z','#a70821');
      shape('M70 119 71 152 47 175 44 197 36 207 40 173 65 150Z','#ff303b');
      arc(65,142,5,'#100915',2);fill(65,142,3,'#ffda92');
      line(65,148,65,192,'#f7b359',1);fill(65,194,3,'#ffd59c');
      shape('M61 199 65 196 69 199 70 222 65 218 60 222Z','#eb2033');
      line(65,201,65,219,'#8b0425',1)
    });
    shape('M120 49 127 62 120 75 113 62Z','#0d0914','#ffd59c',1);
    fill(120,62,3,'#fff4d5');
  }else if(type==='vault'){
    block(0,0,240,304,'#0e0b0a');halo(120,127,140,'#c04b1245');
    for(let j=0;j<16;j++){line(0,8+j*16,240,8+j*16,'#ff972025',.8);line(8+j*16,0,8+j*16,280,'#ff972025',.8)}
    const x=120,y=126;
    for(let j=0;j<100;j++){let r=58+rnd()*52,a=rnd()*tau;arc(x,y,r,j%7?'#ff9e3454':'#ffe0ac',rnd()*2,a,a+rnd()*.76)}
    for(let r of [65,76,84,94,106])arc(x,y,r,'#ffa035aa',.8);
    ticks(x,y,92,160,8,4,'#ffd18e',1);ticks(x,y,71,120,4,2,'#fb9329',1.4);
    sides(()=>{
      shape('M0 76Q44 72 106 126Q45 181 0 176', '#0d0c10','#ffb64f',1.7);
      shape('M0 79Q52 80 100 126Q50 175 0 172', '#ffc982');
      for(let j=0;j<22;j++)line(42+j*2,90+j*1.5,59+j*2,146-j,'#35180d',1.1);
      for(let i=0;i<6;i++){let y=186+i*3;shape('M62 '+y+'h22l8 -8h23',null,'#ffa84099',1);fill(110,y-8,1.1,'#ffca68')}
      shape('M33 70 70 33H115M51 66 79 38H115',null,'#f59536',1.5);
      fill(70,33,3,'#ffcf8e');
      for(let i=0;i<7;i++)line(83+4*i,52,86+4*i,45,'#ed9c34',2)
    });
    fill(x,y,54,'#0a0c0e');arc(x,y,52,'#ffc071',2);ticks(x,y,49,90,6,3.5,'#ff9229',1.2);
    for(let j=0;j<10;j++){
      g.save();g.translate(x,y);g.rotate(tau*j/10);
      shape('M-4 -42 18 -40 33 -26 2 -17 -13 -14Z',j%2?'#e67819':'#ffac35','#251309',1.5);
      line(3,-39,-9,-23,'#fff3ce',1);g.restore()
    }
    fill(x,y,22,'#0a0911');arc(x,y,19,'#ffd396',1.5);
    halo(x,y,14,'#f98220bd');fill(x-5,y-5,4,'#fff2d5');fill(x+4,y+1,2,'#ffcf6c');
    for(let j=0;j<19;j++)block(x-30+j*3,227,rnd()*2+1,5+rnd()*5,'#ffb758');
  }
  block(0,0,240,304,vertical(207,293,'#03041000','#03040fc4','#020409f7'));
  for(let [x,y,s,t] of [[11,12,1,1],[229,12,-1,1],[11,291,1,-1],[229,291,-1,-1]]){
    line(x,y,x+s*15,y,neon,1.1);line(x,y,x,y+t*11,neon,1.1)
  }
  g.restore()
}
