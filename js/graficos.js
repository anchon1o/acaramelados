/* ======================= GRÁFICOS ======================= */
const ATLAS={src:'img/publico.png',cell:[58, 83],base:[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 2, 2, 2, 3, 3, 3, 5, 5, 5, 7, 7, 7, 8, 8, 8, 9, 9, 9, 12, 12, 12, 14, 14, 14, 18, 18, 18, 20, 20, 20, 24, 24, 24, 25, 25, 25],female:[0, 2, 5, 7, 8, 9, 11, 12, 14, 16, 18, 21, 23, 25, 27, 28]};
const DIR={src:'img/director-1.png',meta:{"cell": [101, 153], "frames": [{"name": "piano", "x": 0, "y": 0, "w": 101, "h": 153, "head": [44, 42]}, {"name": "shh", "x": 101, "y": 0, "w": 101, "h": 153, "head": [45, 41]}, {"name": "mf", "x": 202, "y": 0, "w": 101, "h": 153, "head": [49, 35]}, {"name": "f", "x": 303, "y": 0, "w": 101, "h": 153, "head": [44, 21]}, {"name": "ff", "x": 404, "y": 0, "w": 101, "h": 153, "head": [43, 20]}, {"name": "glance", "x": 505, "y": 0, "w": 101, "h": 153, "head": [42, 39]}, {"name": "furious", "x": 606, "y": 0, "w": 101, "h": 153, "head": [43, 31]}, {"name": "bow", "x": 707, "y": 0, "w": 101, "h": 153, "head": [47, 65]}]}};
const USH={src:'img/acomodadores.png',cell:[85, 124]};
document.documentElement.style.setProperty('--ush',`url(${new URL(USH.src,location.href).href})`);
const SEATIMG='img/butaca.png';
document.documentElement.style.setProperty('--atlas',`url(${new URL(ATLAS.src,location.href).href})`);
const DIRIMG=new Image();DIRIMG.src=DIR.src;
const DIRF={};DIR.meta.frames.forEach(f=>DIRF[f.name]=f);

const IPAL={K:'#1a0a0e',W:'#ffffff',w:'#c9c1b8',R:'#d8323a',r:'#8a1420',Y:'#f2c440',y:'#a87818',G:'#4cae5a',g:'#236a33',B:'#4a8fd8',b:'#1f4f8a',O:'#e8822e',o:'#7a4a1e',S:'#f2c4a0',C:'#9ad8f0',N:'#3a3440',L:'#efe3c4',M:'#b8b8c4',m:'#6e6e7c'};
const WRAP=c=>["KK........KK","KcK.KKKK.KcK","KccKccWcKccK","KdccccccccdK","KccKccccKccK","KdK.KKKK.KdK","KK........KK"].map(r=>r.replace(/c/g,c[0]).replace(/d/g,c[1]));
const IPAT={
 celofan:WRAP('Rr'),toffee:WRAP('Yy'),menta:WRAP('Gg'),
 bombon:["..KKKKK..",".KYYYYYK.","KYYWYYYyK","KYYYYYYyK","KYYYYYYyK","KYYYYYyyK",".KyyyyyK.","..KKKKK.."],
 cloud:["....KKK.....","..KKWWWKKK..",".KWWWWWWWWK.","KWWWWWWWWWWK","KWWWWWWWwWWK",".KWWWWWwwWK.","..KKKKKKKK.."],
 puffs:["........KK..",".......KWWK.","..KK...KWWK.",".KWWK...KK..",".KWWK.......","..KK..KK....","......KK...."],
 hanky:["KKKKKKKKKK","KWWWWWWWBK","KWWWWWWBWK","KWWWwWBWWK","KWWwWBWWWK","KWwWWWWWWK","KwWWWWWWWK","KBBBBBBBBK","KKKKKKKKKK"],
 horn:["........KKK.",".......KYYK.","KK....KYYYK.","KYKKKKYYYYK.","KyYYYYYYYYK.","KK.KKKKyYYK.",".......KyyK.","........KKK."],
 phone:[".KKKKK.","KNNNNNK","KCCCCCK","KCWCCCK","KCCCCCK","KCCCCCK","KCCCCCK","KNNNNNK","KNNKNNK","KNNNNNK",".KKKKK."],
 handset:[".KKK....KKK.","KRRRKKKKRRRK","KRRRRRRRRRRK","KrrKKKKKKrrK",".KK......KK."],
 note:["KKKKKKK..","KLLLLLLK.","KLNNNNLLK","KLLLLLLLK","KLNNNNNLK","KLLLLLLLK","KLNNNLLLK","KLLLLLLLK","KKKKKKKKK"],
 bell:[".....K.....","R...KYK....","KR.KYYYK...",".KRYYYYYK..",".KYRYYYYK..",".KYYRYYYK..","KYYYYRYYYK.","KKKKKKRKKK.","....KK.R...","........R.."],
 plane:[".....K.....","....KBK....","....KBK....","KKKKKBKKKKK","KBBBBBBBBBK","KKKKKBKKKKK","....KBK....","...KKBKK...","...KBBBK..."],
 warn:[".....K.....","....KYK....","....KYK....","...KYKYK...","...KYKYK...","..KYYKYYK..","..KYYYYYK..",".KYYYKYYYK.","KYYYYYYYYYK","KKKKKKKKKKK"],
 torch:["........Y...","KKKKKKKKY.Y.","KNNNNNNKKYY.","KNNNNNNKKYYY","KKKKKKKKKYY.","........Y.Y."],
 door:[".KKKKKKK.","KoooooooK","KoKKoKKoK","KoKoooKoK","KoKKoKKoK","KoooooooK","KooooooYK","KoKKoKKoK","KoKoooKoK","KoKKoKKoK","KoooooooK","KKKKKKKKK"],
 spk:["....W......","...WW...W..","WWWWW.W..W.","WWWWW..W.W.","WWWWW..W.W.","WWWWW.W..W.","...WW...W..","....W......"],
 spkoff:["....W......","...WW......","WWWWW.R...R","WWWWW..R.R.","WWWWW...R..","WWWWW..R.R.","...WW.R...R","....W......"],
 med1:["KK.....KK","KBK...KRK",".KBK.KRK.","..KBKRK..","..KKKKK..",".KYYYYYK.","KYYWYYYyK","KYYYYYYyK","KYYYYYyyK",".KyyyyyK.","..KKKKK.."],
 people:["..KKK.......",".KSSSK..KKK.",".KSSSK.KSSSK","..KKK..KSSSK",".KBBBK..KKK.","KBBBBBKKRRRK","KBBBBBKRRRRK","KKKKKKKKKKKK"],
 lock:["..KKKK...",".KN..NK..",".KN...K..",".KN......","KKKKKKKK.","KYYYYYYK.","KYYKKYYK.","KYYKKYYK.","KYYYYYYK.","KKKKKKKK."]
};
IPAT.med2=IPAT.med1.map(r=>r.replace(/Y/g,'M').replace(/y/g,'m'));
IPAT.med3=IPAT.med1.map(r=>r.replace(/Y/g,'O').replace(/y/g,'o'));
const IURL={};
for(const k in IPAT){const pat=IPAT[k],c=document.createElement('canvas');c.width=Math.max(...pat.map(r=>r.length));c.height=pat.length;const x=c.getContext('2d');
  pat.forEach((row,j)=>{for(let i=0;i<row.length;i++){const ch=row[i];if(ch!=='.'){x.fillStyle=IPAL[ch];x.fillRect(i,j,1,1);}}});IURL[k]=c.toDataURL();}
const ICONS2={"puffs": "img/iconos/puffs.png", "cloud": "img/iconos/cloud.png", "hanky": "img/iconos/hanky.png", "horn": "img/iconos/horn.png", "drop": "img/iconos/drop.png", "itch": "img/iconos/itch.png", "phone": "img/iconos/phone.png", "vib": "img/iconos/vib.png", "handset": "img/iconos/handset.png", "note": "img/iconos/note.png", "bell": "img/iconos/bell.png", "plane": "img/iconos/plane.png", "warn": "img/iconos/warn.png", "torch": "img/iconos/torch.png", "shh": "img/iconos/shh.png", "vein": "img/iconos/vein.png", "door": "img/iconos/door.png", "seat": "img/iconos/seat.png", "med1": "img/iconos/med1.png", "med2": "img/iconos/med2.png", "med3": "img/iconos/med3.png", "trophy": "img/iconos/trophy.png", "ticket": "img/iconos/ticket.png", "spk": "img/iconos/spk.png", "spkoff": "img/iconos/spkoff.png"};
Object.assign(IURL,ICONS2);
const CSPEC={
 violeta:{shape:'flower',c:['#ecc8f8','#a35bc7','#5e2a7a'],wrap:'none',sugar:1},
 regaliz:{shape:'pill',c:['#6a5a66','#2a2028','#0e0a0e'],wrap:'none',sugar:1},
 toffee:{shape:'rect',c:['#fbf4e2','#ece0c4','#b8a47e'],wrap:'wax',print:'#9a6a32'},
 cafe:{shape:'rect',c:['#c99c6c','#7a4a2a','#3e2214'],wrap:'cello',stripe:'h',sc:'#f1dcc0',wc:'rgba(236,230,255,.85)'},
 limon:{shape:'oval',c:['#fff4a8','#f2cc30','#a88410'],wrap:'cello',sugar:1,wc:'rgba(255,251,224,.85)'},
 menta:{shape:'round',c:['#e8fff2','#4cc47e','#1f7a48'],wrap:'cello',stripe:'d',sc:'#ffffff',wc:'rgba(232,255,242,.85)'},
 fresa:{shape:'oval',c:['#ffd6e0','#f26a8a','#a02848'],wrap:'cello',stripe:'s',sc:'#fff4f6',wc:'rgba(255,232,238,.85)'},
 eucalipto:{shape:'pill',c:['#a8e0bc','#2e8a5a','#124a2c'],wrap:'none',leaf:1},
 miel:{shape:'oval',c:['#ffe7a0','#e8a020','#8a5208'],wrap:'cello',glass:1,wc:'rgba(255,242,200,.85)'},
 bombon:{shape:'square',c:['#fff3b0','#e2b030','#8a6410'],wrap:'foil'},
 piruleta:{shape:'lolli',c:['#ffffff','#e8323c','#8a141c']},
 avoa:{shape:'oval',c:['#ff9a80','#d8323a','#7a1018'],wrap:'gold',stars:1}
};
function hsh(i,j){let n=i*374761393+j*668265263;n=(n^(n>>>13))*1274126177;return ((n^(n>>>16))>>>0)/4294967296;}
function paintCandy(sp){
  const W=34,H=24,cx=17,cy=sp.shape==='lolli'?9:12,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
  const body=(i,j)=>{const x=i+.5-cx,y=j+.5-cy;switch(sp.shape){
    case 'oval':return (x/9.5)**2+(y/6.5)**2<=1;
    case 'round':return (x/7.5)**2+(y/7.5)**2<=1;
    case 'rect':return Math.abs(x)<=8&&Math.abs(y)<=5.5&&!(Math.abs(x)>6.5&&Math.abs(y)>4);
    case 'pill':return (Math.abs(x)<=5&&Math.abs(y)<=5.5)||((Math.abs(x)-5)**2+y*y<=30.25);
    case 'square':return Math.abs(x)<=8.5&&Math.abs(y)<=8.5&&!(Math.abs(x)>7&&Math.abs(y)>7);
    case 'lolli':return x*x+y*y<=64;
    case 'flower':{if(x*x+y*y<=10)return true;for(let k=0;k<5;k++){const a=k*Math.PI*2/5-Math.PI/2;if((x-Math.cos(a)*5.2)**2+(y-Math.sin(a)*5.2)**2<=11)return true;}return false;}}};
  const twist=['cello','wax','gold'].includes(sp.wrap);
  let L=W,R=0;for(let i=0;i<W;i++)if(body(i,cy)){L=Math.min(L,i);R=Math.max(R,i);}
  const end=(i,j)=>{if(!twist)return false;const y=Math.abs(j+.5-cy);
    if(i<L&&i>=L-7){const d=L-1-i;return y<=1+d*0.8;} if(i>R&&i<=R+7){const d=i-R-1;return y<=1+d*0.8;} return false;};
  const stick=(i,j)=>sp.shape==='lolli'&&(i===16||i===17)&&j>=cy+8&&j<H-1;
  const IN=(i,j)=>i>=0&&j>=0&&i<W&&j<H&&(body(i,j)||end(i,j)||stick(i,j));
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){
    let col=null;const x=i+.5-cx,y=j+.5-cy;
    if(body(i,j)){const tt=-(x/10)*0.5-(y/8)*0.9;col=tt>0.5?sp.c[0]:tt<-0.35?sp.c[2]:sp.c[1];
      if(sp.stripe==='h'&&Math.abs(y)<=1.2)col=sp.sc;
      if(sp.stripe==='d'&&((i+j)%6)<2)col=sp.sc;
      if(sp.stripe==='s'&&((i*2-j*3+90)%9)<3)col=sp.sc;
      if(sp.shape==='lolli'){const r=Math.hypot(x,y),a=Math.atan2(y,x);col=((a*3/Math.PI+r/2.4)%2+2)%2<1?'#ffffff':(tt<-0.3?sp.c[2]:sp.c[1]);}
      if(sp.wrap==='wax'&&Math.abs(x)<=2.5&&Math.abs(y)<=1.5)col=sp.print;
      if(sp.wrap==='foil'){const h=hsh(i,j);if(h<0.2)col=sp.c[0];else if(h>0.88)col=sp.c[2];}
      if(sp.leaf&&(x/4)**2+(y/1.8)**2<=1)col=Math.abs(y)<0.6?sp.c[2]:sp.c[0];
      if(sp.sugar&&hsh(i,j)<0.13)col='#fffdf2';
    }else if(end(i,j)){const d=sp.wrap==='wax'?['#f8f1e2','#d8cdb4']:sp.wrap==='gold'?['#ffe070','#b88a18']:[sp.wc,'rgba(190,180,215,.9)'];col=(j%2)?d[1]:d[0];}
    else if(stick(i,j))col=i===16?'#f8f4ea':'#cfc6b4';
    if(col){g.fillStyle=col;g.fillRect(i,j,1,1);}
  }
  // brillo de celofán
  if(twist||sp.glass){g.fillStyle='rgba(255,255,255,.6)';for(let j=0;j<H;j++)for(let i=0;i<W;i++){if(body(i,j)&&(i-j)===(cx-cy-5)||body(i,j)&&(i-j)===(cx-cy-4)&&j<cy)g.fillRect(i,j,1,1);}}
  // contorno
  g.fillStyle='#1a0a0e';
  for(let j=0;j<H;j++)for(let i=0;i<W;i++)if(!IN(i,j)&&(IN(i-1,j)||IN(i+1,j)||IN(i,j-1)||IN(i,j+1)))g.fillRect(i,j,1,1);
  if(sp.stars){g.fillStyle='#ffe37a';for(const [a,b] of [[2,3],[31,3],[31,20],[2,20]]){g.fillRect(a,b,1,1);g.fillRect(a-1,b,3,1);g.fillRect(a,b-1,1,3);}}
  return cv.toDataURL();
}
for(const k in CSPEC)IURL[k]=paintCandy(CSPEC[k]);
const CANDYART={"violeta": "img/caramelos/violeta.png", "violeta_u": "img/caramelos/violeta_u.png", "regaliz": "img/caramelos/regaliz.png", "regaliz_u": "img/caramelos/regaliz_u.png", "toffee": "img/caramelos/toffee.png", "toffee_u": "img/caramelos/toffee_u.png", "cafe": "img/caramelos/cafe.png", "cafe_u": "img/caramelos/cafe_u.png", "limon": "img/caramelos/limon.png", "limon_u": "img/caramelos/limon_u.png", "menta": "img/caramelos/menta.png", "menta_u": "img/caramelos/menta_u.png", "fresa": "img/caramelos/fresa.png", "fresa_u": "img/caramelos/fresa_u.png", "eucalipto": "img/caramelos/eucalipto.png", "eucalipto_u": "img/caramelos/eucalipto_u.png", "miel": "img/caramelos/miel.png", "miel_u": "img/caramelos/miel_u.png", "bombon": "img/caramelos/bombon.png", "bombon_u": "img/caramelos/bombon_u.png", "piruleta": "img/caramelos/piruleta.png", "piruleta_u": "img/caramelos/piruleta_u.png", "avoa": "img/caramelos/avoa.png", "avoa_u": "img/caramelos/avoa_u.png"};
Object.assign(IURL,CANDYART);
const FXART={"fx_vein": "img/efectos/fx_vein.png", "fx_steam_s": "img/efectos/fx_steam_s.png", "fx_steam_b": "img/efectos/fx_steam_b.png", "fx_tension": "img/efectos/fx_tension.png", "fx_bang": "img/efectos/fx_bang.png", "fx_quest": "img/efectos/fx_quest.png", "fx_cough": "img/efectos/fx_cough.png", "fx_sneeze": "img/efectos/fx_sneeze.png", "fx_drop": "img/efectos/fx_drop.png", "fx_spark_w": "img/efectos/fx_spark_w.png", "fx_spark_g": "img/efectos/fx_spark_g.png", "fx_heart": "img/efectos/fx_heart.png", "fx_bubble": "img/efectos/fx_bubble.png", "fx_shout": "img/efectos/fx_shout.png", "fx_notes": "img/efectos/fx_notes.png", "fx_crinkle": "img/efectos/fx_crinkle.png", "fx_vibr": "img/efectos/fx_vibr.png", "fx_dust": "img/efectos/fx_dust.png"};
Object.assign(IURL,FXART);
const DECOR={"balcony": "img/decorado/balcony.png", "curtain": "img/decorado/curtain.png", "chandelier": "img/decorado/chandelier.png", "floor": "img/decorado/floor.png", "damask": "img/decorado/damask.png"};
for(const k in DECOR)document.documentElement.style.setProperty('--dk-'+k,`url(${new URL(DECOR[k],location.href).href})`);
const fxi=k=>`<img class="pxi fxi" src="${IURL['fx_'+k]}" alt="">`;
document.documentElement.style.setProperty('--fx-shout',`url(${new URL(IURL.fx_shout,location.href).href})`);document.documentElement.style.setProperty('--fx-bubble',`url(${new URL(IURL.fx_bubble,location.href).href})`);
const FXIMG={};for(const k of ['vein','steam_s','steam_b','bang','tension','spark_g','notes']){FXIMG[k]=new Image();FXIMG[k].src=IURL['fx_'+k];}
const ic=(k,cls)=>`<img class="pxi${cls?' '+cls:''}" src="${IURL[k]}" alt="">`;
const seatIc=()=>`<img class="pxi" src="${SEATIMG}" alt="">`;
function headHTML(arow,h){
  const [CWa,CHa]=ATLAS.cell,x0=8,y0=15,W=36,H=36,k=h/H;
  return `<span class="hd" style="width:${W*k}px;height:${H*k}px;background-size:${CWa*10*k}px ${CHa*ATLAS.base.length*k}px;background-position:${-x0*k}px ${-(arow*CHa+y0)*k}px"></span>`;
}

const POSE={calm:0,candy:1,chew:2,cough:3,nose:4,phone:5,shame:6,shush:7,sleep:8,clap:9};
function pickRow(emo,R,used){
  const fem=emo==='👵';const pool=[];
  for(let i=0;i<ATLAS.base.length;i++){const b=ATLAS.base[i];if(ATLAS.female.includes(b)===fem&&!used.has(b))pool.push(i);}
  const cand=pool.length?pool:[...Array(ATLAS.base.length).keys()];
  const r=cand[Math.floor(R()*cand.length)];used.add(ATLAS.base[r]);return r;
}
