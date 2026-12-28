// SPDX-License-Identifier: GPL-3.0-or-later
// Original, deterministic illustrations for the 240 x 304 wallpaper canvas.
function drawRetro(g,type){
  g.save();
  let seed=7164;
  const rnd=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const pi=Math.PI;
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  function grad(y,end,...colors){
    const c=g.createLinearGradient(0,y,0,end);
    colors.forEach((v,k)=>c.addColorStop(k/(colors.length-1),v));return c
  }
  function paint(fill,line,width=1){
    if(fill){g.fillStyle=fill;g.fill('evenodd')}
    if(line){g.lineWidth=width;g.strokeStyle=line;g.stroke()}
  }
  function poly(list,...style){
    g.beginPath();for(const p of list)g.lineTo(...p);
    if(list.length>2)g.closePath();
    paint(...style)
  }
  const line=(x,y,u,v,c,w=1)=>poly([[x,y],[u,v]],null,c,w);
  function ellipse(x,y,rx,ry,...style){
    g.beginPath();g.ellipse(x,y,rx,ry,0,0,2*pi);paint(...style)
  }
  function glow(x,y,r,c){
    const light=g.createRadialGradient(x,y,0,x,y,r);
    light.addColorStop(0,c);light.addColorStop(1,c.slice(0,7)+'00');
    rect(x-r,y-r,r*2,r*2,light)
  }
  function stars(count,extent=208){
    for(let i=0;i<count;i++){
      const x=rnd()*240,y=rnd()*extent,w=i%31?1:3;
      rect(x-w,y,w*2,1,'#dedbff73');rect(x,y-w,1,w*2,'#ffffffbb')
    }
  }
  g.lineJoin='round';
  if(type==='cyber'){
    // A neon alley at dusk. The city's puddle reflection follows the skyline.
    rect(0,0,240,304,grad(0,183,'#080a38','#4231a3','#e747c3','#ffd999'));
    glow(123,99,72,'#ff8d4399');
    ellipse(123,96,35,35,grad(58,126,'#fffbc6','#ff9958','#ff4566'));
    for(let i=0;i<5;i++)rect(87,104+i*5,72,i*.5+.3,'#e950a5');
    for(let layer=0;layer<3;layer++){
      for(let x=-2;x<240;){
        const w=6+Math.floor(rnd()*12)+layer*3;
        const y=Math.floor(135+layer*14-Math.abs(x+w/2-120)*(.76+layer*.45)-rnd()*32);
        const c=['#764499','#352965','#0a1239'][layer];
        rect(x,y,w,186-y,c);rect(x+3,y-4,w*.5,6,c);rect(x+4,y-14,1,16,c);
        rect(x+4,y-14,1,1,'#ffad99');rect(x<120?x+w-1:x,y,1,186-y,'#ff7191');
        for(let j=y+3;j<183;j+=4)for(let k=x+2;k<x+w-1;k+=3){
          if(rnd()<.5)rect(k,j,1.6,1.5,rnd()<.7?'#819bff80':'#ffd5a486')
        }
        x+=w
      }
    }
    for(const [x,y,w,h,c] of [[4,33,25,101,'#ff208a'],[39,89,14,62,'#20ffff'],[63,121,10,40,'#ff3174'],[211,19,20,78,'#43ecff'],[184,64,17,77,'#ff2779'],[162,108,11,48,'#27fcff']]){
      glow(x+w/2,y+h/2,h*.85,c+'99');rect(x-2,y-2,w+4,h+4,'#060931');
      rect(x,y,w,h,c);rect(x+1,y+1,w-2,h-2,'#0a1247');
      g.save();g.translate(x+2,y+4);g.scale((w-4)/10,(h-8)/45);
      for(const knots of ['M1 1H9L5 6 1 8M4 5L9 8','M1 2H8L5 8 2 9M5 0L1 5','M1 1H9V9H1ZM1 5H8','M1 1V7M8 1V5L5 9']){
        g.strokeStyle=c;g.lineWidth=1.3;g.stroke(new Path2D(knots));g.translate(0,12)
      }
      g.restore()
    }
    for(const [y,m,b] of [[-7,70,18],[5,93,29],[32,92,0],[38,96,11]]){
      g.beginPath();g.moveTo(0,y);g.quadraticCurveTo(100,m,252,b);
      g.lineWidth=1;g.strokeStyle='#0a0838';g.stroke()
    }
    for(let i=0;i<4;i++){
      const y=152+i*7;rect(0,y,64+i*8,4,'#04112b');rect(0,y,61+i*8,2,'#ff2777');
      rect(184-i*9,y,74,5,'#051025');rect(184-i*9,y,74,2,'#13dbff')
    }
    glow(119,171,41,'#ffb088');
    rect(0,183,240,121,'#10092a');
    for(let y=183;y<304;y++){
      const s=rnd()*(y-176)*.24;
      g.drawImage(g.canvas,0,365-y,240,1,-s-rnd()*6,y,240+s*2+6,1)
    }
    rect(0,183,240,121,grad(183,289,'#07073533','#050624e6'));
    for(let i=0;i<240;i++)rect(rnd()*240,184+rnd()*120,2+rnd()*20,.7,'#ac8fff53');
    for(let i=0;i<340;i++){
      const x=rnd()*240,y=rnd()*214;line(x,y,x-1,y+3+rnd()*14,'#c2fcff53',.5)
    }
    // Lone pedestrian with umbrella
    const ink='#050823';
    ellipse(120,204,16,2,ink);
    line(129,131,129,176,ink,1.5);
    g.save();g.translate(0,-7);
    g.fillStyle=ink;g.fill(new Path2D('M94 158 Q106 127 129 139 Q151 135 160 155 Q144 150 135 154 Q122 149 111 155 Q103 153 94 158'));
    g.strokeStyle='#ff7289';g.lineWidth=1;g.stroke(new Path2D('M94 158Q105 136 129 139Q143 135 160 155M129 139Q117 141 111 155'));
    g.strokeStyle='#51eeff';g.stroke(new Path2D('M160 155Q151 135 129 139Q136 141 135 154'));
    g.restore();
    ellipse(118,155,5,7,ink);
    poly([[111,163],[118,159],[123,161],[128,168],[130,166],[132,173],[125,177],[128,189],[123,189],[125,204],[121,204],[116,188],[113,203],[109,203],[111,188],[105,188]],ink);
    line(111,164,106,185,'#fa328a',1.6);line(124,162,128,168,'#7bfaff');
  }else if(type==='windows'){
    // Billowing clouds are carved from five octaves of value noise.
    rect(0,0,240,304,grad(0,175,'#03479e','#207ad8','#6cbff7','#d0f2ff'));
    const field=Float32Array.from({length:4096},rnd);
    function noise(x,y){
      const xx=Math.floor(x),yy=Math.floor(y),u=x-xx,v=y-yy;
      const k=(xx+yy*64)&4095;
      return (field[k]*(1-u)+field[(k+1)&4095]*u)*(1-v)+(field[(k+64)&4095]*(1-u)+field[(k+65)&4095]*u)*v
    }
    const banks=[[6,66,64,18],[14,54,18,17],[30,61,22,16],[44,72,57,7],[169,49,45,9],[228,28,47,21],[205,31,23,19],[198,74,65,10],[130,93,32,8],[5,111,58,8],[212,123,86,11],[47,126,73,9],[94,131,55,6]];
    const texture=g.getImageData(0,0,240,167);
    for(let y=0;y<167;y++)for(let x=0;x<240;x++){
      let t=0,d=-2;
      for(const [cx,cy,w,h] of banks)d=Math.max(d,1-((x-cx)/w)**2-((y-cy)/h)**2);
      for(let s=1;s<=16;s*=2)t+=(noise(x*s/15,y*s/13)-.5)/s;
      const a=Math.min(1,Math.max(0,(d*.58+t*.78+.01)*2.6));
      const light=Math.min(1,Math.max(0,(noise(x/25,y/12)+t*.7+.13)));
      const i=(x+y*240)*4;
      for(let j=0;j<3;j++)texture.data[i+j]=texture.data[i+j]*(1-a)+a*(255-[45,24,0][j]*(1-light))
    }
    g.putImageData(texture,0,0);
    for(let x=0;x<240;x++){
      const y=158+Math.cos(x/23)*5+Math.sin(x/9)*3+rnd()*2;
      rect(x,y,1,45,'#4c779f');
      rect(x,173+Math.cos(x/60)*12,1,50,'#81a629');
    }
    const hill=x=>141+x*x*.00069-Math.sin(x/44)*7;
    const lawn=grad(132,267,'#b8d932','#87bf0d','#488b00','#2b6608','#154a0a');
    const edge=Array.from({length:241},(_,x)=>[x,hill(x)]);
    poly([...edge,[240,304],[0,304]],lawn);
    g.save();g.clip();
    for(let i=0;i<18000;i++){
      const x=rnd()*240,y=hill(x)+rnd()*151;
      const shade=noise(x/55,y/7)*.5+noise(x/79,y/22)*.4+rnd()*.99;
      rect(x,y,.5+rnd()*1.6,(y-140)*.015+.4,shade<.74?'#1a5e092b':'#fbff931c')
    }
    g.restore();
    for(let i=0;i<150;i++){
      const x=rnd()*240;rect(x,hill(x)-rnd(),.8,2,'#99bf29')
    }
  }else if(type==='cube'){
    rect(0,0,240,304,grad(3,271,'#090620','#291169','#5323bd','#1a0851','#08041b'));
    glow(120,113,117,'#a350ff');stars(146,178);
    for(let i=-9;i<=9;i++){
      line(120+i*11,166,120+i*62,295,'#9d6af650',.75);
      line(0,166+i*i*1.8,240,166+i*i*1.8,'#b56fff4f',.6);
    }
    glow(120,185,76,'#380a77cd');
    for(let i=0;i<5;i++)ellipse(120,201,36+i*14,5+i*3,null,'#ac74ff96',.7);
    ellipse(120,204,56,7,'#18104c49');ellipse(120,204,40,4,'#1506455e');
    function block(x,y,s,colors){
      const h=s*.49,v=s*1.09;
      const A=[x,y-2*h],B=[x+s,y-h],C=[x,y],D=[x-s,y-h],E=[x+s,y-h+v],F=[x,y+v],H=[x-s,y-h+v];
      const [top,left,right,edge]=colors;
      const rim='#e4c8ff98';
      poly([D,C,F,H],left,rim,.7);
      poly([C,B,E,F],right,rim,.7);
      poly([A,B,C,D],top,rim,.7);
      line(...D,...C,edge,1.1);line(...C,...B,edge,1.1);line(...C,...F,edge,.85);
      poly([[x,y-s*.84],[x+s*.7,y-h],[x,y-s*.12],[x-s*.7,y-h]],'#ffffff23','#f8dfff8c',.65);
      poly([[x-s+2,y-h+3],[x-2,y+3],[x-2,y+v-4],[x-s+2,y+v-h-3]],'#b68bff30','#efeaff84',.6);
      poly([[x-s+1,y-h+2],[x-3,y+1],[x-s+1,y+v-h-3]],'#ffffff3d');
      line(x+s-2,y-h+3,x+s-2,y+v-h-3,'#ffffff88',.65);
    }
    const facets=['#dbc4ffaa','#895df2bd','#3115a0bd','#e3e2ff'];
    const core=['#ffffff','#ddecff','#7a7cff','#ffffff'];
    const bricks=[];
    for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(let c=-1;c<=1;c++){
      const dist=Math.abs(a)+Math.abs(b)+Math.abs(c);
      if(dist>1||!dist)bricks.push([a,b,c,dist?facets:core])
    }
    block(32,55,8,facets);block(204,36,10,facets);block(214,165,6,facets);
    bricks.sort((a,b)=>a[0]+a[1]+a[2]-b[0]-b[1]-b[2]);
    for(const [a,b,c,cset] of bricks){
      const d=27;
      const x=120+(a-b)*d,y=110+(a+b)*d*.49-c*d*1.09;
      if(cset===core)glow(x,y,64,'#c69fff');
      block(x,y,21,cset)
    }
    g.globalCompositeOperation='lighter';
    for(const [x,y,r] of [[120,111,25],[66,81,9],[174,111,13],[120,54,18],[147,152,13]]){
      glow(x,y,r,'#87c1ff');line(x-r,y,x+r,y,'#efeaff99',.8);line(x,y-r*.55,x,y+r*.55,'#efeaffaa',.65)
    }
    g.globalCompositeOperation='source-over';
  }else if(type==='n64'){
    rect(0,0,240,304,grad(0,270,'#2554d9','#009cf5','#36eaff','#3dadfe','#463bce'));
    glow(101,111,123,'#f7ffff');
    for(let y=0;y<246;y+=6)for(let x=0;x<240;x+=6){
      const r=Math.abs(x-120)/53;
      ellipse(x+(y%12?3:0),y,r,r,'#2653ce40')
    }
    for(const [x,y,w,a,c] of [[16,54,9,-.34,'#feffad'],[206,24,14,.83,'#daff64'],[219,159,8,.45,'#fe5091'],[19,183,6,.98,'#1fffa2'],[69,16,6,.77,'#ffffff'],[209,197,11,.24,'#ffea4a']]){
      g.save();g.translate(x,y);g.rotate(a);
      poly([[-w,w/2],[0,-w],[w,w/2]],null,c,3);g.restore()
    }
    for(let i=0;i<5;i++)line(0,100+i*8,20,80+i*8,'#333bdd77',2);
    for(let i=0;i<5;i++)line(227,97+i*8,240,84+i*8,'#d0fff4',2)
    ellipse(120,204,56,7,'#18104c49');ellipse(120,204,40,4,'#1506455e');
    // Four interlocking, extruded pieces spell a folded M for MR GLASS.
    g.save();g.transform(1,.19,0,1,28,49);
    const face=(points,color)=>poly(points,color,'#eef1ff88',1);
    function extrude(a,b,c){
      const back=([x,y])=>[x+31,y-28];
      face([a,b,back(b),back(a)],c)
    }
    extrude([36,0],[36,117],'#007b4b');
    extrude([0,0],[36,0],'#a7ff4d');
    face([[0,0],[36,0],[36,117],[0,117]],grad(0,117,'#46ed46','#09b429'));
    extrude([78,98],[120,46],'#c26605');
    extrude([36,0],[78,53],'#ff8b58');
    face([[36,0],[78,53],[78,98],[36,46]],grad(0,98,'#ff4538','#dc0024'));
    face([[78,53],[120,0],[120,46],[78,98]],grad(0,98,'#fff120','#ff9b10'));
    extrude([155,0],[155,117],'#0f268d');
    extrude([120,0],[155,0],'#36c9ff');
    face([[120,0],[155,0],[155,117],[120,117]],grad(0,117,'#0d76ff','#093ddf'));
    line(38,5,76,53,'#ffffff78',1.8);
    line(80,54,118,5,'#fffba2',1.8);
    line(38,45,76,93,'#5500374a',1.8);
    line(80,93,118,45,'#9c450446',1.8);
    for(const x of [0,120]){
      line(x+2,1,x+2,115,'#ffffff82',1.5);
      line(x+34,1,x+34,115,'#00195f44',1.5);
      line(x+1,115,x+34,115,'#00195f44',1.5);
      poly([[x+3,3],[x+33,3],[x+3,39]],'#ffffff29')
    }
    g.restore();
  }else if(type==='ps2'){
    // A vanishing point high above the horizon gives the spires their depth.
    rect(0,0,240,304,grad(0,223,'#010213','#030838','#104cc7','#000b55','#010216'));
    glow(124,94,104,'#1164ffbf');stars(120,160);
    for(let i=0;i<7;i++){
      const x=rnd()*240,y=rnd()*90,w=15+rnd()*21;
      rect(x,y,w,140-y,grad(y,141,'#06125800','#00beff33','#1d64fa00'))
    }
    glow(122,111,55,'#27eaffdb');
    for(let j=1;j<=13;j++){
      const z=j/13,step=3+z*z*28;
      for(let k=-Math.ceil(160/step);k<=Math.ceil(160/step);k++){
        const x=120+(k+j%2*.5)*step;
        if(rnd()<.37||x<0||x>240)continue;
        const y=106+z*z*155;
        const w=step*(.34+rnd()*.42),h=z*(rnd()**2*121+5)*(Math.abs(x-120)/95+.35);
        const a=x-w/2,b=x+w/2,top=y-h;
        const dx=(120-x)*z*.11,dy=w*.52;
        const face=x<120?b:a;
        const t=grad(top,y,'#142f8e','#02093e','#01021a');
        rect(a,top,w,h,t);
        poly([[face,top],[face+dx,top-dy],[face+dx,y-dy],[face,y]],grad(top,y,'#2166e7','#063bba','#031349'));
        poly([[a,top],[b,top],[b+dx,top-dy],[a+dx,top-dy]],'#4aa9ff','#79f2ff',.45);
        line(face,top,face,y,'#559cff',.45);
        if(rnd()<.48)rect(a+1,top+3,w-2,.65,'#91bcfd');
        if(z<.62)rect(a,top-dy,w,h+dy,'#2c7bee59')
      }
    }
    for(const [x,y,w] of [[10,99,34],[58,151,17],[187,109,20],[223,65,32],[139,175,18]]){
      const dx=x<120?10:-9;
      rect(x,y,w,240-y,grad(y,211,'#0a287a','#040e3f','#000319'));
      const side=x<120?x+w:x;
      poly([[side,y],[side+dx,y-8],[side+dx,241],[side,241]],grad(y,231,'#2c85ed','#112cb2','#05114c'));
      poly([[x,y],[x+dx,y-8],[x+w+dx,y-8],[x+w,y]],'#48a9ff','#9ce5ff',.7);
      line(side,y,side,240,'#96f8ff',.75)
    }
    for(const [x,y] of [[105,67],[148,78],[57,36],[177,46],[78,90],[128,32],[198,19]]){
      glow(x,y,11,'#509cff');rect(x-2,y-2,4,4,'#c3e4ff')
    }
  }else if(type==='ps1'){
    rect(0,0,240,304,grad(0,245,'#868994','#dde0e7','#aaadb7','#575d72'));
    glow(107,109,139,'#ffffff');
    // Brushed plastic, curved case grooves and suspended lacquered glyphs.
    g.save();g.translate(121,119);g.rotate(-.22);
    for(let i=0;i<14;i++){
      const r=91+i*4;
      ellipse(0,0,r,r*.88,null,'#39425d40',.8);
      ellipse(0,1,r,r*.88,null,'#ffffff90',.8)
    }
    ellipse(0,0,86,76,'#edf1fb50','#555b7439',2);
    ellipse(0,2,86,76,null,'#ffffffc4',1);
    g.restore();
    for(let i=0;i<16;i++){
      line(5+i*3,5,5+i*3,16,'#21263f8a',1);line(6+i*3,6,6+i*3,17,'#ffffff80',1)
    }
    for(const [x,y,sx,sy,r,d,dark,base,lit] of [
      [109,59,1,.92,.23,'M0 -37L36 25H-36ZM0 -15L-17 15H17Z','#005647','#09ba8b','#6effc9'],
      [59,113,.86,1,-.35,'M-30 -30H30V30H-30ZM-20 -20H20V20H-20Z','#632263','#d645a7','#ff92ec'],
      [177,102,.91,1,.32,'M32 0A32 32 0 1 1 -32 0A32 32 0 1 1 32 0ZM21 0A21 21 0 1 1 -21 0A21 21 0 1 1 21 0Z','#97071a','#f3313a','#ff937a'],
      [126,165,1,.92,-.23,'M-31 -22L-21 -32 0 -11 21 -32 31 -22 10 0 31 22 21 32 0 11 -21 32 -31 22 -10 0Z','#0f379b','#356af9','#8dcaff']
    ]){
      const p=new Path2D(d);
      g.save();g.translate(x,y);g.rotate(r);g.scale(sx,sy);
      g.save();g.translate(5,18);g.fillStyle='#14162c27';g.shadowBlur=9;g.shadowColor='#18182762';
      g.fill(p,'evenodd');g.restore();
      for(let i=9;i>=0;i--){
        g.save();g.translate(i*.26,i*.92);
        g.fillStyle=i===0?grad(-30,32,lit,base,base):i===1?base:dark;
        g.fill(p,'evenodd');g.lineWidth=1.2;g.strokeStyle=i===0?lit:dark;g.stroke(p);g.restore()
      }
      g.save();g.clip(p,'evenodd');
      poly([[-40,-7],[38,-32],[39,-22],[-40,2]],'#ffffff45');
      poly([[-40,6],[38,-18],[38,-16],[-40,9]],'#ffffff45');
      g.restore();g.restore();
    }
    for(const [x,y] of [[101,30],[198,83],[22,105],[115,133]]){
      glow(x,y,11,'#ffffffde');line(x-8,y,x+8,y,'#fff',1);line(x,y-6,x,y+6,'#fff')
    }
  }else if(type==='gbc'){
    // Two-pixel grid for the housing and scene, single-pixel PCB traces.
    rect(0,0,240,304,grad(0,246,'#362380','#7350c6','#d870d1','#4d29aa','#160b48'));
    for(let i=-20;i<20;i++){
      line(i*20,0,i*20-128,304,'#ac99ff62',1);
      line(0,i*14,240,i*14+100,'#d2b9ff48',1)
    }
    glow(126,107,126,'#fff293db');stars(76);
    for(const [x,y] of [[31,98],[204,58],[51,22],[189,191],[18,148],[213,130],[78,213]]){
      const c=rnd()<.5?'#fcff6c':'#7bffed';
      rect(x-8,y-1,18,4,c);rect(x-1,y-8,4,18,c);rect(x-3,y-3,8,8,c);rect(x,y,2,2,'#fff')
    }
    const shell=new Path2D('M68 20H172V22H176V26H178V186H176V192H172V196H166V200H154V202H134V204H106V202H86V200H74V196H68V192H64V186H62V26H64V22H68Z');
    function housing(x,y,c,w,b){
      g.save();g.translate(x,y);g.fillStyle=c;g.fill(shell);g.lineWidth=w;g.strokeStyle=b;g.stroke(shell);g.restore()
    }
    housing(4,6,'#007886',5,'#1e134f');
    housing(2,4,'#007886',3,'#13cdbb');
    housing(0,0,grad(24,204,'#8effdc','#37dacc','#0f8c9b'),4,'#191150');
    g.save();g.clip(shell);
    const trace='#80ffcb';
    for(let i=0;i<6;i++){
      const x=66+3*i;
      line(x,90,x,133-i,trace);line(x,133-i,x+24,158-i,trace);
      line(x+24,158-i,x+24,198,trace);
      line(173-3*i,97,173-3*i,154-i,trace);
      line(173-3*i,154-i,142-3*i,185-i,trace);
      line(142-3*i,185-i,142-3*i,201,trace);
    }
    for(let i=0;i<70;i++){
      const x=66+Math.floor(rnd()*49)*2,y=116+Math.floor(rnd()*40)*2;
      rect(x,y,4,2,'#0053677f');rect(x,y,1,2,'#f5ffccaa')
    }
    for(let i=0;i<8;i++){
      rect(109+i*3,119,1,28,'#ecffc9');rect(106,122+i*3,28,1,'#ecffc9')
    }
    rect(108,121,24,24,'#075563');rect(111,124,18,18,'#20406a');
    rect(113,126,3,3,'#81b8c2');
    rect(64,21,112,182,'#34ffec55');
    poly([[62,90],[120,20],[159,20],[62,142]],'#ffffff32');
    poly([[62,159],[178,20],[178,34],[62,173]],'#ffffff1f');
    g.restore();
    housing(0,0,'#ffffff00',2,'#afffbf');
    const bevel=(x,y,w,h,c,k=3)=>{
      rect(x+k,y,w-2*k,h,c);rect(x,y+k,w,h-2*k,c)
    };
    bevel(70,28,100,86,'#7fffe5');bevel(70,27,100,85,'#1a1243');
    rect(81,35,78,66,'#050722');
    rect(84,38,72,60,grad(38,92,'#6749f8','#e965db','#ffd073','#fa5a77'));
    rect(74,60,3,3,'#ff3448');rect(74,60,2,2,'#ffc597');
    for(let k=0;k<23;k++)rect(84+Math.floor(rnd()*36)*2,38+Math.floor(rnd()*10)*2,2,2,'#ffe9cb');
    for(let y=-7;y<=7;y++){
      const w=Math.floor(Math.sqrt(52-y*y))*2;
      rect(122-w,62+y*2,w*2,2,y<0?'#feff9b':'#ffbd53')
    }
    rect(84,76,72,22,'#8d40be');
    for(let j=0;j<4;j++)rect(84,76+j*4,72,2,'#ff8a80');
    for(let x=0;x<36;x++){
      const edge=Math.min(x,35-x),u=84+x*2;
      const y=72+2*Math.floor(Math.sin(x/1.4)*2-Math.max(0,8-edge)+rnd()*2);
      rect(u,y,2,78-y,'#8a36ac');rect(u,y,2,2,'#ff87be');
      const h=30-2*Math.floor(edge*1.18+rnd()*3+Math.sin(x)*2);
      if(h>0)rect(u,98-h,2,h,'#24146e')
    }
    for(let j=0;j<4;j++)rect(120-j*2,76+j*4,j*4+4,2,'#ffe96a');
    for(let j=0;j<5;j++)rect(104+j*7,105,5,3,['#fefe96','#f65bba','#72bcff','#86ffa0','#ff926a'][j]);
    const pad='#130e40';
    for(const [x,y,w,h] of [[74,136,30,12],[84,126,10,32]]){
      rect(x-2,y-2,w+4,h+4,'#123766');rect(x,y-1,w,h,'#7963a3')
    }
    rect(74,137,30,10,pad);rect(84,127,10,30,pad);rect(86,139,6,6,'#292051');
    for(const [x,y] of [[136,149],[158,138]]){
      bevel(x-10,y-10,20,22,'#12365c',4);
      bevel(x-8,y-8,16,16,'#ffacd9',4);bevel(x-8,y-6,16,16,'#c21477',4);
      bevel(x-6,y-6,12,12,'#ff388c',2);rect(x-4,y-6,6,2,'#fff1d4')
    }
    for(const x of [102,122]){bevel(x,169,16,6,'#adffff',2);bevel(x,170,16,6,pad,2)}
    for(let j=0;j<5;j++)for(let i=0;i<4;i++)rect(147+4*j,171+4*i-j*2,2,2,'#00576d');
    rect(65,30,2,131,'#c8ffff');rect(69,22,98,2,'#e4ffdc')
  }
  // Bottom third backs the optional boot caption.
  rect(0,194,240,110,grad(194,286,'#04062200','#04062264','#03051bd4'));
  g.restore()
}
