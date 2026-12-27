// SPDX-License-Identifier: GPL-3.0-or-later
'use strict';
const $=id=>document.getElementById(id), canvas=(w=240,h=304)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const themes=[
 ['Solar Drift','horizon','271441 923458 fc6951 ffbd61 fff2bd 270e34 ff805b'],
 ['Deep Current','aurora','061628 0b4660 15979b 82fbc1 e3fff9 071529 64f0d7'],
 ['Sakura','bloom','341239 ac3f70 ff96ac fce2bc ffeaf6 391837 ffa7c8'],
 ['After Hours','grid','0d0729 432179 b842d5 ff5281 ffcc87 170634 ce96ff'],
 ['Ice Field','peaks','091837 394d9c 749cee b0f1ff f5ffff 101c40 94ddff'],
 ['Solar Flare','orbit','0c0a15 351a1e b03723 f78523 ffe397 100f17 ffa040'],
 ['Contour','lines','04171c 09252b 175d5d 44d9be d5ffe7 071a20 57edbc'],
 ['Carbon','mesh','0b0c0d 282830 414552 9aa7ba eceeee 101116 e0e6ee'],
 ['Cipher','cipher','03100b 055320 29b741 85ed43 eaffee 020d0a a1ff43','Rain'],
 ['Ghost','ghost','01081b 003459 047aaf 59caff baeaff 000c1c 5feeff','Radar'],
 ['Kitsune','katana','0c0303 600914 b01c18 ff5454 fff1df 1a0607 ff4147','Glitter'],
 ['Vault','vault','130700 672403 e8800a ffcc45 ffeedd 210e07 ffa648','Radar'],
 ['Cyberpunk','cyber','100e29 471697 cd277b 4fefff d8fcfc 160822 44fafa','Rain','Retro'],
 ['Windows','windows','06145e 0083db 9edeff 6fbc43 efffff 081340 9aff6c','Off','Retro'],
 ['GameCube','cube','080624 3b2288 8651c9 b195ff f6efff 080b1c b7a4ff','Glitter','Retro'],
 ['Nintendo 64','n64','0f367e 1d9d61 fb3c3f ffee59 fff898 030737 ffdd59','Off','Retro'],
 ['PS2','ps2','06103b 102c67 146faf 6cc3ff dcf9ff 07132d 86bcff','Glitter','Retro'],
 ['PS1','ps1','262838 645888 927a95 97c9cf fcf6ff 0f0c2b f990aa','Off','Retro'],
 ['Game Boy Color','gbc','220b50 7713ac ca49d7 d5ff8c fdffdd 1e1443 ceff73','Off','Retro'],
 ['Turbo','turbo','101d56 3c48c7 ff4e61 ffad64 e2f6ff 03165c 62abff','Rain','Culture'],
 ['London','country','0a0d24 022876 c27762 ffb960 fff8ec 17042f ffbd72','Off','Culture'],
 ['Steel','steel','130b03 72190b c95021 ffd738 fff7e5 3a0f0f ffbf19','Off','Culture'],
 ['Pocket Pond','monster','15284a 038973 7ac59d f5e482 fffffb 061217 fff586','Glitter','Culture']
];
const colors=i=>themes[i][2].split(' ').map(x=>'#'+x);
const cache=new Map();
function art(i){
 if(cache.has(i))return cache.get(i);
 const a=canvas(),g=a.getContext('2d'),c=colors(i),type=themes[i][1],w=240,h=304;
 if(themes[i][3]){(themes[i][4]==='Retro'?drawRetro:themes[i][4]==='Culture'?drawExtras:drawHacker)(g,type);cache.set(i,a);return a}
 let seed=78412+i,rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
 const gradient=(y,z,...list)=>{let t=g.createLinearGradient(0,y,0,z);list.forEach((v,j)=>t.addColorStop(j/(list.length-1),v));return t};
 function disk(x,y,r,color){g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
 function curve(points,col,weight=1,fill=false){
 g.beginPath();points.forEach(([x,y])=>g.lineTo(x,y));g.lineWidth=weight;g.strokeStyle=col;
 if(fill){g.lineTo(240,h);g.lineTo(0,h);g.fillStyle=col;g.fill()}else g.stroke()}
 g.fillStyle=gradient(0,180,c[0],c[1],c[2],c[3]);g.fillRect(0,0,w,h);
 for(let j=0;j<160;j++)disk(w*rand(),rand()*153,rand()*.75,'#ffffff95');
 if(['horizon','peaks','grid'].includes(type)){
 let x=i===0?147:110,r=i===0?57:44;
 disk(x,115,r,gradient(60,165,c[4],c[3]));
 if(type==='grid')for(let j=0;j<11;j++){g.fillStyle=c[2];g.fillRect(54,110+j*5,113,1+j*.25)}
 for(let j=0;j<6;j++){
 let pts=[],dy=0;
 for(let k=0;k<=240;k+=2){
 dy=dy*.87+(rand()-.5)*(i===4?10:5);
 let y=122+j*17+20*Math.sin(k/39+j*2.3)+7*Math.sin(k/13+j)+dy;
 if(i===4)y-=Math.abs(25*Math.sin(k/28-j));
 if(i===0)y+=.12*(120-Math.abs(k-120));
 pts.push([k,y])}
 let base=[c[2],c[1],c[1],c[0],c[0],c[5]][j];
 curve(pts,gradient(93+j*15,196+j*19,base,c[5]),1,true);
 if(i===4||i===3)curve(pts,c[4]+'87',1)
 }
 if(!i){
 g.fillStyle=gradient(180,304,'#ed6673','#6a3062','#190e30');g.fillRect(0,186,240,118);
 for(let j=0;j<800;j++){let t=rand(),b=rand();g.fillStyle=(Math.abs(t-.61)<rand()*.23?c[3]:c[5])+'55';g.fillRect(240*t,186+b*118,rand()*12,rand()*1.6)}
 for(let side of [0,1]){g.save();if(side){g.translate(240,0);g.scale(-1,1)}
 g.fillStyle=gradient(150,300,'#361137','#110e24');g.beginPath();g.moveTo(0,161);g.lineTo(54,189);g.lineTo(94,204);g.lineTo(30,214);g.lineTo(118,274);g.lineTo(138,304);g.lineTo(0,304);g.fill();
 for(let m=0;m<50;m++){let x=rand()*85,y=193+rand()*94+x*.38,l=rand()*48*(1-x/95)+6;g.fillStyle='#160f28';for(let j=1;j<8;j++){let v=j*l/8;g.beginPath();g.moveTo(x,y-l+v*.45);g.lineTo(x+v*.19,y-l+v+4);g.lineTo(x-v*.19,y-l+v+4);g.fill()}}
 g.restore()}}
 if(i===3){g.fillStyle='#130932';g.fillRect(0,178,240,126);for(let j=-10;j<11;j++)curve([[120+j*6,178],[120+j*58,304]],'#854bff',.8);for(let j=0;j<13;j++)g.fillRect(0,178+j*j,240,1),g.fillStyle='#9c5eff'}
 }else if(type==='aurora'||type==='lines'){
 g.fillStyle=gradient(0,300,c[0],c[1],c[5]);g.fillRect(0,0,w,h);
 if(i===1){for(let j=0;j<480;j++){let x=j/2,y=124+Math.sin(x/35)*26+Math.sin(x/17)*9-x/7;g.fillStyle=gradient(y-100,y+12,'#10345300','#28c5ac99','#74ffb967','#04567900');g.fillRect(x,y-80-rand()*32,1,105)}
 for(let j=0;j<280;j++)disk(w*rand(),rand()*178,rand()*.75,'#ffffff95')}
 for(let j=0;j<64;j++){let pts=[];for(let x=0;x<243;x+=2)pts.push([x,(i===1?175:-30)+j*(i===1?3:6)+Math.sin(x/38+j*.1)*21+Math.sin(x/19-j*.04)*9+8*Math.sin(x/33+j*.23)]);curve(pts,i===1?c[5]:c[3]+(j%6?'96':'ff'),.75,i===1);if(i===1)curve(pts,c[3]+'65',.6)}
 }else if(type==='bloom'){
 disk(73,100,46,c[4]);
 for(let k=0;k<46;k++){let x=rand()*210+60,y=rand()*120-20;curve([[251,32],[195,47],[x,y]],c[5],1.8);
 for(let j=0;j<36;j++)disk(x+rand()*36-18,y+rand()*24-12,rand()*4,[c[1],c[2],c[4],c[2]][j%4])}
 for(let j=0;j<7;j++){let pts=[];for(let x=0;x<=240;x++)pts.push([x,150+j*22+21*Math.sin(x/59+j)]);curve(pts,gradient(110+20*j,220+20*j,c[2],c[5]),1,true)}
 for(let k=0;k<80;k++)disk(rand()*w,rand()*h,rand()*2,'#ffd9e7bc')
 }else if(type==='orbit'){
 g.fillStyle=c[0];g.fillRect(0,0,w,h);
 for(let j=0;j<340;j++)disk(rand()*240,rand()*304,rand()*.7,'#fff8');
 let glow=g.createRadialGradient(130,160,46,130,160,148);[c[4],c[3],c[2],c[1],c[0]+'00'].forEach((p,k)=>glow.addColorStop(k/4,p));disk(130,160,148,glow);disk(123,165,63,c[0]);
 g.translate(124,159);g.rotate(-.36);for(let j=0;j<26;j++){g.beginPath();g.ellipse(0,0,120+j*2,9+j*.6,0,-.99,3.6);g.strokeStyle=c[3]+(j%3?'50':'af');g.stroke()}
 }else{for(let j=0;j<8;j++){g.fillStyle=gradient(j*40-32,j*40+48,c[0],c[2],c[0]);g.beginPath();for(let x=0;x<=240;x++)g.lineTo(x,38*j+42*Math.cos(x/64+j*.42));g.lineTo(240,304);g.lineTo(0,304);g.fill()}}
 g.resetTransform();
 const img=g.getImageData(0,0,w,h);for(let t=0;t<img.data.length;t+=4){let n=(rand()-.5)*13;for(let k=0;k<3;k++)img.data[t+k]+=n}g.putImageData(img,0,0);
 cache.set(i,a);return a
}
