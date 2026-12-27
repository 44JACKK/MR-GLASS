// SPDX-License-Identifier: GPL-3.0-or-later
// Four original posters at the native resolution of the splash screen.
function drawExtras(g,type){
  g.save();
  let seed=0x71668;
  const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const tau=2*Math.PI,ink='#0c1323',paper='#fff0cb';
  function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
  function stroke(path,c,w=1){g.strokeStyle=c;g.lineWidth=w;g.stroke(path)}
  function shape(d,c,s,w){
    const p=new Path2D(d);
    if(c){g.fillStyle=c;g.fill(p)}
    if(s)stroke(p,s,w);
  }
  function line(x,y,u,v,c,w){shape('M'+x+' '+y+'L'+u+' '+v,null,c,w)}
  function oval(x,y,a,b,c,s,w){
    const p=new Path2D();p.ellipse(x,y,a,b,0,0,tau);
    if(c){g.fillStyle=c;g.fill(p)}
    if(s)stroke(p,s,w);
  }
  function grad(y,z,...colors){
    const f=g.createLinearGradient(0,y,0,z);
    colors.forEach((c,i)=>f.addColorStop(i/(colors.length-1),c));return f
  }
  function grain(n){
    for(let i=0;i<n;i++)rect(rnd()*240,rnd()*304,rnd()*1.4+.3,.3+rnd()*1.2,rnd()>.5?'#fff8db35':'#08051026');
  }
  if(type==='turbo'){
    rect(0,0,240,304,grad(0,185,'#ffd6a3','#fff2c4','#ed7861'));
    oval(140,82,72,72,grad(10,140,'#ef1b36','#ff703f'));
    for(let i=0;i<16;i++)rect(60,68+i*5,155,.4+i/9,'#ffddac');
    for(let i=0;i<40;i++)rect(rnd()*240,60+rnd()*66,3+rnd()*36,.6+rnd(),'#ffeac881');
    // Sunset skyline, with overhead cables passing across the sun.
    for(let layer=0;layer<2;layer++){
      const col=layer?'#362742':'#a64253';
      for(let x=-9;x<240;){
        const y=96+layer*12+rnd()*28-Math.abs(x-115)*.22,w=7+15*rnd();
        rect(x,y,w,155-y,col);rect(x+w*.25,y-4,w*.6,4,col);
        line(x+3,y,x+3,y-17*rnd(),col);
        for(let j=y+3;j<130;j+=5)for(let l=x+2;l<x+w-1;l+=4)if(rnd()<.35)rect(l,j,2,1.7,'#ffbd67');
        x+=w+1
      }
    }
    rect(28,18,4,134,ink);rect(20,25,21,3,ink);rect(15,38,29,2,ink);
    for(let y of [20,32,37,48])shape('M-3 '+(y-4)+'Q40 '+(y+10)+' 105 '+(y+15)+'T249 '+(y-14),null,ink,.9);
    for(let x of [20,24,36,40])rect(x,21,1.6,5,ink);
    rect(0,143,240,161,grad(140,257,'#4a2849',ink,'#090d19'));
    for(let k=0;k<90;k++)rect(rnd()*240,144+rnd()*82,4+rnd()*45,1,rnd()>.5?'#ffcfc42a':'#07061499');
    g.save();g.translate(0,10);g.rotate(-.052);
    // Low coupe viewed from the front quarter.
    oval(122,193,116,10,'#030311');
    shape('M193 131L202 114L222 111L225 130Z',ink);
    shape('M191 111L230 109L232 114L192 116Z','#5d98ed',ink,2);
    shape('M11 181L15 159L27 146L80 136Q105 110 120 109Q152 105 168 110L202 129L224 131L229 164L217 174L113 191L18 190Z',grad(125,188,'#c4faff','#488cfb','#1746c4','#122753'),ink,2);
    shape('M87 135L112 113Q133 109 147 112L139 134Z',grad(110,134,'#8dc5ef','#1a2846'),ink,2);
    shape('M144 133L154 112L166 113L190 129Z',ink);
    shape('M149 131L156 114L165 115L174 129ZM177 128L171 117L186 128Z','#495a89');
    shape('M90 135L113 114L129 113L104 134Z','#a3eaff71');
    shape('M24 148L80 137L138 136L104 148Z','#8adaff');
    shape('M36 147L82 139L123 138L98 146Z','#204a9c');
    shape('M14 159L107 155L144 138L221 133L147 143L109 160L18 163Z','#9fdcfd');
    shape('M18 160L42 160L38 167L18 166ZM71 159L103 158L98 166L71 167Z','#ebfbff',ink,1.7);
    shape('M43 160L69 159L67 166L46 166ZM26 172L94 171L89 184L29 184ZM97 170L110 167L110 180L97 183Z',ink);
    for(let y=174;y<183;y+=3)rect(36,y,48,.8,'#64799c');
    rect(98,160,5,3,'#ffa461');rect(48,174,23,8,paper);rect(53,177,13,2,ink);
    shape('M11 187L115 186L216 170L215 177L109 193L9 192Z',ink);
    shape('M14 187L108 186L109 188L14 189Z','#82c3ff');
    shape('M150 141L178 137L183 169L149 176Z',null,ink,.8);
    line(170,142,177,141,ink,2);
    shape('M145 140Q127 141 134 133L143 132L149 138Z','#2f6ab4',ink,1.4);
    shape('M148 171L181 158L179 169Z','#101e4b');
    function wheel(x,y,a,b){
      oval(x,y,a,b,'#050810',ink,2);
      oval(x+2,y,a*.72,b*.74,ink,'#b7dfef',2);
      for(let i=0;i<10;i++)line(x+2,y,x+2+Math.cos(i*tau/10)*a*.64,y+Math.sin(i*tau/10)*b*.69,i%2?'#6591bb':'#d0edff',1.7);
      oval(x+2,y,3,4,ink,'#c2e6ff',1)
    }
    wheel(128,177,16,21);wheel(201,164,12,18);
    g.restore();
    for(let i=0;i<3;i++)shape('M'+(180+i*13)+' 215l8 -12h10l-8 12Z',i===0?'#f02642':i===1?'#62abff':paper);
    grain(5100);
  }
  if(type==='country'){
    const navy='#122450',red='#c22a34',ivory='#f0e4c2';
    rect(0,0,240,304,navy);
    for(const [w,c] of [[42,ivory],[22,red]]){
      line(-10,-5,250,187,c,w);line(250,-5,-10,187,c,w);
    }
    for(const [w,c] of [[58,ivory],[34,red]]){
      rect(120-w/2,0,w,205,c);rect(0,91-w/2,240,w,c)
    }
    for(let i=0;i<190;i++)rect(rnd()*240,0,1+rnd()*3,212,rnd()>.45?'#0a061711':'#ffefbe0d');
    for(let i=0;i<1800;i++){
      const x=rnd()*240,y=rnd()*200;
      line(x,y,x+.5+rnd()*4,y-rnd()*4,rnd()>.33?'#f9debc55':'#21183244',rnd()*1.5)
    }
    rect(0,0,240,216,grad(45,210,'#15132b00','#21132026','#180e20b7'));
    const tone='#0f1320';
    // Ferris wheel and a silhouette of the Westminster waterfront.
    for(let a=0;a<40;a++){
      const x=172+48*Math.cos(tau*a/40),y=146+48*Math.sin(tau*a/40);
      line(172,146,x,y,tone,.5);if(a%2===0)oval(x,y,2,2,tone)
    }
    oval(172,146,48,48,null,tone,2);oval(172,146,45,45,null,tone);
    line(149,213,172,146,tone,4);line(193,213,172,146,tone,4);
    rect(0,211,240,93,tone);
    for(let x=0;x<240;x+=4){
      let h=9+rnd()*21;rect(x,213-h,5,h,tone);
      if(rnd()<.24)rect(x,209-h,1.3,10,tone)
    }
    rect(9,173,124,39,tone);
    for(let x=10;x<137;x+=6){
      rect(x,167,3,7,tone);rect(x+1,162,1,8,tone);
      for(let y=178;y<211;y+=9)rect(x,y,2,6,'#ffb26299')
    }
    for(let x of [17,97,123]){
      rect(x-5,154,11,58,tone);
      shape('M'+(x-7)+' 155l7 -18l7 18Z',tone);
      rect(x,132,1,11,tone);rect(x-2,158,4,7,ivory)
    }
    g.save();g.translate(59,0);
    rect(-13,118,26,94,tone);
    shape('M-16 120L-11 107L-9 93L-6 87L0 52L6 87L10 93L11 107L16 120Z',tone);
    rect(-1,45,2,16,tone);
    for(let x=-8;x<=8;x+=4)rect(x,95,1,10,ivory);
    rect(-17,117,34,3,tone);rect(-16,149,32,3,tone);
    for(let x=-10;x<=10;x+=4)rect(x,156,1,54,'#ffcf8799');
    oval(0,134,11,11,'#ffdb96','#bd7b3a',1.8);
    for(let k=0;k<12;k++)oval(9*Math.sin(k*tau/12),134+9*Math.cos(k*tau/12),.7,.7,tone);
    line(0,134,0,127,tone,1.5);line(0,134,6,136,tone,1.7);g.restore();
    for(let i=0;i<430;i++)rect(rnd()*240,214+rnd()*55,1+12*rnd(),1,rnd()>.8?'#ffb67067':'#5f709366');
    rect(0,213,240,91,grad(211,280,'#05081400','#090a16'));
    grain(9500);
  }
  if(type==='steel'){
    const black='#181421',scarlet='#f5372a',gold='#ffbf19';
    rect(0,0,240,304,grad(0,222,'#ff5e1f',gold,'#ff6b17'));
    for(let i=0;i<26;i++){
      const a=tau*i/26;
      shape('M103 140L'+(103+240*Math.cos(a))+' '+(140+240*Math.sin(a))+'L'+(103+240*Math.cos(a+.09))+' '+(140+240*Math.sin(a+.09))+'Z','#f62f3666')
    }
    for(let j=0;j<46;j++)for(let i=0;i<49;i++){
      const r=Math.min(2.4,Math.abs(j-24)*.1);
      oval(5*i+(j%2)*2,5*j,r,r,'#90222484')
    }
    oval(113,122,90,90,'#f6e8bb',black,3);
    oval(113,122,84,84,scarlet,black,1);
    for(let y=51;y<200;y+=7){
      const w=Math.sqrt(84*84-(122-y)**2);
      line(113-w,y,113+w,y,'#ffb321',1.5)
    }
    g.save();g.translate(13,106);g.rotate(-.34);
    // Bold ink silhouette and offset print layers.
    const outline='M7 16L26 16L27 10L33 10L37 16L176 16L181 11L187 11L187 16L193 16L193 49L180 49L177 59L126 59Q122 87 108 88L78 88L58 135L2 130L12 117L43 65L36 59L18 59L11 44Z';
    g.save();g.translate(3,8);shape(outline,'#6b1231',black,5);g.restore();
    shape(outline,black,paper,7);shape(outline,black,black,2);
    shape('M78 83L90 61L119 61Q117 82 107 83Z',scarlet);
    shape('M93 59Q95 74 109 76Q93 79 88 64Z',black);
    shape('M15 20H189V25H18ZM23 29H177L163 35H24Z','#77859b');
    shape('M45 48L185 46L173 52L123 54L118 50Z','#495268');
    for(let i=0;i<6;i++)shape('M'+(28+i*5)+' 20l6 19h3l-6 -19Z',black);
    shape('M52 68L76 72L54 125L16 123Z','#454153');
    for(let i=0;i<7;i++)line(49-i*3.9,78+i*6,72-i*2.7,78+i*6,black,2);
    shape('M46 45L65 43L53 50L42 50ZM20 126H56L54 130Z',paper);
    g.restore();
    shape('M-2 244L240 195L240 304H-2Z',black);
    for(let i=0;i<2;i++)line(0,248+i*4,240,199+i*4,gold,1.5);
    for(let i=0;i<28;i++){
      const x=rnd()*235,y=211+(240-x)*.2+rnd()*35;
      line(x,y,x+22,y-5,'#9c324055',1)
    }
    grain(6800)
  }
  if(type==='monster'){
    // Pixel landscape using a 120 × 152 virtual grid.
    const px=(x,y,w,h,c)=>rect(Math.floor(x)*2,Math.floor(y)*2,w*2,h*2,c);
    rect(0,0,240,304,grad(0,156,'#50b1ef','#8edcf7','#fff9d9'));
    for(let y=-17;y<18;y++){
      const w=Math.floor(Math.sqrt(18*18-y*y));
      px(80-w,28+y,w*2,1,y<0?'#ffe697':'#fff7be')
    }
    for(const [x,y] of [[6,23],[25,19],[50,36],[91,32],[74,43],[-4,41],[102,15]]){
      px(x,y,27,2,'#fffcf0');px(x+5,y-3,18,4,'#fffcf0');px(x+10,y-6,7,4,'#fffcf0');
      px(x+9,y+1,19,1,'#c8ecff')
    }
    for(const [u,v] of [[3,51],[33,32],[58,52],[92,37],[119,40]]){
      for(let y=v;y<91;y++){
        const w=(y-v)*1.08;
        px(u-w,y,Math.ceil(w)+1,1,'#a7c5e4');px(u,y,Math.ceil(w),1,'#7ba2cc');
        if(y-v<13)px(u-w,y,Math.ceil(w*2),1,'#fafcff');
        if(y-v>=10&&y-v<16)px(u-w+5,y,16-(y-v),1,'#fafcff')
      }
    }
    for(let layer=0;layer<2;layer++)for(let x=0;x<120;x++){
      let y=69+layer*8+Math.round(7*Math.sin(.095*x+layer*2));
      px(x,y,1,95-y,layer?'#41ac8c':'#6bc3ae');
      if(x%4===0)px(x,y-rnd()*4,2,5,layer?'#41ac8c':'#6bc3ae')
    }
    rect(0,177,240,127,grad(177,302,'#c2ef52','#6fcc57','#166458','#143049'));
    for(let i=0;i<240;i++){
      let x=rnd()*120,y=89+rnd()*48;
      px(x,y,2,1,i%2?'#e3f77488':'#166d5888');
      if(i%6===0){px(x,y-1,1,1,'#247850');px(x+2,y-2,1,2,'#247850')}
      if(i%13===0){px(x,y,3,2,'#fff5c3');px(x+1,y,1,1,'#fc8c47')}
    }
    // Pond sprite with coral frills and four stubby feet.
    oval(103,193,61,10,'#24605490');
    const sprite=[
      '        kk        kk        ',
      '       kyyk      kyyk       ',
      '        kpk      kpk        ',
      '         kkkkkkkkkk         ',
      ' kk    kkttttwwttttkk    kk ',
      ' kpk  ktttwwwwwwtttttk  kpk ',
      ' kppkkttttttttttttttttkkppk ',
      '  kpkttttttttttttttttttkpk  ',
      'kkpktgttkkttttttttkktttgkpkk',
      'kppktgtkwkttttttttkwkttgkppk',
      ' kpkgttkkkttttttttkkkttgkpk ',
      '  kkgtttttttkkkktttttttgkk  ',
      ' kpkggppptttkrrktttpppggkpk ',
      'kppkkggtttwwkkkkwwtttggkkppk',
      'kkk  kggtwwwwwwwwwwtggk  kkk',
      '      kkwwwwwwwwwwwwkk      ',
      '      kgggwwwwwwwwgggk      ',
      '     ktgggwwwwwwwwgggtk     ',
      '     kttgkkyyyyyykkgttk     ',
      '      kkkggkkkkkkggkkk      ',
      '        kttgk  kgttk        ',
      '        kkkk    kkkk        '
    ];
    const palette={k:'#142947',y:'#ffcb4e',t:'#30e2d9',w:'#fffbd9',g:'#1599aa',p:'#ff6e89',r:'#ee4468'};
    sprite.forEach((line,y)=>[...line].forEach((v,x)=>{if(palette[v])rect(48+x*4,103+y*4,4,4,palette[v])}));
    // A two-tone collector orb with a lightning insignia.
    oval(184,206,24,5,'#2159508c');
    for(let y=-10;y<=10;y++){
      const r=Math.floor(Math.sqrt(110-y*y));
      for(let x=-r;x<=r;x++){
        const edge=x*x+y*y>84;
        const c=edge?palette.k:y===0||y===1?palette.k:y<0?(x>5?'#c61e48':'#ff4655'):(y>6?'#a6c3dd':'#fffbea');
        px(92+x,92+y,1,1,c)
      }
    }
    px(87,87,3,2,'#fffcea');px(89,89,7,8,palette.k);px(92,90,2,3,palette.y);px(91,92,3,1,palette.y);px(91,93,1,2,palette.y);
    for(const [x,y] of [[21,55],[92,69],[74,47],[13,76]]){
      px(x-2,y,5,1,'#fffed9');px(x,y-2,1,5,'#fffed9')
    }
  }
  g.restore();
}
