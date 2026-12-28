// SPDX-License-Identifier: GPL-3.0-or-later
// Stateless wallpaper overlay. The editor supplies the clock, pointer and decay envelope.
// No animation loop, pixel readbacks or retained canvases.
function drawMotion(g,style,ms,accent,x,y,pulse){
  if(style!=='Rain'&&style!=='Radar'&&style!=='Glitter')return;
  const w=g.canvas.width,h=g.canvas.height,t=ms*.001,tau=Math.PI*2;
  const power=Math.max(0,Math.min(1,pulse||0)),alpha=g.globalAlpha;
  let seed=157046;
  const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const fade=v=>{g.globalAlpha=alpha*Math.min(1,Math.max(0,v))};
  g.save();
  g.strokeStyle=g.fillStyle=accent;
  g.lineWidth=1;
  g.lineCap='round';
  function ring(cx,cy,r,a){
    fade(a);g.beginPath();g.arc(cx,cy,r,0,tau);g.stroke()
  }
  if(style==='Rain'){
    // Two depths. The cursor deflects the bright ends of nearby streaks.
    const drift=(x-w/2)*.16;
    for(let i=0;i<64;i++){
      const depth=random(),len=4+depth*16,speed=50+depth*118;
      const py=(random()*(h+28)+t*speed)%(h+28)-2;
      const px=(random()*w+drift*(py/h-.5)+3*Math.sin(t+2*i)+w)%w;
      const dx=px-x,dy=py-y;
      const near=Math.max(0,1-(dx*dx+dy*dy)/2304);
      const u=px+dx*near*(.52+power),v=py+dy*near*power;
      const wind=drift*len/h,tail=dx*.3*near;
      fade(.09+depth*.26+near*.3);
      g.beginPath();g.moveTo(u,v);g.lineTo(u-wind-tail,v-len);g.stroke();
      fade(.45+depth*.4);
      g.fillStyle=depth>.72?'#f0ffff':accent;
      g.fillRect(Math.round(u),Math.round(v),1,depth>.7?3:1);
      if(i%4===0)g.fillRect(Math.round(u-wind-tail),Math.round(v-len-4),1,1)
    }
    if(power){
      for(let j=0;j<2;j++){
        const r=3+(1-power)*(j?50:31);
        fade(power*(j?.62:.38));g.beginPath();g.ellipse(x,y,r,.58*r,0,0,tau);g.stroke()
      }
    }
  }else if(style==='Radar'){
    // The centre tracks the pointer. Sweep and echoes share the same phase.
    const r=Math.min(w,h)*.425,sweep=(t*1.69)%tau;
    g.translate(x,y);
    for(let j=1;j<=4;j++)ring(0,0,j*r/4,j===4?.5:.23);
    fade(.42);g.beginPath();
    for(let j=0;j<48;j++){
      const angle=j*tau/48,dx=Math.cos(angle),dy=Math.sin(angle);
      const inner=r-(j%6===0?7:2);
      g.moveTo(r*dx,r*dy);g.lineTo(inner*dx,inner*dy)
    }
    g.stroke();
    for(let j=0;j<20;j++){
      fade(.31*(1-j/20)**2);g.beginPath();g.moveTo(0,0);
      g.arc(0,0,r-1,sweep-.066*(j+1),sweep-.066*j+.008);g.fill()
    }
    fade(.92);g.beginPath();g.moveTo(0,0);g.lineTo(r*Math.cos(sweep),r*Math.sin(sweep));g.stroke();
    for(let j=0;j<13;j++){
      const angle=random()*tau,d=(.22+random()*.69)*r;
      const age=(sweep-angle+tau)%tau,light=Math.exp(-age*1.3);
      const a=Math.cos(angle)*d,b=Math.sin(angle)*d;
      fade(.24+light*.76);g.fillRect(a-1.5,b-1.5,3,3);
      if(light>.05)ring(a,b,3+age*6,light*.9)
    }
    ring(0,0,4,.9);
    if(power)ring(0,0,5+(1-power)*r,.95*power);
  }else{
    // A four-point star is one short path, even during a click burst.
    g.lineWidth=.6;
    function flare(cx,cy,r,a){
      fade(a);g.beginPath();
      g.moveTo(cx-r*.76,cy);g.lineTo(cx+r*.76,cy);
      g.moveTo(cx,cy-r);g.lineTo(cx,cy+r);g.stroke();
      g.fillStyle='#fffefa';g.fillRect(cx-.75,cy-.75,1.5,1.5)
    }
    for(let i=0;i<67;i++){
      const k=random(),phase=random()*tau;
      const u=random()*w+Math.sin(phase+t*.7)*4;
      const v=h+8-(random()*(h+16)+t*(3+9*k))%(h+16);
      const dx=u-x,dy=v-y,near=Math.max(0,1-(dx*dx+dy*dy)/3000);
      const glint=(.5+.5*Math.sin(t*(1.2+2.2*k)+phase))**4;
      const a=.18+.75*glint+near*.65;
      if(k>.44||near>.1)flare(u,v,1+glint*5+near*5,a);
      else{fade(a);g.fillStyle=accent;g.fillRect(Math.round(u),Math.round(v),1,1)}
    }
    if(power)for(let i=0;i<14;i++){
      const angle=tau*i/14+random()*.32;
      const d=(1-power**2)*(18+random()*42);
      flare(x+d*Math.cos(angle),y+d*Math.sin(angle)+(1-power)**2*13,2+power*5,power)
    }
  }
  g.restore()
}

// The H4M draws four 5 × 8 bitmaps at 8 Hz between the side columns.
// Keep this aligned with mr_glass::Rain and the per-menu flags in skinBin().
function rainOnDevice(s,m) {
 return s.motion==='Rain' && s.layout==='Sides' && s.sideWidth>=62 &&
  s.sideWidth<=96 && dims(s,m)[0]===120
}
function drawDeviceRain(g,time) {
 const phase=Math.floor(time/125)&255;
 const digits=[[14,17,17,17,17,17,14,0],[4,6,4,4,4,4,14,0]];
 g.save();
 for(let i=0;i<4;i++){
  const rows=digits[(Math.floor(phase/6)+i)&1];
  const x=106+8*i,y=16+(phase*(3+i)+i*59)%280;
  const c=i&1?0x7ffa:0x364d;
  g.fillStyle='rgb('+((c>>11)*8)+','+(((c>>5)&63)*4)+','+((c&31)*8)+')';
  for(let row=0;row<8;row++)for(let col=0;col<5;col++)
   if(rows[row]&(1<<col))g.fillRect(x+col,y+row,1,1)
 }
 g.restore()
}
