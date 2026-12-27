// SPDX-License-Identifier: GPL-3.0-or-later
// Coordinates follow render.js icon() conventions. Unsupported keys use the normal glyph.
function editionIcon(g,family,key,x,y,size,ink,accent,focus){
  if(family==='onyx'){
   const details={
    antenna:['M5 4a10 10 0 0 0 0 14M19 4a10 10 0 0 1 0 14M8 7a6 6 0 0 0 0 8M16 7a6 6 0 0 1 0 8','M12 10v11M9 21h6'],
    up:['M3 11 12 3l9 8M6 15l6-5 6 5','M12 16v5'],
    arrows:['M2 8h18l-5-5','M22 16H4l5 5'],
    radar:['M12 2A10 10 0 1 0 22 12M12 7a5 5 0 1 0 5 5','M11 13 21 3'],
    capture:['M3 9V3h6M15 3h6v6M3 15v6h6M15 21h6v-6','M8 12a4 4 0 1 0 8 0a4 4 0 1 0 -8 0'],
    replay:['M3 4v6h6M4 9a9 9 0 1 1 0 7','M11 9l5 3-5 3Z'],
    remote:['M6 4q6-5 12 0M9 7q3-3 6 0','M8 11h8v11H8ZM11 15h2M11 18h2'],
    scope:['M2 12h4l3-7 5 14 3-7h5','M3 4h2M19 20h2'],
    tools:['M17 3a6 6 0 0 0-6 7L3 18l3 3 8-8a6 6 0 0 0 7-6l-4 3-3-3Z','M6 18h.5'],
    game:['M7 6h10c4 0 6 12 4 13s-5-3-5-3H8s-3 4-5 3 0-13 4-13Z','M6 11h4M8 9v4M14 12h.3M17 10h.3'],
    settings:['M12 2l9 5v10l-9 5-9-5V7Z','M8.5 12a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0'],
    chip:['M6 6H18V18H6ZM9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4','M10 10h4v4h-4Z']
   }[key];
   if(!details)return false;
   g.save();g.translate(x-size/2,y-size/2);g.scale(size/24,size/24);
   g.lineCap=g.lineJoin='round';g.lineWidth=1.85;g.strokeStyle=ink;g.stroke(new Path2D(details[0]));
   g.lineWidth=2.1;g.strokeStyle=focus?ink:'#e6fbff';g.stroke(new Path2D(details[1]));
   g.restore();return true
  }
  if(!['comic','shinobi','arcade','matrix','luxe'].includes(family) ||
     !['antenna','scope','capture','radar','tools','settings','game','arrows','up','replay','remote','chip'].includes(key))return false;

  function brightness(color){
    const hex=color.slice(1);
    const [r,g,b]=[0,1,2].map(i=>parseInt(hex.length===3?hex[i].repeat(2):hex.slice(i*2,i*2+2),16));
    return .30*r+.59*g+.11*b
  }
  const onDark=brightness(ink)>135;
  const useAccent=accent&&!focus&&(onDark?brightness(accent)>150:brightness(accent)<100);
  const paper=onDark?'#fff8e3':'#1a1220';
  const reverse=onDark?'#14101c':'#fff8eb';
  const mark=onDark?'#ff6656':'#bf201c';
  g.save();
  // The menu normally casts a shadow on each path. These icons have internal layers.
  g.shadowColor='transparent';g.shadowBlur=0;
  g.translate(x-size/2,y-size/2);
  if(family==='arcade'){
    drawEditionPixels(g,key,size,onDark);
    g.restore();return true
  }
  g.scale(size/24,size/24);
  g.lineJoin='round';g.lineCap='round';
  function paint(p,fill,edge,w){
    if(fill){g.fillStyle=fill;g.fill(p,'evenodd')}
    if(edge){g.strokeStyle=edge;g.lineWidth=w;g.stroke(p)}
  }
  function path(d,fill,edge,w=1.5){paint(new Path2D(d),fill,edge,w)}
  function line(d,c=ink,w=1.7){path(d,null,c,w)}
  function disc(u,v,r,fill,edge,w=1.5){
    const circle=new Path2D();
    circle.arc(u,v,r,0,2*Math.PI);
    paint(circle,fill,edge,w)
  }
  if(family==='comic'){
    const pen='#1a1125',gold='#ffcf25',shade='#ed7721',pink='#fb4764',aqua='#45dcf3',milk='#fffbea';
    function pop(d,color){
      if(onDark)line(d,milk,3);
      path(d,color,pen,1.6)
    }
    function coin(u,v,r){
      disc(u,v,r,gold,pen,1.6);
      g.save();g.translate(u,v);g.scale(r/6,r/6);
      line('M-4 0Q-4 -4 0 -4',milk,1.5);
      line('M2.1 -2.5C-3.2 -4.2 -3 0 0 0C3.2 0 3 4 -2.2 2.6M0 -4V4',pen,1.3);
      g.restore()
    }
    function shine(u,v){
      path('M'+u+' '+(v-3)+'l1 2 2 1-2 1-1 2-1-2-2-1 2-1Z',gold,paper,.65)
    }
    switch(key){
      case 'antenna': // transistor radio with a telescoping aerial
        line('M6 11L14 2',paper,3);line('M6 11L14 2',pen,1.2);
        disc(14,2,1.6,pink,paper,.65);
        pop('M3 9L20 7Q22 7 22 10V19L20 21 3 22 2 20V11Z',pink);
        disc(8,15.5,4.1,gold,pen);disc(8,15.5,1.8,pen);
        path('M14 11L20 10V13L14 14Z',milk,pen,1.1);
        line('M15 17H16M19 17H20',pen,1.9);shine(20,3);break;
      case 'scope':
        pop('M13 16L16 13 22 18Q23 22 19 22Z',pink);
        if(onDark)disc(9.5,9.5,8.8,milk);
        disc(9.5,9.5,8,gold,pen,1.6);disc(9.5,9.5,5.8,aqua,pen,1);
        line('M5 10H7L8.5 6 10 13 12 9H14',pen,1.6);
        line('M5 7L7 5',milk,1.4);shine(20,4);break;
      case 'capture':
        pop('M2 8H7L9 4H15L17 8H22V20H2Z',aqua);
        path('M2 12H22V20H2Z',pink,pen,1.2);
        coin(12,13,5.8);disc(19,10,1,milk);shine(21,3);break;
      case 'radar':
        if(onDark)disc(11,13,10.9,milk);
        for(const [r,c] of [[10,pink],[7,milk],[4,pink]])disc(11,13,r,c,pen,1.3);
        pop('M10 14L16 5 16 3 20 1 20 4 23 4 21 8 18 8Z',gold);
        line('M11 13L18 6',pen,1);break;
      case 'tools':
        pop('M8 9V5Q8 2 12 2H15Q18 2 18 8H15V5H11V9Z',gold);
        pop('M3 7H21L22 19 20 21H4L2 19Z',shade);
        path('M2 8H22V13L12 16 2 13Z',gold,pen);
        path('M9 12H15V17H9Z',milk,pen,1.4);disc(12,14.5,1,pen);break;
      case 'settings':
        pop('M10 2H14L15 5 19 4 21 7 19 10 22 12 21 16 18 16 18 20 14 22 12 19 9 22 5 20 6 16 2 15 2 11 5 9 4 6 7 4 9 6Z',aqua);
        coin(12,12,6.1);break;
      case 'game':
        pop('M2 15L17 11 22 14V19L7 22 2 19Z',pink);
        path('M2 15L17 11 22 14 7 18Z',gold,pen);
        line('M10 14L8 6',paper,5);line('M10 14L8 6',pen,3.7);line('M10 14L8 6',milk,1.8);
        disc(8,5,4,pink,pen);disc(7,4,1,milk);disc(17,14,1.4,pen);shine(18,5);break;
      case 'arrows':
        pop('M2 6L15 5V2L22 7 15 12V9L2 11Z',aqua);
        pop('M22 13L9 15V12L2 17 9 22V19L22 18Z',gold);
        line('M5 7H10M14 16H19',milk,1);break;
      case 'up':
        pop('M7 14L5 19 11 17 15 21 17 15 21 13 18 9 20 4 14 6 11 2 8 7 3 5 5 11 2 14Z',pink);
        pop('M4 12L13 2 20 11 15 10 12 22 7 22 10 11Z',gold);
        line('M12 7L9 10',milk,1.4);break;
      case 'replay':
        pop('M2 3L6 5C16 -3 27 9 20 18Q15 24 7 21L5 17Q16 20 18 13Q19 4 9 8L11 11 2 12Z',aqua);
        disc(10,15,6.4,gold,pen);path('M8 11L14 15 8 19Z',pen);break;
      case 'remote':
        line('M4 5Q11 -1 19 4M8 7Q12 4 16 6',paper,1.9);
        pop('M6 10L16 8 19 21 9 23Z',gold);
        disc(11.5,13,2.1,pink,pen,1.2);
        line('M11 18L12 17.8M15 17L16 16.8',pen,2);shine(20,8);break;
      case 'chip':
        line('M8 2V22M16 2V22M2 8H22M2 16H22',paper,4);
        line('M8 2V22M16 2V22M2 8H22M2 16H22',gold,2.1);
        pop('M5 5H19V19H5Z',aqua);
        path('M13 6L7 13H11L10 18 17 10H13Z',gold,pen,1.2);break;
    }
  }else if(family==='shinobi'){
    // Tapered brush silhouettes with vermilion seals and negative-space cuts.
    function blade(d){path(d,paper)}
    function seal(u,v,r=2.1){disc(u,v,r,mark)}
    switch(key){
      case 'antenna':
        blade('M11 1L14 8 19 11 15 10 16 14 21 17 15 16 16 21 8 22 9 16 3 17 8 13 9 10 4 11 10 7ZM11 11V14H13V10ZM11 17V20H13V17Z');
        line('M6 4Q3 6 3 10M18 3Q22 5 22 10',mark,2.3);break;
      case 'scope':
        blade('M2 5Q8 2 18 4Q23 4 21 8L20 18Q21 22 15 21L4 19 1 21 3 9ZM6 7L5 17 17 18 18 6Z');
        path('M4 13L8 12 11 7 12 14 14 10 19 12 15 12 12 18 10 12 9 14Z',mark);
        line('M2 5L5 7M16 18L20 20',reverse,1);break;
      case 'capture':
        blade('M1 10L2 2 10 1 5 4ZM14 2L22 1 23 10 20 4ZM2 14L5 20 11 22 2 23ZM15 22L20 19 22 13 22 22Z');
        disc(12,12,6.8,paper);disc(12,12,5,reverse);seal(12,12,3.3);break;
      case 'radar':
        blade('M0 13Q6 3 14 5Q20 6 24 11L21 10Q14 23 3 14L7 16Q13 18 19 10Q11 5 0 13Z');
        disc(12,12,5,paper);seal(12,12,3.5);disc(12,12,1.6,reverse);break;
      case 'tools':
        blade('M1 1L10 5 19 17 17 19 5 10ZM4 5L7 10 9 9Z');
        blade('M23 1L19 10 7 19 5 17 14 5ZM20 5L14 9 16 10Z');
        line('M3 13L10 20M14 20L21 13',mark,2.7);
        line('M3 21L6 18M18 18L21 21',paper,2.5);break;
      case 'settings':
        blade('M12 0Q12 6 16 8L23 5Q18 10 17 14L21 21Q14 16 10 18L3 23Q7 16 6 12L0 7Q10 9 12 0Z');
        disc(12,12,4,reverse);seal(12,12,2.4);break;
      case 'game':
        blade('M1 8L5 4 11 7 14 6 20 3 23 7 22 20 18 18 15 15 9 16 6 20 2 21Z');
        line('M4 11L10 10M7 8V14',reverse,2.2);seal(15,12,1.8);seal(19,8,1.8);break;
      case 'arrows':
        blade('M1 4L5 5 15 4 14 1 24 6 14 11 15 8 5 9 1 11 3 7Z');
        path('M23 13L19 15 9 16 10 13 0 18 10 23 9 20 19 19 23 20 21 17Z',mark);break;
      case 'up':
        blade('M12 0L19 13 13 10 14 22 10 24 11 10 4 14ZM12 5L9 10 12 8Z');
        path('M3 14L9 15 9 22 5 19ZM15 16L21 14 19 19 15 22Z',mark);break;
      case 'replay':
        blade('M3 3L6 5Q17 -4 23 9Q26 21 11 23Q4 22 2 14Q6 21 14 19Q23 16 18 8Q14 3 8 8L11 10 1 12Z');
        path('M9 8L17 12 9 17Z',mark);break;
      case 'remote':
        blade('M6 8L20 6 14 23 3 21ZM8 16L7 18 13 19 14 17Z');
        seal(12,12,2.5);line('M9 4Q15 0 22 3',mark,2);break;
      case 'chip':
        blade('M5 5L19 4 20 19 4 20ZM8 8L7 17 17 16 16 7Z');
        line('M8 2V5M15 1V5M8 19V22M16 19V22M2 9H5M2 16H5M19 8H22M19 15H23',paper,2.4);
        path('M12 8L16 12 12 16 8 12Z',mark);break;
    }
  }else if(family==='matrix')editionCircuit(key,ink,useAccent?accent:ink,focus,onDark,line,path,disc,reverse);
  else editionLuxe(key,ink,useAccent?accent:ink,focus,onDark,line,path,disc,reverse);
  g.restore();return true
}

// Original 16-bit sprites. A dot means transparent, and a dash is a dark detail.
// Coloured rows are centred as a group and outlined once at their outside edges.
const editionSprites={
  antenna:[
    '..w.......w..',
    '.w..c...c..w.',
    'w..c.....c..w',
    'w.c...y...c.w',
    'c.c..ywy..c.c',
    'c..b..r..b..c',
    '.b..b.w.b..b.',
    '..b..cwc..b..',
    '.....cbc.....',
    '....cb.bc....',
    '....ccccc....',
    '...cb...bc...',
    '..wwwwwwwww..',
    '..bbbbbbbbb..'
  ],
  scope:[
    '.wwwwwwwwwww.',
    'wcccccccccccb',
    'wc---------cb',
    'wc----w----cb',
    'wc---gg----cb',
    'wc---gg--g-cb',
    'wcggg-g-gggcb',
    'wc----g-g--cb',
    'wc-----g---cb',
    'wc---------cb',
    'cbbbbbbbbbbbb',
    'cwwwbbbbyyrbb',
    '.bbbbbbbbbbb.'
  ],
  capture:[
    '....wwwww....',
    '.yy.wcccb....',
    'wwwwwwwwwwwww',
    'cccc-----cwwc',
    'ccc-wwwww-cbc',
    'bb-wpprrrw-bb',
    'bb-wpwwrrw-bb',
    'bb-wprrddw-bb',
    'bb-wrrdddw-bb',
    'bbc-wwwww-cbb',
    'ccc-----ccccc',
    '.bbbbbbbbbbb.'
  ],
  radar:[
    '.....www....y',
    '...wwcccw..yy',
    '..wccbbb..yy.',
    '.wcb.....yy.b',
    '.cb..gg.yy..b',
    'wcb.gg.yy..bb',
    'wcb...yy...bc',
    'wcb..yy..g.bc',
    '.cb.....gg.cb',
    '.ccb.....bcb.',
    '..bccbbbccb..',
    '...bcccccb...',
    '.....bbb.....'
  ],
  tools:[
    '.......www..w',
    '......wcc..ww',
    '.....wccb.wcc',
    '.....wccbyccc',
    '.....wccccccb',
    '....wwcccccb.',
    '...wwccbbbb..',
    '..wwccb......',
    '.pppbb.......',
    'ppprr........',
    'p-rr.........',
    'rrd..........',
    '.d...........'
  ],
  settings:[
    '.....www.....',
    '..ww.wcc.ww..',
    '.wcccwccwccc.',
    '.wcccccccccb.',
    '..ccc---ccb..',
    'wwcc-yyy-ccww',
    'wccc-ymy-cccb',
    'bccc-yyy-cccb',
    '..bcc---ccb..',
    '.cbcccccccbc.',
    '.bcbbbbbbbcb.',
    '..bb.ccb.bb..',
    '.....bbb.....'
  ],
  game:[
    '.wwww...wwww.',
    'wccccwwwccccw',
    'wcc--ccccrrcc',
    'wc----cyyrrcc',
    'wc----cyycccb',
    'ccc--cccccccb',
    'cccbbbbbbcccb',
    'ccbb.....bccb',
    'cbb.......bcb',
    'bb.........bb'
  ],
  arrows:[
    '........w....',
    '........ww...',
    'wwwwwwwwwww..',
    'cccccccccccc.',
    'bbbbbbbbccc..',
    '........bb...',
    '........b....',
    '....y........',
    '...yy........',
    '..yyyyyyyyyyy',
    '.oooooooooooo',
    '..rrrdddddddd',
    '...rr........',
    '....d........'
  ],
  up:[
    '......y......',
    '.....ywy.....',
    '....yyyyy....',
    '...yyyyyyy...',
    '..yyyyyyyyy..',
    '.yyyyyyyyyyy.',
    'oooooyyyooooo',
    '....oyyyo....',
    '....oyyyo....',
    '....rooor....',
    '..w..rrr..w..',
    '..c...r...c..',
    '..b.......b..'
  ],
  replay:[
    'c...wwwww....',
    'cc.wwwccccw..',
    'ccccc...cccw.',
    'cccc.....ccc.',
    'ccccc.....ccb',
    '.....y....ccb',
    '.....yyy..ccb',
    '.....yyo..ccb',
    '.....o....ccc',
    '.cc......ccb.',
    '.ccc....cbb..',
    '..bccccccb...',
    '....bbbb.....'
  ],
  remote:[
    '....ccccc....',
    '..cc.....cc..',
    '.....www.....',
    '....w...w....',
    '.............',
    '...wwwwwww...',
    '...wrrcccb...',
    '...wddcccb...',
    '...w-----b...',
    '...cyyggrb...',
    '...c-----b...',
    '...cwwwwcb...',
    '...bbbbbbb...'
  ],
  chip:[
    '..y..y.y..y..',
    '.wwwwwwwwwww.',
    'ywgggggggggbo',
    '.wg-------gb.',
    '.wg-ccccc-gb.',
    'ywg-cwwwb-gbo',
    '.wg-cwccb-gb.',
    'ywg-cwccb-gbo',
    '.wg-bbbbb-gb.',
    '.wg-------gb.',
    'ywgggggggggbo',
    '.bbbbbbbbbbb.',
    '..o..o.o..o..'
  ]
};
function drawEditionPixels(g,key,size,onDark){
  const palette={w:'#fffadc',c:'#60efff',b:'#3e71eb',p:'#ffa1c3',r:'#ff3857',d:'#b62259',
                 g:'#7eff6b',y:'#ffe342',o:'#ff8a32',m:'#914ce9','-':'#18102b'};
  const rows=editionSprites[key];
  const width=rows[0].length,height=rows.length;
  const xx=i=>Math.round(size*(i+1)/(width+2)), yy=j=>Math.round(size/2+size*(j-height/2)/(width+2));
  // Quantise each edge separately to avoid resampling a fractional pixel grid.
  const solid=(i,j)=>!!rows[j]?.[i]&&rows[j][i]!=='.';
  for(let j=-1;j<=height;j++)for(let i=-1;i<=width;i++){
    if(solid(i,j))g.fillStyle=palette[rows[j][i]];
    else if(solid(i-1,j)||solid(i+1,j)||solid(i,j-1)||solid(i,j+1))
      g.fillStyle=onDark?'#19113b':'#100a20';
    else continue;
    g.fillRect(xx(i),yy(j),xx(i+1)-xx(i),yy(j+1)-yy(j))
  }
}

// Split traces, terminal blocks and right-angle cuts.
function editionCircuit(key,ink,detail,focus,onDark,line,path,disc,reverse){
  const neon=onDark?'#50ff91':'#005237';
  const edge=focus?ink:neon;
  function node(x,y,c=edge){path('M'+x+' '+y+'h3v3h-3Z',c)}
  function bus(d){line(d,edge,2)}
  function scan(d){line(d,ink,1.5)}
  switch(key){
    case 'antenna':
      bus('M12 21V11M6 16L3 13V7L7 3M18 16L21 13V7L17 3');
      scan('M9 13L7 11V9L10 6M15 13L17 11V9L14 6M7 21H17');
      node(10.5,9,detail);break;
    case 'scope':
      path('M2 11H5V16H2ZM7 4H10V21H7ZM17 8H20V18H17Z',edge);
      path('M12 2H15V14H12ZM12 16H15V19H12ZM21 12H23V16H21Z',ink);
      break;
    case 'capture':
      scan('M3 8V3H9M15 3H21V8M3 16V21H9M15 21H21V16');
      path('M7 7H17V17H7Z',edge);
      line('M3 12H21',reverse,1.5);line('M8 9H11',ink,1);break;
    case 'radar':
      bus('M12 12L22 2M20 10V16L15 21H8L3 16V8L8 3H14');
      scan('M16 12V14L14 16H10L8 14V10L10 8H12');node(10,11);
      node(5,4,detail);break;
    case 'tools':
      bus('M2 3L10 11 2 19M12 19H21');
      scan('M11 4L16 9 12 13');node(18,14,detail);break;
    case 'settings':
      scan('M5 3V21M12 3V21M19 3V21');
      path('M2 6H8V11H2ZM9 13H15V18H9ZM16 4H22V9H16Z',edge);
      line('M4 8H6M11 15H13M18 6H20',reverse,1);break;
    case 'game':
      bus('M2 18V9L5 6H19L22 9V18H18L15 15H9L6 18Z');
      scan('M6 10H10M8 8V12');node(14,10,detail);node(17,7);break;
    case 'arrows':
      path('M2 6H15V2L22 8 15 13V10H2ZM22 14V18H9V22L2 16 7 12H9V14Z',edge);
      line('M5 6V10M8 6V10M16 14V18M19 14V18',reverse,1.7);break;
    case 'up':
      bus('M4 11L12 3 20 11M4 17L12 9 20 17');
      node(10.5,15,ink);node(10.5,20);break;
    case 'replay':
      bus('M2 3V9H8M3 8L8 3H16L21 8V16L16 21H8L3 16');
      path('M10 8L16 12 10 16Z',ink);break;
    case 'remote':
      bus('M3 6L7 2H17L21 6M7 9L10 6H14L17 9');
      scan('M7 12H17V22H7Z');node(10.5,14,detail);scan('M10 19H14');break;
    case 'chip':
      bus('M5 8V5H19V19H5V14M2 11H9');
      scan('M8 2V5M13 2V5M8 19V22M13 19V22M19 9H22M19 15H22M2 16H5');
      path('M10 9H15V15H10Z',edge);break;
  }
}

// Jewellery and instrument silhouettes with a second metal and hard reflections.
function editionLuxe(key,ink,detail,focus,onDark,line,path,disc,reverse){
  const gold=onDark?'#f3c36b':'#76460d';
  const shine=onDark?'#fff6d7':'#21170e';
  const stroke=focus?ink:gold;
  function wire(d){line(d,stroke,1.8)}
  function pearl(x,y,r=1.7){disc(x,y,r,detail)}
  function gem(x,y,r){
    const d='M'+x+' '+(y-r)+'l'+r+' '+r+' -'+r+' '+r+' -'+r+' -'+r+'Z';
    path(d,stroke,shine,.8)
  }
  switch(key){
    case 'antenna':
      wire('M4 8Q12 24 20 8M12 10V20M7 21H17');
      line('M2 6Q12 27 22 6',shine,1.3);
      gem(12,7,4);pearl(3,5,1.25);pearl(21,5,1.25);break;
    case 'scope':
      disc(10,10,7.6,null,stroke,2.3);
      line('M15 16L21 22',shine,3.4);line('M16 16L21 21',stroke,1.7);
      wire('M5 11H7L9 6 11 14 13 9H15');break;
    case 'capture':
      wire('M2 8L7 3H17L22 8V16L17 21H7L2 16Z');
      disc(12,12,6,null,shine,1.3);gem(12,12,3);break;
    case 'radar':
      disc(12,12,9,null,stroke,1.7);
      path('M18 5L14 14 6 20 10 10Z',stroke);
      path('M18 5L14 14 10 10Z',shine);disc(12,12,1.2,reverse);
      pearl(5,5,1.4);pearl(19,19,1.4);break;
    case 'tools':
      wire('M13 7L8 12 12 16 17 11M7 13L3 17Q1 22 7 21L11 17');
      path('M20 2Q11 0 12 9Q16 16 22 10L23 5 19 9 15 6Z',stroke,shine,.9);
      pearl(5,19,1.2);break;
    case 'settings':
      for(let n=0;n<8;n++)gem(12+8.3*Math.cos(n*Math.PI/4),12+8.3*Math.sin(n*Math.PI/4),2.3);
      disc(12,12,5.1,null,stroke,1.9);pearl(12,12,1.9);break;
    case 'game':
      wire('M3 19Q1 19 3 10Q4 3 10 6H14Q20 3 21 10Q24 23 17 17L15 15H9L6 18Z');
      line('M5 10H10M7.5 7.5V12.5',shine,1.7);pearl(15,11,1.4);pearl(18,9,1.4);break;
    case 'arrows':
      wire('M2 9Q9 4 18 7M22 15Q15 20 6 17');
      path('M16 2L23 8 14 11 18 7ZM8 22L1 16 10 13 6 17Z',shine);
      gem(12,12,1.9);break;
    case 'up':
      path('M12 1L20 15 12 10 4 15Z',stroke,shine,.8);
      path('M12 1V10L4 15Z',shine);wire('M12 12V18');gem(12,20,2.5);break;
    case 'replay':
      line('M5 7A9 9 0 1 1 4 16',stroke,2.3);
      path('M4 2L2 10 10 9ZM10 8L16 12 10 16Z',shine);break;
    case 'remote':
      wire('M4 5Q12 -2 20 5M8 7Q12 4 16 7M7 12L12 9 17 12V20L12 23 7 20Z');
      gem(12,14,2.6);pearl(12,19,1.2);break;
    case 'chip':
      wire('M5 5H19V19H5Z');
      line('M9 2V5M15 2V5M9 19V22M15 19V22M2 9H5M2 15H5M19 9H22M19 15H22',shine,1.6);
      gem(12,12,4);disc(12,12,1,reverse);break;
  }
}
